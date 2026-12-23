import { playerSVG } from "./player.js?v=1798018699984";
import { HOOKS, COVERS, GOALS, reelScore, keywordCta, HOOK_RULES, ANGLES } from "./lib/hooks.mjs?v=1798018699984";
import { HOOK_FAMILIES } from "./lib/hookformulas.mjs?v=1798018699984";
import { FAMILY_OF } from "./lib/hookcatalog.mjs?v=1798018699984";
// which of the 8 hook families the opening scene uses (shown next to "Jiný hook")
const famOf = (P, s) => { const bank = P.spec.hooks || HOOKS[P.template] || [], h = bank.find((x) => x.text === s.text), c = h?.cat || (s.text === P.spec.scenes?.[0]?.text ? P.spec.hookCat : null);
  return c && HOOK_FAMILIES[c] ? `${HOOK_FAMILIES[c].icon} ${HOOK_FAMILIES[c].name}` : ""; };
import { parseFan, valkaCount, applyVariant, VARIANT_STYLES } from "./lib/templates.mjs?v=1798018699984";
import { manychat, MC_GLOBAL, WALLPAPERS } from "./lib/manychat.mjs?v=1798018699984";
import { switchHook, checkEpisode } from "./lib/episode.mjs?v=1798018699984";
import { tallyComments, decide } from "./lib/votes.mjs?v=1798018699984";
import { hookStats, normalizePosts } from "./lib/analytics.mjs?v=1798018699984";
import { ai, hasAI } from "./ai.js?v=1798018699984";
import * as OSGemini from "./gemini.js?v=1798018699984";
window.OSGemini = OSGemini;
import { initTools, refreshTools } from "./tools.js?v=1798018699984";
import { paintIcons } from "./icons.js?v=1798018699984";
import { tryonSelect } from "./tryon.js?v=1798018699984";
// Studio UI: project list, live preview (stage.html in an iframe), scene editor, voice, caption, render.
const $ = (s) => document.querySelector(s);
// On github.io there is no server: web/local-api.js puts an in-browser implementation on window.LOCAL_API.
const WEB = !!window.LOCAL_API;
const api = window.LOCAL_API || async function (url, opts = {}) {
  const r = await fetch(url, { ...opts, body: opts.body && !(opts.body instanceof Blob) ? JSON.stringify(opts.body) : opts.body });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || r.statusText);
  return j;
};
const toast = (t) => { const e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => e.classList.remove("on"), 2200); };
window.toast = toast; // used by the Mac app after a download
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const busy = async (btn, fn) => { btn.disabled = true; try { await fn(); } catch (e) { toast("Chyba: " + e.message); console.error(e); } finally { btn.disabled = false; } };

let META, CAT = [], P = null, TL = null, playing = false, t0 = 0, tNow = 0, slide = 0;
const frame = $("#frame");
const post = (m) => frame.contentWindow.postMessage(m, "*");
const TYPE = { lhook: "Háček + náhled seznamu", lstakes: "Riziko (červený záblesk)", litem: "Bod", lrecap: "Odškrtaný seznam", lcta: "Napiš slovo → zpráva", hook: "Háček", product: "Produkt", fact: "Fakt", quiz: "Kvíz", letters: "Písmena", poll: "Anketa", code: "Slevový kód", cta: "Výzva",
  cover: "Obálka", grid: "Mřížka", promo: "Promo", comment: "Komentáře",
  kbeat: "Příběh", kgoal: "Cíl", kpledge: "Kasa", kchoice: "Volba A/B", kscene: "Scéna", kpromo: "Náramek + doprava zdarma", qshop: "Sleva na všechny kluby", tseats: "Tribuna", tstar: "Náramek dne", tcta: "Výzva: chceš tu sedět?", vhook: "Válka: úvod", vboard: "Pořadí klubů", vrules: "Jak bodovat", vcta: "Výzva (klíčové slovo)", tphone: "Tapeta v mobilu", gshare: "Označ kámoše", qintro: "Úvod kvízu", qask: "Otázka", qend: "Tvoje odpovědi", kcand: "Kandidát",
  spoll: "Anketa", squiz: "Kvíz", sreveal: "Odpověď", sask: "Otázky", sslider: "Posuvník", snew: "Novinka", spromo: "Akce", sannounce: "Oznámení", snewpost: "Nové video", scode: "Slevový kód",
  ghook: "Úvod", gclue: "Nápověda", gcount: "Odpočet", greveal: "Odhalení", gcover: "Obálka" };
let LIST = [], FILTER = "all";

/* tabs */
document.querySelectorAll("nav button").forEach((b) => b.onclick = () => {
  document.querySelectorAll("nav button").forEach((x) => x.classList.toggle("on", x === b));
  for (const t of ["dashboard", "projekty", "nastroje", "viral", "katalog", "nastaveni"]) $("#" + t).hidden = b.dataset.tab !== t;
  document.dispatchEvent(new CustomEvent("dh:zalozka", { detail: b.dataset.tab === "dashboard" ? "prehled" : b.dataset.tab }));
  if (b.dataset.tab === "nastroje") refreshTools();
  if (b.dataset.tab === "dashboard") drawDash();
  if (b.dataset.tab === "nastaveni") drawSettings();
  if (b.dataset.tab === "katalog") drawCatalog();
});

/* list */
const fmtDay = (d) => new Date(d + "T12:00").toLocaleDateString("cs-CZ", { weekday: "short", day: "numeric", month: "numeric" });
const stOf = (p) => p.status === "posted" ? ["posted", "Zveřejněno"] : p.status === "ready" ? ["ready", "Připraveno"] : p.outputs ? ["done", "Vyrenderováno"] : ["", "Koncept"];
async function loadList() {
  LIST = await api("/api/projects");
  const q = ($("#search").value || "").trim().toLowerCase();
  const show = LIST.filter((p) => (!q || p.title.toLowerCase().includes(q)) &&
    (FILTER === "all" || p.kind === FILTER || (FILTER === "plan" && p.plan) || (FILTER === "done" && (p.outputs || p.status))));
  if (FILTER === "plan") show.sort((a, b) => a.plan.localeCompare(b.plan));
  $("#list").innerHTML = show.map((p) => `<li data-id="${p.id}" class="${P?.id === p.id ? "on" : ""}"><span class="k">${KL(p.kind)}${p.outputs ? " · ✓" : ""}</span>${p.plan ? `<span class="when">📅 ${fmtDay(p.plan)}</span>` : ""}
    ${esc(p.title)}<small>${new Date(p.updated).toLocaleString("cs-CZ", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })} · ${stOf(p)[1]}</small></li>`).join("") || `<li class="muted">${LIST.length ? "Nic neodpovídá." : "Zatím nic."}</li>`;
  $("#list").querySelectorAll("li[data-id]").forEach((li) => li.onclick = () => open(li.dataset.id));
  if (!$("#dashboard").hidden) drawDash();
}
$("#search").oninput = () => loadList();
document.querySelectorAll("#filters button").forEach((b) => b.onclick = () => { FILTER = b.dataset.f; document.querySelectorAll("#filters button").forEach((x) => x.classList.toggle("on", x === b)); loadList(); });
const goTab = (t) => document.querySelector(`nav [data-tab="${t}"]`).click();

// quizzes made before the "never reveal" rule: drop the spoken answer, the 50:50 and the lock-in
async function migrateQuiz() {
  // stories made before the "no single club" rule: club bracelets → custom-text ones, end card shows all clubs
  if (P?.template === "kasa" && P.spec?.kasa?.mode === "pribeh") {
    const clubs = new Set(CAT.filter((c) => c.type === "naramek").map((c) => c.code)), nick = (t) => String(t || "OFF").toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").slice(0, 8);
    let ch = false;
    if (P.spec.hero?.item || clubs.has(P.spec.hero?.code)) { P.spec.hero = { code: "HCOFF", color: "#E30613" }; ch = true; }
    for (const x of P.spec.scenes) {
      if (x.bracelet && clubs.has(x.bracelet.code)) { x.bracelet = { code: "HCOFF", color: x.bracelet.color || "#E30613" }; ch = true; }
      if (x.type === "kcand" && x.club && clubs.has(x.club.code)) { x.club = { code: nick(x.text), color: x.club.color }; ch = true; }
      if (x.type === "kpromo" && !x.all) { Object.assign(x, { all: true, item: null, text: "TVŮJ KLUB. TVŮJ *NÁPIS*. 👇", say: "Náramek tvého klubu, nebo s vlastním nápisem. Za komentář ti pošlu kód na dopravu zdarma." }); ch = true; }
    }
    if (ch) { P = await api("/api/projects/" + P.id, { method: "PUT", body: { spec: P.spec } }); toast("Příběh upraven: žádný konkrétní klub, na konci všechny kluby"); }
    return;
  }
  if (P?.template !== "kviz-naramek") return;
  let ch = false;
  for (const q of P.spec.scenes) if (q.type === "qask" && (!q.open || /Správně je|padesát/.test(q.say || ""))) {
    Object.assign(q, { open: true, fifty: false, hide: [], say: String(q.say || "").replace(/\s*Bereme padesát na padesát!/, "").replace(/\s*Správně je[^!]*!/, "").replace(/\s*Napiš do komentářů A, B, C, nebo D!/, "").trim() }); ch = true; }
  if (ch) { P = await api("/api/projects/" + P.id, { method: "PUT", body: { spec: P.spec } }); toast("Kvíz upraven: ve videu se už neukazuje správná odpověď"); }
}
async function open(id) { P = await api("/api/projects/" + id); await migrateQuiz(); stop(); slide = 0; tNow = 1; if ($("#projekty").hidden) goTab("projekty"); draw(); loadList(); }

/* new project picker */
let pick = null;
const usedPlayers = () => LIST.map((p) => p.player).filter(Boolean);
function openPicker(kind, preset = {}) {
  const T = { reel: META.reels, carousel: META.carousels, story: META.stories }[kind];
  pick = { kind, template: preset.template || Object.keys(T)[0], items: [], player: preset.player || "" };
  $("#pickTitle").textContent = { reel: "Nový reel", carousel: "Nový carousel", story: "Nová story" }[kind];
  $("#pickMsg").value = ""; $("#pickDate").value = "";
  $("#pickPlan").value = preset.plan || "";
  const drawPick = () => {
    $("#pickList").innerHTML = Object.entries(T).map(([k, v]) => `<button data-t="${k}" class="${pick.template === k ? "on" : ""}">${v.group ? `<span class="k">${esc(v.group)}</span>` : ""}${esc(v.name)}<small>${esc(v.desc)}</small></button>`).join("");
    $("#pickList").querySelectorAll("button").forEach((x) => x.onclick = () => { pick.template = x.dataset.t; drawPick(); });
    const guess = pick.template === "uhodni-hrace" || (kind === "story" && pick.template === "kviz"), used = usedPlayers();
    $("#pickMsgRow").hidden = !(kind === "story" && pick.template === "oznameni");
    $("#pickCodeRow").hidden = !(kind === "story" && pick.template === "kod-udalost");
    $("#pickKasaRow").hidden = !(kind === "reel" && ["kasa", "epizoda"].includes(pick.template));
    $("#pickListRow").hidden = !(kind !== "story" && pick.template === "seznam");
    $("#pickQuizRow").hidden = !(kind === "reel" && pick.template === "kviz-naramek");
    $("#pickTribRow").hidden = !(kind === "reel" && pick.template === "tribuna");
    $("#pickGuessRow").hidden = !(kind === "reel" && pick.template === "uhodni-hrace");
    try { $("#pickReveal").value = localStorage.getItem("offside-reveal-v2") || "dm"; } catch {}
    $("#pickValkaRow").hidden = !(kind === "reel" && pick.template === "valka");
    if (kind === "reel" && pick.template === "valka") { $("#pickClubs").hidden = true; $("#pickClubs").previousElementSibling.hidden = true;
      try { const V = JSON.parse(localStorage.getItem("offside-valka") || "{}"); $("#pickVDay").value = V.day ? V.day + 1 : 1; } catch {} }
    if (kind === "reel" && pick.template === "tribuna") { $("#pickClubs").hidden = true; $("#pickClubs").previousElementSibling.hidden = true;
      try { const T = JSON.parse(localStorage.getItem("offside-tribuna") || "{}"); if (T.taken != null) { $("#pickTaken").value = T.taken; $("#pickDay").value = (T.day || 0) + 1; $("#pickSeats").value = T.total || 100; } } catch {} }
    try { if (!$("#pickShipQ").value) $("#pickShipQ").value = localStorage.getItem("offside-ship-code") || ""; } catch {}
    try { if (!$("#pickQCode").value) $("#pickQCode").value = localStorage.getItem("offside-quiz-code") || ""; } catch {}
    try { if (!$("#pickShip").value) $("#pickShip").value = localStorage.getItem("offside-ship-code") || ""; } catch {}
    if (kind === "reel" && ["kasa", "epizoda"].includes(pick.template)) { $("#pickClubs").hidden = true; $("#pickClubs").previousElementSibling.hidden = true; }
    $("#pickClubs").previousElementSibling.hidden = kind === "story" && ["otazky", "akce", "oznameni", "nove-video", "kod-udalost"].includes(pick.template);
    $("#pickClubs").hidden = guess || (kind === "reel" && ["valka", "tribuna", "kasa", "epizoda"].includes(pick.template)); $("#pickPlayers").hidden = !guess;
    $("#pickHint").textContent = guess ? "Hráč (bez výběru = náhodný, kterého jsi ještě nepoužil):" : "Kluby (nepovinné — jinak se vyberou náhodně):";
    $("#pickPlayers").innerHTML = [["", "🎲 Náhodný", "nepoužitý"], ...Object.entries(META.players).map(([k, v]) => [k, v.name, `#${v.num} · ${v.nation}${used.includes(k) ? " · použit" : ""}`]), ["custom", "✏️ Vlastní hráč", "vyplníš sám"]]
      .map(([k, n, d]) => `<button data-p="${k}" class="${pick.player === k ? "on" : ""} ${used.includes(k) ? "used" : ""}">${esc(n)}<small>${esc(d)}</small></button>`).join("");
    $("#pickPlayers").querySelectorAll("button").forEach((x) => x.onclick = () => { pick.player = x.dataset.p; drawPick(); });
    $("#pickClubs").innerHTML = CAT.filter((c) => c.type === "naramek").map((c) => `<button data-i="${c.id}" class="${pick.items.includes(c.id) ? "on" : ""}">${esc(c.code)} · ${esc(c.short)}</button>`).join("");
    $("#pickClubs").querySelectorAll("button").forEach((x) => x.onclick = () => {
      const i = pick.items.indexOf(x.dataset.i); i >= 0 ? pick.items.splice(i, 1) : pick.items.push(x.dataset.i); drawPick(); });
    $("#pickWordRow").hidden = pick.template !== "vlastni";
    if (kind === "story" && ["otazky", "akce", "oznameni", "nove-video", "kod-udalost"].includes(pick.template)) { $("#pickClubs").hidden = true; $("#pickPlayers").hidden = true; }
  };
  drawPick();
  if (preset.event) $("#pickEvent").value = preset.event;
  if (preset.msg) $("#pickMsg").value = preset.msg;
  $("#picker").showModal();
}

// "Od nuly": with AI every episode 1 is a brand-new story (random start, random bracelet); without AI a random mix from the built-in pools
const ODN_IDEAS = ["zimák za 1 Kč", "rolba za 1 Kč", "týmový autobus za 1 Kč", "fanklub s jedním členem", "tým z hospody", "zimák na zahradě", "liga na zamrzlém rybníku",
  "dílna na náramky v garáži", "tým čtyřletých prcků", "stánek s náramky u zimáku", "hokejová rádio stanice z kůlny", "maskot klubu ušitý z ponožek", "střídačka z gauče",
  "hokejová akademie pro důchodce", "výsledková tabule z krabic", "vlastní hokejový turnaj ve vesnici", "tréninkové centrum v kravíně", "hokejový tým zvířat z farmy"];
