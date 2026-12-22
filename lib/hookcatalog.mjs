// Hook catalogue: 8 themes (= story series) × 12+ hooks. Source of truth: data/hooks.json (schema data/hooks.schema.json).
// validate() checks the schema + the on-screen / spoken limits + banned phrases; pick() returns 3 hook variants (A/B/C)
// for one episode: the best performer, the runner-up and one not-yet-tested hook (so we keep learning), never one used lately.
import DATA from "./hooks-data.mjs?v=1797933306758";
import { lint, words, letters } from "./qa.mjs?v=1797933306758";

export const CATALOG = DATA;
import { FAMILY_IDS } from "./hookformulas.mjs?v=1797933306758";
// the original story formulas + the 8 hook families (hookformulas.mjs); FAMILY_OF maps every formula onto a family
export const FORMULAS = ["absurdni-cena", "problem-hned", "otazka-pro-divaka", "konkretni-cislo", "postava", "ty-rozhodujes", "tajemstvi", "plan", "zvrat-predem", "konflikt", ...FAMILY_IDS];
export const FAMILY_OF = { "absurdni-cena": "zvedavost", "problem-hned": "riziko", "otazka-pro-divaka": "pro-tve-lidi", "konkretni-cislo": "framework", postava: "pribeh",
  "ty-rozhodujes": "pro-tve-lidi", tajemstvi: "zvedavost", plan: "framework", "zvrat-predem": "zvedavost", konflikt: "kontroverze", ...Object.fromEntries(FAMILY_IDS.map((f) => [f, f])) };
export const PRODUCTS = ["naramek", "konfigurator", "ksiltovka", "kulich"];
export const LIMITS = { textWords: 8, sayLetters: 32, minPerTheme: 12, minThemes: 8 };

/** → list of human-readable problems (empty = valid) */
export function validate(cat = DATA) {
  const err = [], ids = new Set(), texts = new Set();
  if (!cat || typeof cat !== "object") return ["katalog není objekt"];
  if (!Number.isInteger(cat.version) || cat.version < 1) err.push("version musí být celé číslo ≥ 1");
  const themes = cat.themes || {};
  if (Object.keys(themes).length < LIMITS.minThemes) err.push(`málo témat (${Object.keys(themes).length} < ${LIMITS.minThemes})`);
  for (const [k, t] of Object.entries(themes)) {
    if (!t?.name || !t?.series) err.push(`téma ${k}: chybí name/series`);
    if (!PRODUCTS.includes(t?.product)) err.push(`téma ${k}: neznámý produkt ${t?.product}`);
  }
  if (!Array.isArray(cat.hooks)) return [...err, "hooks musí být pole"];
  const per = {};
  const KEYS = ["id", "theme", "formula", "text", "say", "visual", "product"];
  for (const h of cat.hooks) {
    const at = `hook ${h?.id || "?"}`;
    for (const k of KEYS) if (typeof h?.[k] !== "string" || !h[k].trim()) err.push(`${at}: chybí ${k}`);
    for (const k of Object.keys(h || {})) if (!KEYS.includes(k)) err.push(`${at}: neznámé pole ${k}`);
    if (!/^[a-z0-9-]+-\d{2}$/.test(h?.id || "")) err.push(`${at}: id musí být „tema-NN“`);
    if (ids.has(h?.id)) err.push(`${at}: duplicitní id`); ids.add(h?.id);
    const norm = String(h?.text || "").replace(/\*/g, "").toLowerCase();
    if (texts.has(norm)) err.push(`${at}: duplicitní text`); texts.add(norm);
    if (!themes[h?.theme]) err.push(`${at}: neznámé téma ${h?.theme}`);
    if (!FORMULAS.includes(h?.formula)) err.push(`${at}: neznámý vzorec ${h?.formula}`);
    if (!PRODUCTS.includes(h?.product)) err.push(`${at}: neznámý produkt ${h?.product}`);
    if (words(h?.text) > LIMITS.textWords) err.push(`${at}: text v obraze má ${words(h.text)} slov (max ${LIMITS.textWords})`);
    if (!/\*[^*]+\*/.test(h?.text || "")) err.push(`${at}: text nemá zvýrazněné *slovo*`);
    if (letters(h?.say) > LIMITS.sayLetters) err.push(`${at}: mluvený hook je delší než ~2 s (${letters(h.say)} písmen, max ${LIMITS.sayLetters})`);
    if (String(h?.visual || "").length < 10) err.push(`${at}: chybí popis vizuálu prvních 20 snímků`);
    for (const x of lint(`${h?.text} ${h?.say}`)) err.push(`${at}: zakázaná fráze „${x.phrase}“ (${x.why})`);
    if (/(sleva|kod|kč|kc\b|%|objednej|kup)/i.test(`${h?.text} ${h?.say}`.normalize("NFKD").replace(/[\u0300-\u036f]/g, ""))) err.push(`${at}: první vteřina nesmí být reklama`);
    per[h?.theme] = (per[h?.theme] || 0) + 1;
  }
  for (const k of Object.keys(themes)) if ((per[k] || 0) < LIMITS.minPerTheme) err.push(`téma ${k}: jen ${per[k] || 0} hooků (min ${LIMITS.minPerTheme})`);
  return err;
}

export const themes = () => Object.keys(DATA.themes);
export const hooksOf = (theme) => DATA.hooks.filter((h) => h.theme === theme);
export const hookById = (id) => DATA.hooks.find((h) => h.id === id) || null;
export const themeOfSeries = (series) => Object.keys(DATA.themes).find((k) => DATA.themes[k].series === series) || null;

/**
 * 3 hook variants for one episode.
 * stats: { [hookId]: { score, n } } from lib/analytics.mjs (score = orders/followers-weighted, n = posts measured)
 * recent: hook ids used in the last posts (never repeated)
 */
export function pick(theme, { stats = {}, recent = [], n = 3, seed = Date.now() } = {}) {
  let s = seed >>> 0 || 1; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const pool = hooksOf(theme).filter((h) => !recent.includes(h.id));
  const all = pool.length >= n ? pool : hooksOf(theme);
  const tested = all.filter((h) => (stats[h.id]?.n || 0) > 0).sort((a, b) => stats[b.id].score - stats[a.id].score);
  const fresh = all.filter((h) => !(stats[h.id]?.n > 0)).map((h) => [rnd(), h]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const out = [];
  // A/B/C always test different hook families (kontroverze vs. zvědavost vs. riziko…), not three takes on one idea
  const fam = (h) => FAMILY_OF[h.formula] || h.formula;
  const add = (h) => { if (h && !out.includes(h) && !out.some((o) => fam(o) === fam(h) && all.length > n * 2)) out.push(h); };
  add(tested[0]); add(tested[1]);       // exploit: the two best measured hooks
  for (const h of fresh) { if (out.length >= n) break; add(h); } // explore: at least one untested
  for (const h of [...tested, ...fresh, ...all]) { if (out.length >= n) break; if (!out.includes(h)) out.push(h); }
  return out.slice(0, n).map((h, i) => ({ ...h, family: fam(h), variant: "ABC"[i] || String(i + 1) }));
}
