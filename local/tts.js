// Realistic voice in the browser: Gemini TTS ("Puck" by default) called straight from the page.
// Key and voice live in the Nastavení tab (this browser's localStorage only).
//
// Every scene line is synthesized on its own with a director's note for that kind of scene
// (punchy hook, quiz-host tension, goal-call reveal, warm CTA …). Because each line is its own
// clip we know exactly where every scene starts → picture and voice stay in sync to the frame.
// Clips are trimmed, lightly tightened and joined with short breaths into one WAV.
const KEY = "offside-gemini-key";
const SR = 24000, BREATH = 0.14;

function apiKey() {
  let k = "";
  try { k = localStorage.getItem(KEY) || ""; } catch {}
  if (!k) throw new Error("Nejdřív vlož Gemini API klíč v záložce Nastavení");
  return k;
}
const voiceName = () => { try { return localStorage.getItem("offside-gemini-voice") || "Puck"; } catch { return "Puck"; } };
const MODELS = ["gemini-2.5-flash-preview-tts", "gemini-2.5-pro-preview-tts"];
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

// director's notes per scene type (Gemini TTS follows natural-language style instructions)
const BASE = "Mluv česky, jako sebevědomý mladý český tvůrce hokejového obsahu na Instagramu. Přirozeně, svižně, žádný robotický přednes. ";
const STYLE = {
  hook: "Tohle je hook na začátku videa: energicky, rychle, s důrazem na klíčové slovo, ať divák přestane scrollovat.",
  ghook: "Tohle je hook kvízu: zvědavě a vyzývavě, s úsměvem v hlase, jako bys diváka vyzýval na souboj.",
  gclue: "Jsi moderátor kvízu: napínavě, s krátkou pauzou po čísle nápovědy, každou nápovědu podej jako odhalení.",
  gcount: "Odpočítávej s narůstajícím napětím, čísla zřetelně a s pauzou mezi nimi.",
  greveal: "Nadšeně, jako komentátor když padne gól: jméno hráče vykřikni s radostí, zbytek věty už klidněji.",
  quiz: "Hravě, jako kvízový moderátor: písmena hláskuj pomalu, odpověď řekni s radostí.",
  product: "Krátce, sebevědomě a s hrdostí, jako bys představoval dres svého týmu.",
  fact: "Věcně, ale s nadšením pro řemeslo, klidnějším tempem.",
  poll: "Vtáhni diváka: přímo k němu, hravě, ať má chuť odpovědět v komentářích.",
  code: "Jako tip pro kamaráda: přátelsky, kód řekni pomalu a zřetelně.",
  letters: "Hravě a kreativně.",
  cta: "Závěrečná výzva: vřele a přesvědčivě, jasně a bez spěchu, poslední slova s důrazem.",
};
const prompt = (type, text, plain) => plain ? text : `${BASE}${STYLE[type] || ""}\n\nŘekni přesně tento text a nic jiného: ${text}`;

async function call(model, text, key) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ parts: [{ text }] }],
      generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceName() } } } },
    }),
  });
  const j = await r.json().catch(() => ({}));
  const msg = j.error?.message || "";
  if (/API key|PERMISSION|API_KEY/i.test(msg)) throw Object.assign(new Error("Gemini klíč nefunguje — zkontroluj ho v Nastavení"), { fatal: true });
  const c = j.candidates?.[0], b64 = c?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data;
  if (b64) {
    const bytes = Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
    return new Int16Array(bytes.buffer, 0, bytes.length >> 1);
  }
  const why = msg || (c?.finishReason ? "bez zvuku (" + c.finishReason + ")" : j.promptFeedback?.blockReason ? "zablokováno (" + j.promptFeedback.blockReason + ")" : "bez zvuku");
  throw Object.assign(new Error(`${model}: ${r.status} ${why}`), { status: r.status });
}