async function aiOdNuly() {
  const club = { code: "HCOFF", color: "#E30613", short: "vlastní nápis" }; // never one club — story bracelet is a custom-text one
  const start = ODN_IDEAS[Math.floor(Math.random() * ODN_IDEAS.length)];
  const hero = { code: club.code, color: club.color };
  toast("AI vymýšlí nový příběh…");
  try {
    const j = await ai(`Vymysli 1. díl NOVÉ smyšlené vtipné kreslené série na Instagram/TikTok pro Offside Store (ručně pletené náramky z hokejových tkaniček v barvách klubů).
Hlavní postava: maskot Offík (husky v černé mikině). Styl: „STAVÍME OD NULY“ — Offík začíná s ničím a buduje to s fanoušky. Začátek: ${start}. Peníze na to vydělává prodejem náramků.
Video musí mít obrovský dosah: háček v první vteřině (absurdní, vtipný), lidi ho musí dokoukat a komentovat. Žádná skutečná jména hráčů, bez vulgarit, česky, tykání.
Hrdina příběhu je NÁRAMEK s vlastním nápisem HCOFF (týmový náramek) — musí hrát roli. NEZMIŇUJ žádný skutečný klub, ať se do příběhu najde fanoušek jakéhokoli týmu.
Napiš: hook (úvodní scéna) a PŘESNĚ 5 scén: 1) první průšvih, 2) absurdní postava v týmu, 3) ještě horší katastrofa, 4) PLÁN: NÁRAMKY (prodej náramků zachrání situaci), 5) CLIFFHANGER v nejnapínavějším bodě. A volbu A/B, jak to má pokračovat (obě možnosti vtipné, lákavé k napsání komentáře).
Ke každé scéně prostředí "scene" z: zimak, led, satna, tribuna, zapas, dilna; "props" = 1–2 emoji; volitelně "cast":true (postava hráče) nebo "fans":true.
Vrať JSON {"name":"název série, max 4 slova","hook":{"scene":"…","props":"…","text":"MAX 4 SLOVA VELKÝMI, jedno *klíčové* slovo","sub":"pointa, max 6 slov","say":"vypravěč, max 11 slov"},"beats":[{"scene":"…","props":"…","cast":false,"fans":false,"text":"MAX 4 SLOVA VELKÝMI, jedno *klíčové*","sub":"replika nebo pointa, max 7 slov","say":"max 11 slov"}],"choice":{"text":"OTÁZKA? max 3 slova","a":{"emoji":"…","text":"max 3 slova"},"b":{"emoji":"…","text":"max 3 slova"}}}`, { json: true, temperature: 1 });
    const SC = ["zimak", "led", "satna", "tribuna", "zapas", "dilna"], beat = (x) => ({ scene: SC.includes(x.scene) ? x.scene : "led", props: x.props, text: x.text, sub: x.sub, say: x.say || x.sub,
      ...(x.fans ? { fans: [["#E30613", "#ffffff"], ["#1F4FBF", "#ffffff"]] } : {}), ...(x.cast && !x.fans ? { cast: { jersey: "#14141a", trim: "#E30613", num: String(1 + Math.floor(Math.random() * 98)) } } : {}) });
    if (!Array.isArray(j.beats) || j.beats.length < 3 || !j.hook?.text || !j.choice?.a) throw new Error("neúplná odpověď");
    return { hero, hookK: beat(j.hook), beats: j.beats.slice(0, 5).map(beat), choice: j.choice, name: j.name || start, premise: `Offík začíná od nuly: ${start}. Staví to s fanoušky a peníze vydělává prodejem náramků.` };
  } catch (e) { toast("AI: " + e.message + " — použiju náhodný příběh z knihovny"); return {}; }
}
async function createProject(body, plan) {
  // new reels of the same format rotate through the 5 versions automatically
  const variant = body.kind === "reel" ? (LIST.filter((p) => p.kind === "reel" && p.template === body.template).length % 5) + 1 : undefined;
  let cta = "native"; try { cta = localStorage.getItem("offside-cta") || "native"; } catch {}
  let x = await api("/api/projects", { method: "POST", body: { ...body, variant, used: usedPlayers(), cta } });
  if (plan) x = await api("/api/projects/" + x.id, { method: "PUT", body: { plan } });
  return x;
}
document.querySelectorAll("[data-new]").forEach((b) => b.onclick = () => openPicker(b.dataset.new));
$("#pickCancel").onclick = () => $("#picker").close();
$("#pickGo").onclick = () => busy($("#pickGo"), async () => {
  const extra = {};
  // short episode: theme = story series; the generator prefers hooks that brought orders/followers (stats from Nástroje → Růst)
  if (pick.kind === "reel" && pick.template === "epizoda") { extra.theme = $("#pickSeries").value; extra.shipCode = $("#pickShip").value.trim(); extra.stats = growthStats(); extra.recent = recentHooks(); }
  if (pick.kind === "reel" && pick.template === "kasa") { extra.mode = "pribeh"; extra.series = $("#pickSeries").value; extra.shipCode = $("#pickShip").value.trim(); try { localStorage.setItem("offside-ship-code", extra.shipCode); } catch {} }
  if (pick.kind === "reel" && (pick.template === "kasa" ? extra.series : pick.template === "epizoda" ? extra.theme : "") === "od-nuly" && hasAI()) Object.assign(extra, await aiOdNuly());
  if (pick.kind !== "story" && pick.template === "seznam") extra.topic = $("#pickTopic").value || undefined;
  if (pick.kind === "reel" && pick.template === "uhodni-hrace") { extra.reveal = $("#pickReveal").value; try { localStorage.setItem("offside-reveal-v2", extra.reveal); } catch {} }
  if (pick.kind === "reel" && pick.template === "valka") {
    let V = {}; try { V = JSON.parse(localStorage.getItem("offside-valka") || "{}"); } catch {}
    const fresh = $("#pickVNew").checked, c = valkaCount($("#pickVCom").value, CAT);
    if ($("#pickVCom").value.trim() && !c.votes) throw new Error("V komentářích jsem nenašel žádný klub — napiš řádky jako „jméno: Kometa“");
    Object.assign(extra, { prev: fresh ? {} : V.scores || {}, add: c.pts, votes: c.votes, day: fresh ? 1 : Number(String($("#pickVDay").value).replace(/\D/g, "")) || 1 });
  }
  if (pick.kind === "reel" && pick.template === "tribuna") {
    const num = (id, d) => Number(String($(id).value).replace(/\D/g, "")) || d;
    const lines = $("#pickFans").value.split(/\n+/).map((l) => l.trim()).filter(Boolean), seen = new Set();
    extra.fans = lines.map((l) => { const m = l.match(/^@?([\w.]{2,30})\s*[:\-–]\s*(.+)$/) || l.match(/^@([\w.]{2,30})\s+(.+)$/); return m ? parseFan(m[1], m[2], CAT) : null; })
      .filter((f) => f && !seen.has(f.name) && seen.add(f.name));
    if (lines.length && !extra.fans.length) throw new Error("Nenašel jsem žádné jméno — piš řádky jako „jméno: barva, NÁPIS“");
    Object.assign(extra, { total: num("#pickSeats", 100), taken: num("#pickTaken", 0), episode: num("#pickDay", 1) });
  }
  if (pick.kind === "reel" && pick.template === "kviz-naramek") {
    extra.shipCode = $("#pickShipQ").value.trim(); extra.pct = Number($("#pickQPct").value.replace(/\D/g, "")) || 20; extra.prizeCode = $("#pickQCode").value.trim() || `KVIZ${extra.pct}`;
    try { localStorage.setItem("offside-ship-code", extra.shipCode); localStorage.setItem("offside-quiz-code", extra.prizeCode); extra.usedQ = JSON.parse(localStorage.getItem("offside-quiz-used") || "[]"); } catch {}
  }
  if (pick.kind === "story" && pick.template === "kod-udalost")
    Object.assign(extra, { event: $("#pickEvent").value, pct: $("#pickPct").value, code: $("#pickCode").value.trim(), until: $("#pickUntil").value.trim() });
  if (pick.kind === "story" && pick.template === "oznameni") {
    const msg = $("#pickMsg").value.trim(); if (!msg) throw new Error("Napiš, co chceš oznámit");
    extra.message = msg; extra.date = $("#pickDate").value.trim();
    if (hasAI()) {
      toast("AI píše oznámení…");
      try {
        const j = await ai(`Udělej z tohohle oznámení Instagram story pro Offside Store: „${msg}“${extra.date ? ` (termín: ${extra.date})` : ""}.
Vrať JSON {"title":"...","sub":"..."}: title = úderný titulek VELKÝMI PÍSMENY, max 5 slov, jedno klíčové slovo v *hvězdičkách*; sub = 1–2 krátké věty, tykání, konkrétně, max 140 znaků, nic nevymýšlej.`, { json: true, temperature: 0.7 });
        if (j.title) extra.title = j.title; if (j.sub) extra.message = j.sub;
      } catch (e) { toast("AI: " + e.message); }
    } else extra.title = "DŮLEŽITÉ *OZNÁMENÍ*";
  }
  P = await createProject({ ...pick, word: $("#pickWord").value, ...extra }, $("#pickPlan").value);
  if (pick.template === "valka" && P.spec?.valka) {
    const V = P.spec.valka; try { localStorage.setItem("offside-valka", JSON.stringify({ day: V.day, scores: V.cur })); } catch {}
    P = await api("/api/projects/" + P.id, { method: "PUT", body: { title: `Válka klubů — den ${V.day}${V.votes ? ` (+${V.votes} hlasů)` : ""}` } });
  }
  if (pick.template === "tribuna" && P.spec?.tribuna) {
    const T = P.spec.tribuna; try { localStorage.setItem("offside-tribuna", JSON.stringify({ taken: T.taken, day: T.episode, total: T.total })); } catch {}
    P = await api("/api/projects/" + P.id, { method: "PUT", body: { title: `Tribuna fanoušků — den ${T.episode}${T.fans.length ? ` (+${T.fans.length})` : ""}` } });
  }
  if (pick.template === "kviz-naramek" && P.spec?.quiz) {
    try { const u = JSON.parse(localStorage.getItem("offside-quiz-used") || "[]"); localStorage.setItem("offside-quiz-used", JSON.stringify([...u, ...P.spec.quiz.questions].slice(-40))); } catch {}
    P = await api("/api/projects/" + P.id, { method: "PUT", body: { title: "Kvíz o slevu — " + (P.spec.quiz.items?.[0]?.q || "").slice(0, 40) } });
  }
  if (pick.template === "kasa" && P.spec?.kasa?.name) P = await api("/api/projects/" + P.id, { method: "PUT", body: { title: "Příběh: " + P.spec.kasa.name.replace(/ — .*$/, "") } });
  if (pick.template === "epizoda" && P.spec?.ep) P = await api("/api/projects/" + P.id, { method: "PUT", body: { title: `Epizoda: ${P.spec.ep.themeName} — díl ${P.spec.ep.episode}` } });
  if (extra.title && extra.title !== "DŮLEŽITÉ *OZNÁMENÍ*") { const t = "Oznámení — " + extra.title.replace(/\*/g, "").toLowerCase().replace(/^./, (c) => c.toUpperCase()); P = await api("/api/projects/" + P.id, { method: "PUT", body: { title: t } }); }
  $("#picker").close(); slide = 0; tNow = 1; goTab("projekty"); draw(); loadList();
});

