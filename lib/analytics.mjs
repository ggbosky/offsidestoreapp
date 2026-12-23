// Measurement: UTM per episode / platform / hook variant, the funnel views → 3 s → completion → vote/comment → click → order,
// a hook / theme leaderboard and the weekly report. Goal metrics are ORDERS and FOLLOWERS, not likes.
// Input = CSV exported by hand from Instagram/TikTok insights + the shop's order export (or a webhook → same rows).
// Viewer personal data is never stored: rows carry post ids and counts only.
import { scrubPII } from "./qa.mjs?v=1798018699984";

const slug = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const PLATFORMS = { ig: "instagram", tt: "tiktok", fb: "facebook", mc: "manychat", bio: "linkinbio" };

/** tag a shop link: utm_source=platform, utm_medium=social|dm, utm_campaign=ep<N>-<theme>, utm_content=<hookId>-<variant> */
export function utm(url, { platform, episode, theme, hook, variant, medium } = {}) {
  if (!url) return url;
  const u = new URL(url), src = PLATFORMS[platform] || platform;
  if (!src) return u.toString();
  u.searchParams.set("utm_source", src);
  u.searchParams.set("utm_medium", medium || (platform === "mc" ? "dm" : "social"));
  if (episode || theme) u.searchParams.set("utm_campaign", slug(`ep${episode || 0}-${theme || "obecne"}`));
  if (hook) u.searchParams.set("utm_content", slug(`${hook}${variant ? "-" + variant : ""}`));
  return u.toString();
}
export function parseUtm(url) {
  try { const p = new URL(url).searchParams; return { source: p.get("utm_source"), medium: p.get("utm_medium"), campaign: p.get("utm_campaign"), content: p.get("utm_content") }; }
  catch { return {}; }
}

// ── CSV (comma or semicolon, quoted fields, Czech decimal comma) ──
export function parseCSV(text) {
  const t = String(text || "").replace(/^\uFEFF/, ""), first = t.split(/\r?\n/)[0] || "";
  const sep = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ";" : ",";
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"' && t[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; continue; }
    if (c === '"') q = true; else if (c === sep) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && t[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows.filter((r) => r.some((x) => x.trim()));
  if (!head) return [];
  const keys = head.map((h) => slug(h).replace(/-/g, "_"));
  return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? "").trim()])));
}
const num = (v) => { const n = Number(String(v ?? "").replace(/\s/g, "").replace(",", ".").replace(/%$/, "")); return Number.isFinite(n) ? n : 0; };
const pick = (r, ...ks) => { for (const k of ks) if (r[k] !== undefined && r[k] !== "") return r[k]; return ""; };

/** one row per published post. Accepts our own column names and the usual IG/TikTok export names. */
export function normalizePosts(rows) {
  return rows.map((r) => ({
    post: pick(r, "post", "id", "post_id", "permalink", "odkaz"),
    date: pick(r, "date", "datum", "publish_time", "cas_publikace"),
    platform: slug(pick(r, "platform", "platforma") || "ig"),
    episode: num(pick(r, "episode", "dil")),
    theme: pick(r, "theme", "tema"), hook: pick(r, "hook", "hook_id"), variant: pick(r, "variant", "varianta"),
    slot: pick(r, "slot", "cas", "time_slot"),
    views: num(pick(r, "views", "zhlednuti", "plays", "video_views", "prehrani")),
    hold3: num(pick(r, "hold3", "3s", "views_3s", "3s_views", "zhlednuti_3s")),
    completed: num(pick(r, "completed", "dokoukano", "full_views", "completion")),
    comments: num(pick(r, "comments", "komentare")), votes: num(pick(r, "votes", "hlasy")),
    clicks: num(pick(r, "clicks", "kliky", "link_clicks", "profile_link_clicks")),
    follows: num(pick(r, "follows", "followers_gained", "noví_sledujici", "novi_sledujici", "sledujici")),
    orders: num(pick(r, "orders", "objednavky")), revenue: num(pick(r, "revenue", "trzba")),
  }));
}
/** shop order export: rows with an utm_content / utm_campaign (or a landing URL) → orders per hook / episode */
export function ordersByUtm(rows) {
  const out = {};
  for (const r of rows) {
    const u = r.landing_site || r.landing_page || r.utm_url || "";
    const p = u ? parseUtm(u.startsWith("http") ? u : "https://x.cz" + u) : {};
    const key = slug(r.utm_content || p.content || "") || slug(r.utm_campaign || p.campaign || "") || "bez-utm";
    out[key] ||= { orders: 0, revenue: 0 }; out[key].orders++; out[key].revenue += num(r.total || r.celkem || r.total_price);
  }
  return out;
}
export function attachOrders(posts, byUtm) {
  return posts.map((p) => { const k = slug(`${p.hook}${p.variant ? "-" + p.variant : ""}`), o = byUtm[k]; return o ? { ...p, orders: p.orders + o.orders, revenue: p.revenue + o.revenue } : p; });
}

