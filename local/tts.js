// Realistic voice in the browser: Gemini TTS ("Puck" by default) called straight from the page.
// Key and voice live in the Nastavení tab (this browser's localStorage only).
//
// Every scene line is synthesized on its own, sending exactly the text from „Hlas říká“ (nothing else). Because each line is its own
// clip we know exactly where every scene starts → picture and voice stay in sync to the frame.
// Clips are trimmed, lightly tightened and joined with short breaths into one WAV.
const KEY = "offside-gemini-key";
const SR = 24000, BREATH = 0.08; // short breath between lines → snappy, TikTok pace

function apiKey() {
  let k = "";
  try { k = localStorage.getItem(KEY) || ""; } catch {}
  if (!k) throw new Error("Nejdřív vlož Gemini API klíč v záložce Nastavení");
  return k;
}
let VOICE_OF_SPEC = null; // each reel version has its own voice (spec.voiceName); the Settings voice is the default
const voiceName = () => { if (VOICE_OF_SPEC) return VOICE_OF_SPEC; try { return localStorage.getItem("offside-gemini-voice") || "Puck"; } catch { return "Puck"; } };
import { quotaInfo, ttsModels, BILLING_HELP } from "../gemini.js?v=1797947264884";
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
// The TTS model gets ONLY the line from „Hlas říká“ — no director's note: instructions in the prompt
// sometimes get read out loud or replaced by an invented sentence. (STYLE stays documented above for reference.)
// Short style tag ending with a colon — Google's documented TTS pattern ("Say cheerfully: …").
// It pins the language to Czech (without it Czech is read with a foreign accent) and sets the tone,
// and it is short enough that the model treats it as direction, not as text to read.
// Long director's notes were sometimes read out loud → never put more than this before the line.
const TONE = { hook: "úderně a s energií", ghook: "zvědavě a s energií", gclue: "napínavě", gcount: "s narůstajícím napětím", greveal: "nadšeně",
  quiz: "hravě", product: "sebevědomě", fact: "přirozeně", poll: "hravě", code: "přátelsky", cta: "přesvědčivě a vřele" };
// The model gets ONLY the line from „Hlas říká“ — never any instruction in the text (it would be read out loud).
// Czech is set with speechConfig.languageCode instead (a parameter, it cannot be spoken).
const prompt = (type, text) => text;
let langOK = true; // switched off if the API refuses languageCode for this model
// sanity check of a take against the text length (Czech ≈ 12–16 letters per second):
// much longer → the model probably read the direction too; much shorter → it skipped words
const letters = (t) => (t.match(/\p{L}|\p{N}/gu) || []).length;
function plausible(pcm, text) {
  const sec = trim(pcm).length / SR, exp = letters(text) / 14;
  return sec <= exp * 2 + 1.2 && sec >= Math.min(exp * 0.4, exp - 0.6);
}

async function call(model, text, key) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ parts: [{ text }] }],
      generationConfig: { responseModalities: ["AUDIO"], speechConfig: { ...(langOK ? { languageCode: "cs-CZ" } : {}), voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceName() } } } },
    }),
  });
  const j = await r.json().catch(() => ({}));
  const msg = j.error?.message || "";
  if (r.status === 400 && langOK && /language/i.test(msg)) { langOK = false; return call(model, text, key); }
  if (/API key|PERMISSION|API_KEY/i.test(msg)) throw Object.assign(new Error("Gemini klíč nefunguje — zkontroluj ho v Nastavení"), { fatal: true });
  const c = j.candidates?.[0], b64 = c?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data;
  if (b64) {
    const bytes = Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
    return new Int16Array(bytes.buffer, 0, bytes.length >> 1);
  }
  const why = msg || (c?.finishReason ? "bez zvuku (" + c.finishReason + ")" : j.promptFeedback?.blockReason ? "zablokováno (" + j.promptFeedback.blockReason + ")" : "bez zvuku");
  throw Object.assign(new Error(`${model}: ${r.status} ${why}`), { status: r.status, quota: r.status === 429 ? quotaInfo(j) : null, missing: r.status === 404 });
}