/* editor */
const fields = (s, i) => {
  const isReel = P.kind === "reel";
  const opt = (sel) => `<option value="">—</option>` + CAT.map((c) => `<option value="${c.id}" ${c.id === sel ? "selected" : ""}>${esc(c.code ? c.code + " · " : "")}${esc(c.short || c.name)}</option>`).join("");
  return `<div class="item" data-i="${i}">
    <div class="top">${i + 1}. ${TYPE[s.type] || s.type}${s.num ? " " + s.num : ""}<span>${isReel && P.spec.scenes.length > 2 ? `<button data-act="up" title="Nahoru">↑</button><button data-act="rm" title="Odebrat">✕</button>` : ""}</span></div>
    ${s.text !== undefined ? `<label>Text na obrazovce (*slovo* = červeně)<input data-k="text" value="${esc(s.text)}"></label>` : ""}
    ${s.sub !== undefined ? `<label>Podtitulek<input data-k="sub" value="${esc(s.sub)}"></label>` : ""}
    ${s.bubble !== undefined ? `<label>Bublina maskota<input data-k="bubble" value="${esc(s.bubble)}"></label>` : ""}
    ${isReel ? `<div class="two"><label>Hlas říká<input data-k="say" value="${esc(s.say || "")}"></label><label>Délka (s)<input data-k="dur" type="number" step="0.1" value="${s.dur || 2}"></label></div>` : ""}
    ${s.item !== undefined ? `<label>Produkt<select data-k="item">${opt(s.item)}</select></label>` : ""}
    ${i === 0 && (P.spec.hooks || HOOKS[P.template] || COVERS[P.template]) ? `<button class="alt" data-alt="hook">🎣 Jiný hook${famOf(P, s) ? ` <small>(teď: ${esc(famOf(P, s))})</small>` : ""}</button>` : ""}
    ${s.type === "cta" || (!isReel && i === list.length - 1 && s.bubble !== undefined) ? `<label>Cíl výzvy<select data-goal>${`<option value="">— vyber —</option>` + Object.entries(GOALS).map(([k, g]) => `<option value="${k}">${g.name}: ${esc(isReel ? g.say : g.bubble)}</option>`).join("")}</select></label>` : ""}
    ${s.date !== undefined ? `<label>Datum / termín<input data-k="date" value="${esc(s.date)}"></label>` : ""}
    ${s.type === "kpledge" ? `<div class="three"><label>❤️ lajk ${s.unit === "Kč" ? "Kč" : s.unit === "🧵" ? "🧵" : "b."}<input data-kv="like" value="${esc(s.values.like)}"></label><label>💬 komentář ${s.unit === "Kč" ? "Kč" : s.unit === "🧵" ? "🧵" : "b."}<input data-kv="com" value="${esc(s.values.com)}"></label><label>🔁 sdílení ${s.unit === "Kč" ? "Kč" : s.unit === "🧵" ? "🧵" : "b."}<input data-kv="share" value="${esc(s.values.share)}"></label></div>
      <div class="three"><label>➕ follow ${s.unit === "Kč" ? "Kč" : s.unit === "🧵" ? "🧵" : "b."}<input data-kv="follow" value="${esc(s.values.follow)}"></label><label>Cíl (${s.unit === "Kč" ? "Kč" : "bodů"})<input data-kt value="${esc(P.spec.kasa?.target || 0)}"></label><label>Odměna / slib<input data-kr value="${esc(s.reward || "")}"></label></div>` : ""}
    ${s.type === "kchoice" ? `<div class="three"><label>A emoji<input data-kc="a.emoji" value="${esc(s.a.emoji)}"></label><label style="grid-column:span 2">A text<input data-kc="a.text" value="${esc(s.a.text)}"></label></div>
      <div class="three"><label>B emoji<input data-kc="b.emoji" value="${esc(s.b.emoji)}"></label><label style="grid-column:span 2">B text<input data-kc="b.text" value="${esc(s.b.text)}"></label></div>
      <button class="alt" data-next>➡️ Další díl (spočítat kasu a hlasy)</button>` : ""}
    ${s.type === "qask" ? `<label>Odpovědi A | B | C | D<input data-qa value="${esc((s.answers || []).join(" | "))}"></label>
      <label>Správná odpověď<select data-qc>${["A", "B", "C", "D"].map((L, k) => `<option value="${k}" ${s.correct === k ? "selected" : ""}>${L}</option>`).join("")}</select></label>
      ${s.open ? `<p class="muted small">🔒 Ve videu se odpověď neukáže. Klíč celého kvízu: <b>${esc(P.spec.quiz?.key || "")}</b> — do připnutého komentáře až za den.</p>`
        : s.last ? `<p class="muted small">🔒 Tuhle otázku řeší lidi v komentářích. Do připnutého komentáře (až za den): <b>„Správně je ${"ABCD"[s.correct]}) ${esc(s.answers?.[s.correct] || "")}“</b></p>` : ""}` : ""}
    ${s.type === "kbeat" ? `<label>Emoji<input data-k="emoji" value="${esc(s.emoji || "")}"></label>` : ""}
    ${s.type === "kscene" ? `<div class="two"><label>Prostředí<select data-k="scene">${[["zimak", "Zimák (venku, prší)"], ["led", "Kluziště s brankou"], ["zapas", "Zápas (plná tribuna)"], ["satna", "Šatna"], ["tribuna", "Tribuna s fanoušky"], ["dilna", "Dílna (pletení)"]].map(([k, n]) => `<option value="${k}" ${s.scene === k ? "selected" : ""}>${n}</option>`).join("")}</select></label>
      <label>Rekvizity (emoji)<input data-k="props" value="${esc(s.props || "")}"></label></div>` : ""}
    ${s.type === "scode" ? `<label>Událost (nahoře)<input data-k="label" value="${esc(s.label)}"></label>
      <div class="three"><label>Sleva %<input data-k="pct" value="${esc(s.pct)}"></label><label>Kód<input data-k="code" value="${esc(s.code)}"></label><label>Platí<input data-k="until" value="${esc(s.until)}"></label></div>` : ""}
    ${s.sticker ? `<label>Nálepka ${esc(s.sticker.kind)} — text<input data-sk="text" value="${esc(s.sticker.text || "")}"></label>
      ${s.sticker.options ? `<label>Možnosti (oddělené |)<input data-sk="options" value="${esc(s.sticker.options.join(" | "))}"></label>` : ""}
      ${s.sticker.correct !== undefined ? `<label>Správná odpověď<input data-sk="correct" value="${esc(s.sticker.correct)}"></label>` : ""}` : ""}
    ${P.spec.keyword && (s.type === "cta" || (!isReel && i === list.length - 1 && s.bubble !== undefined)) ? `<label>Klíčové slovo do komentářů (odkaz pak pošleš do DM)<input data-kw value="${esc(P.spec.keyword)}"></label>` : ""}
    ${s.type === "greveal" && P.spec.player ? `<div class="three"><label>Číslo dresu<input data-pk="num" value="${esc(P.spec.player.num)}"></label>
      <label>Barva dresu<input data-pk="c0" type="color" value="${esc(P.spec.player.colors?.[0] || "#E30613")}"></label>
      <label>Barva lemu<input data-pk="c1" type="color" value="${esc(P.spec.player.colors?.[1] || "#FFFFFF")}"></label></div>` : ""}
  </div>`;
};

/* ───────── short episode: hook variants A/B/C, captions per platform, UTM links, QA ───────── */
const GROWTH_KEY = "offside-growth-posts";
function growthStats() { try { return hookStats(normalizePosts(JSON.parse(localStorage.getItem(GROWTH_KEY) || "[]"))); } catch { return {}; } }
function recentHooks() { return LIST.filter((p) => p.template === "epizoda").slice(0, 6).map((p) => p.hookId).filter(Boolean); }
function epPanel() {
  const e = P.spec.ep, qa = checkEpisode(P.spec, CAT), cp = (t) => `<button class="pill small" data-cp="${esc(t)}">Kopírovat</button>`;
  return `<div class="eppanel">
    <h4>🎬 Epizoda · ${esc(e.themeName)} · díl ${e.episode} · ${e.total} s</h4>
    <p class="muted small">Hook do 2 s → konflikt → zvrat → skutečný produkt → 0,8 s ticho → hlasování A/B (jediná výzva). Konec plynule navazuje na začátek.</p>
    <div class="epv">${e.variants.map((v) => `<button class="pill small ${v.variant === e.hook.variant ? "red" : "ghost"}" data-hv="${v.variant}" title="${esc(HOOK_FAMILIES[FAMILY_OF[v.formula]]?.why || v.formula)}"><b>${v.variant}</b> ${esc(HOOK_FAMILIES[FAMILY_OF[v.formula]]?.icon || "")} ${esc(v.text.replace(/\*/g, ""))}</button>`).join("")}</div>
    <p class="muted small">Test: varianta A na Instagram, B na TikTok, C jako zkušební reel (Trial reels) jen pro nesledující. Každá má vlastní UTM, takže objednávky se připíšou správnému hooku.</p>
    <p class="small"><b>Prvních 20 snímků:</b> ${esc(e.hook.visual)}</p>
    ${Object.entries(e.platforms).map(([k, c]) => `<div class="var"><div class="vHead"><b>${k === "ig" ? "Instagram" : "TikTok"} popisek</b>${cp(c.text + "\n\n" + c.hashtags.join(" "))}</div><pre class="small" style="white-space:pre-wrap">${esc(c.text)}\n\n${esc(c.hashtags.join(" "))}</pre></div>`).join("")}
    <div class="var"><div class="vHead"><b>Odkazy s UTM</b></div>${Object.entries(e.links || {}).map(([k, u]) => `<div class="row small"><span style="min-width:110px">${{ ig: "IG story nálepka", tt: "TikTok", dm: "ManyChat (DM)", bio: "Odkaz v profilu" }[k] || k}</span><code style="overflow-wrap:anywhere">${esc(u)}</code>${cp(u)}</div>`).join("")}</div>
    <div class="var"><div class="vHead"><b>Kontrola před zveřejněním</b></div>${qa.length ? `<ul class="small warn">${qa.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p class="small">✓ Hook do 2 s, délka, hlasování na konci, 1 výzva, produkt z e-shopu, označení obchodního sdělení, odkaz 1× v popisku, žádné zakázané fráze. <b>Zveřejňuješ ručně ty</b>, nic se neposílá samo.</p>`}</div>
    <p class="muted small">Doporučené časy: denně ${e.slots.daily.join(" nebo ")} (střídej kvůli testu), hlavní díl ${esc(e.slots.weekly)}.</p></div>`;
}
function bindEpPanel() {
  $("#items").querySelectorAll("[data-hv]").forEach((b) => b.onclick = () => { P.spec = switchHook(P.spec, b.dataset.hv, CAT); P.spec.mc = manychat(P.spec, CAT); save(true); draw(); });
  $("#items").querySelectorAll(".eppanel [data-cp]").forEach((b) => b.onclick = () => { navigator.clipboard.writeText(b.dataset.cp); toast("Zkopírováno"); });
}

function draw() {
  $("#empty").hidden = !!P; $("#editor").hidden = !P; $("#frameWrap").hidden = !P;
  if (!P) return;
  const reel = P.kind === "reel";
  $("#title").value = P.title;
  $("#plan").value = P.plan || ""; $("#status").value = P.status || "";
  $("#rebuild").textContent = P.template === "uhodni-hrace" || (P.kind === "story" && P.template === "kviz") ? "↻ Jiný hráč" : "↻ Jiné kluby";
  $("#rebuild").hidden = P.kind === "story" && ["otazky", "akce", "oznameni", "nove-video", "kod-udalost"].includes(P.template);
  $("#variantRow").hidden = !reel;
  if (reel) { $("#variant").innerHTML = VARIANT_STYLES.map((s, i) => `<option value="${i + 1}">Verze ${i + 1} · ${esc(s.name)}</option>`).join(""); $("#variant").value = String(P.spec.variant || 1); }
  const list = reel ? P.spec.scenes : P.spec.slides;
  $("#items").innerHTML = (reel && P.spec.ep ? epPanel() : "") + list.map(fields).join("");
  if (reel && P.spec.ep) bindEpPanel();
  $("#items").querySelectorAll(".item").forEach((el) => {
    const i = +el.dataset.i;
    el.querySelectorAll("[data-k]").forEach((inp) => inp.oninput = () => {
      const k = inp.dataset.k; list[i][k] = k === "dur" ? Number(inp.value) : inp.value;
      if (k === "item") { // a new product brings its own code / club / spoken name
        const c = CAT.find((x) => x.id === inp.value);
        if (c && ["product", "quiz"].includes(list[i].type)) {
          Object.assign(list[i], { text: c.code || c.name, sub: c.club || c.name });
          if (P.kind === "reel") list[i].say = list[i].type === "quiz" ? list[i].say : (c.short || c.name) + ".";
          save(true); draw(); return;
        }
      }
      save(); refresh();
    });
    el.querySelector("[data-alt]")?.addEventListener("click", () => {
      if (P.kind === "reel") {
        const bank = P.spec.hooks || HOOKS[P.template] || [], cur = bank.findIndex((h) => h.text === list[i].text), h = bank[(cur + 1) % bank.length];
        Object.assign(list[i], { text: h.text, say: h.say, ...(h.cat ? { cat: h.cat } : {}) }); if (h.cat) P.spec.hookCat = h.cat;
        if (h.cat) toast(`Hook: ${HOOK_FAMILIES[h.cat]?.icon || ""} ${HOOK_FAMILIES[h.cat]?.name || h.cat}${h.check || HOOK_FAMILIES[h.cat]?.check ? " · použij jen, pokud je to pravda" : ""}`);
      } else {
        const bank = COVERS[P.template] || [], cur = bank.indexOf(list[i].text); list[i].text = bank[(cur + 1) % bank.length];
      }
      save(true); draw();
    });
    el.querySelector("[data-goal]")?.addEventListener("change", (e) => {
      const g = GOALS[e.target.value]; if (!g) return;
      if (e.target.value === "dm") { P.spec.keyword = P.spec.keyword || g.keyword; return applyKw(list[i]); }
      delete P.spec.keyword;
      if (P.kind === "reel") { list[i].say = g.say; if (list[i].type === "cta") list[i].sub = `Kód *${P.spec.code || "OFFSIDE15"}* = −15 %`; } else list[i].bubble = g.bubble;
      save(true); draw();
    });
    el.querySelector("[data-kw]")?.addEventListener("change", (e) => { P.spec.keyword = e.target.value.trim().toUpperCase().replace(/[^A-ZÁ-Ž0-9]/g, "") || "KLUB"; applyKw(list[i]); });
    el.querySelectorAll("[data-kv]").forEach((inp) => inp.oninput = () => {
      list[i].values[inp.dataset.kv] = Number(inp.value.replace(/\D/g, "")) || 0; P.spec.kasa.values = list[i].values;
      const u = list[i].unit === "Kč" ? "korun" : list[i].unit === "🧵" ? "tkaniček" : "bodů", V = list[i].values;
      list[i].say = `Lajk je ${V.like} ${u}, komentář ${V.com}, sdílení ${V.share} a follow ${V.follow}. ${String(list[i].reward || "").replace(/\*/g, "")}`;
      save(); refresh();
    });
    el.querySelector("[data-kt]")?.addEventListener("input", (e) => { P.spec.kasa.target = Number(e.target.value.replace(/\D/g, "")) || 0; const g = P.spec.scenes.find((x) => x.type === "kgoal"); if (g) g.target = P.spec.kasa.target; save(); refresh(); });
    el.querySelector("[data-kr]")?.addEventListener("input", (e) => { list[i].reward = e.target.value; P.spec.kasa.reward = e.target.value; save(); refresh(); });
    el.querySelectorAll("[data-kc]").forEach((inp) => inp.oninput = () => {
      const [o, k] = inp.dataset.kc.split("."); list[i][o] = { ...list[i][o], [k]: inp.value }; P.spec.kasa.choice = { text: list[i].text, a: list[i].a, b: list[i].b };
      save(); refresh();
    });
    el.querySelector("[data-next]")?.addEventListener("click", () => openNextEpisode());
    const qSync = () => {
      const q = list[i], SAYL = ["áčko", "béčko", "céčko", "déčko"];
      if (q.fifty) { const w = [0, 1, 2, 3].filter((k) => k !== q.correct); q.hide = w.filter((k) => k !== w[0]).slice(0, 2); }
      if (q.open && P.spec.quiz) { const qs = P.spec.scenes.filter((x) => x.type === "qask"); P.spec.quiz.items = qs.map((x) => ({ q: plainT(x.text), answers: x.answers, correct: x.correct, letter: "ABCD"[x.correct] })); P.spec.quiz.key = P.spec.quiz.items.map((x) => x.letter).join(""); }
      else if (q.last && P.spec.quiz) P.spec.quiz.final = { q: plainT(q.text), answers: q.answers, correct: q.correct, letter: "ABCD"[q.correct] };
      else q.say = `${plainT(q.text)}${q.fifty ? " Bereme padesát na padesát!" : ""} Správně je ${SAYL[q.correct]}, ${q.answers[q.correct] || ""}!`;
      save(); refresh();
    };
    el.querySelector("[data-qa]")?.addEventListener("change", (e) => { const a = e.target.value.split("|").map((x) => x.trim()); list[i].answers = [0, 1, 2, 3].map((k) => a[k] || "—"); qSync(); });
    el.querySelector("[data-qc]")?.addEventListener("change", (e) => { list[i].correct = Number(e.target.value); qSync(); draw(); });
    el.querySelectorAll("[data-sk]").forEach((inp) => inp.oninput = () => {
      const st = list[i].sticker, k = inp.dataset.sk;
      st[k] = k === "options" ? inp.value.split("|").map((x) => x.trim()).filter(Boolean) : inp.value;
      save(); drawStickers();
    });
    el.querySelectorAll("[data-pk]").forEach((inp) => inp.oninput = () => {
      const pl = P.spec.player, k = inp.dataset.pk;
      if (k === "num") pl.num = inp.value.replace(/\D/g, "").slice(0, 2);
      else { pl.colors = [...(pl.colors || ["#E30613", "#FFFFFF"])]; pl.colors[k === "c0" ? 0 : 1] = inp.value; }
      save(); refresh();
    });
    el.querySelectorAll("[data-act]").forEach((b) => b.onclick = () => {
      if (b.dataset.act === "rm") list.splice(i, 1);
      if (b.dataset.act === "up" && i > 0) [list[i - 1], list[i]] = [list[i], list[i - 1]];
      save(true); draw();
    });
  });
  document.querySelectorAll(".reelOnly").forEach((e) => (e.hidden = !reel));
  $("#mOn").checked = P.spec.mascot?.on !== false; $("#mBubble").checked = !!P.spec.mascot?.bubble; $("#sound").checked = P.spec.sound !== "none"; $("#music").checked = P.spec.music !== false;
  $("#frameWrap").classList.toggle("slide", !reel); $("#frameWrap").classList.toggle("story", P.kind === "story");
  $("#capBox").hidden = P.kind === "story"; $("#stickBox").hidden = P.kind !== "story";
  if (P.kind === "story") drawStickers();
  $("#controls").hidden = !reel; $("#slideNav").hidden = reel;
  if (reel) {
    const v = P.voice;
    $("#voiceState").innerHTML = v ? `Hlas: <b>${({ say: "náhledový (Zuzana)", gemini: "AI — Puck (Gemini)", piper: "AI — Jirka (Piper)" })[v.kind] || "nahraný"}</b>, ${v.duration.toFixed(1)} s.` +
      (P.voiceStale ? ` <span class="warn">Text se od namluvení změnil — vytvoř hlas znovu.</span>` : "") : "Bez hlasu — délky scén podle čísel, maskot mluví v bublině.";
    $("#script").textContent = P.spec.scenes.map((s) => s.say).filter(Boolean).join("\n");
    $("#audio").src = v ? v.url || `/projects/${P.id}/${v.file}?${v.duration}` : "";
  } else {
    $("#slideNav").innerHTML = list.map((_, i) => `<button class="${i === slide ? "on" : ""}">${i + 1}</button>`).join("");
    $("#slideNav").querySelectorAll("button").forEach((b, i) => b.onclick = () => { slide = i; post({ cmd: "slide", i }); draw(); });
  }
  drawCaption();
  if (reel) drawScore();
  drawOutputs(P.outputs);
  refresh();
}

let saveT;
function save(now) {
  clearTimeout(saveT);
  const go = async () => { const x = await api("/api/projects/" + P.id, { method: "PUT", body: { spec: P.spec, caption: P.caption, title: P.title } }); P.voiceStale = x.voiceStale; if (P.kind === "reel") $("#voiceState").querySelector(".warn") || (x.voiceStale && draw()); };
  now ? go() : (saveT = setTimeout(go, 500));
}
let refT;
function refresh() {
  clearTimeout(refT);
  refT = setTimeout(() => {
    if (P.kind === "reel") post({ cmd: "reel", spec: P.spec, catalog: CAT, voice: P.voiceStale ? null : P.voice, t: tNow });
    else post({ cmd: "slides", spec: P.spec, catalog: CAT, i: slide });
  }, 120);
}
window.addEventListener("message", (e) => { if (e.data?.cmd === "tl") { TL = e.data.tl; tNow = Math.min(tNow, TL.total); showTime(); } });

$("#title").oninput = () => { P.title = $("#title").value; save(); };
$("#plan").onchange = async () => { P.plan = $("#plan").value || null; await api("/api/projects/" + P.id, { method: "PUT", body: { plan: P.plan } }); loadList(); toast(P.plan ? "Naplánováno na " + fmtDay(P.plan) : "Bez termínu"); };
$("#status").onchange = async () => { P.status = $("#status").value || null; await api("/api/projects/" + P.id, { method: "PUT", body: { status: P.status } }); loadList(); };
$("#dup").onclick = () => busy($("#dup"), async () => { P = await api(`/api/projects/${P.id}/duplicate`, { method: "POST" }); draw(); loadList(); toast("Zkopírováno"); });
$("#mOn").onchange = () => { P.spec.mascot = { ...P.spec.mascot, on: $("#mOn").checked }; save(); refresh(); };
$("#mBubble").onchange = () => { P.spec.mascot = { ...P.spec.mascot, bubble: $("#mBubble").checked }; save(); refresh(); };
$("#sound").onchange = () => { P.spec.sound = $("#sound").checked ? "hits" : "none"; save(); };
$("#music").onchange = () => { P.spec.music = $("#music").checked; save(); };
$("#variant").onchange = () => busy($("#variant"), async () => {
  const v = +$("#variant").value, spec = applyVariant(P.spec, v);
  P = await api(`/api/projects/${P.id}`, { method: "PUT", body: { spec } });
  P = await api(`/api/projects/${P.id}/caption`, { method: "POST", body: { seed: (P.spec.seed || 1) + v * 7919 } });
  draw(); loadList(); toast(`Verze ${v}: ${VARIANT_STYLES[v - 1].name}${P.voice ? " · vygeneruj nový hlas" : ""}`);
});
$("#rebuild").onclick = () => busy($("#rebuild"), async () => { P = await api(`/api/projects/${P.id}/rebuild`, { method: "POST", body: { used: usedPlayers() } }); draw(); loadList(); });
$("#del").onclick = async () => { if (!confirm("Smazat projekt „" + P.title + "“ i s vyrenderovanými soubory?")) return; await api("/api/projects/" + P.id, { method: "DELETE" }); P = null; draw(); loadList(); };

/* playback */
const showTime = () => { $("#time").textContent = tNow.toFixed(1) + " s"; if (TL) $("#scrub").value = Math.round((tNow / TL.total) * 1000); };
function stop() { playing = false; $("#play").textContent = "▶ Přehrát"; $("#audio").pause(); }
// web: preview plays the real mix (voice + beat + effects), cached until the spec or voice changes
let MIX = { key: "", url: "" };
async function mixFor() {
  const key = JSON.stringify([P.id, P.spec, P.voiceStale ? 0 : P.voice?.duration, TL?.total]);
  if (MIX.key !== key) { toast("Míchám zvuk…"); MIX = { key, url: (await api(`/api/projects/${P.id}/mix`, { method: "POST", body: { tl: TL } })).url }; }
  return MIX.url;
}
$("#play").onclick = async () => {
  if (playing) return stop();
  if (!TL) return;
  if (tNow >= TL.total - 0.05) tNow = 0;
  const a = $("#audio"), v = P.voiceStale ? null : P.voice;
  let mix = null;
  if (WEB) { try { mix = await mixFor(); } catch (e) { console.warn(e); } }
  if (mix) { if (a.src !== mix) a.src = mix; a.currentTime = tNow; a.play(); }
  playing = true; $("#play").textContent = "❚❚ Pauza"; t0 = performance.now() - tNow * 1000;
  const tick = () => {
    if (!playing) return;
    tNow = mix && !a.paused ? a.currentTime : (performance.now() - t0) / 1000; // audio is the clock → picture follows sound
    if (!mix && v && a.src) { const at = tNow - (v.at ?? 0.25); if (at >= 0 && a.paused) { a.currentTime = at; a.play(); } }
    if (tNow >= TL.total) { tNow = TL.total; stop(); }
    post({ cmd: "at", t: tNow }); showTime();
    requestAnimationFrame(tick);
  };
  tick();
};
$("#scrub").oninput = () => { stop(); if (!TL) return; tNow = ($("#scrub").value / 1000) * TL.total; post({ cmd: "at", t: tNow }); showTime(); };

/* voice */
$("#tts").onclick = () => busy($("#tts"), async () => { P = await api(`/api/projects/${P.id}/voice/tts`, { method: "POST" }); stop(); tNow = 0; draw(); toast("Realistický hlas hotový"); });
$("#say").onclick = () => busy($("#say"), async () => { P = await api(`/api/projects/${P.id}/voice/say`, { method: "POST" }); stop(); tNow = 0; draw(); toast("Náhledový hlas hotový"); });
$("#voiceFile").onchange = () => busy($("#say"), async () => {
  const f = $("#voiceFile").files[0]; if (!f) return;
  toast(WEB ? "Zarovnávám hlas k textu…" : "Zarovnávám hlas k textu (whisper)…");
  P = await api(`/api/projects/${P.id}/voice/upload?ext=${f.name.split(".").pop()}`, { method: "POST", body: f });
  $("#voiceFile").value = ""; stop(); tNow = 0; draw(); toast("Hlas nahraný a zarovnaný");
});
$("#voiceDel").onclick = () => busy($("#voiceDel"), async () => { P = await api(`/api/projects/${P.id}/voice`, { method: "DELETE" }); draw(); });
$("#copyScript").onclick = () => { navigator.clipboard.writeText($("#script").textContent); toast("Text zkopírován"); };

/* caption */
function applyKw(sc) {
  const k = keywordCta(P.spec.keyword);
  if (P.kind === "reel") Object.assign(sc, { say: k.say, sub: k.sub }); else sc.bubble = k.bubble;
  P.caption.text = P.caption.text.replace(/\n\n[^\n]*(kód|odkaz|komentář)[^\n]*$/i, "") + `\n\nNapiš do komentářů ${P.spec.keyword} a pošlu ti odkaz se slevou do zpráv 📩`;
  P.caption.comment = `Napiš ${P.spec.keyword} 👇 a odkaz se slevou ti pošlu do zpráv`;
  save(true); draw(); toast(`Klíčové slovo ${P.spec.keyword} — odpovědi a DM připraví Nástroje → Komentáře`);
}
function drawStickers() {
  const L = P.spec.slides.map((s, i) => [s, i]).filter(([s]) => s.sticker);
  $("#stickers").innerHTML = L.length ? L.map(([s, i]) => { const st = s.sticker, txt = [st.text, ...(st.options || [])].filter(Boolean).join("\n");
    return `<div class="stk-item"><b>Story ${i + 1}: nálepka „${esc(st.kind)}“</b>
      ${st.text ? `<div>Text: <b>${esc(st.text)}</b></div>` : ""}
      ${st.options ? `<div class="opts">${st.options.map((o) => `<span class="${o === st.correct ? "ok" : ""}">${esc(o)}${o === st.correct ? " ✓ správně" : ""}</span>`).join("")}</div>` : ""}
      ${st.label ? `<div>Popisek odkazu: <b>${esc(st.label)}</b></div>` : ""}
      <button class="pill small" data-copy="${esc(txt)}">Kopírovat texty</button></div>`; }).join("")
    : `<p class="muted small">Tahle story nepotřebuje žádnou nálepku — jen ji nahraj.</p>`;
  $("#stickers").querySelectorAll("[data-copy]").forEach((b) => b.onclick = () => { navigator.clipboard.writeText(b.dataset.copy); toast("Zkopírováno — vlož do nálepky"); });
}
// ManyChat setup for the open project — every block copyable straight into ManyChat
function drawMC() {
  if (!P?.spec) return;
  if (P.spec.cta === "native") { $("#mcBody").innerHTML = `<p class="muted small">Tenhle příspěvek ManyChat nepotřebuje: video končí výzvou poslat ho kámošovi, uložit si ho a odpovědět v komentářích. Na komentáře odpovídej sám, hlavně v první hodině po zveřejnění. ManyChat zapneš v Nastavení → Výzva na konci videa.</p>`; return; }
  const m = manychat(P.spec, CAT), row = (lab, txt) => `<div class="mcrow"><div class="lab">${lab}<button data-mc="${esc(txt)}">Kopírovat</button></div><pre>${esc(txt)}</pre></div>`;
  $("#mcBody").innerHTML = [
    row("1 · Spouštěč", m.trigger === "any" ? `Komentář pod TÍMHLE příspěvkem: jakýkoli text\n(ve videu: „${m.cta}“)` : `Komentář pod TÍMHLE příspěvkem obsahuje slovo:\n${m.variants.join(", ")}`),
    row("2 · Veřejná odpověď (ManyChat je střídá)", m.publicReplies.join("\n")),
    row("3 · Zpráva do DM s tlačítkem", `${m.follow.text}\n\n[Tlačítko] ${m.follow.button}`),
    ...(m.rewardParts.length > 1 ? m.rewardParts.map((t, k) => row(`4${"abcd"[k]} · Po kliknutí: odměna, zpráva ${k + 1} z ${m.rewardParts.length} (ManyChat: max. 1000 znaků na blok, dej je pod sebe)`, t))
      : [row("4 · Po kliknutí: odměna", m.reward)]),
    ...(m.setup ? [row("5 · Nastavení navíc", m.setup)] : []),
  ].join("") + `<p class="muted small" style="margin:10px 0 0">Tip: v kroku 3 zapni v ManyChatu ověření, že tě sleduje (pokud ho tvůj tarif nabízí). Jinak tlačítko funguje jako slib, a i tak výrazně zvedá počet sledujících.</p>`;
  $("#mcBody").querySelectorAll("[data-mc]").forEach((b) => b.onclick = () => { navigator.clipboard.writeText(b.dataset.mc); toast("Zkopírováno do ManyChatu"); });
}
function drawCaption() {
  drawMC();
  $("#capText").value = P.caption.text; $("#capTags").value = P.caption.hashtags.join(" "); $("#capComment").value = P.caption.comment || ""; $("#capAlt").value = P.caption.alt || ""; $("#capAnsRow").hidden = !P.caption.answer; $("#capAns").value = P.caption.answer || "";
  const more = (P.caption.more || []).filter((t) => !P.caption.hashtags.includes(t));
  $("#capMore").innerHTML = (P.caption.hashtags.length > 5 ? `<span class="warn">Instagram bere max. 5 hashtagů. </span>` : "") + (more.length ? "Další: " + more.map((t) => `<button data-tag="${esc(t)}">${esc(t)}</button>`).join("") : "");
  $("#capMore").querySelectorAll("[data-tag]").forEach((b) => b.onclick = () => { const tags = P.caption.hashtags; if (tags.length >= 5) tags.pop(); tags.push(b.dataset.tag); save(); drawCaption(); });
}
function drawScore() {
  const { score, checks } = reelScore(P.spec, P.voiceStale ? null : P.voice);
  $("#scoreVal").textContent = score + " %"; $("#scoreVal").className = score >= 85 ? "hi" : score >= 60 ? "mid" : "lo";
  $("#score").innerHTML = checks.map(([ok, t, d]) => `<li class="${ok ? "ok" : "no"}">${esc(t)}<span>${esc(d)}</span></li>`).join("");
}
$("#capComment").oninput = () => { P.caption.comment = $("#capComment").value; save(); };
$("#capAlt").oninput = () => { P.caption.alt = $("#capAlt").value; save(); };
$("#capCopyC").onclick = () => { navigator.clipboard.writeText($("#capComment").value); toast("Komentář zkopírován"); };
$("#capText").oninput = () => { P.caption.text = $("#capText").value; save(); };
$("#capTags").oninput = () => { P.caption.hashtags = $("#capTags").value.split(/\s+/).filter(Boolean).map((t) => (t.startsWith("#") ? t : "#" + t)); save(); };
$("#capNext").onclick = () => busy($("#capNext"), async () => { P = await api(`/api/projects/${P.id}/caption`, { method: "POST", body: {} }); drawCaption(); });
$("#capAi").onclick = () => busy($("#capAi"), async () => {
  if (!WEB) { toast("Gemma4 píše… (chvilku to trvá)"); P = await api(`/api/projects/${P.id}/caption`, { method: "POST", body: { ai: true } }); return drawCaption(); }
  toast("Gemini píše…");
  const said = (P.spec.scenes || P.spec.slides).map((x) => (x.say || x.text || "").replace(/\*/g, "")).filter(Boolean).join(" / ");
  const j = await ai(`Napiš Instagram popisek k ${P.kind === "reel" ? "reelu" : "carouselu"} „${P.title}“. Obsah: ${said}.
Struktura: 1) háček na první řádek (max 8 slov, vyvolá zvědavost), 2) 1–2 věty hodnoty, 3) otázka, na kterou se dá snadno odpovědět v komentářích, 4) výzva: kód OFFSIDE15 v košíku na offsidestore.cz / odkaz v profilu.
Odstavce odděl prázdným řádkem. Pak navrhni první komentář od účtu (1 věta, rozjede diskuzi) a přesně 5 hashtagů (1 značka #offsidestore, 2 hokejové niche, 1 k tématu, 1 ke klubu/hráči).
Vrať JSON {"text": "...", "comment": "...", "hashtags": ["#...", ...]}`, { json: true });
  Object.assign(P.caption, { text: j.text || P.caption.text, comment: j.comment || P.caption.comment, hashtags: (j.hashtags || P.caption.hashtags).slice(0, 5) });
  save(true); drawCaption(); toast("Hotovo ✨");
});
$("#capCopy").onclick = () => { navigator.clipboard.writeText(`${$("#capText").value}\n\n${$("#capTags").value}`); toast("Popisek zkopírován"); };

/* render */
function drawOutputs(o) {
  const el = $("#outputs");
  if (!o) { el.innerHTML = ""; return; }
  const q = WEB ? "" : "?" + o.at; // blob: URLs take no query string
  el.innerHTML = o.video
    ? `<video src="${o.video}${q}" controls playsinline></video><div class="row"><button class="pill small red" id="vTest">🧠 Otestovat virální potenciál</button><a class="pill small" href="${o.video}${q}" download="${P.id}.mp4">Stáhnout MP4</a><a class="pill small" href="${o.cover}${q}" download>Obálka JPG</a><a class="pill small" href="${o.caption}${q}" target="_blank">popisek.txt</a></div>`
    : `<div class="slides">${o.slides.map((s) => `<a href="${s}${q}" target="_blank"><img src="${s}${q}"></a>`).join("")}</div><div class="row"><a class="pill small" href="${o.zip}${q}" download="${P.id}.zip">Stáhnout ZIP (${o.slides.length} ${P.kind === "story" ? (o.slides.length > 1 ? "stories" : "story") : "slidů"})</a>${P.kind === "story" ? o.slides.map((s, i) => `<a class="pill small" href="${s}${q}" download="${P.id}-${i + 1}.png">PNG ${i + 1}</a>`).join("") : `<a class="pill small" href="${o.caption}${q}" target="_blank">popisek.txt</a>`}</div>`;
}
$("#outputs").addEventListener("click", (e) => { if (e.target.id === "vTest") busy(e.target, () => testProject(P, 1)); });
$("#render").onclick = () => busy($("#render"), async () => {
  clearTimeout(saveT);
  await api("/api/projects/" + P.id, { method: "PUT", body: { spec: P.spec, caption: P.caption, title: P.title } });
  const id = P.id;
  let job = await api(`/api/projects/${id}/render`, { method: "POST" });
  $("#progress").hidden = false;
  while (!["hotovo", "chyba"].includes(job.state)) {
    await new Promise((r) => setTimeout(r, 700));
    job = await api("/api/jobs/" + job.id);
    $("#progress div").style.width = Math.round(job.progress * 100) + "%";
  }
  $("#progress").hidden = true;
  if (job.state === "chyba") throw new Error(job.error);
  if (P?.id === id) { P.outputs = job.outputs; drawOutputs(job.outputs); }
  toast("Hotovo ✓"); loadList();
});

/* catalog */
function drawCatalog() {
  $("#catInfo").textContent = `${CAT.length} produktů` + (window.CATU ? ` · načteno ${new Date(window.CATU).toLocaleString("cs-CZ")}` : "");
  $("#catGrid").innerHTML = CAT.map((c) => `<div class="card"><div class="ph" style="background-image:url('${c.image}')"></div>
    <div class="b"><span class="sw" style="background:${c.color}"></span><b>${esc(c.code || "")}</b><div>${esc(c.club || c.name)}</div><small class="muted">${c.price ? c.price + " Kč" : ""} · ${c.source === "upload" ? "vlastní" : "e-shop"}</small>
    ${c.type === "naramek" ? `<button class="pill small toBtn" data-try="${c.id}">👋 Na ruce</button>` : ""}</div></div>`).join("");
  $("#catGrid").querySelectorAll("[data-try]").forEach((b) => b.onclick = () => { tryonSelect(b.dataset.try); goTool("tryon"); });
}
async function loadCat() { const c = await api("/api/catalog"); CAT = c.items; window.CATU = c.updated; }
$("#catRefresh").onclick = () => busy($("#catRefresh"), async () => { const c = await api("/api/catalog/refresh", { method: "POST" }); CAT = c.items; window.CATU = c.updated; drawCatalog(); toast("Katalog aktualizován"); });
$("#catFile").onchange = () => busy($("#catRefresh"), async () => {
  const f = $("#catFile").files[0]; if (!f) return;
  const name = prompt("Název produktu (např. Tričko Toxickej):", f.name.replace(/\.[^.]+$/, "")); if (!name) return;
  const price = prompt("Cena v Kč (nepovinné):", "");
  const c = await api(`/api/catalog/upload?ext=${f.name.split(".").pop()}&name=${encodeURIComponent(name)}&price=${encodeURIComponent(price || "")}&type=tricko`, { method: "POST", body: f });
  CAT = c.items; drawCatalog(); $("#catFile").value = ""; toast("Přidáno do katalogu");
});

if (WEB) { // no macOS voice, Ollama or live e-shop feed in the browser
  for (const id of ["#say", "#catRefresh"]) $(id).hidden = true;
  $("#capAi").textContent = "✨ Přepsat (Gemini)";
  document.body.classList.add("web");
}
let started = false;
const start = async () => {
  if (started) return; started = true;
  META = await api("/api/meta");
  await loadCat();
  await loadList();
  drawDash();
  initTools({ api, meta: () => META, cat: () => CAT, list: () => LIST, create: createProject, open, toast, busy });
};
// the stage iframe may finish loading before this module runs (always on the static build)
if (frame.contentWindow?.ready) start(); else frame.addEventListener("load", start);

/* settings (web only): Gemini key + voice live in this browser's localStorage */
const LS = { get: (k) => { try { return localStorage.getItem(k) || ""; } catch { return ""; } },
  set: (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch {} } };
const KEYS = { key: "offside-gemini-key", voice: "offside-gemini-voice" };
const mask = (k) => k.length > 10 ? k.slice(0, 4) + "…" + k.slice(-4) : "••••";
function drawSettings() {
  const k = LS.get(KEYS.key);
  $("#keyState").innerHTML = k ? `Klíč je uložený: <b>${esc(mask(k))}</b>` : `Klíč zatím není nastavený — bez něj tlačítko „Realistický hlas (AI)“ nefunguje.`;
  $("#keyInput").value = k; $("#keyInput").type = "password"; $("#keyShow").textContent = "Zobrazit";
  $("#voiceName").value = LS.get(KEYS.voice) || "Puck";
}
if (WEB) {
  $("#tabSettings").hidden = false;
  $("#voiceHint").innerHTML = `Realistický hlas namluví Gemini (výchozí Puck, jako v Project Two). Klíč a hlas nastavíš v <button class="voiceSet" id="goSettings">⚙ Nastavení</button>. Nebo nahraj vlastní nahrávku přes „Nahrát hlas…“.`;
  $("#goSettings").onclick = () => $("#tabSettings").click();
  $("#setBack").onclick = () => document.querySelector('nav [data-tab="projekty"]').click();
  $("#asideSettings").hidden = false; $("#asideSettings").onclick = () => $("#tabSettings").click();
  $("#keyShow").onclick = () => { const i = $("#keyInput"), show = i.type === "password"; i.type = show ? "text" : "password"; $("#keyShow").textContent = show ? "Skrýt" : "Zobrazit"; };
  $("#keySave").onclick = () => {
    const k = $("#keyInput").value.trim();
    LS.set(KEYS.key, k); LS.set(KEYS.voice, $("#voiceName").value);
    drawSettings(); toast(k ? "Uloženo" : "Klíč odebrán");
  };
  $("#voiceName").onchange = () => { LS.set(KEYS.voice, $("#voiceName").value); toast("Hlas: " + $("#voiceName").value); };
  $("#keyDel").onclick = () => { LS.set(KEYS.key, ""); drawSettings(); toast("Klíč odebrán"); };
  $("#keyDiag").onclick = () => busy($("#keyDiag"), async () => {
    const k = $("#keyInput").value.trim(); if (!k) throw new Error("Nejdřív vlož klíč");
    $("#keyDiagOut").hidden = false; $("#keyDiagOut").textContent = "Zkouším klíč a hlas…";
    const d = await OSGemini.diagnose(k);
    $("#keyDiagOut").textContent = d.text; $("#keyDiagOut").className = "diag " + (d.ok ? "ok" : "bad");
  });
  $("#keyTest").onclick = () => busy($("#keyTest"), async () => {
    const k = $("#keyInput").value.trim();
    if (!k) throw new Error("Nejdřív vlož klíč");
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=1", { headers: { "x-goog-api-key": k } });
    if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error("Klíč nefunguje: " + (j.error?.message || r.status)); }
    toast("Klíč funguje ✓");
  });
}

/* ───────── dashboard ───────── */
const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const days7 = () => [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return iso(d); });
const TPL = () => [...Object.entries(META.reels).map(([k, v]) => ["reel", k, v]), ...Object.entries(META.carousels).map(([k, v]) => ["carousel", k, v]), ...Object.entries(META.stories || {}).map(([k, v]) => ["story", k, v])];
const KL = (kind) => ({ reel: "REEL", carousel: "CAROUSEL", story: "STORY" }[kind] || kind.toUpperCase());
const MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const MOD = MAC ? "⌘" : "Ctrl";
const plainT = (t) => String(t || "").replace(/\*/g, "");
// colour + icon of a project (by kind / template)
const LOOK = (p) => p.template === "kdyby" || p.template === "priznej" ? ["var(--c-guess)", "goat"] : p.template === "trefa" ? ["var(--c-quiz)", "trophy"] : p.template === "nahled" ? ["var(--c-story)", "story"] : p.template === "los" ? ["var(--c-kasa)", "trophy"] : p.template === "tapeta" ? ["var(--c-story)", "story"] : p.template === "soutez" ? ["var(--c-kasa)", "trophy"] : p.template === "valka" ? ["var(--c-quiz)", "trophy"] : p.template === "tribuna" ? ["var(--c-story)", "users"] : p.template === "kasa" || p.template === "epizoda" ? ["var(--c-kasa)", "mascot"] : p.template === "kviz-naramek" ? ["var(--c-quiz)", "trophy"] : p.template === "uhodni-hrace" || p.template === "kviz" ? ["var(--c-guess)", "goat"]
  : p.kind === "carousel" ? ["var(--c-car)", "carousel"] : p.kind === "story" ? ["var(--c-story)", "story"] : ["var(--c-reel)", "reel"];
const FORMATS = [
  { k: "epizoda", c: "var(--c-kasa)", ic: "mascot", t: "Krátká epizoda 🎬", d: "20–45 s: hook do 2 s (3 varianty A/B/C k testu) → konflikt → zvrat → skutečný náramek z příběhu → hlasování A/B. Měří se objednávky a sledující." },
  { k: "klip", c: "var(--c-reel)", ic: "reel", t: "Klip z mobilu 🎥", d: "SKUTEČNÉ VIDEO jako u velkých hokejových stránek: nahraj vlastní záběr, vyber hook (bílý pruh nahoře) a stáhni MP4 i se zvukem." },
  { k: "seznam", c: "var(--c-reel)", ic: "reel", t: "Odpočet bodů 📋", d: "Styl virálních seznamových reelů (334 komentářů za 2 dny): otázka, která pojmenuje diváka → „01 z 8“ s kartou ✗ → ✓ → slovo se píše do komentáře → celý seznam přijde do zpráv." },
  { k: "kdyby", c: "var(--c-guess)", ic: "goat", t: "Kdyby byl… 🤔", d: "Styl velkých hokejových stránek (15 tis. lajků): „Ke kterému antiviru patří Jágr?“ 4 vtipné možnosti, žádná správná → hádky v komentářích." },
  { k: "priznej", c: "var(--c-guess)", ic: "goat", t: "Jen se přiznej 🫣", d: "Hokejová přiznání fanoušků. Každý se v tom najde, napíše číslo 0–4 a označí kámoše, na kterého sedí všechno." },
  { k: "trefa", c: "var(--c-quiz)", ic: "trophy", t: "Padne to? 🥅", d: "Napětí: puk se plíží k bráně a divák čeká, jestli padne gól. Dokoukaná videa = dosah. Na konci náramek v síti a NAPIŠ GÓL." },
  { k: "los", c: "var(--c-kasa)", ic: "trophy", t: "Stírací los 🎟️", d: "Napiš LOS → ManyChat pošle náhodnou slevu 10 / 15 / 25 %. Každý vyhraje, nikdo neví kolik. Komentáře + prodeje." },
  { k: "nahled", c: "var(--c-story)", ic: "story", t: "Jméno na náramku 👀", d: "Napiš NÁHLED + jméno → ManyChat pošle odkaz na náhled náramku s tím jménem. Osobní, sdílí se, vede rovnou k objednávce." },
  { k: "tapeta", c: "var(--c-story)", ic: "story", t: "Tapeta zdarma 📱", d: "Magnet na sledující. Lidi napíšou TAPETA a ManyChat jim po followu pošle tapety všech klubů. Funguje pořád dokola." },
  { k: "soutez", c: "var(--c-kasa)", ic: "trophy", t: "Soutěž o náramek 🎁", d: "Sleduj + označ kámoše + napiš SOUTĚŽ. Nejrychlejší cesta k novým sledujícím. Jednou týdně, losuješ v neděli." },
  { k: "guess", c: "var(--c-guess)", ic: "goat", t: "Uhodni hráče 🔥", d: "HLAVNÍ FORMÁT. Tvůj nejlepší reel (1 196 zhlédnutí). ~16 s, odpověď až zítra, na konci „označ kámoše“. Dávej každý den v 17:00." },
  { k: "valka", c: "var(--c-quiz)", ic: "trophy", t: "Válka klubů ⚔️", d: "Fanoušci všech klubů soutěží v komentářích: koment = bod pro klub, označený kámoš +2. Pořadí v dalším dílu. Ob den." },
  { k: "reel", c: "var(--c-reel)", ic: "reel", t: "Reel", d: "Video 9:16 s českým hlasem, hudbou 128 BPM a titulky. Hotové MP4 pro IG i TikTok." },
  { k: "carousel", c: "var(--c-car)", ic: "carousel", t: "Carousel", d: "Víc slidů – kluby, kvíz, otázky. Carousely si lidi nejčastěji ukládají." },
  { k: "story", c: "var(--c-story)", ic: "story", t: "Stories", d: "Anketa, kvíz, slevový kód na svátek nebo oznámení novinky." },
  { k: "kasa", c: "var(--c-kasa)", ic: "mascot", t: "Příběh od nuly", d: "Kreslená série, pokaždé jiný příběh (zimák, rolba, fanklub…). Lidi hlasují A/B." },
  { k: "tribuna", c: "var(--c-story)", ic: "users", t: "Tribuna fanoušků", d: "Kdo napíše barvu + nápis, má ve videu svého fanouška s náramkem. Lidi komentují, aby se našli." },
  { k: "quiz", c: "var(--c-quiz)", ic: "trophy", t: "Kvíz o slevu", d: "3 otázky A–D bez odpovědí ve videu. Kdo napíše do komentů 3/3, dostane slevový kód do zpráv." },
];
const IDEAS = [
  "Proč nosit na derby náramek v barvách svého klubu",
  "Jak vzniká jeden náramek z tkaničky od brusle – za 30 vteřin",
  "Dárek pro hokejistu pod stromeček do 300 Kč",
  "Poznáš klub podle tří písmen na náramku?",
  "Komu fandíš? Hlasuj v komentářích a vyhraj náramek",
  "Párové náramky pro tátu a syna na zimák",
  "Náramek s číslem dresu tvého oblíbeného hráče",
  "5 věcí, které má každý hokejový fanoušek",
  "Nejsou pro každého… jen pro opravdové fanoušky",
  "Vlastní zkratka týmu z okresního přeboru – upleteme i tu",
  "Co dostane brankář, který chytí nulu? Šťastný náramek",
  "Barvy klubu, které se nejhůř pletou (a proč)",
];
// upcoming occasions worth a discount story (dates computed for this and next year)
function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mo - 1, da); }
function blackFriday(y) { const d = new Date(y, 10, 1); const th = (4 - d.getDay() + 7) % 7 + 1 + 21; return new Date(y, 10, th + 1); }
function occasions() {
  const t = new Date(); t.setHours(0, 0, 0, 0); const y = t.getFullYear(), out = [];
  for (const yy of [y, y + 1]) out.push(
    ["blackfriday", blackFriday(yy), "Black Friday", "Největší nákupní den – story se slevovým kódem"],
    ["mikulas", new Date(yy, 11, 5), "Mikuláš", "Nadílka pro fanoušky – sladká sleva na náramky"],
    ["vanoce", new Date(yy, 11, 24), "Vánoce", "Dárek pro hokejistu – reel + story se slevou"],
    ["novyrok", new Date(yy, 0, 1), "Nový rok", "Novoroční předsevzetí: víc fandit"],
    ["valentyn", new Date(yy, 1, 14), "Valentýn", "Párové náramky v barvách klubu"],
    ["velikonoce", easter(yy), "Velikonoce", "Velikonoční sleva – story na celý víkend"]);
  return out.filter((o) => o[1] >= t).sort((a, b) => a[1] - b[1]).slice(0, 4).map(([k, d, n, p]) => ({ k, d, n, p, days: Math.round((d - t) / 864e5) }));
}
// followers are typed in by hand (Instagram has no public API for that) → small history in this browser
const IG = { get: () => { try { return JSON.parse(localStorage.getItem("offside-ig-followers") || "[]"); } catch { return []; } },
  add(n) { const h = IG.get().filter((x) => x.d !== iso(new Date())); h.push({ d: iso(new Date()), n }); h.sort((a, b) => a.d.localeCompare(b.d)); try { localStorage.setItem("offside-ig-followers", JSON.stringify(h.slice(-60))); } catch {} } };
const fmtN = (n) => Number(n).toLocaleString("cs-CZ");
function spark(vals, w = 76, h = 26) {
  if (vals.length < 2) return "";
  const mn = Math.min(...vals), mx = Math.max(...vals), r = mx - mn || 1;
  const pts = vals.map((v, i) => `${(i / (vals.length - 1) * w).toFixed(1)},${(h - 2 - (v - mn) / r * (h - 4)).toFixed(1)}`).join(" ");
  return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline points="${pts}" fill="none" stroke="#E30613" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
const weekStart = () => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };

// 30 days to 2 000 followers: one checklist per day (stored in this browser), progress from the follower log
const P30_FMT = [["nahled", "Jméno na náramku (NÁHLED)"], ["valka", "Válka klubů (start / nové pořadí)"], ["soutez", "Soutěž o náramek (SOUTĚŽ)"], ["los", "Stírací los (LOS)"],
  ["kviz-naramek", "Kvíz (KVÍZ)"], ["kdyby", "Kdyby byl… (meme otázka A–D)"], ["tribuna", "Tribuna fanoušků"]];
const P30_ACT = ["15 min: vtipně okomentuj 10 příspěvků velkých hokejových účtů (ne reklamu)", "Pošli 3 fanklubům / hokejovým tvůrcům nabídku: společný Collab příspěvek za náramek",
  "Story s anketou + text „napiš TAPETA“", "Stejná videa i na TikTok", "Do hodiny po zveřejnění odpověz na všechno (ManyChat dělá zbytek)", "Story: výsledky Války klubů + „napiš KLUB“",
  "Neděle 20:00: vylosuj výherce soutěže, ukaž ho ve story a vyhlas další kolo"];
const P30_GOAL = [[7, 250], [14, 700], [21, 1300], [30, 2000]];
function drawPlan30() {
  let st, done; try { st = localStorage.getItem("offside-p30-start"); if (!st) { st = iso(new Date()); localStorage.setItem("offside-p30-start", st); } done = JSON.parse(localStorage.getItem("offside-p30-done") || "[]"); } catch { st = iso(new Date()); done = []; }
  const d0 = new Date(st + "T00:00:00"), today = Math.min(30, Math.max(1, Math.floor((new Date() - d0) / 864e5) + 1)), last = IG.get().at(-1)?.n || 0;
  const goal = P30_GOAL.find(([d]) => today <= d) || [30, 2000], pct = Math.min(100, last / 20);
  $("#p30sub").textContent = `den ${today}/30 · ${last ? fmtN(last) : "?"} sledujících · cíl do dne ${goal[0]}: ${fmtN(goal[1])}`;
  const days = [...Array(30)].map((_, i) => { const n = i + 1, f = P30_FMT[i % 7];
    return { n, items: [["17:00 Uhodni hráče (HRÁČ)", "guess"], [f[1], f[0]], [P30_ACT[i % 7], null]] }; });
  $("#p30").innerHTML = `<div class="p30bar"><i style="width:${pct}%"></i></div><p class="muted small" style="margin:0">Sledující zapisuj v Přehledu (graf sledujících). Mezicíle: ${P30_GOAL.map(([d, g]) => `den ${d} → ${fmtN(g)}`).join(" · ")}. Když týden nesedí, napiš mi čísla a upravíme formát.</p>
    <div class="p30d">${days.slice(Math.max(0, today - 2), today + 5).map((d) => `<label class="${d.n === today ? "today" : ""} ${d.items.every((_, j) => done.includes(`${d.n}:${j}`)) ? "done" : ""}"><span><b>Den ${d.n}${d.n === today ? " · dnes" : ""}</b>${d.items.map(([t, k], j) => `<span style="display:flex;gap:6px;margin-top:4px"><input type="checkbox" data-p30="${d.n}:${j}" ${done.includes(`${d.n}:${j}`) ? "checked" : ""}> <span>${k ? `<a href="#" data-p30go="${k}">${esc(t)}</a>` : esc(t)}</span></span>`).join("")}</span></label>`).join("")}</div>`;
  $("#p30").querySelectorAll("[data-p30]").forEach((c) => c.onchange = () => { const s = new Set(done); c.checked ? s.add(c.dataset.p30) : s.delete(c.dataset.p30); try { localStorage.setItem("offside-p30-done", JSON.stringify([...s])); } catch {} drawPlan30(); });
  $("#p30").querySelectorAll("[data-p30go]").forEach((x) => x.onclick = (e) => { e.preventDefault(); const k = x.dataset.p30go; startFormat(k === "kviz-naramek" ? "quiz" : k); });
  $("#mcGlobal").innerHTML = MC_GLOBAL.map((g) => `<div class="mcrow"><div class="lab">${esc(g.name)}</div><pre>Spouštěč: ${esc(g.trigger)}\nOdpověď: ${esc(g.reward)}</pre></div>`).join("")
    + `<p class="muted small" style="margin:10px 0 0">Bio na Instagramu: <b>🏒 Náramky z tkaniček od bruslí v barvách tvého klubu · 🎯 Každý den kvíz: uhodneš hráče? · 📱 Napiš TAPETA a pošlu ti tapetu tvého klubu · 👇 e-shop</b><br>Tapety: <a href="${WALLPAPERS}" target="_blank" rel="noopener">${WALLPAPERS}</a></p>`;
}
function drawDash() {
  if (!META) return;
  try { drawPlan30(); } catch (e) { console.warn(e); }
  const now = new Date(), today = iso(now), week = days7(), h = now.getHours();
  const hi = h < 9 ? "Dobré ráno" : h < 18 ? "Dobrý den" : "Dobrý večer";
  $("#dToday").textContent = `${hi} · ${now.toLocaleDateString("cs-CZ", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}`;
  const n = (f) => LIST.filter(f).length;
  // formats
  const cnt = { reel: n((p) => p.kind === "reel" && !["kasa", "epizoda", "uhodni-hrace", "kviz-naramek", "tribuna", "valka", "tapeta", "soutez", "nahled", "los", "trefa", "kdyby", "priznej", "seznam"].includes(p.template)), carousel: n((p) => p.kind === "carousel"), story: n((p) => p.kind === "story"), guess: n((p) => p.template === "uhodni-hrace"), kasa: n((p) => p.template === "kasa"), quiz: n((p) => p.template === "kviz-naramek"), tribuna: n((p) => p.template === "tribuna"), valka: n((p) => p.template === "valka"), tapeta: n((p) => p.template === "tapeta"), soutez: n((p) => p.template === "soutez") };
  $("#dFormats").innerHTML = FORMATS.map((f) => `<button class="fmt" data-fmt="${f.k}" style="--c:${f.c}"><span class="ic"><i data-ic="${f.ic}" data-size="24"></i></span><b>${f.t}</b><p>${f.d}</p>
    <span class="row" style="margin:0;justify-content:space-between"><span class="go">Začít →</span><span class="muted small">${cnt[f.k] ? cnt[f.k] + " v projektech" : ""}</span></span></button>`).join("");
  $("#dFormats").querySelectorAll(".fmt").forEach((b) => b.onclick = () => startFormat(b.dataset.fmt));
  // stats
  const ws = weekStart(), wDays = [...Array(7)].map((_, i) => { const d = new Date(ws); d.setDate(ws.getDate() + i); return iso(d); });
  const inWeek = LIST.filter((p) => p.plan && wDays.includes(p.plan)), goal = 5;
  const ig = IG.get(), last = ig.at(-1), base = [...ig].reverse().find((x) => x.d <= iso(new Date(now - 7 * 864e5))) || (ig.length > 1 ? ig[0] : null), diff = last && base && base !== last ? last.n - base.n : null;
  const rendered = n((p) => p.outputs), posted = n((p) => p.status === "posted"), ready = n((p) => p.status === "ready");
  const tile = (l, v, s, extra = "") => `<div class="stat"><span class="l">${l}</span><span class="v">${v}</span><span class="s">${s}</span>${extra}</div>`;
  const wkNo = (() => { const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())); const dn = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() + 4 - dn); return Math.ceil(((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7); })();
  $("#dWeekBadge").textContent = `Týden ${wkNo} · ${new Date(wDays[0] + "T12:00").toLocaleDateString("cs-CZ", { day: "numeric", month: "numeric" })} – ${new Date(wDays[6] + "T12:00").toLocaleDateString("cs-CZ", { day: "numeric", month: "numeric" })}`;
  $("#dWeekBadge").className = "badge" + (inWeek.length >= goal ? " ok" : "");
  $("#dKpis").innerHTML =
    tile(`Sledující IG <button class="edit" id="igEdit">${last ? "upravit" : "zapsat"}</button>`, last ? fmtN(last.n) : "—",
      diff != null ? `<b class="${diff < 0 ? "neg" : ""}">${diff >= 0 ? "+" : ""}${fmtN(diff)}</b> od ${new Date(base.d + "T12:00").toLocaleDateString("cs-CZ", { day: "numeric", month: "numeric" })}` : last ? "zapiš znovu za pár dní" : "opiš z Instagramu, uvidíš růst", spark(ig.slice(-14).map((x) => x.n))) +
    tile("Týdenní cíl", `${Math.min(inWeek.length, 99)}/${goal}`, inWeek.length >= goal ? "✓ týden je pokrytý" : `chybí ${goal - inWeek.length} · ideál 3 reely + 2 carousely`, `<div class="bar"><i style="width:${Math.min(100, inWeek.length / goal * 100)}%"></i></div>`) +
    tile("Projektů", LIST.length, `${n((p) => p.kind === "reel")} reelů · ${n((p) => p.kind === "carousel")} carous. · ${n((p) => p.kind === "story")} stories`) +
    tile("Vyrenderováno", rendered, LIST.length ? `${Math.round(rendered / LIST.length * 100)} % projektů` : "zatím nic", `<div class="bar"><i style="width:${LIST.length ? rendered / LIST.length * 100 : 0}%"></i></div>`) +
    tile("Zveřejněno", posted, ready ? `${ready} připraveno k vydání` : "stav nastavíš v editoru");
  $("#igEdit").onclick = () => { const v = prompt("Kolik máš teď sledujících na Instagramu?", last ? last.n : ""); if (v == null) return; const x = parseInt(String(v).replace(/\s/g, ""), 10); if (!(x >= 0)) return toast("Zadej číslo"); IG.add(x); drawDash(); toast("Uloženo"); };
  // continue working
  const recent = [...LIST].sort((a, b) => String(b.updated).localeCompare(String(a.updated))).slice(0, 5);
  $("#dRecent").innerHTML = recent.map((p) => { const [c, ic] = LOOK(p), st = stOf(p);
    return `<button class="rRow" data-id="${p.id}" style="--c:${c}"><span class="th"><i data-ic="${ic}" data-size="24"></i></span>
      <span style="min-width:0"><b>${esc(plainT(p.title))}</b><small>${KL(p.kind)} · upraveno ${new Date(p.updated).toLocaleString("cs-CZ", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })}${p.plan ? " · 📅 " + fmtDay(p.plan) : ""}</small></span>
      <span class="st ${st[0]}">${st[1]}</span><span class="ar"><i data-ic="arrow"></i></span></button>`; }).join("")
    || `<p class="empty">Zatím žádné projekty. Napiš nápad nahoře, klikni na formát, nebo nech studio <b>naplánovat celý týden</b>.</p>`;
  $("#dRecent").querySelectorAll(".rRow").forEach((el) => el.onclick = () => open(el.dataset.id));
  // next 7 days
  $("#dPlan").innerHTML = week.map((d) => {
    const items = LIST.filter((p) => p.plan === d), dt = new Date(d + "T12:00");
    return `<div class="pDay ${d === today ? "today" : ""}"><span class="d">${d === today ? "Dnes" : dt.toLocaleDateString("cs-CZ", { weekday: "short" })}<small>${dt.toLocaleDateString("cs-CZ", { day: "numeric", month: "numeric" })}</small></span>
      <span class="its">${items.map((p) => { const [c, ic] = LOOK(p); return `<button class="pChip" data-id="${p.id}" style="--c:${c}" title="${esc(plainT(p.title))}"><i data-ic="${ic}" data-size="14"></i><span>${esc(plainT(p.title))}</span></button>`; }).join("") || `<span class="none">volno</span>`}</span>
      <button class="add" data-d="${d}" title="Přidat na tento den"><i data-ic="plus" data-size="16"></i></button></div>`;
  }).join("");
  $("#dPlan").querySelectorAll(".pChip").forEach((b) => b.onclick = () => open(b.dataset.id));
  $("#dPlan").querySelectorAll(".add").forEach((b) => b.onclick = () => openPicker("reel", { plan: b.dataset.d }));
  // occasions
  $("#dOcc").innerHTML = occasions().map((o) => `<div class="occ ${o.days <= 10 ? "soon" : ""}"><span class="when"><b>${o.days === 0 ? "!" : o.days}</b><small>${o.days === 0 ? "dnes" : o.days === 1 ? "den" : o.days < 5 ? "dny" : "dní"}</small></span>
      <span><h4>${o.n} · ${o.d.toLocaleDateString("cs-CZ", { day: "numeric", month: "numeric" })}</h4><p>${o.p}</p></span>
      <button class="redBtn" data-occ="${o.k}">Story se slevou</button></div>`).join("");
  $("#dOcc").querySelectorAll("[data-occ]").forEach((b) => b.onclick = () => openPicker("story", { template: "kod-udalost", event: b.dataset.occ }));
  // settings & shortcuts
  const key = LS.get(KEYS.key), ship = LS.get("offside-ship-code");
  $("#dSet").innerHTML = `<div class="setList">
      <div><span class="dot ${key ? "" : "no"}">${key ? "✓" : "!"}</span>${key ? "AI zapnutá – Gemini" : `AI vypnutá – <button data-goto="nastaveni">vlož Gemini klíč</button>`}</div>
      <div><span class="dot ${key ? "" : "no"}">${key ? "✓" : "!"}</span>Hlas: ${esc(LS.get(KEYS.voice) || "Puck")}${key ? " (realistický)" : " – bez klíče jen náhled"}</div>
      <div><span class="dot ${ship ? "" : "no"}">${ship ? "✓" : "!"}</span>${ship ? `Kód na dopravu zdarma: <b>${esc(ship)}</b> <span class="muted small">(jen do DM)</span>` : "Kód na dopravu zdarma zadáš u Příběhu s Offíkem"}</div>
    </div>
    <div class="keys"><span><kbd>${MOD}</kbd><kbd>K</kbd></span><span>hledat projekty, šablony a příkazy</span>
      <span><kbd>${MOD}</kbd><kbd>Enter</kbd></span><span>vytvořit z nápadu nahoře</span>
      <span><kbd>N</kbd></span><span>nový reel</span>
      <span><kbd>Esc</kbd></span><span>zavřít okno</span></div>`;
  // players
  const used = new Set(usedPlayers()), total = Object.keys(META.players).length;
  $("#dSeries").textContent = `${used.size} z ${total} použito · klikni a vytvoř reel`;
  $("#dPlayers").innerHTML = Object.entries(META.players).map(([k, v]) => `<div class="pl ${used.has(k) ? "used" : ""}" data-p="${k}" title="${used.has(k) ? "Už jsi použil — klikni pro další video" : "Vytvořit reel"}">
    <div class="av">${playerSVG({ jersey: v.colors[0], trim: v.colors[1], num: v.num, mystery: !used.has(k) })}</div>${used.has(k) ? esc(v.name) : "???"}<small>${used.has(k) ? "✓ použit" : `#${v.num} · ${v.nation}`}</small></div>`).join("");
  $("#dPlayers").querySelectorAll(".pl").forEach((el) => el.onclick = () => busy(el, async () => {
    P = await createProject({ kind: "reel", template: "uhodni-hrace", player: el.dataset.p }); goTab("projekty"); slide = 0; tNow = 1; draw(); loadList(); toast("Reel vytvořen");
  }));
  // all templates
  const T = TPL(); $("#dTplCount").textContent = `${T.length} šablon`;
  $("#dTpls").innerHTML = T.map(([kind, k, v]) => `<button class="tpl" data-kind="${kind}" data-t="${k}"><span class="k">${KL(kind)}</span>${esc(v.name)}<small>${esc(v.desc)}</small></button>`).join("");
  $("#dTpls").querySelectorAll(".tpl").forEach((b) => b.onclick = () => openPicker(b.dataset.kind, { template: b.dataset.t }));
  paintIcons($("#dashboard"));
}
function startFormat(k) {
  if (k === "klip") return window.open("klip/", "_blank");
  if (k === "epizoda") return openPicker("reel", { template: "epizoda" });
  if (k === "guess") return openPicker("reel", { template: "uhodni-hrace" });
  if (k === "kasa") return openPicker("reel", { template: "kasa" });
  if (k === "quiz") return openPicker("reel", { template: "kviz-naramek" });
  if (k === "tribuna") return openPicker("reel", { template: "tribuna" });
  if (k === "valka") return openPicker("reel", { template: "valka" });
  if (k === "tapeta") return openPicker("reel", { template: "tapeta" });
  if (k === "nahled") return openPicker("reel", { template: "nahled" });
  if (k === "los") return openPicker("reel", { template: "los" });
  if (k === "trefa") return openPicker("reel", { template: "trefa" });
  if (k === "kdyby") return openPicker("reel", { template: "kdyby" });
  if (k === "seznam") return openPicker("reel", { template: "seznam" });
  if (k === "priznej") return openPicker("reel", { template: "priznej" });
  if (k === "soutez") return openPicker("reel", { template: "soutez" });
  openPicker(k);
}
// one click: a balanced week of content on the free days (3 reels + 2 carousels, two of them "Uhodni hráče")
// growth plan (from the account's own numbers): one format every day beats a mix — the guess game daily at 17:00
const WEEK_MIX = [["reel", "uhodni-hrace"], ["reel", "uhodni-hrace"], ["reel", "uhodni-hrace"], ["reel", "uhodni-hrace"], ["reel", "uhodni-hrace"]];
$("#dWeek").onclick = () => busy($("#dWeek"), async () => {
  const week = days7(), busyDays = new Set(LIST.map((p) => p.plan));
  const free = [1, 2, 3, 4, 5, 6, 0].map((i) => week[i]).filter((d) => d && !busyDays.has(d)).slice(0, 5);
  if (!free.length) return toast("Celý týden už je naplánovaný");
  if (!confirm(`Vytvořit ${free.length} projektů na volné dny (${free.map(fmtDay).join(", ")})?`)) return;
  for (let i = 0; i < free.length; i++) {
    const [kind, template] = WEEK_MIX[i % WEEK_MIX.length];
    await createProject({ kind, template }, free[i]);
    await loadList();
  }
  toast(`Naplánováno ${free.length} příspěvků`);
});
$("#dPlanAdd").onclick = () => openPicker("reel", { plan: iso(new Date()) });

/* ───────── hero: idea → AI picks the format, writes the hook, creates the project ───────── */
let HK = "reel";
document.querySelectorAll("#heroChips button").forEach((b) => b.onclick = () => { HK = b.dataset.hk; document.querySelectorAll("#heroChips button").forEach((x) => x.classList.toggle("on", x === b)); heroHint(); });
const heroHint = () => {
  const idea = $("#heroIdea").value.trim();
  $("#heroAi").innerHTML = HK === "guess" || HK === "kasa" || HK === "quiz" ? "Otevře se výběr hráče / série – nápad tu není potřeba."
    : HK === "story" ? (idea ? "Z nápadu vznikne story „Vlastní oznámení“" + (hasAI() ? " – AI napíše úderný titulek." : ".") : "Bez nápadu si vybereš šablonu story.")
    : !idea ? "Napiš nápad a AI vybere šablonu a napíše háček – nebo rovnou klikni Vytvořit a vyber si sám."
    : hasAI() ? "✨ AI vybere nejlepší šablonu, napíše háček (text + hlas) a název projektu." : `🔒 Bez Gemini klíče vyberu šablonu podle slov v nápadu. <button data-goto="nastaveni">Vložit klíč</button>`;
};
$("#heroIdea").addEventListener("input", heroHint);
$("#heroDice").onclick = () => { const t = $("#heroIdea"); let x; do { x = IDEAS[Math.floor(Math.random() * IDEAS.length)]; } while (x === t.value && IDEAS.length > 1); t.value = x; heroHint(); t.focus(); };
const guessTpl = (kind, t) => {
  const n = t.toLowerCase();
  if (kind === "carousel") return /dár|dar|vánoc|vanoc|naroz/.test(n) ? "darek" : /jak (se )?vzni|vyráb|plet|ruční/.test(n) ? "jak-vznika" : /otáz|cena|doprav|faq|kolik/.test(n) ? "faq" : /anket|hezč|nejlep|vyber/.test(n) ? "anketa" : /najdi|klub/.test(n) ? "najdi-klub" : "nejsou-pro-kazdeho";
  return /dár|dar|vánoc|vanoc|naroz/.test(n) ? "darek" : /jak (se )?vzni|vyráb|plet|ruční/.test(n) ? "jak-vznika" : /anket|komu|fand|hlasuj/.test(n) ? "komu-fandis" : /pozn|písmen|zkratk.*klub|podle/.test(n) ? "poznas-klub" : /vlastní|nápis|okres|zkratk/.test(n) ? "vlastni" : "nos-klub";
};
async function heroCreate() {
  const idea = $("#heroIdea").value.trim();
  if (HK === "guess" || HK === "kasa" || HK === "quiz") return startFormat(HK);
  if (HK === "story") return idea ? openPicker("story", { template: "oznameni", msg: idea }) : openPicker("story");
  if (!idea) return openPicker(HK);
  if (!hasAI()) { openPicker(HK, { template: guessTpl(HK, idea) }); return; }
  const T = HK === "reel" ? META.reels : META.carousels;
  const opts = Object.entries(T).filter(([k]) => !["kasa", "uhodni-hrace"].includes(k)).map(([k, v]) => `${k}: ${v.name} – ${v.desc}`).join("\n");
  const j = await ai(`Jsi tvůrce obsahu pro offsidestore.cz (ručně pletené hokejové náramky z tkaniček od brusle v barvách klubů, vlastní nápis v konfigurátoru).
Nápad: „${idea}“. Formát: ${HK === "reel" ? "Instagram reel" : "Instagram carousel"}.
Vyber nejvhodnější šablonu (jen klíč) z:\n${opts}
Napiš háček na první ${HK === "reel" ? "scénu" : "slide"}: VELKÝMI písmeny, max 6 slov, jedno klíčové slovo v *hvězdičkách*, česky, žádná vymyšlená čísla.${HK === "reel" ? " A větu pro hlas (přirozená čeština, max 12 slov)." : ""}
Vrať JSON {"template":"…","hook":"…","say":"…","title":"krátký název projektu (max 6 slov)","word":"jen pro šablonu vlastni: zkratka max 12 znaků, jinak prázdné"}`, { json: true, temperature: 0.8 });
  const template = T[j.template] && !["kasa", "uhodni-hrace"].includes(j.template) ? j.template : guessTpl(HK, idea);
  let x = await createProject({ kind: HK, template, ...(template === "vlastni" && j.word ? { word: String(j.word).toUpperCase().slice(0, 12) } : {}) });
  const spec = x.spec, first = HK === "reel" ? spec.scenes?.[0] : spec.slides?.[0];
  if (first && j.hook) { first.text = String(j.hook).toUpperCase().replace(/\s+/g, " ").trim(); if (HK === "reel" && j.say) first.say = String(j.say).trim(); }
  x = await api("/api/projects/" + x.id, { method: "PUT", body: { spec, ...(j.title ? { title: String(j.title).slice(0, 70) } : {}) } });
  $("#heroIdea").value = ""; heroHint();
  await open(x.id); toast("Projekt připravený ✨");
}
$("#heroGo").onclick = () => busy($("#heroGo"), heroCreate);
$("#heroIdea").addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); $("#heroGo").click(); } });
heroHint();

/* ───────── sidebar ───────── */
paintIcons(document);
if (MAC) { $("#cmdKey").textContent = "⌘ K"; $("#heroGo span").textContent = "⌘ ↵"; }
const TAB_NAMES = { dashboard: "Přehled", projekty: "Projekty", nastroje: "Nástroje", viral: "Virální potenciál", katalog: "Katalog", nastaveni: "Nastavení" };
const sideOff = () => document.body.classList.remove("sideOn");
$("#sideOpen").onclick = () => document.body.classList.toggle("sideOn");
document.querySelectorAll("nav button").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll("[data-go-tool]").forEach((x) => x.classList.remove("on"));
  document.title = `${TAB_NAMES[b.dataset.tab] || "Offside"} · Offside Studio`; sideOff();
}));
function goTool(t) {
  goTab("nastroje"); document.querySelector(`#toolNav [data-tool="${t}"]`)?.click();
  document.querySelectorAll("[data-go-tool]").forEach((x) => x.classList.toggle("on", x.dataset.goTool === t));
  document.querySelector('nav [data-tab="nastroje"]').classList.remove("on");
}
document.querySelectorAll("[data-go-tool]").forEach((b) => b.onclick = () => { goTool(b.dataset.goTool); sideOff(); });
document.querySelectorAll("[data-new-kind]").forEach((b) => b.onclick = () => { sideOff(); if (b.dataset.newT === "klip") return window.open("klip/", "_blank"); b.dataset.newT ? openPicker(b.dataset.newKind, { template: b.dataset.newT }) : openPicker(b.dataset.newKind); });
document.addEventListener("click", (e) => { const g = e.target.closest("[data-goto]"); if (g) { e.preventDefault(); goTab(g.dataset.goto); } });

