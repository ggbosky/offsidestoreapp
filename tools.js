// "Nástroje" tab — the content team in a box:
//   Reel builder · Carousel builder · Popisek & hashtagy · Bio & profil · Odpovědi na komentáře
// Rule-based out of the box; with a Gemini key (Nastavení) every tool also has an ✨ AI button.
import { buildSpec } from "./lib/templates.mjs";
import { caption } from "./lib/captions.mjs";
import { HOOKS, COVERS, GOALS, GOAL_FOR } from "./lib/hooks.mjs";
import { ai, hasAI } from "./ai.js";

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
  ({ reel: reelBuilder, carousel: carouselBuilder, caption: captionTool, bio: bioTool, comments: commentTool })[tool]();
}
const aiBtn = (id, label = "✨ Navrhnout s AI") => `<button class="pill small" id="${id}" ${hasAI() ? "" : `title="Vlož Gemini klíč v Nastavení"`}>${label}${hasAI() ? "" : " 🔒"}</button>`;

/* ───────── Reel builder ───────── */
const R = { goal: "", template: "uhodni-hrace", player: "", items: [], hook: 0, custom: null, aiHooks: [], plan: "", voice: true };
function reelBuilder() {
  const T = X.meta().reels, goal = R.goal || GOAL_FOR[R.template] || "nakup";
  const hooks = [...(HOOKS[R.template] || []), ...R.aiHooks];
  const spec = buildSpec("reel", R.template, X.cat(), { seed: 7, player: R.player || Object.keys(X.meta().players)[0], items: R.items });
  const hook = R.custom || hooks[R.hook] || hooks[0];
  if (hook) Object.assign(spec.scenes[0], { text: hook.text, say: hook.say });
  const cta = spec.scenes.find((s) => s.type === "cta"); if (cta) cta.say = GOALS[goal].say;
  const total = spec.scenes.reduce((a, s) => a + (s.dur || 2), 0);
  $("#toolBody").innerHTML = `
    <div class="tHead"><h2>🎬 Reel builder</h2><p class="muted">Formát → hook → výzva. Vpravo vidíš celý scénář: co je na obrazovce a co říká hlas.</p></div>
    <div class="tGrid">
      <div class="tCol">
        <h4>1 · Cíl videa</h4>
        <div class="chips">${Object.entries(GOALS).map(([k, g]) => `<button data-goal="${k}" class="${goal === k ? "on" : ""}">${g.name}</button>`).join("")}</div>
        <h4>2 · Formát</h4>
        <div class="opts">${Object.entries(T).map(([k, v]) => `<button data-t="${k}" class="${R.template === k ? "on" : ""}">${esc(v.name)}<small>${esc(v.desc)}</small></button>`).join("")}</div>
        ${R.template === "uhodni-hrace" ? `<h4>3 · Hráč</h4><select id="rbPlayer"><option value="">🎲 náhodný nepoužitý</option>${Object.entries(X.meta().players).map(([k, p]) => `<option value="${k}" ${R.player === k ? "selected" : ""}>${esc(p.name)} #${p.num}</option>`).join("")}<option value="custom" ${R.player === "custom" ? "selected" : ""}>✏️ vlastní hráč</option></select>`
          : `<h4>3 · Kluby <span class="muted small">(nepovinné)</span></h4><div class="chips">${X.cat().filter((c) => c.type === "naramek").map((c) => `<button data-club="${c.id}" class="${R.items.includes(c.id) ? "on" : ""}">${esc(c.code)}</button>`).join("")}</div>`}
        <h4>4 · Hook <span class="muted small">(první 2 s rozhodnou, jestli divák zůstane)</span></h4>
        <div class="hooks">${hooks.map((h, i) => `<label class="hk ${!R.custom && R.hook === i ? "on" : ""}"><input type="radio" name="hk" value="${i}" ${!R.custom && R.hook === i ? "checked" : ""}><b>${esc(plain(h.text))}</b><small>🎙 ${esc(h.say)}</small></label>`).join("")}</div>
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
  $("#rbVoice").onchange = (e) => (R.voice = e.target.checked);
  $("#rbAi").onclick = () => X.busy($("#rbAi"), async () => {
    const j = await ai(`Navrhni 5 různých hooků (první věta reelu) pro formát „${T[R.template].name}“ (${T[R.template].desc}). Cíl videa: ${GOALS[goal].name}.
Každý hook: max 6 slov na obrazovce VELKÝMI PÍSMENY, jedno klíčové slovo obal hvězdičkami *takto* (zvýrazní se červeně), a „say“ = jak to přirozeně řekne hlas (max 10 slov).
Použij osvědčené vzorce: otázka-výzva, zvědavost, „jen opravdový fanda“, POV, kontrast. Vrať JSON [{"text":"...","say":"..."}].`, { json: true });
    R.aiHooks = (Array.isArray(j) ? j : j.hooks || []).filter((h) => h.text && h.say).slice(0, 5);
    R.hook = (HOOKS[R.template] || []).length; R.custom = null; reelBuilder();
  });
  $("#rbGo").onclick = () => X.busy($("#rbGo"), async () => {
    let p = await X.create({ kind: "reel", template: R.template, player: R.player, items: R.items }, R.plan);
    const sc = p.spec.scenes; if (hook) Object.assign(sc[0], { text: hook.text, say: hook.say });
    const c = sc.find((s) => s.type === "cta"); if (c) c.say = GOALS[goal].say;
    p = await X.api("/api/projects/" + p.id, { method: "PUT", body: { spec: p.spec } });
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
  const last = spec.slides[spec.slides.length - 1]; if (last.bubble !== undefined) last.bubble = GOALS[goal].bubble;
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
        <p class="muted small">Tip: 6–10 slidů, na obálce max 6 slov, odpověď/pointa až na konci → lidi dojedou až na konec a algoritmus ti to vrátí.</p></div>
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
    const l = p.spec.slides[p.spec.slides.length - 1]; if (l.bubble !== undefined) l.bubble = GOALS[goal].bubble;
    p = await X.api("/api/projects/" + p.id, { method: "PUT", body: { spec: p.spec } });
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
      <pre>${esc(v.text)}\n\n${esc(v.hashtags.join(" "))}</pre><p class="muted small">💬 První komentář: ${esc(v.comment)}</p></div>`).join("");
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
Každý: háček na první řádek (max 8 slov), 1–2 věty hodnoty, otázka do komentářů, výzva (kód OFFSIDE15 v košíku / odkaz v profilu). Odstavce odděl prázdným řádkem.
K tomu „comment“ = první komentář od účtu a „hashtags“ = přesně 5 (#offsidestore + 2 hokejové niche + téma + klub/hráč).
Vrať JSON [{"text":"...","comment":"...","hashtags":["#..."]}]`, { json: true });
    CAPV = (Array.isArray(j) ? j : j.variants || []).slice(0, 3).map((v) => ({ text: v.text, comment: v.comment, hashtags: (v.hashtags || []).slice(0, 5) }));
    draw();
  });
}

/* ───────── Bio & profil ───────── */
const BIOS = [
  "🏒 Náramky z originálních hokejových tkaniček\n🧵 Ručně pletené v barvách tvého klubu\n🐐 Každý týden kvíz „Uhodni hráče“\n👇 Kód OFFSIDE15 = −15 %",
  "Tvůj klub na zápěstí 🏒\nRučně z tkaniček od brusle · od 290 Kč\nUhodneš hráče? Nový kvíz každý týden 🐐\n⬇️ Vyber svůj klub",
  "Hokejové náramky v barvách klubů 🇨🇿🇸🇰\n✋ Ručně pletené · i s vlastní zkratkou\n🐐 Kvízy pro opravdové fanoušky\n🎁 OFFSIDE15 = −15 % ⬇️",
];
const NAMES = ["Offside Store | Hokejové náramky", "Offside | Náramky z hokejových tkaniček", "Offside Store 🏒 Náramky klubů"];
const HIGHLIGHTS = [["🏒", "Kluby"], ["🐐", "Kvízy"], ["✋", "Na míru"], ["🧵", "Výroba"], ["⭐", "Recenze"], ["❓", "FAQ"]];
let BIO = { cur: "", ai: null };
function bioTool() {
  const list = X.list(), reels = list.filter((p) => p.kind === "reel");
  const pickT = (ts) => reels.find((p) => ts.includes(p.template) && p.outputs) || reels.find((p) => ts.includes(p.template));
  const pins = [
    [pickT(["uhodni-hrace", "poznas-klub"]), "Kvíz", "Největší šance, že nový návštěvník zůstane, zahraje si a dá follow kvůli dalším dílům.", { kind: "reel", template: "uhodni-hrace" }],
    [pickT(["nos-klub", "darek"]), "Co prodáváme", "Za 10 s ukáže produkt, kluby a cenu — návštěvník hned ví, proč tu je.", { kind: "reel", template: "nos-klub" }],
    [pickT(["jak-vznika", "vlastni"]), "Proč nám věřit", "Ruční výroba a materiál z brusle buduje důvěru → víc objednávek z profilu.", { kind: "reel", template: "jak-vznika" }],
  ];
  const bios = BIO.ai?.bios || BIOS, names = BIO.ai?.names || NAMES;
  $("#toolBody").innerHTML = `<div class="tHead"><h2>👤 Bio a profil</h2><p class="muted">Návštěvník rozhoduje za 3 sekundy: kdo jsi, co z toho má, proč sledovat, kam kliknout. Bio má limit 150 znaků.</p></div>
    <div class="tGrid">
      <div class="tCol">
        <h4>Tvoje současné bio</h4><textarea id="bioCur" rows="4" placeholder="Vlož současné bio (nepovinné)">${esc(BIO.cur)}</textarea>
        ${BIO.cur ? `<p class="small ${[...BIO.cur].length > 150 ? "warn" : "muted"}">${[...BIO.cur].length}/150 znaků · ${/kod|offside15|%|sleva/i.test(norm(BIO.cur)) ? "✓ má nabídku" : "✗ chybí nabídka/kód"} · ${/[⬇👇🔗]|odkaz|link/i.test(BIO.cur) ? "✓ směruje na odkaz" : "✗ nesměruje na odkaz"} · ${/kviz|hrac|kazdy tyden/i.test(norm(BIO.cur)) ? "✓ dává důvod sledovat" : "✗ chybí důvod sledovat"}</p>` : ""}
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
        <h4>Odkaz v bio</h4><p class="small">Dej přímo <b>offsidestore.cz</b> (nebo stránku s kluby), ne rozcestník — o klik méně = víc objednávek.</p>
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
Dej 3 varianty bio: každá MAX 150 znaků včetně emoji a zalomení, 3–4 řádky: co děláme + pro koho, unikátnost (tkanička z brusle, ručně), důvod sledovat (kvízy Uhodni hráče každý týden), výzva s kódem OFFSIDE15 a šipkou na odkaz.
A 3 návrhy „jméno v profilu“ (max 30 znaků, s klíčovými slovy hokej/náramky). Vrať JSON {"bios":["..."],"names":["..."]}`, { json: true });
    BIO.ai = { bios: (j.bios || []).filter((b) => [...b].length <= 150).slice(0, 3), names: (j.names || []).slice(0, 3) };
    if (!BIO.ai.bios.length) BIO.ai.bios = BIOS;
    bioTool();
  });
}

/* ───────── Odpovědi na komentáře ───────── */
let CM = { raw: "", ctx: "", out: null };
function clubIn(t) {
  const n = norm(t);
  const stem = (w) => { w = norm(w); return w.length > 5 ? w.slice(0, w.length - 1) : w; }; // Kometa → komet (Kometu, Kometě…)
  return X.cat().find((c) => c.type === "naramek" && (n.includes(stem(c.short)) || new RegExp(`\\b${norm(c.code)}\\b`).test(n)));
}
function reply(name, text, ctx) {
  const n = norm(text), at = name ? `@${name.replace(/^@/, "")} ` : "", club = clubIn(text), out = [];
  let dm = null;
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
  if (!out.length) out.push(["ostatní", `${at}Díky za komentář! 🙌🏒`]);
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
        <label class="small muted">Ke kterému příspěvku? (u „Uhodni hráče“ pozná správné tipy)</label>
        <select id="cmCtx"><option value="">— obecně —</option>${list.map((p) => `<option value="${p.id}" ${CM.ctx === p.id ? "selected" : ""}>${esc(p.title)}</option>`).join("")}</select>
        <textarea id="cmRaw" rows="12" placeholder="petr_hokej: kolik to stojí?\nanna.k: máte i Kometu?\ntomas99: Jágr\nlucie: pecka 🔥">${esc(CM.raw)}</textarea>
        <div class="row"><button class="pill red" id="cmGo">Napsat odpovědi</button>${aiBtn("cmAi", "✨ Odpovědi s AI")}</div>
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
  $("#cmCtx").onchange = (e) => (CM.ctx = e.target.value);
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
    const clubs = X.cat().filter((c) => c.type === "naramek").map((c) => `${c.short} (${c.code}): ${c.url || SHOP}`).join("; ");
    const j = await ai(`Odpověz na komentáře pod naším Instagram příspěvkem${ctx ? ` „${ctx.title}“` : ""}.${ctx?.spec?.player ? ` Je to kvíz, správná odpověď: ${ctx.spec.player.name} (neprozrazuj ji tomu, kdo netrefil).` : ""}
Kluby v nabídce: ${clubs}. Konfigurátor vlastní zkratky: ${SHOP}.
Pravidla: každému odpověz osobně (@jméno), krátce (max 2 věty), tykej, odpověz přesně na to, na co se ptá. Když chce produkt/odkaz/klub, napiš „posílám do zpráv“ a připrav i DM s konkrétním odkazem a kódem OFFSIDE15. Když klub nemáme, nabídni konfigurátor. Na stížnost se omluv a pozvi do DM.
Komentáře: ${JSON.stringify(cs)}
Vrať JSON [{"name":"...","reply":"...","dm":"... nebo null","tags":["cena|klub|kvíz|..."]}] ve stejném pořadí.`, { json: true, temperature: 0.7 });
    const arr = Array.isArray(j) ? j : j.replies || [];
    CM.out = cs.map((c, i) => ({ ...c, reply: arr[i]?.reply || reply(c.name, c.text, ctx).text, dm: arr[i]?.dm || null, tags: arr[i]?.tags || ["AI"] }));
    drawOut();
  });
}
