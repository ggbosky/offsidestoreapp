// Shared Gemini helpers: read the real reason of a 429 (free tier vs paid, per-minute vs per-day, retry delay),
// discover which models this key can use, and a one-click key diagnosis for Nastavení.
// Note: a Gemini app subscription (Google One AI Pro/Ultra) does NOT raise API limits — the API key's
// Google Cloud project needs billing enabled (AI Studio → API keys → Set up billing → paid Tier 1).
const API = "https://generativelanguage.googleapis.com/v1beta";
export const keyOf = () => { try { return localStorage.getItem("offside-gemini-key") || ""; } catch { return ""; } };

export const BILLING_HELP = "Tvůj API klíč běží na BEZPLATNÉ úrovni. Předplatné Gemini v aplikaci (Google One AI Pro/Ultra) se na API nevztahuje. " +
  "Oprava: aistudio.google.com → API keys → u projektu tvého klíče klikni „Set up billing“ (propojí se s Google Cloud a přepne na placený Tier 1). " +
  "Pak vlož v Nastavení klíč z TOHO projektu. Platí se jen za skutečné použití; aktuální ceny najdeš na ai.google.dev/pricing.";

// 429 → { freeTier, perDay, retryMs, model }
export function quotaInfo(body) {
  const e = body?.error || {}, msg = e.message || "", det = e.details || [];
  const viol = det.flatMap((d) => d.violations || []);
  const ids = viol.map((v) => `${v.quotaId || ""} ${v.quotaMetric || ""}`).join(" ") + " " + msg;
  const retry = det.find((d) => /RetryInfo/.test(d["@type"] || ""))?.retryDelay || (msg.match(/retry in ([\d.]+)s/i) || [])[1];
  const retryMs = retry ? Math.ceil(parseFloat(String(retry)) * 1000) + 800 : null;
  return { freeTier: /free_?tier/i.test(ids), perDay: /PerDay/i.test(ids), retryMs, msg };
}

// models this key can call (cached for the session), e.g. kind "tts" or "text"
let MODELS = null;
export async function models(key = keyOf()) {
  if (MODELS) return MODELS;
  try { const c = JSON.parse(sessionStorage.getItem("offside-gemini-models") || "null"); if (c?.key === key.slice(-6)) return (MODELS = c.list); } catch {}
  const list = [];
  let page = "";
  for (let i = 0; i < 5; i++) {
    const r = await fetch(`${API}/models?pageSize=200${page ? "&pageToken=" + page : ""}`, { headers: { "x-goog-api-key": key } });
    if (!r.ok) break;
    const j = await r.json();
    for (const m of j.models || []) if ((m.supportedGenerationMethods || []).includes("generateContent")) list.push(m.name.replace(/^models\//, ""));
    if (!(page = j.nextPageToken)) break;
  }
  if (list.length) { MODELS = list; try { sessionStorage.setItem("offside-gemini-models", JSON.stringify({ key: key.slice(-6), list })); } catch {} }
  return list;
}
const ver = (n) => parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/) || [])[1] || 0);
// TTS models, best first: flash before pro (cheaper, faster, higher limits), newer before older, GA before preview
export async function ttsModels(key = keyOf()) {
  const all = (await models(key).catch(() => [])).filter((n) => /tts/i.test(n));
  const rank = (n) => (/flash/.test(n) ? 0 : 10) + (/preview/.test(n) ? 1 : 0) - ver(n);
  const list = all.sort((a, b) => rank(a) - rank(b));
  return list.length ? list : ["gemini-2.5-flash-preview-tts", "gemini-2.5-pro-preview-tts"];
}
export async function textModels(key = keyOf()) {
  const all = (await models(key).catch(() => [])).filter((n) => /^gemini-[\d.]+-(flash|pro)(-latest)?$/.test(n) || /^gemini-[\d.]+-flash(-preview)?(-\d+-\d+)?$/.test(n));
  const rank = (n) => (/flash/.test(n) ? 0 : 5) + (/preview|exp/.test(n) ? 1 : 0) - ver(n) * 0.01;
  const list = all.sort((a, b) => rank(a) - rank(b));
  return [...new Set(["gemini-2.5-flash", ...list])];
}

// one-click diagnosis: key valid? which TTS models? free or paid tier?
export async function diagnose(key = keyOf()) {
  if (!key) return { ok: false, text: "Klíč není vložený." };
  const r = await fetch(`${API}/models?pageSize=1`, { headers: { "x-goog-api-key": key } });
  if (!r.ok) { const j = await r.json().catch(() => ({})); return { ok: false, text: "Klíč nefunguje: " + (j.error?.message || r.status) }; }
  MODELS = null; try { sessionStorage.removeItem("offside-gemini-models"); } catch {}
  const tts = await ttsModels(key);
  // a tiny real TTS request tells us the tier: free-tier keys report "free_tier" quota metrics on 429
  const t = await fetch(`${API}/models/${tts[0]}:generateContent`, {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({ contents: [{ parts: [{ text: "Ahoj." }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Puck" } } } } }),
  });
  const j = await t.json().catch(() => ({}));
  const lines = [`Hlasové modely pro tvůj klíč: ${tts.join(", ")}.`];
  if (t.ok) return { ok: true, text: ["✓ Klíč funguje, hlas se namluvil.", ...lines, "Když hlas občas hlásí limit, je klíč nejspíš na bezplatné úrovni — viz tlačítko níž."].join(" ") };
  if (t.status === 429) {
    const q = quotaInfo(j);
    return { ok: false, freeTier: q.freeTier, text: [q.freeTier ? "✗ Limit vyčerpaný — " + BILLING_HELP : `✗ Limit vyčerpaný (${q.perDay ? "denní" : "minutový"}) i na placené úrovni. Zkus to ${q.perDay ? "zítra" : "za minutu"}, nebo si v Google Cloud zvyš kvótu.`, ...lines].join(" ") };
  }
  return { ok: false, text: `✗ Hlas nefunguje (${t.status}): ${j.error?.message || ""}` };
}