/* ───────── command palette (Ctrl/⌘ K) ───────── */
const fold = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
let CMD = [], CI = 0;
function cmdItems() {
  const it = [];
  const add = (g, ic, label, hint, run) => it.push({ g, ic, label, hint, run });
  add("Vytvořit", "reel", "Nový reel", "video 9:16", () => openPicker("reel"));
  add("Vytvořit", "carousel", "Nový carousel", "slidy", () => openPicker("carousel"));
  add("Vytvořit", "story", "Nová story", "1080×1920", () => openPicker("story"));
  add("Vytvořit", "goat", "Uhodni hráče", "kvíz", () => startFormat("guess"));
  add("Vytvořit", "mascot", "Příběh s Offíkem", "kreslená série", () => startFormat("kasa"));
  add("Vytvořit", "users", "Tribuna fanoušků", "každý komentující ve videu", () => startFormat("tribuna"));
  add("Vytvořit", "trophy", "Válka klubů", "fanoušci soutěží v komentech", () => startFormat("valka"));
  add("Vytvořit", "reel", "Klip z mobilu", "vlastní video + hook", () => startFormat("klip"));
  add("Vytvořit", "reel", "Odpočet bodů", "01 z 8 → napiš slovo", () => startFormat("seznam"));
  add("Vytvořit", "goat", "Kdyby byl…", "meme otázka A–D", () => startFormat("kdyby"));
  add("Vytvořit", "goat", "Jen se přiznej", "přiznání fanoušků 0–4", () => startFormat("priznej"));
  add("Vytvořit", "trophy", "Padne to?", "napětí → napiš GÓL", () => startFormat("trefa"));
  add("Vytvořit", "trophy", "Stírací los", "napiš LOS → sleva", () => startFormat("los"));
  add("Vytvořit", "story", "Jméno na náramku", "napiš NÁHLED + jméno", () => startFormat("nahled"));
  add("Vytvořit", "story", "Tapeta zdarma", "magnet na sledující", () => startFormat("tapeta"));
  add("Vytvořit", "trophy", "Soutěž o náramek", "sleduj + označ + SOUTĚŽ", () => startFormat("soutez"));
  add("Vytvořit", "trophy", "Kvíz o slevu", "3/3 v komentech = kód", () => startFormat("quiz"));
  add("Vytvořit", "bolt", "Naplánovat týden", "5 příspěvků na volné dny", () => { goTab("dashboard"); $("#dWeek").click(); });
  for (const [t, n] of Object.entries(TAB_NAMES)) if (t !== "nastroje" && (t !== "nastaveni" || WEB)) add("Přejít", { dashboard: "home", projekty: "folder", viral: "brain", katalog: "tag", nastaveni: "gear" }[t], n, "", () => goTab(t));
  for (const [t, n, ic] of [["reel", "Reel builder", "wand"], ["carousel", "Carousel builder", "layers"], ["caption", "Popisek a hashtagy", "pen"], ["bio", "Bio a profil", "user"], ["comments", "Odpovědi na komentáře", "chat"], ["tryon", "Na ruce – náramek na realistické ruce", "hand"]]) add("Nástroje", ic, n, "", () => goTool(t));
  for (const p of LIST) { const [, ic] = LOOK(p); add("Projekty", ic, plainT(p.title), `${KL(p.kind)} · ${stOf(p)[1]}`, () => open(p.id)); }
  for (const [kind, k, v] of TPL()) add("Šablony", { reel: "reel", carousel: "carousel", story: "story" }[kind], `${KL(kind).charAt(0) + KL(kind).slice(1).toLowerCase()}: ${v.name}`, v.desc, () => openPicker(kind, { template: k }));
  add("Odkazy", "cart", "Otevřít e-shop offsidestore.cz", "", () => window.open("https://offsidestore.cz/", "_blank", "noopener"));
  return it;
}
function cmdDraw() {
  const q = fold($("#cmdInput").value).split(/\s+/).filter(Boolean);
  const all = cmdItems(), hit = all.filter((x) => q.every((w) => fold(x.label + " " + x.hint + " " + x.g).includes(w)));
  CMD = q.length ? hit.slice(0, 40) : hit.filter((x) => x.g !== "Šablony" && (x.g !== "Projekty" || LIST.indexOf(LIST.find((p) => plainT(p.title) === x.label)) < 5)).slice(0, 30);
  CI = Math.min(CI, Math.max(0, CMD.length - 1));
  let g = "";
  $("#cmdList").innerHTML = CMD.map((x, i) => (x.g !== g ? `<div class="grp">${(g = x.g)}</div>` : "") +
    `<button data-i="${i}" class="${i === CI ? "on" : ""}"><i data-ic="${x.ic}" data-size="18"></i>${esc(x.label)}${x.hint ? `<small>${esc(x.hint)}</small>` : ""}</button>`).join("") || `<p class="none">Nic nenalezeno.</p>`;
  paintIcons($("#cmdList"));
  $("#cmdList").querySelectorAll("button").forEach((b) => { b.onclick = () => cmdRun(+b.dataset.i); b.onmousemove = () => { if (CI !== +b.dataset.i) { CI = +b.dataset.i; $("#cmdList").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); } }; });
}
function cmdOpen() { $("#cmdk").hidden = false; $("#cmdInput").value = ""; CI = 0; cmdDraw(); setTimeout(() => $("#cmdInput").focus(), 0); sideOff(); }
function cmdClose() { $("#cmdk").hidden = true; }
function cmdRun(i) { const x = CMD[i]; if (!x) return; cmdClose(); x.run(); }
$("#cmdOpen").onclick = cmdOpen;
$("#cmdk").addEventListener("mousedown", (e) => { if (e.target.id === "cmdk") cmdClose(); });
$("#cmdInput").addEventListener("input", () => { CI = 0; cmdDraw(); });
$("#cmdInput").addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); CI = (CI + (e.key === "ArrowDown" ? 1 : -1) + CMD.length) % Math.max(1, CMD.length); cmdDraw(); $("#cmdList .on")?.scrollIntoView({ block: "nearest" }); }
  if (e.key === "Enter") { e.preventDefault(); cmdRun(CI); }
  if (e.key === "Escape") { e.preventDefault(); cmdClose(); }
});
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); $("#cmdk").hidden ? cmdOpen() : cmdClose(); return; }
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
  if (e.key === "Escape") { if (!$("#cmdk").hidden) cmdClose(); sideOff(); }
  if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "n" && $("#cmdk").hidden && !document.querySelector("dialog[open]")) { e.preventDefault(); openPicker("reel"); }
});

