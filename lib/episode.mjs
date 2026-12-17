// Short 9:16 episode (20–45 s) built on the existing story engine (kasaSpec: world state, A/B vote, kitty, recruits stay as they are).
//   0–2 s    hook from the catalogue (self-explanatory first sentence, picked as variant A/B/C)
//   2–15 s   conflict (the series beats)
//   15–25 s  twist (the last beat before the vote)
//   ~3 s     the real product from the story (catalogue card + "our product" label)
//   0.8 s    silence, then the A/B vote as the very last 3–5 s (the only CTA) → the end flows back into the hook (loop)
import { kasaSpec, STORY_SERIES } from "./templates.mjs?v=1797542524384";
import { CATALOG, pick, hookById, themeOfSeries } from "./hookcatalog.mjs?v=1797542524384";
import { productFor, productCard, DISCLOSURE } from "./products.mjs?v=1797542524384";
import { utm } from "./analytics.mjs?v=1797542524384";
import { speakSec } from "./qa.mjs?v=1797542524384";

export const EP = { min: 20, max: 45, hookMax: 2.0, voteMin: 3, voteMax: 5, hush: 0.8 };
export const SLOTS = { daily: ["12:15", "19:30"], weekly: "neděle 18:30" }; // two test slots; the report says which one wins
const plain = (s) => String(s || "").replace(/\*/g, "").replace(/\s+/g, " ").trim();
const cap1 = (s) => { const t = plain(s).toLowerCase(); return t.charAt(0).toUpperCase() + t.slice(1); };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const same = (a, b) => plain(a).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "") === plain(b).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

export function episodeSpec(kind, base, catalog, opts = {}) {
  const theme = CATALOG.themes[opts.theme] ? opts.theme : themeOfSeries(opts.series) || "hc-offside";
  const T = CATALOG.themes[theme], ep = Number(opts.episode) || 1;
  // 3 hook variants for A/B/C — the chosen one drives this render, the others are stored for the next posts
  const variants = opts.variants?.length ? opts.variants : pick(theme, { stats: opts.stats, recent: opts.recent, seed: opts.seed ?? base.seed });
  const hook = (opts.hookId && hookById(opts.hookId)) || variants.find((v) => v.variant === opts.variant) || variants[0];
  const story = kasaSpec(kind, base, { ...opts, series: T.series, mode: "pribeh" }, catalog);
  const scenes = story.scenes.filter((s) => s.type !== "kpromo").map((s) => ({ ...s }));
  const vote = scenes.find((s) => s.type === "kchoice"), rest = scenes.filter((s) => s !== vote);
  const opener = rest[0] || {};
  // the catalogue hook replaces nothing in the story — it is put in front; a story opener saying the same thing is dropped
  if (ep === 1 && opener.type === "kscene" && same(opener.text, hook.text)) rest.shift();
  const hookScene = { type: "kscene", scene: opener.scene || "zimak", props: opener.props, fans: opener.fans, cast: opener.cast,
    bracelet: opener.bracelet || (story.hero ? { code: story.hero.code, color: story.hero.color } : undefined),
    text: hook.text, say: hook.say, hookId: hook.id, noCaption: true, dur: clamp(speakSec(hook.say) + 0.15, 1.4, EP.hookMax) };
  // conflict scenes get the time their line needs; the last one before the vote is the twist
  for (const s of rest) { if (s.type === "kscene") delete s.noCaption; }
  const twist = rest[rest.length - 1]; if (twist) { twist.twist = true; twist.dur = clamp((twist.dur || 2.4) + 0.6, 2.4, 4.2); }
  // product from the story (real catalogue item; club bracelets rotate per episode → never one club only)
  const item = productFor(T.product, catalog, { episode: ep });
  const track = (platform) => ({ platform, episode: ep, theme, hook: hook.id, variant: hook.variant });
  const card = item ? productCard(item, track("ig")) : null;
  const prod = card && { type: "eprod", item: card.id, card: (({ link, ...c }) => c)(card), disclosure: DISCLOSURE.short,
    text: card.type === "konfigurator" ? "NÁRAMEK Z PŘÍBĚHU *EXISTUJE*" : `NÁRAMEK *${String(card.short || card.code).toUpperCase()}* EXISTUJE`,
    sub: card.type === "konfigurator" ? "Tkaničky z bruslí, nápis podle tebe." : "Tkaničky z bruslí v barvách klubu.",
    say: card.type === "konfigurator" ? "Mimochodem, tenhle náramek existuje doopravdy. S nápisem podle tebe." : `Mimochodem, náramek ${card.short || ""} existuje doopravdy.`.replace(/\s+/g, " "),
    dur: 3.2, noCaption: true };
  const q = cap1(vote?.text || "Co dál?");
  const voteScene = vote && { ...vote, own: true, hush: EP.hush, say: `${q} Napiš A, nebo B.`, dur: clamp(speakSec(`${q} Napiš A, nebo B.`) + 1.6, 3.6, EP.voteMax), loop: true };
  const out = [hookScene, ...rest, ...(prod ? [prod] : []), ...(voteScene ? [voteScene] : [])];
  // keep 20–45 s: stretch scenes a little when short, trim conflict beats when long (never the hook, product or vote)
  let total = out.reduce((a, s) => a + (s.dur || 2), 0);
  if (total < EP.min) { const mid = out.slice(1, -2), add = (EP.min + 0.5 - total) / Math.max(1, mid.length); for (const s of mid) s.dur = +((s.dur || 2) + add).toFixed(2); }
  while (out.reduce((a, s) => a + (s.dur || 2), 0) > EP.max && out.length > 5) out.splice(out.length - 4, 1);
  for (const s of out) s.dur = +(s.dur || 2).toFixed(2);
  total = +out.reduce((a, s) => a + s.dur, 0).toFixed(2);
  const platforms = { ig: postText("ig", hook, vote, T, card, story), tt: postText("tt", hook, vote, T, card, story) };
  return { ...story, scenes: out, keyword: null, karaoke: true, loop: true, cuts: "hard",
    ep: { theme, themeName: T.name, series: T.series, episode: ep, hook: { id: hook.id, variant: hook.variant, text: hook.text, say: hook.say, visual: hook.visual, formula: hook.formula },
      variants: variants.map((v) => ({ id: v.id, variant: v.variant, text: v.text, say: v.say, formula: v.formula })),
      product: card, links: card ? { ig: utm(card.url, track("ig")), tt: utm(card.url, track("tt")), dm: utm(card.url, track("mc")), bio: utm(card.url, track("bio")) } : {},
      platforms, total, slots: SLOTS, cover: { at: 1.0, text: hook.text } } };
}

