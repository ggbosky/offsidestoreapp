// Gemini text helper for the studio tools (hooks, captions, bio, comment replies).
// Uses the same key as the voice (Nastavení → localStorage). Without a key the tools fall back to rule-based text.
export const aiKey = () => { try { return localStorage.getItem("offside-gemini-key") || ""; } catch { return ""; } };
export const hasAI = () => !!aiKey();
export const BRAND = `Jsi social media manažer českého e-shopu Offside Store (offsidestore.cz): ručně pletené náramky z originálních
hokejových tkaniček v barvách klubů (Extraliga + Slovan, Trenčín), 290 Kč, 3 znaky v ceně, každý další 12 Kč (max 12),
univerzální velikost 16–21 cm (posuvný uzel), vydrží vodu, vrácení do 30 dnů, slevový kód OFFSIDE15 = −15 % (zadává se v košíku).
Na profilu děláme i kvízy „Uhodni hráče“. Piš česky, vždy tykej, krátce, lidsky, s 1–3 emoji. Nevymýšlej akce, ceny ani fakta.`;

export async function ai(prompt, { json = false, temperature = 0.9 } = {}) {
  const key = aiKey();
  if (!key) throw new Error("Pro AI vlož Gemini klíč v Nastavení");
  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent", {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({ contents: [{ parts: [{ text: `${BRAND}\n\n${prompt}` }] }],
      generationConfig: { temperature, ...(json ? { responseMimeType: "application/json" } : {}) } }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error("Gemini: " + (j.error?.message || r.status));
  const t = j.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("").trim();
  if (!t) throw new Error("Gemini nevrátil text");
  return json ? JSON.parse(t.replace(/^```json\s*|```$/g, "")) : t;
}