/* ───────── Virální potenciál: test vyrenderovaného reelu + automatické vylepšení ───────── */
document.addEventListener("click", (e) => { const j = e.target.closest("[data-jdi]"); if (j) { e.preventDefault(); goTab(j.dataset.jdi); } });
document.addEventListener("os:projekt", (e) => e.detail && open(e.detail));
const TARGET = 65, ROUNDS = 3;
async function renderProject(id, label) {
  let job = await api(`/api/projects/${id}/render`, { method: "POST" });
  while (!["hotovo", "chyba"].includes(job.state)) { await new Promise((r) => setTimeout(r, 700)); job = await api("/api/jobs/" + job.id); kolo(label + ` · render ${Math.round(job.progress * 100)} %`); }
  if (job.state === "chyba") throw new Error(job.error);
  return job.outputs;
}
// render (if needed) → MP4 → Virální potenciál
async function testProject(p, verze = 1, { fresh = false } = {}) {
  const x = await api("/api/projects/" + p.id);
  const out = !fresh && x.outputs?.video ? x.outputs : await renderProject(p.id, `v${verze}`);
  const blob = await fetch(out.video).then((r) => r.blob());
  goTab("viral");
  return window.OSViral.otestuj(new File([blob], `${p.id}-v${verze}.mp4`, { type: "video/mp4" }),
    { id: p.id, title: x.title, verze, platforma: x.kind === "reel" ? "reels" : "reels", tema: x.title });
}
function kolo(text, list) {
  const el = $("#vpKolo"); if (!el) return;
  el.hidden = !text; el.innerHTML = text ? `<b>🔧 ${esc(text)}</b>${list?.length ? `<ol>${list.map((l) => `<li>${esc(l)}</li>`).join("")}</ol>` : ""}` : "";
}
// what to change, from the analysis (hook / tempo / CTA / sound) — rules from the hook & CTA bank + Ootto principles
async function improveSpec(p, v) {
  const spec = structuredClone(p.spec), sc = spec.scenes, ch = [], o = v.oblasti || {};
  const hook = sc[0];
  if (v.hook < 70 || (o.pozornost ?? 100) < 60) {
    let nh = null;
    if (hasAI()) {
      try {
        const j = await ai(`Přepiš háček (první scénu) Instagram reelu „${p.title}“, aby víc zastavil scroll.
Současný háček: text na obrazovce „${(hook.text || "").replace(/\*/g, "")}“, hlas: „${hook.say || ""}“.
Rozbor videa říká: hook ${v.hook}/100, pozornost ${o.pozornost}, slabiny: ${(v.slabe || []).join("; ")}. Návrhy od analýzy: ${(v.hooky || []).join(" | ")}.
Pravidla háčku: ${HOOK_RULES.join("; ")}. Vyber nejsilnější úhel z: ${ANGLES.join("; ")}. Žádná vymyšlená čísla.
Text na obrazovce max 6 slov VELKÝMI PÍSMENY, jedno klíčové slovo v *hvězdičkách*; say = co řekne hlas (max 10 slov, první slovo je podmět).
Vrať JSON [{"text":"...","say":"...","angle":"..."}] — 3 varianty, nejlepší první.`, { json: true, temperature: 0.8 });
        nh = (Array.isArray(j) ? j : j.hooks || []).find((h) => h.text && h.say && h.text !== hook.text);
      } catch (e) { console.warn(e); }
    }
    if (!nh) { const bank = HOOKS[p.template] || []; const i = bank.findIndex((h) => h.text === hook.text); nh = bank[(i + 1) % bank.length]; }
    if (nh) { Object.assign(hook, { text: nh.text, say: nh.say }); ch.push(`Nový hook: „${nh.text.replace(/\*/g, "")}“${nh.angle ? ` (${nh.angle})` : ""}`); }
  }
  if ((hook.dur || 2) > 2.4) { hook.dur = 2.4; ch.push("Hook zkrácen na 2,4 s"); }
  if ((o.drift ?? 0) > 35 || (v.udrzeni ?? 100) < 55 || (v.lokal?.rizika || []).length) {
    let cut = 0;
    sc.forEach((s, i) => { const max = s.type === "gcount" ? 2.6 : s.type === "cta" ? 2.8 : 3; if (i && (s.dur || 2) > max) { cut += s.dur - max; s.dur = max; } });
    if (cut > 0.05) ch.push(`Svižnější tempo: scény zkrácené celkem o ${cut.toFixed(1)} s`);
    const total = sc.reduce((a, s) => a + (s.dur || 2), 0), fi = sc.findIndex((s) => s.type === "fact");
    if (total > 30 && fi > 0) { sc.splice(fi, 1); ch.push("Vyhozená faktová scéna (video bylo přes 30 s)"); }
  }
  const cta = sc.find((s) => s.type === "cta");
  if (cta && !spec.keyword) { spec.keyword = "KLUB"; Object.assign(cta, keywordCta("KLUB")); ch.push("CTA s klíčovým slovem: „Napiš KLUB a pošlu ti odkaz do zpráv“ (komentáře zvedají dosah)"); }
  if ((o.sluch ?? 100) < 50 && (spec.music === false || spec.sound === "none")) { spec.music = true; spec.sound = "hits"; ch.push("Zapnutá hudba a zvukové efekty"); }
  if (!ch.length) ch.push("Rozbor nenašel nic zásadního — nový render s čerstvým hlasem");
  return { spec, ch };
}
document.addEventListener("os:vylepsit", async (e) => {
  let v = e.detail; if (!v?.projekt) return;
  const start = v.skore, log = [];
  try {
    for (let k = 1; k <= ROUNDS; k++) {
      const p = await api("/api/projects/" + v.projekt), ver = (v.verze || 1) + 1;
      kolo(`Kolo ${k}: upravuju reel podle rozboru…`, log);
      const { spec, ch } = await improveSpec(p, v);
      const cap = spec.keyword && !p.spec.keyword ? { ...p.caption, text: p.caption.text.replace(/\n\n[^\n]*(kód|odkaz|komentář)[^\n]*$/i, "") + `\n\nNapiš do komentářů ${spec.keyword} a pošlu ti odkaz se slevou do zpráv 📩`, comment: `Napiš ${spec.keyword} 👇 a odkaz se slevou ti pošlu do zpráv` } : p.caption;
      await api("/api/projects/" + p.id, { method: "PUT", body: { spec, caption: cap } });
      log.push(...ch.map((c) => `v${ver}: ${c}`));
      if (hasAI() && p.kind === "reel") { kolo(`Kolo ${k}: namlouvám nový hlas…`, log); try { await api(`/api/projects/${p.id}/voice/tts`, { method: "POST" }); } catch (err) { log.push(`Hlas: ${err.message}`); } }
      kolo(`Kolo ${k}: renderuju v${ver}…`, log);
      const nv = await testProject(p, ver, { fresh: true });
      if (!nv || nv.chyba) throw new Error(nv?.chyba || "test selhal");
      log.push(`v${ver}: skóre ${v.skore} → ${nv.skore}, hook ${v.hook} → ${nv.hook}, hold ${v.udrzeni} → ${nv.udrzeni} %`);
      v = nv;
      if (v.skore >= TARGET) break;
    }
    kolo(`Hotovo: virální potenciál ${start} → ${v.skore}${v.skore >= TARGET ? " ✓" : " (zkus ručně upravit podle rozboru níž)"}`, log);
    if (P?.id === v.projekt) { P = await api("/api/projects/" + v.projekt); draw(); }
    loadList();
  } catch (err) { kolo(`Vylepšení se zastavilo: ${err.message}`, log); }
});