// caption per platform: line 1 = hook, line 2 = the vote question, the shop link once, the disclosure, 3–5 hashtags. No em dashes.
export function postText(platform, hook, vote, T, card, story) {
  const q = vote ? `${cap1(vote.text)} A) ${plain(vote.a?.text)}, nebo B) ${plain(vote.b?.text)}? Napiš do komentů.` : "Co dál? Napiš A, nebo B.";
  const h1 = cap1(hook.text).replace(/[.]$/, "") + (/[?!.]$/.test(plain(hook.text)) ? "" : ".");
  let premise = plain(story?.kasa?.premise || STORY_SERIES[T.series]?.premise || "").split(/(?<=[.!?])\s|;\s?/)[0].replace(/[;,]$/, "");
  if (premise && !/[.!?]$/.test(premise)) premise += ".";
  const tags = platform === "tt" ? ["#hokej", "#ceskyhokej", "#offsidestore", "#hokejtiktok"] : ["#hokej", "#ceskyhokej", "#offsidestore", "#hokejovyfanousek", "#hokejovynaramek"];
  const lines = [h1, q, "", premise, "Pokračování podle vašich hlasů.", "",
    card ? `${card.type === "konfigurator" ? "Náramek s vlastním nápisem" : card.name} najdeš přes odkaz v profilu.` : "", DISCLOSURE.caption];
  const text = lines.filter((l, i, a) => l !== "" || (a[i - 1] !== "" && i)).join("\n").replace(/\s?[—–]\s?/g, ", ").trim();
  return { text, hashtags: tags, first2: [h1, q] };
}