// funnel rates; a rate on fewer than MIN views is not trusted
export const MIN = { views: 300, posts: 3 };
export function funnel(p) {
  const r = (a, b) => (b > 0 ? a / b : 0);
  return { views: p.views, hold3: r(p.hold3, p.views), completion: r(p.completed, p.views), engage: r(p.comments + p.votes, p.views),
    click: r(p.clicks, p.views), order: r(p.orders, p.clicks), follows: p.follows, orders: p.orders };
}
// what we optimise: orders first, then new followers, then the signals that lead there (completion, comments, clicks)
export function score(p) {
  const f = funnel(p);
  return +(p.orders * 100 + p.follows * 10 + f.completion * 30 + f.engage * 200 + f.click * 400 + f.hold3 * 10).toFixed(2);
}

/** leaderboard per hook (or theme): average score, posts, views, orders, follows — `low` when the sample is too small */
export function leaderboard(posts, by = "hook") {
  const g = {};
  for (const p of posts) { const k = p[by] || "?"; (g[k] ||= []).push(p); }
  return Object.entries(g).map(([k, ps]) => {
    const sum = (f) => ps.reduce((a, p) => a + p[f], 0), views = sum("views");
    return { key: k, n: ps.length, views, orders: sum("orders"), follows: sum("follows"), comments: sum("comments"), clicks: sum("clicks"),
      completion: views ? sum("completed") / views : 0, score: +(ps.reduce((a, p) => a + score(p), 0) / ps.length).toFixed(2),
      low: ps.length < MIN.posts || views < MIN.views };
  }).sort((a, b) => b.score - a.score);
}
/** → stats for lib/hookcatalog.mjs pick(): only hooks with enough data count as "measured" */
export function hookStats(posts) {
  return Object.fromEntries(leaderboard(posts, "hook").map((x) => [x.key, { score: x.low ? 0 : x.score, n: x.low ? 0 : x.n }]));
}

/** weekly report (plain text, Czech). Says "málo dat" instead of inventing conclusions from a small sample. */
export function weeklyReport(posts, { from, to } = {}) {
  const inW = posts.filter((p) => (!from || p.date >= from) && (!to || p.date <= to));
  const sum = (f) => inW.reduce((a, p) => a + p[f], 0), views = sum("views");
  const pct = (x) => (x * 100).toFixed(1).replace(".", ",") + " %";
  const L = [`TÝDENNÍ REPORT ${from || ""}${to ? " – " + to : ""}`.trim(), ""];
  L.push(`Příspěvků: ${inW.length} · zhlédnutí: ${views} · noví sledující: ${sum("follows")} · objednávky: ${sum("orders")} · tržba: ${sum("revenue")} Kč`);
  if (views) L.push(`Trychtýř: 3 s ${pct(sum("hold3") / views)} → dokoukáno ${pct(sum("completed") / views)} → koment/hlas ${pct((sum("comments") + sum("votes")) / views)} → klik ${pct(sum("clicks") / views)} → objednávka ${sum("clicks") ? pct(sum("orders") / sum("clicks")) : "—"} z kliků`);
  const low = inW.length < MIN.posts || views < MIN.views;
  if (low) {
    L.push("", `MÁLO DAT: ${inW.length} příspěvků a ${views} zhlédnutí nestačí na závěry (potřeba aspoň ${MIN.posts} příspěvky a ${MIN.views} zhlédnutí).`,
      "Doporučení: drž plán (1 krátký díl denně + 1 hlavní týdně), střídej varianty hooků A/B/C a za týden porovnej znovu.");
    return scrubPII(L.join("\n"));
  }
  const hooks = leaderboard(inW, "hook").filter((x) => !x.low), themes = leaderboard(inW, "theme").filter((x) => !x.low), slots = leaderboard(inW, "slot").filter((x) => x.key !== "?");
  L.push("", "Nejlepší hooky (objednávky, sledující, dokoukání):");
  if (hooks.length) hooks.slice(0, 3).forEach((h, i) => L.push(`${i + 1}. ${h.key} — skóre ${h.score}, ${h.orders} obj., ${h.follows} sled., dokoukáno ${pct(h.completion)} (${h.n}×)`));
  else L.push("— žádný hook zatím nemá dost dat (min. 3 použití a 300 zhlédnutí).");
  const worst = hooks.length > 3 ? hooks[hooks.length - 1] : null;
  if (worst) L.push(`Nejslabší: ${worst.key} (skóre ${worst.score}) → příští týden ho vyměň.`);
  if (themes.length) L.push("", `Nejlepší téma: ${themes[0].key} (skóre ${themes[0].score}).`);
  if (slots.length >= 2) L.push(`Čas publikace: ${slots.map((s) => `${s.key} → skóre ${s.score}${s.low ? " (málo dat)" : ""}`).join(", ")}.`);
  L.push("", "Generátor příští týden upřednostní nejlepší hooky, ale každý díl má i jednu netestovanou variantu.");
  return scrubPII(L.join("\n"));
}