/* ───────── "Kasa" series: next episode (count the kitty + A/B votes) ───────── */
const normC = (t) => String(t || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
function tallyAB(raw) {
  let a = 0, b = 0;
  for (const line of raw.split(/\n+/)) {
    const t = normC(line.replace(/^@?[\w.]{2,30}\s*[:\-–]\s*/, "")).trim();
    if (/^(a|acko|ackem|moznost a|varianta a)\b|^a[!.)?]*$/.test(t) || /\b(hlasuju|volim|beru|davam) a\b/.test(t)) a++;
    else if (/^(b|becko|beckem|moznost b|varianta b)\b|^b[!.)?]*$/.test(t) || /\b(hlasuju|volim|beru|davam) b\b/.test(t)) b++;
  }
  return { a, b };
}
function nextSummary() {
  const k = P.spec.kasa, v = k.values, num = (id) => Number(($(id).value || "0").replace(/\D/g, "")) || 0;
  const add = num("#neLike") * v.like + num("#neCom") * v.com + num("#neShare") * v.share + num("#neFollow") * v.follow;
  const own = ($("#neOwn")?.value || "").trim(), A = num("#neA"), B = num("#neB"), u = k.unit === "Kč" ? "Kč" : k.unit === "🧵" ? "🧵" : "bodů";
  const win = own ? { emoji: "💡", text: own } : A === B ? null : A > B ? k.choice.a : k.choice.b;
  // the chosen option is bought with the kitty (tkaničky) — the rest carries over
  const spent = win?.cost && win.cost <= (k.kasa || 0) + add ? win.cost : 0, total = (k.kasa || 0) + add - spent;
  $("#neSum").innerHTML = `Přibude <b>${add.toLocaleString("cs-CZ")} ${u}</b> → celkem <b>${total.toLocaleString("cs-CZ")}${k.target ? " / " + k.target.toLocaleString("cs-CZ") : ""} ${u}</b>${k.target && total >= k.target ? " 🎉 <b>Cíl splněn — teď musíte odměnu opravdu dodat!</b>" : ""}.<br>` +
    (spent ? `Za vítěze utratíme <b>${spent.toLocaleString("cs-CZ")} ${u}</b>. ` : "") + (own ? `Vyhrává <b>vlastní nápad z komentů: 💡 ${esc(own)}</b>.` : win ? `Vyhrává <b>${A > B ? "A" : "B"}: ${esc(win.emoji)} ${esc(win.text)}</b> (${A} : ${B}).` : `Hlasy jsou nerozhodně (${A} : ${B}) — rozhodni sám, uprav čísla.`);
  return { total, win, A, B };
}
function openNextEpisode() {
  for (const id of ["#neLike", "#neCom", "#neShare", "#neFollow", "#neA", "#neB", "#nePollA", "#nePollB"]) $(id).value = "0"; $("#neLow").textContent = "";
  $("#neComments").value = ""; $("#neReal").value = ""; $("#neOwn").value = ""; $("#neRec").value = ""; nextSummary(); $("#nextEp").showModal();
}
for (const id of ["#neLike", "#neCom", "#neShare", "#neFollow", "#neA", "#neB", "#neOwn"]) $(id).oninput = nextSummary;
// comments (one vote per account) + the story poll → A / B; names are not stored anywhere
const neTally = () => { const t = tallyComments($("#neComments").value), n = (id) => Number(($(id)?.value || "0").replace(/\D/g, "")) || 0;
  const d = decide({ comments: t, poll: { a: n("#nePollA"), b: n("#nePollB") } }); $("#neA").value = d.a; $("#neB").value = d.b; $("#neLow").textContent = d.note; nextSummary(); };