/** QA of one episode (+ its captions). → list of problems; empty = ready for a human to approve and post. */
import { lint, hasPII } from "./qa.mjs?v=1797542524384";
import { orderable, checkClaims } from "./products.mjs?v=1797542524384";
const CTA = ["cta", "kpromo", "kchoice", "gshare", "vcta", "tcta", "qend"];
export function checkEpisode(spec, catalog = []) {
  const P = [], sc = spec.scenes || [], first = sc[0] || {}, last = sc[sc.length - 1] || {};
  const total = sc.reduce((a, s) => a + (s.dur || 2), 0);
  if ((first.dur || 2) > EP.hookMax + 1e-9) P.push(`hook trvá ${first.dur} s (max ${EP.hookMax} s)`);
  if (speakSec(first.say) > EP.hookMax + 0.05) P.push(`mluvený hook je delší než ${EP.hookMax} s`);
  if (total < EP.min || total > EP.max) P.push(`délka ${total.toFixed(1)} s mimo ${EP.min}–${EP.max} s`);
  if (last.type !== "kchoice") P.push("poslední scéna není hlasování A/B");
  else { if (last.dur < EP.voteMin || last.dur > EP.voteMax) P.push(`hlasování trvá ${last.dur} s (má ${EP.voteMin}–${EP.voteMax} s)`); if (!(last.hush >= 0.5)) P.push("před hlasováním chybí ticho"); }
  const ctas = sc.filter((s) => CTA.includes(s.type)); if (ctas.length !== 1) P.push(`výzev (CTA) je ${ctas.length}, má být právě 1`);
  const prod = sc.find((s) => s.type === "eprod");
  if (!prod) P.push("v příběhu chybí skutečný produkt");
  else {
    if (!prod.disclosure) P.push("produktová scéna nemá označení „náš produkt“");
    const it = orderable(catalog).find((i) => i.id === prod.item);
    if (!it) P.push(`produkt ${prod.item} není v katalogu nebo nejde objednat`);
    else if (prod.card?.price !== it.price) P.push(`cena ve videu (${prod.card?.price}) nesedí s e-shopem (${it.price})`);
  }
  const texts = sc.flatMap((s) => [s.text, s.sub, s.say]).filter(Boolean).join("\n");
  for (const x of lint(texts)) P.push(`video: zakázaná fráze „${x.phrase}“ (${x.why})`);
  for (const x of checkClaims(texts, catalog)) P.push("video: " + x);
  for (const [pf, c] of Object.entries(spec.ep?.platforms || {})) {
    const t = c.text || "";
    if ((t.match(/odkaz/gi) || []).length !== 1) P.push(`${pf}: odkaz na e-shop má být v popisku právě jednou`);
    if (!/Obchodní sdělení/.test(t)) P.push(`${pf}: chybí označení obchodního sdělení`);
    if (/[—]/.test(t)) P.push(`${pf}: popisek obsahuje dlouhou pomlčku`);
    if (c.hashtags.length < 3 || c.hashtags.length > 5) P.push(`${pf}: hashtagů má být 3–5`);
    if (hasPII(t)) P.push(`${pf}: popisek obsahuje osobní údaje`);
    for (const x of lint(t)) P.push(`${pf}: zakázaná fráze „${x.phrase}“`);
    for (const x of checkClaims(t, catalog)) P.push(`${pf}: ${x}`);
    const [l1, l2] = t.split("\n");
    if (!l1 || !l2 || !/\?/.test(l2)) P.push(`${pf}: první dva řádky musí být hook + otázka`);
  }
  return P;
}

/** switch the episode to hook variant A/B/C without touching the story: first scene, captions, UTM links and the DM flow follow */
export function switchHook(spec, letter, catalog = []) {
  const v = spec.ep?.variants?.find((x) => x.variant === letter); if (!v) return spec;
  const h = { ...hookById(v.id), variant: letter }, T = CATALOG.themes[spec.ep.theme], ep = spec.ep.episode;
  const s = structuredClone(spec), first = s.scenes[0];
  Object.assign(first, { text: h.text, say: h.say, hookId: h.id, dur: +clamp(speakSec(h.say) + 0.15, 1.4, EP.hookMax).toFixed(2) });
  s.ep.hook = { id: h.id, variant: letter, text: h.text, say: h.say, visual: h.visual, formula: h.formula };
  const tr = (platform) => ({ platform, episode: ep, theme: s.ep.theme, hook: h.id, variant: letter });
  const card = s.ep.product;
  if (card) { s.ep.links = { ig: utm(card.url, tr("ig")), tt: utm(card.url, tr("tt")), dm: utm(card.url, tr("mc")), bio: utm(card.url, tr("bio")) }; card.link = s.ep.links.ig; }
  const vote = s.scenes.find((x) => x.type === "kchoice");
  s.ep.platforms = { ig: postText("ig", h, vote, T, card, s), tt: postText("tt", h, vote, T, card, s) };
  s.ep.cover = { ...s.ep.cover, text: h.text };
  s.ep.total = +s.scenes.reduce((a, x) => a + (x.dur || 2), 0).toFixed(2);
  return s;
}
