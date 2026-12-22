// "Nástroje" tab — the content team in a box:
//   Reel builder · Carousel builder · Popisek & hashtagy · Bio & profil · Odpovědi na komentáře
// Rule-based out of the box; with a Gemini key (Nastavení) every tool also has an ✨ AI button.
import { buildSpec, valkaCount } from "./lib/templates.mjs?v=1797933306758";
import { tryonTool } from "./tryon.js?v=1797933306758";
import { caption } from "./lib/captions.mjs?v=1797933306758";
import { HOOKS, COVERS, GOALS, GOAL_FOR, ANGLES, HOOK_RULES, keywordCta } from "./lib/hooks.mjs?v=1797933306758";
import { ai, hasAI } from "./ai.js?v=1797933306758";
import { parseCSV, normalizePosts, ordersByUtm, attachOrders, leaderboard, weeklyReport, funnel } from "./lib/analytics.mjs?v=1797933306758";
import { weekPlan } from "./lib/publish.mjs?v=1797933306758";
import { HOOK_FAMILIES, FAMILY_EXAMPLES, LIST_BLUEPRINT } from "./lib/hookformulas.mjs?v=1797933306758";
import { FAMILY_OF, hookById } from "./lib/hookcatalog.mjs?v=1797933306758";

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const norm = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
const copy = (t, ctx) => { navigator.clipboard.writeText(t); ctx.toast("Zkopírováno"); };
const plain = (s) => String(s || "").replace(/\*/g, "");
const SHOP = "https://offsidestore.cz";

let X; // context from app.js: { api, meta, cat, list, create, open, toast, busy }

export function initTools(ctx) {
  X = ctx;
  document.querySelectorAll("#toolNav button").forEach((b) => b.onclick = () => show(b.dataset.tool));
  show("reel");
}
export function refreshTools() { const cur = $("#toolNav button.on")?.dataset.tool; if (cur) show(cur); }

function show(tool) {
  document.querySelectorAll("#toolNav button").forEach((b) => b.classList.toggle("on", b.dataset.tool === tool));
  ({ reel: reelBuilder, carousel: carouselBuilder, caption: captionTool, bio: bioTool, comments: commentTool, growth: growthTool, hooky: hooksTool, tryon: () => tryonTool(X) })[tool]();
}
const aiBtn = (id, label = "✨ Navrhnout s AI") => `<button class="pill small" id="${id}" ${hasAI() ? "" : `title="Vlož Gemini klíč v Nastavení"`}>${label}${hasAI() ? "" : " 🔒"}</button>`;

/* ───────── Reel builder ───────── */
const R = { goal: "", template: "uhodni-hrace", player: "", items: [], hook: 0, custom: null, aiHooks: [], plan: "", voice: true, kw: "KLUB" };
function reelBuilder() {
  const T = X.meta().reels, goal = R.goal || GOAL_FOR[R.template] || "nakup";
  const hooks = [...(HOOKS[R.template] || []), ...R.aiHooks];
  const spec = buildSpec("reel", R.template, X.cat(), { seed: 7, player: R.player || Object.keys(X.meta().players)[0], items: R.items });
  const hook = R.custom || hooks[R.hook] || hooks[0];
  if (hook) Object.assign(spec.scenes[0], { text: hook.text, say: hook.say });
  const cta = spec.scenes.find((s) => s.type === "cta");
  if (cta) { if (goal === "dm") Object.assign(cta, keywordCta(R.kw)); else cta.say = GOALS[goal].say; }
  const total = spec.scenes.reduce((a, s) => a + (s.dur || 2), 0);
  $("#toolBody").innerHTML = `
    <div class="tHead"><h2>🎬 Reel builder</h2><p class="muted">Formát → hook → výzva. Vpravo vidíš celý scénář: co je na obrazovce a co říká hlas.</p></div>
    <div class="tGrid">
      <div class="tCol">
        <h4>1 · Cíl videa</h4>
        <div class="chips">${Object.entries(GOALS).map(([k, g]) => `<button data-goal="${k}" class="${goal === k ? "on" : ""}">${g.name}</button>`).join("")}</div>
        ${goal === "dm" ? `<div class="row"><label class="small">Klíčové slovo <input id="rbKw" value="${esc(R.kw)}" style="width:140px"></label><span class="muted small">Krátké, snadno napsatelné. Kdo ho napíše, dostane od tebe odkaz + kód do DM (připraví Komentáře).</span></div>` : ""}
        <h4>2 · Formát</h4>
        <div class="opts">${Object.entries(T).map(([k, v]) => `<button data-t="${k}" class="${R.template === k ? "on" : ""}">${esc(v.name)}<small>${esc(v.desc)}</small></button>`).join("")}</div>
        ${R.template === "uhodni-hrace" ? `<h4>3 · Hráč</h4><select id="rbPlayer"><option value="">🎲 náhodný nepoužitý</option>${Object.entries(X.meta().players).map(([k, p]) => `<option value="${k}" ${R.player === k ? "selected" : ""}>${esc(p.name)} #${p.num}</option>`).join("")}<option value="custom" ${R.player === "custom" ? "selected" : ""}>✏️ vlastní hráč</option></select>`
          : `<h4>3 · Kluby <span class="muted small">(nepovinné)</span></h4><div class="chips">${X.cat().filter((c) => c.type === "naramek").map((c) => `<button data-club="${c.id}" class="${R.items.includes(c.id) ? "on" : ""}">${esc(c.code)}</button>`).join("")}</div>`}
        <h4>4 · Hook <span class="muted small">(první 2 s rozhodnou, jestli divák zůstane)</span></h4>
        <div class="hooks">${hooks.map((h, i) => `<label class="hk ${!R.custom && R.hook === i ? "on" : ""}"><input type="radio" name="hk" value="${i}" ${!R.custom && R.hook === i ? "checked" : ""}><b>${esc(plain(h.text))}</b><small>🎙 ${esc(h.say)}${h.angle ? ` · <i>${esc(h.angle)}</i>` : ""}</small></label>`).join("")}</div>
        <div class="row">${aiBtn("rbAi", "✨ 5 nových hooků (AI)")}<input id="rbCustom" placeholder="…nebo napiš vlastní hook" value="${esc(R.custom?.text || "")}"></div>
        <h4>5 · Zveřejnění</h4>
        <div class="row"><input type="date" id="rbPlan" value="${R.plan}" style="width:auto"><label class="chk"><input type="checkbox" id="rbVoice" ${R.voice ? "checked" : ""}> rovnou namluvit (Gemini)</label></div>
        <button class="pill red big" id="rbGo">Vytvořit reel</button>
      </div>
      <div class="tCol script2">
        <h4>Scénář · ${spec.scenes.length} scén · ~${total.toFixed(0)} s</h4>
        ${spec.scenes.map((s, i) => `<div class="sc"><span class="n">${i + 1}</span><div><b>${esc(plain(s.text))}</b>${s.sub ? `<small>${esc(plain(s.sub))}</small>` : ""}<i>🎙 ${esc(s.say || "—")}</i></div><span class="d">${s.dur || 2}s</span></div>`).join("")}
        <p class="muted small">Tip: hook do 6 slov, každá scéna do 4 s, konec s jasnou výzvou. Po vytvoření uvidíš v editoru „Kontrolu reelu“.</p>
      </div>
    </div>`;
  const B = $("#toolBody");
  B.querySelectorAll("[data-goal]").forEach((b) => b.onclick = () => { R.goal = b.dataset.goal; reelBuilder(); });
  B.querySelectorAll("[data-t]").forEach((b) => b.onclick = () => { R.template = b.dataset.t; R.hook = 0; R.custom = null; R.aiHooks = []; R.goal = ""; reelBuilder(); });
  B.querySelectorAll("[data-club]").forEach((b) => b.onclick = () => { const i = R.items.indexOf(b.dataset.club); i >= 0 ? R.items.splice(i, 1) : R.items.push(b.dataset.club); reelBuilder(); });
  $("#rbPlayer")?.addEventListener("change", (e) => { R.player = e.target.value; reelBuilder(); });
  B.querySelectorAll("[name=hk]").forEach((r) => r.onchange = () => { R.hook = +r.value; R.custom = null; reelBuilder(); });
  $("#rbCustom").onchange = (e) => { const t = e.target.value.trim(); R.custom = t ? { text: t.toUpperCase(), say: t } : null; reelBuilder(); };
  $("#rbPlan").onchange = (e) => (R.plan = e.target.value);
  $("#rbKw")?.addEventListener("change", (e) => { R.kw = e.target.value.trim().toUpperCase().replace(/[^A-ZÁ-Ž0-9]/g, "") || "KLUB"; reelBuilder(); });
  $("#rbVoice").onchange = (e) => (R.voice = e.target.checked);
  $("#rbAi").onclick = () => X.busy($("#rbAi"), async () => {
    const j = await ai(`Navrhni 5 různých hooků (první věta reelu) pro formát „${T[R.template].name}“ (${T[R.template].desc}). Cíl videa: ${GOALS[goal].name}.
Každý hook: max 6 slov na obrazovce VELKÝMI PÍSMENY, jedno klíčové slovo obal hvězdičkami *takto* (zvýrazní se červeně), a „say“ = jak to přirozeně řekne hlas (max 10 slov).
Každý hook z jiného úhlu: ${ANGLES.join("; ")}. Mluv k divákovi (ty / tvůj klub), žádná vata na začátku, první slovo je podmět.
Hook musí projít: ${HOOK_RULES.join("; ")}. Žádná vymyšlená čísla ani statistiky.
Vrať JSON [{"text":"...","say":"...","angle":"..."}] seřazené od toho, který bys testoval první.`, { json: true });
    R.aiHooks = (Array.isArray(j) ? j : j.hooks || []).filter((h) => h.text && h.say).slice(0, 5);
    R.hook = (HOOKS[R.template] || []).length; R.custom = null; reelBuilder();
  });
  $("#rbGo").onclick = () => X.busy($("#rbGo"), async () => {
    let p = await X.create({ kind: "reel", template: R.template, player: R.player, items: R.items }, R.plan);
    const sc = p.spec.scenes; if (hook) Object.assign(sc[0], { text: hook.text, say: hook.say });
    const c = sc.find((s) => s.type === "cta");
    if (c) { if (goal === "dm") { Object.assign(c, keywordCta(R.kw)); p.spec.keyword = R.kw; } else c.say = GOALS[goal].say; }
    const capFix = goal === "dm" ? { caption: caption(p.spec, X.cat()) } : {};
    p = await X.api("/api/projects/" + p.id, { method: "PUT", body: { spec: p.spec, ...capFix } });
    if (R.voice && hasAI()) { X.toast("Namlouvám…"); try { p = await X.api(`/api/projects/${p.id}/voice/tts`, { method: "POST" }); } catch (e) { X.toast("Hlas: " + e.message); } }
    X.open(p.id); X.toast("Reel je připravený 🎬");
  });
}