$("#neComments").oninput = neTally; for (const id of ["#nePollA", "#nePollB"]) if ($(id)) $(id).oninput = neTally;
$("#neCancel").onclick = () => $("#nextEp").close();
$("#neGo").onclick = () => busy($("#neGo"), async () => {
  const { total, win } = nextSummary(); if (!win) throw new Error("Nerozhodně — uprav hlasy A/B");
  const k = P.spec.kasa, ep = (k.episode || 1) + 1, real = $("#neReal").value.trim();
  const recruits = $("#neRec").value.split(/\n+/).map((l) => l.trim()).filter(Boolean).map((l) => { const m = l.match(/^@?([\w.áčďéěíňóřšťúůýž]{2,30})\s*[:\-–]\s*(.*)$/i); return m ? parseFan(m[1], m[2], CAT) : parseFan(l.split(/\s/)[0].replace(/^@/, ""), "", CAT); });
  const opts = { kind: "reel", template: P.template === "epizoda" ? "epizoda" : "kasa", theme: P.spec.ep?.theme, stats: growthStats(), recent: [...recentHooks(), ...(P.spec.ep?.variants || []).map((v) => v.id)], mode: k.mode, series: k.series, premise: k.premise, name: k.name, mystery: k.mystery, shipCode: P?.spec?.shipCode, hero: P?.spec?.hero, episode: ep, prev: win.text, kasa: total, recruits, values: k.values, target: k.target, reward: k.reward, unit: k.unit };
  if (hasAI() && (real || k.mode === "pribeh")) {
    toast("AI píše pokračování příběhu…");
    try {
      const story = P.spec.scenes.map((x) => [x.text, x.sub].filter(Boolean).join(" — ").replace(/\*/g, "")).join(" / ");
      const fiction = `Píšeš ${ep}. díl SMYŠLENÉ vtipné kreslené série na Instagram pro Offside Store (ručně pletené náramky z hokejových tkaniček v barvách klubů). Hlavní postava je maskot Offík (husky v černé mikině Offside). Premisa série: ${k.premise || ""} Je to fikce, kasa je jen v příběhu. Příběh se VŽDY točí kolem náramků (ztracený/šťastný/vsazený/upletený náramek…).
Minulý díl: ${story}. Diváci vybrali: „${win.text}“. V týmové kase je ${total} ${k.unit === "🧵" ? "tkaniček (příběhová měna)" : "Kč"}.${recruits.length ? ` Do týmu se z komentů přidali: ${recruits.map((f) => f.name).join(", ")} — aspoň jednoho z nich zmiň v ději jménem.` : ""}${real ? ` Nápad na děj od autora: ${real}` : ""}
Cíl: video musí mít obrovský dosah — lidi ho musí dokoukat a komentovat. Napiš PŘESNĚ 5 rychlých scén s opravdovým dějem, co se stalo, když se šlo do „${win.text}“:
1) okamžitý důsledek volby (vtipný), 2) komplikace, 3) eskalace (ještě horší / absurdnější), 4) nečekaný zvrat, 5) CLIFFHANGER — skonči v nejnapínavějším bodě, ať lidi musí hlasovat.
Hlavní hrdina příběhu je NÁRAMEK (${P.spec.hero?.code || "náramek"}) — v každé scéně musí hrát roli (ztratí se, září, rozhodne zápas, někdo ho chce…). Postavy mluví: "sub" je replika ve tvaru „Jméno: věta“ nebo krátký komentář. Hokejový svět, fanoušci, zápasy, bez vulgarit, žádná skutečná jména hráčů ani skutečné kluby (ať se najde fanoušek každého týmu).
Ke každé scéně vyber prostředí scene z: zimak, led, satna, tribuna, zapas, dilna; props = 1–2 emoji. Volitelně "fans":true (fanoušci) nebo "cast":true (hráč/brankář).
A novou volbu A/B na příště (2 vtipné, napínavé, hokejové možnosti — obě musí lákat k napsání komentáře).
Celým dílem musí viset jedna nezodpovězená otázka (otevřená smyčka), kterou divák chce rozluštit — napiš ji do "mystery" (začni ❓, max 4 slova, např. „❓ KDO TO UDĚLAL?“). Odpověď na ni v tomhle díle NEPROZRAZUJ.
Vrať JSON {"beats":[{"scene":"led","props":"…","fans":false,"cast":false,"text":"MAX 4 SLOVA VELKÝMI, jedno *klíčové* slovo","sub":"replika, max 7 slov","say":"vypravěč mluví hovorově jako kamarád, co to vypráví u piva (Hele…, No a teď pozor…), max 12 slov"}],"goal":"","mystery":"❓ …","choice":{"text":"OTÁZKA? (max 3 slova)","a":{"emoji":"…","text":"max 3 slova"},"b":{"emoji":"…","text":"max 3 slova"}}}`;
      const j = k.mode === "pribeh" ? await ai(fiction, { json: true, temperature: 1 }) : await ai(`Píšeš ${ep}. díl série „Stavíme Offside spolu“ na Instagram — skutečný příběh e-shopu Offside Store (ručně pletené náramky z hokejových tkaniček v barvách klubů).
${k.mode === "dar" ? "Je to SKUTEČNÁ sbírka." : `Sledující sbírají body interakcemi (${k.reward || ""}).`} NIC SI NEVYMÝŠLEJ — piš jen o tom, co se reálně stalo (níž). Žádná vymyšlená čísla ani události.
Minulý díl: ${story}. Sledující vybrali: „${win.text}“. Stav: ${total}${k.target ? " z " + k.target : ""} ${k.unit === "Kč" ? "Kč" : "bodů"}.
Co se REÁLNĚ stalo od minula: ${real}
Napiš 2 krátké momenty přesně podle toho (s energií, konkrétně) a novou volbu A/B na příště, která dává smysl pro e-shop (např. další klub, barva, edice).
Vrať JSON {"beats":[{"emoji":"…","text":"MAX 5 SLOV VELKÝMI, jedno klíčové *slovo*","sub":"1 věta","say":"co řekne hlas, max 12 slov"}],"goal":"CÍL: … (max 5 slov, *klíčové*)","choice":{"text":"OTÁZKA? (max 3 slova)","a":{"emoji":"…","text":"max 3 slova"},"b":{"emoji":"…","text":"max 3 slova"}}}`, { json: true, temperature: 0.9 });
      if (Array.isArray(j.beats)) opts.beats = j.beats.slice(0, k.mode === "pribeh" ? 5 : 2).map((x) => ({ emoji: x.emoji, scene: ["zimak", "led", "satna", "tribuna", "zapas", "dilna"].includes(x.scene) ? x.scene : "led", props: x.props,
        ...(x.fans ? { fans: [["#E30613", "#ffffff"], ["#2f6fd6", "#ffd36b"]] } : {}), ...(x.cast && !x.fans ? { cast: { jersey: "#14141a", trim: "#E30613", num: String(1 + Math.floor(Math.random() * 98)) } } : {}),
        bracelet: x.bracelet?.code ? { code: String(x.bracelet.code).toUpperCase().slice(0, 6), color: /^#[0-9a-f]{6}$/i.test(x.bracelet.color || "") ? x.bracelet.color : "#E30613" } : undefined, text: x.text, sub: x.sub, say: x.say || x.sub }));
      if (j.goal) opts.goal = j.goal;
      if (k.mode === "pribeh" && j.mystery) opts.mystery = String(j.mystery).toUpperCase().slice(0, 32);
      if (j.choice?.a && j.choice?.b) opts.choice = j.choice;
    } catch (e) { toast("AI: " + e.message); }
  }
  if (!opts.choice) opts.choice = { text: "CO DÁL?", a: { emoji: "🅰️", text: "Možnost A" }, b: { emoji: "🅱️", text: "Možnost B" } };
  if (!opts.beats) opts.beats = [{ emoji: win.emoji || "✅", scene: "led", props: win.emoji || "🏒", text: `JDEME NA *${win.text.toUpperCase()}*`, sub: "Co se stalo dál, si dopiš v editoru.", say: `Jdeme na to: ${win.text}.` }];
  const prevTitle = P.title.replace(/ — díl \d+$/, "");
  P = await createProject(opts);
  P = await api("/api/projects/" + P.id, { method: "PUT", body: { title: `${prevTitle} — díl ${ep}` } });
  $("#nextEp").close(); slide = 0; tNow = 1; draw(); loadList(); toast(`Díl ${ep} je připravený`);
});

// end-of-video CTA: native (default) or ManyChat keyword, remembered in this browser
{ const sel = document.getElementById("ctaMode"); if (sel) { try { sel.value = localStorage.getItem("offside-cta") || "native"; } catch {}
  sel.onchange = () => { try { localStorage.setItem("offside-cta", sel.value); } catch {} toast(sel.value === "native" ? "Nové příspěvky: bez ManyChatu" : "Nové příspěvky: s ManyChatem"); }; } }