// shared pacing for all workers: after a per-minute 429 everybody waits exactly as long as Google says
let resumeAt = 0, freeTierSeen = false;
const dead = new Set(); // models whose daily quota is gone (for this session)

// one line: walk the TTS models this key can use; per-minute limit → wait the retry delay and retry the same model,
// daily limit / missing model → next model right away; empty answer → plainer prompt, then next model
async function line(type, text, key, onStatus, models) {
  let last, waits = 0;
  for (const model of models) {
    if (dead.has(model)) continue;
    for (let attempt = 0; attempt < 4; attempt++) {
      const gap = resumeAt - Date.now(); if (gap > 0) await sleep(gap);
      try {
        const pcm = await call(model, prompt(type, text), key);
        if (pcm.length > SR * 0.25 && plausible(pcm, text)) return pcm; // a real take of exactly this line
        if (pcm.length > SR * 0.25 && attempt === 3) return pcm;           // last try: better than nothing
        throw Object.assign(new Error("nahrávka nesedí k textu (délka) — namlouvám znovu"), { status: 200 });
      } catch (e) {
        if (e.fatal) throw e;
        last = e; console.warn("Gemini TTS", model, e.message);
        if (e.missing) { dead.add(model); break; }
        if (e.status === 429) {
          const q = e.quota || {};
          if (q.freeTier) freeTierSeen = true;
          if (q.perDay) { dead.add(model); onStatus?.(`${model}: denní limit vyčerpaný, zkouším jiný model…`); break; }
          if (++waits > 6) break;
          const ms = q.retryMs || 20000; resumeAt = Math.max(resumeAt, Date.now() + ms);
          onStatus?.(`Gemini: limit požadavků za minutu${q.freeTier ? " (bezplatný klíč)" : ""} — pokračuju za ${Math.round(ms / 1000)} s…`);
          continue;
        }
        await sleep(600);
      }
    }
  }
  if (last?.status === 429 && freeTierSeen) throw new Error(BILLING_HELP);
  if (last?.status === 429) throw new Error("Gemini limit je vyčerpaný i na placené úrovni (" + (last.quota?.perDay ? "denní" : "minutový") + "). Zkus to později nebo si v Google Cloud zvyš kvótu.");
  throw new Error(`Hlas pro „${text.slice(0, 40)}…“ se nepovedl: ${last?.message || "žádný hlasový model není dostupný"}`);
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
  VOICE_OF_SPEC = spec.voiceName || null;
  const key = apiKey();
  const lines = spec.scenes.map((s) => ({ type: s.type, text: (s.say || "").trim(), hush: Number(s.hush) || 0 })).filter((l) => l.text);
  if (!lines.length) throw new Error("Scény nemají žádný text pro hlas");
  const models = await ttsModels(key);
  // three lines at a time on a paid key; once a 429 shows up the shared pacing slows everyone down
  const takes = new Array(lines.length);
  let next = 0, done = 0;
  const worker = async () => {
    while (next < lines.length) {
      const i = next++;
      takes[i] = tighten(trim(await line(lines[i].type, lines[i].text, key, onStatus, models)));
      onStatus?.(`Namlouvám ${++done}/${lines.length}…`);
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  const chunks = [], words = [];
  let t = 0;
  lines.forEach((l, i) => {
    const pcm = takes[i], speech = pcm.length / SR;
    const ws = l.text.split(/\s+/).filter(Boolean), total = ws.reduce((a, w) => a + w.replace(/[^\p{L}\p{N}]/gu, "").length + 1, 0) || 1;
    // planned silence before a line (episodes: 0.8 s before the vote) — the words move with it
    if (l.hush > 0) { chunks.push(new Int16Array(Math.round(l.hush * SR))); t += l.hush; }
    let u = t;
    for (const w of ws) { const k = speech * (w.replace(/[^\p{L}\p{N}]/gu, "").length + 1) / total; words.push([+u.toFixed(2), +(u + k).toFixed(2), w]); u += k; }
    chunks.push(pcm, new Int16Array(Math.round(BREATH * SR)));
    t += speech + BREATH;
  });
  return { blob: wav(chunks), words };
}