// one line: styled prompt first, then plainer prompts, then the other model; waits out rate limits
async function line(type, text, key, onStatus) {
  const tries = [[MODELS[0], false], [MODELS[0], true], [MODELS[0], false], [MODELS[1], false], [MODELS[1], true]];
  let last;
  for (const [model, plain] of tries) {
    try {
      const pcm = await call(model, prompt(type, text, plain), key);
      if (pcm.length > SR * 0.25) return pcm; // a real take, not an empty blip
      throw Object.assign(new Error("příliš krátká nahrávka"), { status: 200 });
    } catch (e) {
      if (e.fatal) throw e;
      last = e; console.warn("Gemini TTS", type, e.message);
      if (e.status === 429) { onStatus?.("Gemini limit — chvilku čekám…"); await sleep(25000); } else await sleep(800);
    }
  }
  throw new Error(`Hlas pro „${text.slice(0, 40)}…“ se nepovedl: ${last.message}${last.status === 429 ? " — bezplatný limit klíče je vyčerpaný, zkus to za chvíli" : ""}`);
}

function trim(pcm) {
  const thr = 32768 * 0.008; // ≈ −42 dB
  let a = 0, b = pcm.length - 1;
  while (a < b && Math.abs(pcm[a]) < thr) a++;
  while (b > a && Math.abs(pcm[b]) < thr) b--;
  return pcm.subarray(Math.max(0, a - 360), Math.min(pcm.length, b + 600));
}
// shorten long internal pauses (> 0.35 s → 0.22 s) so the read stays snappy
function tighten(pcm) {
  const win = 240, thr = 32768 * 0.01, out = [];
  let quiet = 0;
  for (let i = 0; i < pcm.length; i += win) {
    const seg = pcm.subarray(i, i + win);
    let pk = 0; for (const v of seg) pk = Math.max(pk, Math.abs(v));
    quiet = pk < thr ? quiet + win : 0;
    if (quiet > SR * 0.22) continue;
    out.push(seg);
  }
  const res = new Int16Array(out.reduce((n, s) => n + s.length, 0));
  let o = 0; for (const s of out) { res.set(s, o); o += s.length; }
  return res;
}

function wav(chunks) {
  const n = chunks.reduce((s, c) => s + c.length, 0), buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); str(8, "WAVE"); str(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  str(36, "data"); v.setUint32(40, n * 2, true);
  let o = 44; for (const c of chunks) for (const s of c) { v.setInt16(o, s, true); o += 2; }
  return new Blob([buf], { type: "audio/wav" });
}

// → { blob, words } — words = [start, end, word] for every spoken word, exact per scene
export async function geminiVoice(spec, onStatus) {
  const key = apiKey();
  const lines = spec.scenes.map((s) => ({ type: s.type, text: (s.say || "").trim() })).filter((l) => l.text);
  if (!lines.length) throw new Error("Scény nemají žádný text pro hlas");
  // two lines at a time: fast, but gentle on the free-tier rate limit
  const takes = new Array(lines.length);
  let next = 0, done = 0;
  const worker = async () => {
    while (next < lines.length) {
      const i = next++;
      takes[i] = tighten(trim(await line(lines[i].type, lines[i].text, key, onStatus)));
      onStatus?.(`Namlouvám ${++done}/${lines.length}…`);
    }
  };
  await Promise.all([worker(), worker()]);
  const chunks = [], words = [];
  let t = 0;
  lines.forEach((l, i) => {
    const pcm = takes[i], speech = pcm.length / SR;
    const ws = l.text.split(/\s+/).filter(Boolean), total = ws.reduce((a, w) => a + w.replace(/[^\p{L}\p{N}]/gu, "").length + 1, 0) || 1;
    let u = t;
    for (const w of ws) { const k = speech * (w.replace(/[^\p{L}\p{N}]/gu, "").length + 1) / total; words.push([+u.toFixed(2), +(u + k).toFixed(2), w]); u += k; }
    chunks.push(pcm, new Int16Array(Math.round(BREATH * SR)));
    t += speech + BREATH;
  });
  return { blob: wav(chunks), words };
}