/* ───────── Carousel builder ───────── */
const C = { template: "uhodni-hrace", goal: "", cover: 0, player: "", plan: "" };
function carouselBuilder() {
  const T = X.meta().carousels, goal = C.goal || GOAL_FOR[C.template] || "nakup", covers = COVERS[C.template] || [];
  const spec = buildSpec("carousel", C.template, X.cat(), { seed: 7, player: C.player || Object.keys(X.meta().players)[0] });
  if (covers[C.cover]) spec.slides[0].text = covers[C.cover];
  const last = spec.slides[spec.slides.length - 1]; if (last.bubble !== undefined) last.bubble = goal === "dm" ? keywordCta(R.kw).bubble : GOALS[goal].bubble;
  $("#toolBody").innerHTML = `
    <div class="tHead"><h2>🖼 Carousel builder</h2><p class="muted">Obálka zastaví scroll, každý slide drží jednu myšlenku, poslední slide říká, co má divák udělat.</p></div>
    <div class="tGrid">
      <div class="tCol">
        <h4>1 · Cíl</h4><div class="chips">${Object.entries(GOALS).map(([k, g]) => `<button data-goal="${k}" class="${goal === k ? "on" : ""}">${g.name}</button>`).join("")}</div>
        <h4>2 · Formát</h4><div class="opts">${Object.entries(T).map(([k, v]) => `<button data-t="${k}" class="${C.template === k ? "on" : ""}">${esc(v.name)}<small>${esc(v.desc)}</small></button>`).join("")}</div>
        ${C.template === "uhodni-hrace" ? `<h4>3 · Hráč</h4><select id="cbPlayer"><option value="">🎲 náhodný nepoužitý</option>${Object.entries(X.meta().players).map(([k, p]) => `<option value="${k}" ${C.player === k ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select>` : ""}
        <h4>${C.template === "uhodni-hrace" ? 4 : 3} · Obálka</h4>
        <div class="hooks">${covers.map((c, i) => `<label class="hk ${C.cover === i ? "on" : ""}"><input type="radio" name="cv" value="${i}" ${C.cover === i ? "checked" : ""}><b>${esc(plain(c))}</b></label>`).join("")}</div>
        <h4>Zveřejnění</h4><input type="date" id="cbPlan" value="${C.plan}" style="width:auto">
        <button class="pill red big" id="cbGo">Vytvořit carousel</button>
      </div>
      <div class="tCol script2"><h4>Slidy · ${spec.slides.length}</h4>
        ${spec.slides.map((s, i) => `<div class="sc"><span class="n">${i + 1}</span><div><b>${esc(plain(s.text || ({ grid: "Mřížka klubů", code: "Slevový kód" })[s.type] || s.type))}</b>${s.sub ? `<small>${esc(plain(s.sub))}</small>` : ""}${s.bubble ? `<i>💬 ${esc(s.bubble)}</i>` : ""}</div></div>`).join("")}
        <p class="muted small">Pravidla: obálka do 8 slov, na každém slidu jedna myšlenka (když potřebuje 3 řádky, jsou to 2 slidy), předposlední slide = shrnutí, které si lidi uloží, poslední = jedna výzva.</p></div>
    </div>`;
  const B = $("#toolBody");
  B.querySelectorAll("[data-goal]").forEach((b) => b.onclick = () => { C.goal = b.dataset.goal; carouselBuilder(); });
  B.querySelectorAll("[data-t]").forEach((b) => b.onclick = () => { C.template = b.dataset.t; C.cover = 0; C.goal = ""; carouselBuilder(); });
  $("#cbPlayer")?.addEventListener("change", (e) => { C.player = e.target.value; carouselBuilder(); });
  B.querySelectorAll("[name=cv]").forEach((r) => r.onchange = () => { C.cover = +r.value; carouselBuilder(); });
  $("#cbPlan").onchange = (e) => (C.plan = e.target.value);
  $("#cbGo").onclick = () => X.busy($("#cbGo"), async () => {
    let p = await X.create({ kind: "carousel", template: C.template, player: C.player }, C.plan);
    if (covers[C.cover]) p.spec.slides[0].text = covers[C.cover];
    const l = p.spec.slides[p.spec.slides.length - 1]; if (l.bubble !== undefined) l.bubble = goal === "dm" ? keywordCta(R.kw).bubble : GOALS[goal].bubble;
    if (goal === "dm") p.spec.keyword = R.kw;
    p = await X.api("/api/projects/" + p.id, { method: "PUT", body: { spec: p.spec, ...(goal === "dm" ? { caption: caption(p.spec, X.cat()) } : {}) } });
    X.open(p.id); X.toast("Carousel je připravený 🖼");
  });
}

/* ───────── Popisek & hashtagy ───────── */
let CAPSEL = "", CAPV = [];
async function captionTool() {
  const list = X.list();
  if (!CAPSEL || !list.find((p) => p.id === CAPSEL)) CAPSEL = list[0]?.id || "";
  $("#toolBody").innerHTML = `<div class="tHead"><h2>✍️ Popisek, hashtagy a první komentář</h2><p class="muted">Háček na první řádek, hodnota, otázka do komentářů, výzva. Max. 5 hashtagů (limit Instagramu). První komentář napiš hned po zveřejnění.</p></div>
    ${list.length ? `<div class="row"><select id="cpSel" style="width:auto">${list.map((p) => `<option value="${p.id}" ${p.id === CAPSEL ? "selected" : ""}>${esc(p.title)}</option>`).join("")}</select>
      <button class="pill small" id="cpMore">↻ 3 další varianty</button>${aiBtn("cpAi", "✨ 3 varianty s AI")}</div><div id="cpOut" class="variants"><p class="muted">Načítám…</p></div>`
      : `<p class="muted">Nejdřív vytvoř reel nebo carousel.</p>`}`;
  if (!list.length) return;
  const proj = await X.api("/api/projects/" + CAPSEL);
  const gen = (k) => caption(proj.spec, X.cat(), (proj.spec.seed || 1) + k * 101 + Math.floor(Math.random() * 1e6));
  CAPV = [gen(1), gen(2), gen(3)];
  const draw = () => {
    $("#cpOut").innerHTML = CAPV.map((v, i) => `<div class="var"><div class="vHead"><b>Varianta ${i + 1}</b><span>
      <button class="pill small" data-cp="${i}">Kopírovat popisek</button><button class="pill small" data-cc="${i}">Kopírovat komentář</button><button class="pill small red" data-use="${i}">Uložit do projektu</button></span></div>
      <pre>${esc(v.text)}\n\n${esc(v.hashtags.join(" "))}</pre><p class="muted small">💬 První komentář: ${esc(v.comment)}</p>${v.alt ? `<p class="muted small">🦯 Alt text: ${esc(v.alt)}</p>` : ""}</div>`).join("");
    $("#cpOut").querySelectorAll("[data-cp]").forEach((b) => b.onclick = () => copy(`${CAPV[b.dataset.cp].text}\n\n${CAPV[b.dataset.cp].hashtags.join(" ")}`, X));
    $("#cpOut").querySelectorAll("[data-cc]").forEach((b) => b.onclick = () => copy(CAPV[b.dataset.cc].comment, X));
    $("#cpOut").querySelectorAll("[data-use]").forEach((b) => b.onclick = () => X.busy(b, async () => {
      await X.api("/api/projects/" + CAPSEL, { method: "PUT", body: { caption: { ...proj.caption, ...CAPV[b.dataset.use] } } }); X.toast("Uloženo do projektu");
    }));
  };
  draw();
  $("#cpSel").onchange = (e) => { CAPSEL = e.target.value; captionTool(); };
  $("#cpMore").onclick = () => { CAPV = [gen(4), gen(5), gen(6)]; draw(); };
  $("#cpAi").onclick = () => X.busy($("#cpAi"), async () => {
    const said = (proj.spec.scenes || proj.spec.slides).map((x) => plain(x.say || x.text)).filter(Boolean).join(" / ");
    const j = await ai(`Napiš 3 různé Instagram popisky k ${proj.kind === "reel" ? "reelu" : "carouselu"} „${proj.title}“. Obsah: ${said}.
Každý: první řádek je druhý hook (jediný, co je vidět před „…více“, max 8 slov, jinými slovy než hook ve videu), 1–2 věty hodnoty, otázka do komentářů, výzva (kód OFFSIDE15 v košíku / odkaz v profilu). Odstavce odděl prázdným řádkem.
K tomu „comment“ = první komentář od účtu a „hashtags“ = přesně 5 (#offsidestore + 2 hokejové niche + téma + klub/hráč).
Vrať JSON [{"text":"...","comment":"...","hashtags":["#..."]}]`, { json: true });
    CAPV = (Array.isArray(j) ? j : j.variants || []).slice(0, 3).map((v) => ({ text: v.text, comment: v.comment, hashtags: (v.hashtags || []).slice(0, 5), alt: CAPV[0]?.alt }));
    draw();
  });
}

/* ───────── Bio & profil ───────── */
// line 1 = who it's for + what they get · line 2 = proof (only true facts) · line 3 = the ask
const BIOS = [
  "🏒 Pro fanoušky: tvůj klub na zápěstí\n🧵 Z originálních tkaniček od brusle, ručně\n🐐 Kvíz Uhodni hráče každý týden\n👇 OFFSIDE15 = −15 %",
  "Hokejové náramky v barvách tvého klubu 🏒\nTkanička z brusle · ručně pletené · od 290 Kč\n⬇️ Vyber klub, kód OFFSIDE15 = −15 %",
  "Fandíš? Nos klub i mimo zimák 🏒\n✋ Ručně z hokejových tkaniček · i s vlastní zkratkou\n🐐 Sleduj kvízy · 👇 OFFSIDE15 = −15 %",
];
const NAMES = ["Offside Store | Hokejové náramky", "Offside | Náramky z hokejových tkaniček", "Offside Store 🏒 Náramky klubů"];
const HIGHLIGHTS = [["🏒", "Kluby"], ["🐐", "Kvízy"], ["✋", "Na míru"], ["🧵", "Výroba"], ["⭐", "Recenze"], ["❓", "FAQ"]];
let BIO = { cur: "", ai: null };
// what a visitor concludes in 3 seconds — who is it for, what do I get, why follow, where to click
function threeSec(b) {
  const n = norm(b), who = /fanous|fand|hokej|klub/.test(n), what = /naramk|tkanic/.test(n), why = /kviz|kazdy tyden|sleduj/.test(n), ask = /[⬇👇🔗]|odkaz|kod|offside15/.test(b + n);
  const miss = [!who && "pro koho to je", !what && "co prodáváš", !why && "proč sledovat", !ask && "kam kliknout"].filter(Boolean);
  return miss.length ? `Z bia nepozná: ${miss.join(", ")}. Doplň to — jinak odejde bez followu.` : "Pozná, že jde o hokejové náramky pro fanoušky, proč sledovat i kam kliknout. ✓";
}
function bioTool() {
  const list = X.list(), reels = list.filter((p) => p.kind === "reel");
  const pickT = (ts) => reels.find((p) => ts.includes(p.template) && p.outputs) || reels.find((p) => ts.includes(p.template));
  const pins = [
    [pickT(["uhodni-hrace", "poznas-klub"]), "Důkaz (tvůj nejsledovanější reel)", "Připni ten s nejvíc zhlédnutími — návštěvník vidí, že to lidi baví. Typicky kvíz. Když máš jiný hit, dej sem ten.", { kind: "reel", template: "uhodni-hrace" }],
    [pickT(["nos-klub", "darek"]), "Nabídka", "Za 10 s ukáže produkt, kluby a cenu — návštěvník hned ví, co tu může koupit.", { kind: "reel", template: "nos-klub" }],
    [pickT(["jak-vznika", "vlastni"]), "Nejlepší „naučný“ reel", "Jak vzniká náramek: ruční výroba a materiál z brusle budují důvěru.", { kind: "reel", template: "jak-vznika" }],
  ];
  const bios = BIO.ai?.bios || BIOS, names = BIO.ai?.names || NAMES;
  $("#toolBody").innerHTML = `<div class="tHead"><h2>👤 Bio a profil</h2><p class="muted">Návštěvník rozhoduje za 3 sekundy: kdo jsi, co z toho má, proč sledovat, kam kliknout. Bio má limit 150 znaků.</p></div>
    <div class="tGrid">
      <div class="tCol">
        <h4>Tvoje současné bio</h4><textarea id="bioCur" rows="4" placeholder="Vlož současné bio (nepovinné)">${esc(BIO.cur)}</textarea>
        ${BIO.cur ? `<p class="small ${[...BIO.cur].length > 150 ? "warn" : "muted"}">${[...BIO.cur].length}/150 znaků · ${/kod|offside15|%|sleva/i.test(norm(BIO.cur)) ? "✓ má nabídku" : "✗ chybí nabídka/kód"} · ${/[⬇👇🔗]|odkaz|link/i.test(BIO.cur) ? "✓ směruje na odkaz" : "✗ nesměruje na odkaz"} · ${/kviz|hrac|kazdy tyden/i.test(norm(BIO.cur)) ? "✓ dává důvod sledovat" : "✗ chybí důvod sledovat"}</p>` : ""}
        ${BIO.cur ? `<div class="var"><b class="small">⏱ 3sekundový test — co si návštěvník odnese:</b><p class="small">${esc(threeSec(BIO.cur))}</p></div>` : ""}
        <div class="row">${aiBtn("bioAi", "✨ Přepsat bio s AI")}</div>
        <h4>Nové bio</h4>
        ${bios.map((b, i) => `<div class="var"><div class="vHead"><b>Varianta ${i + 1}</b><span><span class="muted small">${[...b].length}/150</span> <button class="pill small" data-bio="${i}">Kopírovat</button></span></div><pre>${esc(b)}</pre></div>`).join("")}
        <h4>Jméno v profilu <span class="muted small">(prohledává ho vyhledávání Instagramu)</span></h4>
        ${names.map((n) => `<div class="var"><div class="vHead"><b>${esc(n)}</b><button class="pill small" data-name="${esc(n)}">Kopírovat</button></div></div>`).join("")}
      </div>
      <div class="tCol">
        <h4>📌 Připnuté reely (pořadí)</h4>
        ${pins.map(([p, label, why, mk], i) => `<div class="pin"><span class="n">${i + 1}</span><div><b>${label}:</b> ${p ? esc(p.title) : `<span class="muted">zatím nemáš</span>`}<small>${why}</small>
          ${p ? `<button class="pill small" data-open="${p.id}">Otevřít</button>` : `<button class="pill small red" data-mk="${i}">Vytvořit</button>`}</div></div>`).join("")}
        <p class="muted small">Připínej vyrenderované reely s nejvíc dosahem. Kvíz nahoru — je to „ochutnávka“, kvůli které lidi dají follow.</p>
        <h4>Highlighty (příběhy)</h4>
        <div class="chips">${HIGHLIGHTS.map(([e, n]) => `<span class="hl">${e} ${n}</span>`).join("")}</div>
        <p class="muted small">Pořadí: Kluby → Kvízy → Na míru → Výroba → Recenze → FAQ. Do „Recenze“ sdílej každé označení od zákazníka.</p>
        <h4>Odkaz v bio</h4><p class="small">Jedna rychlá stránka: poslední díl + hlasování + náramky (<a href="odkazy/" target="_blank">odkazy/</a>). Každý odkaz z ní má UTM <code>linkinbio</code>, takže v e-shopu uvidíš, kolik objednávek přišlo z profilu. Obsah dílu měníš v <code>data/odkazy.json</code>.</p>
      </div>
    </div>`;
  const B = $("#toolBody");
  $("#bioCur").onchange = (e) => { BIO.cur = e.target.value; bioTool(); };
  B.querySelectorAll("[data-bio]").forEach((b) => b.onclick = () => copy(bios[b.dataset.bio], X));
  B.querySelectorAll("[data-name]").forEach((b) => b.onclick = () => copy(b.dataset.name, X));
  B.querySelectorAll("[data-open]").forEach((b) => b.onclick = () => X.open(b.dataset.open));
  B.querySelectorAll("[data-mk]").forEach((b) => b.onclick = () => X.busy(b, async () => { const p = await X.create(pins[b.dataset.mk][3]); X.open(p.id); }));
  $("#bioAi").onclick = () => X.busy($("#bioAi"), async () => {
    const j = await ai(`Přepiš Instagram bio účtu Offside Store tak, aby z návštěvy profilu byl sledující a zákazník.
Současné bio: ${BIO.cur || "(není)"}.
Dej 3 varianty bio: každá MAX 150 znaků včetně emoji a zalomení. Řádek 1 = pro koho to je + co z toho má. Řádek 2 = důkaz (jen pravdivá fakta: tkanička z brusle, ručně pletené, od 290 Kč — žádná vymyšlená čísla). Řádek 3 = výzva (kód OFFSIDE15 + šipka na odkaz, případně proč sledovat: kvízy každý týden).
A 3 návrhy „jméno v profilu“ (max 30 znaků): pole je indexované vyhledáváním, takže slova, která lidi hledají (hokej, náramky, hokejové náramky), ne jen název. Vrať JSON {"bios":["..."],"names":["..."]}`, { json: true });
    BIO.ai = { bios: (j.bios || []).filter((b) => [...b].length <= 150).slice(0, 3), names: (j.names || []).slice(0, 3) };
    if (!BIO.ai.bios.length) BIO.ai.bios = BIOS;
    bioTool();
  });
}

/* ───────── Odpovědi na komentáře ───────── */
let CM = { raw: "", ctx: "", kw: "", out: null };
function clubIn(t) {
  const n = norm(t);
  const stem = (w) => { w = norm(w); return w.length > 5 ? w.slice(0, w.length - 1) : w; }; // Kometa → komet (Kometu, Kometě…)
  return X.cat().find((c) => c.type === "naramek" && (n.includes(stem(c.short)) || new RegExp(`\\b${norm(c.code)}\\b`).test(n)));
}
function reply(name, text, ctx) {
  const n = norm(text), at = name ? `@${name.replace(/^@/, "")} ` : "", club = clubIn(text), out = [];
  let dm = null;
  if (ctx?.template === "kasa" && ctx.spec?.kasa?.mode === "pribeh") {
    const t = n.replace(/^@?[\w.]{2,30}\s*[:\-–]\s*/, "").trim();
    const vote = /^(a|acko|moznost a)\b|^a[!.)?]*$|\b(hlasuju|volim|beru|davam) a\b/.test(t) ? "A" : /^(b|becko|moznost b)\b|^b[!.)?]*$|\b(hlasuju|volim|beru|davam) b\b/.test(t) ? "B" : null;
    // every comment on a story episode earns the free-shipping code — sent ONLY by DM (never public)
    const ch = vote && ctx.spec.kasa.choice?.[vote.toLowerCase()], conf = X.cat().find((c) => c.type === "konfigurator" && /naramek/.test(c.id))?.url || SHOP;
    const code = ctx.spec.shipCode || "‹KÓD NA DOPRAVU›", hi = `Ahoj${name ? " " + name.replace(/^@/, "") : ""}! 👋`;
    return { tags: [vote ? `hlas ${vote}` : "komentář", "🚚 poslat kód"],
      text: vote ? `${at}Hlas pro ${vote}${ch ? ` (${ch.text})` : ""} započítán ✅ Kód na dopravu zdarma ti letí do zpráv 📩` : `${at}Díky za koment 🙌 Kód na dopravu zdarma ti letí do zpráv 📩`,
      dm: `${hi} Díky za ${vote ? "hlas pro " + vote : "komentář"}! Slíbený kód na DOPRAVU ZDARMA: ${code} 🚚\nNáramek v barvách klubu i s vlastním nápisem si poskládáš tady: ${conf}\nKód zadáš v košíku. Prosím, nepřeposílej ho dál 🙏🏒` };
  }
  if (ctx?.template === "valka") {
    // fan war: confirm the point publicly (that is the fun), push for a tag (+2 = shares)
    const v = valkaCount(`${(name || "fan").replace(/^@/, "")}: ${text}`, X.cat()), code = Object.keys(v.pts)[0];
    const club = code && (X.cat().find((c) => c.code === code)?.short || code);
    return { tags: [code ? `⚔️ +${v.pts[code]} ${club}` : "⚔️ bez klubu"], text: code ? `${at}+${v.pts[code]} pro ${club}! 🔥 Označ dalšího fanouška ${club} a máte +2 navíc 👥` : `${at}Za koho kopeš? Napiš klub a připiš mu bod ⚔️`, dm: null };
  }
  if (ctx?.template === "uhodni-hrace" && ctx.spec?.reveal === "dm") return { tags: ["📩 ManyChat"], text: `${at}Mrkni do zpráv 📩 Trefil jsi to? 👀`, dm: null };
  if (ctx?.template === "uhodni-hrace" && ctx.spec?.reveal === "zitra") {
    // the answer is revealed tomorrow — never confirm or deny in public
    return { tags: ["🤐 odpověď zítra"], text: `${at}Zapsáno 📝 Jestli sedí, uvidíš zítra 🤐 Označ kámoše, ať to zkusí taky 👀`, dm: null };
  }
  if (ctx?.template === "tribuna") {
    // every comment = a seat in the next episode; the shipping code (if set) as a thank-you by DM
    const conf = X.cat().find((c) => c.type === "konfigurator" && /naramek/.test(c.id))?.url || SHOP;
    return { tags: ["🏟️ na tribunu"], text: `${at}Máš místo 🎟️ V dalším díle sedíš na tribuně — s náramkem, jaký sis navrhl(a) 🧵🔥`,
      dm: `Ahoj${name ? " " + name.replace(/^@/, "") : ""}! 👋 Tvoje místo na tribuně je zapsané 🏟️ Najdeš se v dalším díle.\nA kdybys chtěl(a) ten náramek i doopravdy, poskládáš si ho tady: ${conf}${ctx.spec.shipCode ? `\nS kódem ${ctx.spec.shipCode} máš dopravu zdarma 🚚` : ""}` };
  }
  if (ctx?.template === "kviz-naramek") {
    // quiz: answers stay secret in public; 3/3 = special discount code by DM, others get a thank-you (+ free shipping if set)
    const Q = ctx.spec.quiz || {}, key = Q.key || Q.final?.letter || "", t = n.replace(/^@?[\w.]{2,30}\s*[:\-–]\s*/, "").trim();
    let got = [...t.matchAll(/(?:^|[^a-z])([1-3])\s*[.):=-]?\s*([abcd])(?![a-z])/g)].sort((x, y) => x[1] - y[1]).map((m) => m[2].toUpperCase());
    if (got.length < key.length) { const m = t.replace(/[^a-z]/g, " ").trim().split(/\s+/).filter((w) => /^[abcd]$/.test(w)); if (m.length >= key.length) got = m.map((x) => x.toUpperCase()); }
    if (got.length < key.length) { const m = t.match(/\b([abcd]{3})\b/); if (m) got = [...m[1].toUpperCase()]; }
    const ans = got.slice(0, key.length).join(""), score = ans.length === key.length ? [...ans].filter((c, k) => c === key[k]).length : null;
    const conf = X.cat().find((c) => c.type === "konfigurator" && /naramek/.test(c.id))?.url || SHOP, hi = `Ahoj${name ? " " + name.replace(/^@/, "") : ""}! 👋`;
    const win = score === key.length && key.length > 0, prize = Q.prizeCode || "‹SLEVOVÝ KÓD›", ship = ctx.spec.shipCode;
    return { tags: [score == null ? "bez odpovědi" : win ? `🏆 ${score}/${key.length} — poslat kód` : `${score}/${key.length}`, ...(win || ship ? ["📩 DM"] : [])],
      text: score == null ? `${at}Hoď sem ještě 3 písmena (třeba 1? 2? 3?) 😉 Kdo dá 3/3, dostane do zpráv slevu 🎁` : `${at}Zapsáno 📝 Vyhodnocení ti přijde do zpráv 📩👀`,
      dm: win ? `${hi} 🏆 3/3 — všechno správně, gratulujeme! 🔥\nTvůj slevový kód: ${prize} = −${Q.pct || 20} % na celý e-shop 🎁\nPlatí i na náramek z videa a na vlastní nápis v konfigurátoru: ${conf}\nKód zadáš v košíku. Je jen pro tebe, nepřeposílej ho prosím 🙏🏒`
        : score != null ? `${hi} Díky, že jsi hrál(a)! Tentokrát ${score}/${key.length} — na slevu je potřeba 3/3, zkus to v dalším kvízu 💪${ship ? `\nAspoň malý dárek: kód na DOPRAVU ZDARMA ${ship} 🚚 (${conf})` : ""}` : null };
  }
  const kw = norm(CM.kw || ctx?.spec?.keyword || "");
  if (kw && new RegExp(`(^|[^a-z0-9])${kw}([^a-z0-9]|$)`).test(n)) {
    // keyword CTA: warm public reply WITHOUT a link, the link goes to the DM
    return { tags: ["klíčové slovo"], text: `${at}${["Letí ti to do zpráv 📩🏒", "Mrkni do DM, už to tam máš 📩", "Posláno do zpráv 🙌"][text.length % 3]}`,
      dm: `Ahoj${name ? " " + name.replace(/^@/, "") : ""}! 👋 Jak jsem slíbil, tady je odkaz${club ? ` na náramek ${club.short}` : " na všechny kluby"}: ${club?.url || SHOP}\nS kódem OFFSIDE15 (zadáš v košíku) máš −15 % na celou objednávku 🏒` };
  }
  const player = ctx?.spec?.player;
  if (player && ctx.template === "uhodni-hrace") {
    const sur = norm(player.name.split(" ").slice(-1)[0]), first = norm(player.name.split(" ")[0]);
    if (n.includes(sur) || (n.includes(first) && first.length > 4)) out.push(["kvíz", `${at}Správně! 🔥🐐 Na kolikátou nápovědu jsi to dal?`]);
    else if (/^[\p{L} .'-]{3,40}$/u.test(text.trim()) && text.trim().split(/\s+/).length <= 3 && !/dik|super|pecka|top/.test(n)) out.push(["kvíz", `${at}Vedle 😅 Zkus to znovu — poslední nápověda je číslo dresu 👀`]);
  }
  if (/kolik|cena|stoji|\bkc\b|korun|price/.test(n)) out.push(["cena", `${at}Stojí 290 Kč a 3 znaky máš v ceně, každý další za 12 Kč 🙌 S kódem OFFSIDE15 máš ještě −15 %.`]);
  if (/velikost|sedne|obvod|zapesti|maly|velky|ruku/.test(n)) out.push(["velikost", `${at}Velikost neřešíš 😉 Má posuvný uzel a sedne na zápěstí 16–21 cm.`]);
  if (/kdy|doruc|dorazi|posta|zasilk|dodani|poslat|odesl/.test(n)) out.push(["doručení", `${at}Každý kus pleteme ručně, termín odeslání ti potvrdíme e-mailem hned po objednání 📦`]);
  if (/voda|vod[ue]|sprch|plav|mokr|pot/.test(n)) out.push(["voda", `${at}Vydrží déšť i sprchu ✅ Jen ho dlouho nenechávej v chlóru a slané vodě.`]);
  if (/vlastni|jmeno|napis|cislo|prezdivk|na miru|konfigur|zkratk/.test(n)) out.push(["na míru", `${at}Jasně! V konfigurátoru si vybereš barvu i písmena, až 12 znaků 🎨 Odkaz máš v profilu.`]);
  if (club && /mate|bude|je |chci|kde|jde|maji|klub|\?/.test(n)) out.push(["klub", `${at}Náramek ${club.short} máme! 🏒 Posílám ti odkaz do zpráv.`]);
  else if (!club && /mate|bude|udelate|pridate|budete mit/.test(n) && !/kolik|velikost/.test(n)) out.push(["klub", `${at}Ten zatím v nabídce nemáme, ale v konfigurátoru si upleteš vlastní v jeho barvách 🎨 Dáme vědět, kdyby přibyl!`]);
  if (/chci|beru|odkaz|link|kde koupit|koupit|objedn|kde se da|kde to|poslete/.test(n)) {
    if (!out.some((o) => o[0] === "klub")) out.push(["odkaz", `${at}Paráda! 🔥 Posílám ti odkaz do zpráv, najdeš ho i v profilu.`]);
  }
  if (out.some((o) => ["klub", "odkaz", "na míru", "cena"].includes(o[0])) && /chci|beru|odkaz|link|koupit|objedn|kde|mate|\?/.test(n))
    dm = `Ahoj${name ? " " + name.replace(/^@/, "") : ""}! 👋 Tady je odkaz${club ? ` na náramek ${club.short}` : out.some((o) => o[0] === "klub" || o[0] === "na míru") ? " na konfigurátor, kde si upleteš vlastní" : ""}: ${club?.url || (out.some((o) => o[0] === "klub" || o[0] === "na míru") ? X.cat().find((c) => c.type === "konfigurator" && /naramek/.test(c.id))?.url : null) || SHOP}\nS kódem OFFSIDE15 (zadáš v košíku) máš −15 % na celou objednávku 🏒 Kdyby cokoliv, napiš!`;
  if (/spatn|nefung|reklamac|rozbi|roztrh|prask|vadn|nedoslo|nedorazil|zklam|podvod|pomalu|zlomil|upadl/.test(n)) out.push(["problém", `${at}Mrzí nás to 🙏 Napiš nám prosím do zpráv číslo objednávky, hned to vyřešíme.`]);
  if (!out.length && /super|pecka|krasn|bomba|top|❤|🔥|😍|libi|parada|dobr|cool|hezk|💪|👏/.test(n + text)) out.push(["pochvala", `${at}${["Díky moc! 🙌🏒", "To nás těší! ❤️", "Děkujeme, ať slouží! 🔥"][text.length % 3]}`]);
  if (!out.length && /\?/.test(text)) out.push(["otázka", `${at}Dobrá otázka! Napiš nám do zpráv a hned ti odpovíme 💬`]);
  if (!out.length) out.push(["⚠ zkontroluj ručně", `${at}Díky za komentář! 🙌🏒`]);
  const merged = out.map((o) => o[1].replace(at, "")).join(" ");
  return { tags: out.map((o) => o[0]), text: at + merged, dm };
}
function parseComments(raw) {
  return raw.split(/\n+/).map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = l.match(/^@?([\w.]{2,30})\s*[:\-–]\s*(.+)$/);
    return m ? { name: m[1], text: m[2] } : { name: "", text: l };
  });
}
async function commentTool() {
  const list = X.list();
  $("#toolBody").innerHTML = `<div class="tHead"><h2>💬 Odpovědi na komentáře</h2><p class="muted">Vlož komentáře (jeden na řádek, ideálně <code>jmeno: text</code>). Ke každému dostaneš odpověď a tam, kde si o to napsal, i zprávu do DM s odkazem.</p></div>
    <div class="tGrid">
      <div class="tCol">
        <label class="small muted">Ke kterému příspěvku? (u „Uhodni hráče“ pozná správné tipy, převezme klíčové slovo)</label>
        <select id="cmCtx"><option value="">— obecně —</option>${list.map((p) => `<option value="${p.id}" ${CM.ctx === p.id ? "selected" : ""}>${esc(p.title)}</option>`).join("")}</select>
        <label class="small muted">Klíčové slovo z CTA (kdo ho napíše, dostane veřejně krátkou odpověď bez odkazu a odkaz do DM)<input id="cmKw" placeholder="např. KLUB" value="${esc(CM.kw)}"></label>
        <textarea id="cmRaw" rows="12" placeholder="petr_hokej: kolik to stojí?\nanna.k: máte i Kometu?\ntomas99: Jágr\nlucie: pecka 🔥">${esc(CM.raw)}</textarea>
        <div class="row"><button class="pill red" id="cmGo">Napsat odpovědi</button>${aiBtn("cmAi", "✨ Odpovědi s AI")}</div>
        <div id="cmFollow"></div>
        <p class="muted small">Odeslat to za tebe nejde — Instagram to cizím aplikacím bez schváleného Meta Business API nedovolí. Odpovědi a zprávy proto jen zkopíruješ jedním klikem.</p>
      </div>
      <div class="tCol" id="cmOut">${CM.out ? "" : `<p class="muted">Odpovědi se ukážou tady.</p>`}</div>
    </div>`;
  const drawOut = () => {
    if (!CM.out) return;
    $("#cmOut").innerHTML = `<div class="row"><button class="pill small" id="cmAll">Kopírovat všechny odpovědi</button><span class="muted small">${CM.out.length} komentářů · ${CM.out.filter((o) => o.dm).length} zpráv do DM</span></div>` +
      CM.out.map((o, i) => `<div class="var"><p class="muted small">${o.name ? "@" + esc(o.name) + ": " : ""}${esc(o.text)}</p>
        <div class="vHead"><span class="tags">${(o.tags || []).map((t) => `<i>${esc(t)}</i>`).join("")}</span><button class="pill small" data-r="${i}">Kopírovat odpověď</button></div>
        <pre>${esc(o.reply)}</pre>${o.dm ? `<div class="vHead"><b class="small">✉️ Zpráva do DM</b><button class="pill small red" data-dm="${i}">Kopírovat DM</button></div><pre class="dm">${esc(o.dm)}</pre>` : ""}</div>`).join("");
    $("#cmAll").onclick = () => copy(CM.out.map((o) => o.reply).join("\n\n"), X);
    $("#cmOut").querySelectorAll("[data-r]").forEach((b) => b.onclick = () => copy(CM.out[b.dataset.r].reply, X));
    $("#cmOut").querySelectorAll("[data-dm]").forEach((b) => b.onclick = () => copy(CM.out[b.dataset.dm].dm, X));
  };
  drawOut();
  // story series: ready DM for new followers (follow = free-shipping code, sent only by DM)
  const drawFollow = (p) => {
    const box = $("#cmFollow"); if (!box) return;
    if (!((p?.template === "kasa" && p.spec?.kasa?.mode === "pribeh") || p?.template === "kviz-naramek")) { box.innerHTML = ""; return; }
    const conf = X.cat().find((c) => c.type === "konfigurator" && /naramek/.test(c.id))?.url || SHOP;
    const dm = `Ahoj! 👋 Díky za follow 🙌 Slíbený kód na DOPRAVU ZDARMA: ${p.spec.shipCode || "‹KÓD NA DOPRAVU›"} 🚚\nNáramek v barvách klubu i s vlastním nápisem si poskládáš tady: ${conf}\nKód zadáš v košíku. Prosím, nepřeposílej ho dál 🙏🏒`;
    box.innerHTML = `<div class="var"><div class="vHead"><b class="small">➕ DM pro nového followera</b><button class="pill small red" id="cmFollowCp">Kopírovat DM</button></div><pre class="dm">${esc(dm)}</pre>
      <p class="muted small">Kdo dá follow, tomu tohle pošli do zpráv. Komentujícím se zpráva s kódem připraví sama níž.${p.spec.shipCode ? "" : " ⚠ Kód nemáš vyplněný — doplň ho při vytváření dílu."}</p></div>`;
    $("#cmFollowCp").onclick = () => copy(dm, X);
  };
  if (CM.ctx) X.api("/api/projects/" + CM.ctx).then(drawFollow).catch(() => {});
  $("#cmCtx").onchange = async (e) => { CM.ctx = e.target.value; const p = CM.ctx ? await X.api("/api/projects/" + CM.ctx) : null; drawFollow(p); if (p?.spec?.keyword && !CM.kw) { CM.kw = p.spec.keyword; $("#cmKw").value = CM.kw; } };
  $("#cmKw").oninput = (e) => (CM.kw = e.target.value.trim());
  $("#cmRaw").oninput = (e) => (CM.raw = e.target.value);
  const ctxProj = async () => (CM.ctx ? X.api("/api/projects/" + CM.ctx) : null);
  $("#cmGo").onclick = () => X.busy($("#cmGo"), async () => {
    const ctx = await ctxProj();
    CM.out = parseComments(CM.raw).map((c) => { const r = reply(c.name, c.text, ctx); return { ...c, reply: r.text, dm: r.dm, tags: r.tags }; });
    drawOut();
  });
  $("#cmAi").onclick = () => X.busy($("#cmAi"), async () => {
    const ctx = await ctxProj(), cs = parseComments(CM.raw);
    if (!cs.length) throw new Error("Vlož komentáře");
    // story episode: every comment = free-shipping code by DM — fixed rule, no AI guessing
    if ((ctx?.template === "kasa" && ctx.spec?.kasa?.mode === "pribeh") || ctx?.template === "kviz-naramek" || ctx?.template === "tribuna" || ctx?.template === "valka" || (ctx?.template === "uhodni-hrace" && ["zitra", "dm"].includes(ctx.spec?.reveal))) { CM.out = cs.map((c) => { const r = reply(c.name, c.text, ctx); return { ...c, reply: r.text, dm: r.dm, tags: r.tags }; }); drawOut(); return; }
    const clubs = X.cat().filter((c) => c.type === "naramek").map((c) => `${c.short} (${c.code}): ${c.url || SHOP}`).join("; ");
    const j = await ai(`Odpověz na komentáře pod naším Instagram příspěvkem${ctx ? ` „${ctx.title}“` : ""}.${ctx?.spec?.player ? ` Je to kvíz, správná odpověď: ${ctx.spec.player.name} (neprozrazuj ji tomu, kdo netrefil).` : ""}
Kluby v nabídce: ${clubs}. Konfigurátor vlastní zkratky: ${SHOP}.
Pravidla: každému odpověz osobně (@jméno), krátce (max 2 věty), tykej, odpověz přesně na to, na co se ptá. Veřejná odpověď NIKDY neobsahuje odkaz — odkaz patří jen do DM.${CM.kw ? ` Kdo napíše klíčové slovo ${CM.kw}, dostane veřejně krátké „posláno do zpráv“ a v DM odkaz + kód.` : ""} Když nevíš, co odpovědět, dej tag "⚠ zkontroluj ručně". Když chce produkt/odkaz/klub, napiš „posílám do zpráv“ a připrav i DM s konkrétním odkazem a kódem OFFSIDE15. Když klub nemáme, nabídni konfigurátor. Na stížnost se omluv a pozvi do DM.
Komentáře: ${JSON.stringify(cs)}
Vrať JSON [{"name":"...","reply":"...","dm":"... nebo null","tags":["cena|klub|kvíz|..."]}] ve stejném pořadí.`, { json: true, temperature: 0.7 });
    const arr = Array.isArray(j) ? j : j.replies || [];
    CM.out = cs.map((c, i) => ({ ...c, reply: arr[i]?.reply || reply(c.name, c.text, ctx).text, dm: arr[i]?.dm || null, tags: arr[i]?.tags || ["AI"] }));
    drawOut();
  });
}

/* ───────── 📈 Růst a měření: CSV import → trychtýř, žebříček hooků/témat, týdenní report, plán publikace ───────── */
const GK = "offside-growth-posts", PK = "offside-growth-plan";
const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "") ?? d; } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const CSV_HEAD = "post;datum;platforma;dil;tema;hook;varianta;slot;zhlednuti;3s;dokoukano;komentare;hlasy;kliky;sledujici;objednavky;trzba";
function growthTool() {
  const posts = normalizePosts(lsGet(GK, [])), pct = (x) => (x * 100).toFixed(1).replace(".", ",") + " %";
  const tot = posts.reduce((a, p) => { for (const k of ["views", "hold3", "completed", "comments", "votes", "clicks", "follows", "orders", "revenue"]) a[k] = (a[k] || 0) + p[k]; return a; }, {});
  const f = funnel({ views: 0, hold3: 0, completed: 0, comments: 0, votes: 0, clicks: 0, follows: 0, orders: 0, ...tot });
  const table = (rows, label) => rows.length ? `<table class="small" style="width:100%;border-collapse:collapse"><tr><th align="left">${label}</th><th>×</th><th>zhl.</th><th>dokouk.</th><th>sled.</th><th>obj.</th><th>skóre</th></tr>
    ${rows.map((r) => `<tr${r.low ? ' class="muted"' : ""}><td>${esc(r.key)}${r.low ? " · málo dat" : ""}</td><td align="center">${r.n}</td><td align="center">${r.views}</td><td align="center">${pct(r.completion)}</td><td align="center">${r.follows}</td><td align="center">${r.orders}</td><td align="center">${r.score}</td></tr>`).join("")}</table>` : `<p class="muted small">Zatím žádná data.</p>`;
  const now = new Date(), from = new Date(now - 7 * 864e5).toISOString().slice(0, 10), to = now.toISOString().slice(0, 10);
  const plan = weekPlan({ start: now, themes: ["hc-offside", "ztraceny", "derby", "dilna", "pepa", "zlaty", "prestup"] }), done = lsGet(PK, {});
  $("#toolBody").innerHTML = `<div class="tHead"><h2>📈 Růst a měření</h2><p class="muted">Cíl jsou <b>objednávky a noví sledující</b>, ne lajky. Čísla opisuješ ze statistik IG/TikToku (ruční CSV) a z exportu objednávek e-shopu. Do aplikace se neukládají žádná jména ani kontakty diváků.</p></div>
    <div class="tGrid">
      <div class="tCol">
        <h4>1 · Import čísel z příspěvků (CSV)</h4>
        <p class="muted small">Jeden řádek = jeden příspěvek po 24 h. Sloupce: <code>${CSV_HEAD}</code> <button class="pill small" id="gHead">Kopírovat hlavičku</button></p>
        <textarea id="gCsv" rows="6" placeholder="${CSV_HEAD}\nreel-1;2026-12-14;ig;1;derby;derby-03;A;12:15;850;520;140;22;18;9;4;1;290"></textarea>
        <div class="row"><input type="file" id="gFile" accept=".csv,text/csv"><button class="pill red" id="gAdd">Přidat řádky</button><button class="pill small ghost" id="gClr">Smazat vše</button></div>
        <h4>2 · Objednávky z e-shopu (CSV export, nepovinné)</h4>
        <p class="muted small">Shopify → Objednávky → Exportovat. Stačí sloupce <code>landing_site</code> (nebo <code>utm_content</code>) a <code>total</code>. Objednávky se přiřadí hooku podle UTM.</p>
        <textarea id="gOrd" rows="3" placeholder="landing_site;total\n/products/naramek?utm_source=instagram&utm_content=derby-03-a;290"></textarea>
        <div class="row"><button class="pill" id="gOrdGo">Připsat objednávky</button></div>
        <h4>Trychtýř (všechny příspěvky: ${posts.length})</h4>
        <p class="small">${tot.views || 0} zhlédnutí → 3 s ${pct(f.hold3)} → dokoukáno ${pct(f.completion)} → koment/hlas ${pct(f.engage)} → klik ${pct(f.click)} → objednávky ${tot.orders || 0} (${tot.revenue || 0} Kč) · noví sledující ${tot.follows || 0}</p>
        <h4>Žebříček hooků</h4>${table(leaderboard(posts, "hook"), "hook")}
        <h4>Žebříček témat</h4>${table(leaderboard(posts, "theme"), "téma")}
        <h4>Žebříček rodin hooků</h4>${table(leaderboard(posts.map((p) => ({ ...p, family: HOOK_FAMILIES[FAMILY_OF[hookById(p.hook)?.formula]]?.name || "" })).filter((p) => p.family), "family"), "rodina")}
        <p class="muted small">Nová epizoda automaticky upřednostní 2 nejlepší hooky s dostatkem dat a přidá 1 netestovaný. Nedávno použité se neopakují.</p>
      </div>
      <div class="tCol">
        <h4>Týdenní report (${from} – ${to})</h4>
        <pre class="small" id="gRep" style="white-space:pre-wrap">${esc(weeklyReport(posts, { from, to }))}</pre>
        <button class="pill small" id="gRepCp">Kopírovat report</button>
        <h4>Plán publikace na tento týden</h4>
        <p class="muted small">Denně krátký díl, v neděli hlavní. Dva testovací časy se střídají, report pak ukáže, který vede. <b>Zveřejňuješ ty</b>; zaškrtni po zveřejnění.</p>
        ${plan.map((d) => `<label class="small" style="display:flex;gap:8px;align-items:flex-start;margin:6px 0"><input type="checkbox" data-pl="${d.date}" ${done[d.date] ? "checked" : ""}><span><b>${d.day} ${d.date.slice(5).split("-").reverse().join(".")} ${d.slot}</b> · ${esc(d.kind)}${d.theme ? " · téma " + esc(d.theme) : ""}<br><span class="muted">${d.steps.map(esc).join(" · ")}</span></span></label>`).join("")}
        <h4>Odkaz v profilu</h4>
        <p class="small">Jedna stránka: poslední díl + hlasování + náramky. <a href="odkazy/" target="_blank">Otevřít stránku odkazy/</a> a adresu dát do bio.</p>
      </div>
    </div>`;
  const save = (rows) => { lsSet(GK, rows); growthTool(); X.toast("Uloženo"); };
  $("#gHead").onclick = () => copy(CSV_HEAD, X);
  $("#gFile").onchange = async (e) => { const f = e.target.files[0]; if (f) $("#gCsv").value = await f.text(); };
  $("#gAdd").onclick = () => { const rows = parseCSV($("#gCsv").value); if (!rows.length) return X.toast("CSV je prázdné"); save([...lsGet(GK, []), ...normalizePosts(rows)]); };
  $("#gClr").onclick = () => { if (confirm("Smazat všechna čísla?")) save([]); };
  $("#gOrdGo").onclick = () => { const by = ordersByUtm(parseCSV($("#gOrd").value)); save(attachOrders(normalizePosts(lsGet(GK, [])), by)); };
  $("#gRepCp").onclick = () => copy($("#gRep").textContent, X);
  $("#toolBody").querySelectorAll("[data-pl]").forEach((c) => c.onchange = () => { const d = lsGet(PK, {}); d[c.dataset.pl] = c.checked; lsSet(PK, d); });
}

// 🎣 Hooky — the 8 families that stop the scroll (hookformulas.mjs): why each works, fill-in patterns, ready hockey hooks,
// where the app already uses them, and the second-by-second blueprint of the numbered-list reel. AI writes more on demand.
function hooksTool() {
  const F = HOOK_FAMILIES;
  $("#toolBody").innerHTML = `<div class="tHead"><h2>🎣 Hooky, které zastaví scroll</h2><p class="muted">8 rodin hooků. Každý formát v aplikaci je má v bance (tlačítko <b>🎣 Jiný hook</b>) a 5 verzí jednoho formátu otestuje 5 různých rodin. Pravidla: max. 6 slov v obraze, první slovo je podmět, všechno musí být pravda.</p></div>
    <div class="tGrid"><div class="tCol">
      ${Object.entries(F).map(([k, f]) => `<div class="card" style="padding:14px 16px;margin-bottom:12px">
        <h4 style="margin:0 0 4px">${f.icon} ${esc(f.name)} <span class="muted small">· cíl: ${esc(f.goal)}</span></h4>
        <p class="small" style="margin:4px 0 8px">${esc(f.why)}${f.check ? " <b>Jen pokud se to opravdu stalo.</b>" : ""}</p>
        <p class="muted small" style="margin:0 0 6px">${f.patterns.map(esc).join("<br>")}</p>
        <div class="chips">${(FAMILY_EXAMPLES[k] || []).map(([t, s]) => `<button class="pill small ghost" data-cp="${esc(s)}" title="${esc(s)}">${esc(plain(t))}</button>`).join("")}
          ${hasAI() ? `<button class="pill small" data-ai="${k}">✨ 5 dalších</button>` : ""}</div>
        <div class="hAi small" data-out="${k}"></div></div>`).join("")}
    </div><div class="tCol">
      <h4>Formát „Odpočet bodů“ (podle virálního seznamového reelu)</h4>
      <table class="small" style="width:100%;border-collapse:collapse">${LIST_BLUEPRINT.map(([t, d]) => `<tr><td style="white-space:nowrap;padding:4px 8px 4px 0;vertical-align:top"><b>${esc(t)}</b></td><td style="padding:4px 0">${esc(d)}</td></tr>`).join("")}</table>
      <p class="small">Proč to funguje: divák počítá body (01 z 8), takže chce vidět konec. Karta ✗ → ✓ každé ~2 s je nový podnět. Na konci dostane <b>celý seznam do zpráv</b>, takže komentář má důvod. Komentáře + uložení = dosah.</p>
      <div class="row"><button class="pill red" id="hNewList">📋 Nový reel Odpočet bodů</button><button class="pill" id="hNewCar">🖼 Seznam jako carousel</button></div>
      <h4>Kontrola prvních 3 vteřin</h4><ul class="small">${HOOK_RULES.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
      <p class="muted small">Story a autorita: piš jen to, co se opravdu stalo (žádní vymyšlení zákazníci, čísla objednávek ani recenze). Kódy a slevy nikdy v hooku.</p>
    </div></div>`;
  $("#toolBody").querySelectorAll("[data-cp]").forEach((b) => b.onclick = () => copy(b.dataset.cp, X));
  $("#hNewList").onclick = () => X.busy($("#hNewList"), async () => { const p = await X.create({ kind: "reel", template: "seznam" }); X.open(p.id); });
  $("#hNewCar").onclick = () => X.busy($("#hNewCar"), async () => { const p = await X.create({ kind: "carousel", template: "seznam" }); X.open(p.id); });
  $("#toolBody").querySelectorAll("[data-ai]").forEach((b) => b.onclick = () => X.busy(b, async () => {
    const f = F[b.dataset.ai], out = $(`[data-out="${b.dataset.ai}"]`);
    const j = await ai(`Napiš 5 hooků (první věta krátkého videa) pro Instagram e-shopu offsidestore.cz: ručně pletené náramky z hokejových tkaniček v barvách klubů, s písmeny zkratky, 290 Kč.
Rodina hooku: ${f.name}. Proč funguje: ${f.why}. Vzory: ${f.patterns.join(" | ")}.
Pravidla: ${HOOK_RULES.join("; ")}. Tykej, česky, max. 6 slov na obrazovce, žádné pomlčky, žádná vymyšlená čísla, zákazníci, recenze ani slevy.${f.check ? " Jen obecně pravdivé věty, nic o konkrétních zážitcích majitele." : ""}
Vrať JSON {"hooks":[{"text":"NA OBRAZOVCE VELKÝMI, *zvýrazni* jedno slovo","say":"Co řekne hlas."}]}`, { json: true });
    out.innerHTML = (Array.isArray(j) ? j : j?.hooks || []).map((h) => `<div style="margin:6px 0"><button class="pill small ghost" data-cp2="${esc(h.say)}">${esc(plain(h.text))}</button> <span class="muted">${esc(h.say)}</span></div>`).join("");
    out.querySelectorAll("[data-cp2]").forEach((x) => x.onclick = () => copy(x.dataset.cp2, X));
  }));
}
