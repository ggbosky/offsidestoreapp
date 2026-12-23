// Czech IG captions + hashtags. Deterministic per seed, so "Jiná varianta" = next seed.
import { rng } from "./templates.mjs?v=1798018699984";

const one = (arr, r) => arr[Math.floor(r() * arr.length)];

const HOOKS = {
  "uhodni-hrace": ["Uhodneš tohohle hráče? 🐐🏒", "Kolik nápověd ti stačí? 🤔", "Jen opravdový fanoušek to dá na první nápovědu! 🧠"],
  "nos-klub": ["Nos svůj klub. Kdekoliv. 🏒", "Klub na zápěstí, ne jen na tribuně. 🏒", "Fandíš i mimo stadion? 🔥"],
  "poznas-klub": ["Poznáš klub podle tří písmen? 🤔", "Kvíz pro opravdové fanoušky! 🧠🏒", "Tři písmena, jeden klub. Dáš to? 👀"],
  "komu-fandis": ["Komu fandíš ty? 🏒", "Rozhodni hlasování! 🗳️", "Tak kdo je nejlepší? 👇"],
  "jak-vznika": ["Takhle vzniká každý náš náramek. 🧵", "Proč náš náramek vydrží? Tady je odpověď. 💪", "Žádný stroj. Jen ruce a tkanička z brusle. 🙌"],
  "darek": ["Dárek pro hokejistu vyřešen! 🎁", "Nevíš, co pod stromeček? My víme. 🎄🏒", "Dárek za 290 Kč, který udělá radost. 🎁"],
  "vlastni": ["Tvoje zkratka. Tvoje barva. 🎨", "Vytvoř si náramek, který nikdo jiný nemá. ✨", "Jméno, číslo, přezdívka? Vypleteme ji. 🧵"],
  "nejsou-pro-kazdeho": ["Tyhle náramky nejsou pro každého! 👀", "Jen pro opravdové fanoušky. 🏒", "Který z nich je tvůj? 👇"],
  "najdi-klub": ["Najdi svůj klub! 🏒", "12 klubů, jeden je tvůj. ❤️", "Extraliga i Slovensko na zápěstí. 🏒"],
  "faq": ["Odpovídáme na nejčastější otázky! 💬", "Všechno, co chceš vědět o našich náramcích. 👇", "Ptali jste se, odpovídáme. 💬"],
  "seznam": ["Ulož si to 📋"],
  "anketa": ["Který je nejhezčí? Hlasuj! 🗳️", "Pomoz nám vybrat favorita! 👇", "Jednička, dvojka, trojka, nebo čtyřka? 🤔"],
};
const BODY = {
  "uhodni-hrace": ["Napiš do komentářů jméno a kolik ti stačilo nápověd. Bez googlení! 😄", "Pět nápověd, jeden hráč. Pochlub se v komentářích, na kolikáté jsi to dal(a) 👇"],
  "nos-klub": ["Náramky z originálních hokejových tkaniček v barvách tvého klubu. Ručně pletené, kus po kuse.",
    "Tkanička z brusle, barva podle dresu a zkratka tvého týmu. Ručně pletené v Česku."],
  "poznas-klub": ["Napiš do komentářů, kolik jsi poznal(a). Bez googlení! 😄", "Kolik jsi dal(a) z tří? Pochlub se v komentářích 👇"],
  "komu-fandis": ["Napiš do komentářů číslo svého klubu. Uvidíme, kdo má nejvíc fanoušků! 👇",
    "Hlasuj číslem v komentářích. Vítězný klub ukážeme v dalším videu! 🏆"],
  "jak-vznika": ["Tkanička z brusle, barva podle aktuálního dresu, písmena zapletená do pletení a ruční práce. Proto nezplihne po týdnu nošení.",
    "Stejný materiál, jaký drží brusli na noze. Snese pot, mráz i vodu."],
  "darek": ["Univerzální velikost, takže nic neřešíš. Vyber klub, my upleteme zbytek. 🎄",
    "Barvy jeho klubu, jeho zkratka a ruční výroba. Sedne na každé zápěstí."],
  "vlastni": ["V konfigurátoru si vybereš barvu i písmena. Tři znaky v ceně, každý další za 12 Kč.",
    "Až 12 znaků, barva podle tvého výběru. Cenu vidíš rovnou v košíku."],
  "nejsou-pro-kazdeho": ["Projeď si celý carousel a napiš do komentářů, který bys nosil(a) nejradši ty. 👇",
    "Projeď carousel a napiš číslo toho, který by sis vzal(a) na zápas. 🏒"],
  "najdi-klub": ["Projeď carousel a označ kamaráda, který fandí stejnému klubu! 👇",
    "Tvůj klub chybí? Vytvoř si vlastní náramek v konfigurátoru."],
  "faq": ["Nenašel(a) jsi odpověď? Napiš nám do komentářů nebo do zpráv. 💬",
    "Uložte si to na později a pošlete kamarádovi, který se ptal. 📌"],
  "anketa": ["Napiš číslo do komentářů. Vítěz dostane speciální místo na našem profilu! 🏆",
    "Hlasuj číslem v komentářích 👇"],
};
const CTA = [
  (c) => `Pro 15% slevu na celou objednávku napiš v košíku na offsidestore.cz kód ${c.toLowerCase()} 🛒`,
  (c) => `Kód ${c.toLowerCase()} = −15 % na celou objednávku. Odkaz máš v profilu 🔗`,
  (c) => `Objednávej na offsidestore.cz (odkaz v profilu) a s kódem ${c.toLowerCase()} máš 15 % dolů. 🏒`,
];

const CORE = ["#hokej", "#hokejovynaramek", "#offsidestore", "#hokejovyfanousek"];
const LEAGUE = ["#extraliga", "#tipsportextraliga", "#czechhockey", "#hockey"];
const TOPIC = {
  "uhodni-hrace": ["#uhodnihrace", "#hokejovykviz", "#nhl", "#goat"],
  "jak-vznika": ["#rucnivyroba", "#handmade", "#madeinczech"],
  "darek": ["#darekprohokejistu", "#vanocnidarek", "#tipnadarek"],
  "vlastni": ["#namiru", "#personalizovanydarek", "#handmade"],
  "poznas-klub": ["#hokejovykviz", "#kviz"],
  "komu-fandis": ["#hlasovani", "#fandim"],
  "anketa": ["#hlasovani", "#fandim"],
  "faq": ["#rucnivyroba", "#naramek"],
};

// first comment under the post (from the account) — starts the thread, gives people something easy to answer
const FIRST = {
  "uhodni-hrace": ["Kolik nápověd ti stačilo? 1️⃣2️⃣3️⃣4️⃣5️⃣ 👇", "Napiš jméno + číslo nápovědy, na které jsi to dal 👇", "Koho dáme příště? Navrhni hráče 👇"],
  "poznas-klub": ["Kolik jsi dal? 0/3, 1/3, 2/3, nebo 3/3? 👇", "Který klub ti tu chyběl? 👀"],
  "komu-fandis": ["Hlasuj číslem 👇 Vítěze ukážeme v dalším videu!", "Tvůj klub tu chybí? Napiš ho 👇"],
  "anketa": ["Tak co, 1, 2, 3, nebo 4? 👇"],
  "faq": ["Máš další otázku? Napiš ji sem, odpovíme každému 💬"],
};
const FIRST_ANY = ["Který klub ti tu chybí? Napiš a možná bude další 👀", "Pro koho bys ho chtěl(a)? Označ ho 👇", "Odkaz na všechny kluby je v profilu 🔗"];
// 5 hashtags (Instagram's limit): brand, 2 niche, topic, club
const BRAND = "#offsidestore";
const NICHE = ["#hokej", "#hokejovynaramek", "#hokejovyfanousek", "#extraliga", "#czechhockey"];

// no em dashes in posts (social skill: AI tell) — cleaned on the way out
export function caption(spec, catalog, seed, n) {
  const c = nativeCaption(spec, captionRaw(spec, catalog, seed ?? spec.seed, n ?? 5)), clean = (t) => String(t || "").replace(/\s+—\s+/g, ", ").replace(/—/g, "-");
  return { ...c, text: clean(c.text), comment: clean(c.comment), alt: clean(c.alt), answer: c.answer ? clean(c.answer) : c.answer };
}
function captionRaw(spec, catalog, seed = spec.seed, n = 5) {
  if (spec.template === "kasa") return kasaCaption(spec);
  if (spec.template === "kviz-naramek") return quizCaption(spec, catalog);
  if (spec.template === "tribuna") return tribunaCaption(spec);
  if (spec.template === "valka") return valkaCaption(spec);
  if (MAGNET[spec.template]) return magnetCaption(spec);
  if (spec.template === "uhodni-hrace" && spec.kind === "reel" && spec.reveal) return guessCaption(spec);
  const r = rng(seed + 7);
  const t = spec.template;
  const ids = new Set();
  for (const s of spec.scenes || spec.slides || []) { if (s.item) ids.add(s.item); (s.items || []).forEach((i) => ids.add(i)); }
  const clubTags = [...ids].map((id) => catalog.find((c) => c.id === id)?.tag).filter(Boolean);
  const month = new Date().getMonth();
  const seasonal = month >= 10 ? ["#vanocnidarek"] : [];
  const topic = TOPIC[t] || ["#naramek"];
  const pool = [BRAND, ...NICHE.slice(0, 2).sort(() => r() - 0.5), topic[0], clubTags[0] || (t === "darek" ? seasonal[0] : null) || NICHE[2 + Math.floor(r() * 3)],
    ...topic.slice(1), ...clubTags.slice(1), ...NICHE, ...LEAGUE, ...CORE, ...seasonal].filter(Boolean);
  const tags = [...new Set(pool)].slice(0, n);
  const kw = spec.keyword;
  const L = spec.list;
  const full = L?.more ? `kompletní seznam (všech ${L.rows.length} bodů)` : "celý seznam";
  const cta = L ? `Napiš do komentářů ${kw} a ${full} ti pošlu do zpráv 📩 Označ kámoše, kterému se hodí.`
    : kw ? `Napiš do komentářů ${kw} a pošlu ti odkaz se slevou do zpráv 📩` : one(CTA, r)(spec.code || "OFFSIDE15");
  // the caption opens with the same hook as the video (one promise everywhere); the 8 hook families live in hooks.mjs
  const hookLine = (L || spec.hookCat) && spec.scenes?.[0]?.say ? spec.scenes[0].say : one(HOOKS[t] || ["🏒"], r);
  const body = L ? `${L.more ? `Ve videu je ${L.shown} hlavních bodů, celý seznam jich má ${L.rows.length}.` : `${L.rows.length} bodů, které se hodí vědět.`} Ulož si to 📌 ať to máš po ruce, až to budeš potřebovat.` : one(BODY[t] || [""], r);
  const text = [hookLine, body, cta].filter(Boolean).join("\n\n");
  const comment = L ? `Napiš ${kw} 👇 a ${full} ti pošlu do zpráv 📋` : kw ? `Napiš ${kw} 👇 a odkaz se slevou ti pošlu do zpráv` : one(FIRST[t] || FIRST_ANY, r);
  return { text, hashtags: tags, comment, alt: altText(spec, catalog), more: [...new Set(pool)].slice(n, n + 10) };
}
// Native CTA (no ManyChat): every "napiš X a pošlu ti do zpráv" becomes an action that needs no automation.
// The list format puts the complete list into the caption itself (people tap "více", read, save: dwell time + saves).
const NAT = {
  kdyby: { text: [null, "Napiš do komentářů A, B, C, nebo D 👇 a pošli to kámošovi, který by vybral jinak.", null], comment: "Tak co, A, B, C, nebo D? 👇" },
  nahled: { text: [null, "Napiš do komentářů jméno, které by sis dal (třeba PEPA) 👇", "Náramek s vlastním nápisem si navrhneš sám, odkaz máš v profilu 🧵 Ideální dárek pro tátu, bráchu nebo trenéra."], comment: "Jaké jméno by tam bylo u tebe? 👇" },
  trefa: { text: [null, "Vydržel jsi až do konce? Napiš do komentářů ANO, nebo NE 👇", "Pošli to kámošovi, který to nevydrží 😤"], comment: "Vydržel jsi? ANO / NE 👇" },
  tapeta: { text: [null, "Tapety všech klubů na mobil i na PC najdeš v odkazu v profilu 🔗", "Tvůj klub tam chybí? Napiš ho do komentářů 🏒"], comment: "Který klub chceš? 👇" },
};
function nativeCaption(spec, c) {
  if (spec.cta !== "native") return c;
  const t = spec.template, L = spec.list;
  if (L) {
    const rows = L.rows.map(([a, b], i) => `${String(i + 1).padStart(2, "0")} ${a}: ${b}`).join("\n");
    const head = String(spec.scenes?.[0]?.say || spec.slides?.[0]?.text || "").replace(/\*/g, "");
    const text = [head, `📌 Celý seznam, všech ${L.rows.length} bodů (ve videu bylo ${L.shown}). Ulož si to, ať to máš po ruce:`, rows,
      "📤 Pošli to tomu, s kým jdeš na hokej.\n👇 Co bys do seznamu přidal ty?",
      "🧵 Náramek v barvách tvého klubu najdeš v odkazu v profilu."].join("\n\n");
    return { ...c, text, comment: "Co bys do seznamu přidal ty? 👇" };
  }
  if (NAT[t]) { const parts = c.text.split("\n\n"); return { ...c, text: NAT[t].text.map((x, i) => x ?? parts[i]).filter(Boolean).join("\n\n"), comment: NAT[t].comment }; }
  if (t === "kviz-naramek") return { ...c, text: c.text.split("\n\n").filter((x) => !/zpráv/.test(x)).join("\n\n").replace(/(\n\n🧵)/, "\n\n👇 Napiš do komentářů svoje 3 písmena v pořadí otázek (třeba BCA). Řešení připnu do komentářů 📌$1"), comment: "Tvoje 3 písmena sem 👇 Kdo dá 3/3? 🧠" };
  if (t === "uhodni-hrace" && /zpráv/.test(c.text)) return { ...c, text: c.text.replace(/👇 Napiš HRÁČ[^\n]*/, "👇 Napiš svůj tip do komentářů. Řešení připnu do komentářů 📌"), comment: "Tvůj tip sem 👇 Po kolikáté nápovědě jsi ho dal?" };
  if (t === "kasa") return { ...c, text: c.text.split("\n\n").filter((x) => !/zpráv/.test(x)).join("\n\n") };
  if (/zpráv/.test(c.text) || /zpráv/.test(c.comment)) {
    const parts = c.text.split("\n\n").filter((x) => !/zpráv/.test(x));
    return { ...c, text: [...parts, "🧵 Náramek v barvách tvého klubu najdeš v odkazu v profilu.\n👇 Napiš do komentářů, komu fandíš."].join("\n\n"), comment: /zpráv/.test(c.comment) ? "Komu fandíš? 👇" : c.comment };
  }
  return c;
}
// accessible description of the post (Instagram → Upřesnit nastavení → Alternativní text)
export function altText(spec, catalog) {
  const L = spec.scenes || spec.slides || [], clubs = [...new Set(L.flatMap((s) => [s.item, ...(s.items || [])]).filter(Boolean))]
    .map((id) => catalog.find((c) => c.id === id)).filter((c) => c?.type === "naramek").map((c) => c.short).slice(0, 4);
  const kind = spec.kind === "reel" ? "Video" : "Carousel";
  if (spec.template === "uhodni-hrace") return `${kind}: kvíz Uhodni hráče — kreslený hokejista v dresu s otazníkem, postupně pět nápověd (pozice, rok narození, kariéra, úspěch, číslo dresu) a na konci odhalení jména.`;
  const first = String(L[0]?.text || "").replace(/\*/g, "");
  return `${kind} Offside Store: „${first}“. Náramky z hokejových tkaniček v barvách klubů${clubs.length ? " (" + clubs.join(", ") + ")" : ""}, ručně pletené, s písmeny zkratky klubu.`;
}

// Optional rewrite by the local Ollama model (gemma4 — qwen3.6 freezes this 24 GB Mac).
export async function aiCaption(spec, base) {
  const prompt = `Jsi copywriter českého e-shopu Offside Store (ručně pletené náramky z hokejových tkaniček v barvách klubů, 290 Kč, offsidestore.cz).
Přepiš tento popisek Instagram ${spec.kind === "reel" ? "reelu" : "carouselu"} jinými slovy. Pravidla:
- česky, VŽDY tykej (ty, napiš, vyber), nikdy nevykej
- max 4 krátké věty, 2–4 emoji, odstavce odděl prázdným řádkem
- nevymýšlej nic nového: žádné soutěže, dárky ani akce, které v textu nejsou; fakta a ceny nech přesně
- slevový kód napiš přesně tak, jak je, i s tím, že se zadává v košíku na offsidestore.cz
- žádné hashtagy, žádné uvozovky, vrať jen hotový text

${base.text}`;
  const res = await fetch("http://127.0.0.1:11434/api/generate", {
    method: "POST", body: JSON.stringify({ model: "gemma4", prompt, stream: false, options: { temperature: 0.8 } }),
  });
  if (!res.ok) throw new Error("Ollama neběží (spusť aplikaci Ollama)");
  const j = await res.json();
  return { text: j.response.trim().replace(/^["„]|["“]$/g, ""), hashtags: base.hashtags };
}

// "Kasa" series: story line, the price list, the A/B question — the format that makes people interact
function kasaCaption(spec) {
  const k = spec.kasa || {}, v = k.values || {}, sc = spec.scenes || [], first = String(sc[0]?.text || "").replace(/\*/g, "");
  const beats = sc.slice(1).filter((x) => x.type === "kbeat" || x.type === "kscene").map((x) => x.sub).filter(Boolean).join(" ");
  const unit = k.unit || "Kč", kc = (n) => unit === "Kč" ? `${Number(n).toLocaleString("cs-CZ")} Kč` : unit === "🧵" ? `${Number(n).toLocaleString("cs-CZ")} 🧵` : `${Number(n).toLocaleString("cs-CZ")} ${n === 1 ? "bod" : n < 5 ? "body" : "bodů"}`;
  const nice = (t) => t.charAt(0) + t.slice(1).toLowerCase().replace(/(\d) kč/g, "$1 Kč");
  const hookSub = sc[0]?.type === "kscene" && sc[0].sub ? " " + sc[0].sub : "";
  const head = k.episode > 1 ? `Díl ${k.episode}: ${nice(first)}${hookSub} 🏒` : `${nice(first)}.${hookSub} 🏒`;
  const text = [head, beats,
    k.mode === "pribeh" && k.money === false ? "" : `${k.mode === "dar" ? "Pomáhá každá interakce — peníze opravdu pošleme a v dalším díle ukážeme důkaz:" : k.mode === "pribeh" ? "Tým stavíme spolu. Každá interakce jde do kasy:" : "Offside stavíme s vámi. Každá interakce nás posune:"}\n❤️ lajk = ${kc(v.like)}\n💬 komentář = ${kc(v.com)}\n🔁 sdílení = ${kc(v.share)}\n➕ follow = ${kc(v.follow)}${k.reward && k.mode !== "pribeh" ? `\n🎯 ${String(k.reward).replace(/\*/g, "")}` : ""}${k.kasa ? `\nZatím máme ${kc(k.kasa)}${k.target ? ` z ${kc(k.target)}` : ""}.` : ""}`,
    `👇 ${k.choice?.text || "ČÍM ZAČNEME?"} Napiš A, nebo B\nA) ${k.choice?.a?.emoji || ""} ${k.choice?.a?.text || ""}${k.choice?.a?.cost ? ` — ${kc(k.choice.a.cost)}` : ""}\nB) ${k.choice?.b?.emoji || ""} ${k.choice?.b?.text || ""}${k.choice?.b?.cost ? ` — ${kc(k.choice.b.cost)}` : ""}`,
    k.mode === "pribeh" ? `${k.money && k.choice?.a?.cost ? `🧵 V kase je teď ${kc(k.kasa || 0)}. ${Math.max(k.choice.a.cost, k.choice.b.cost) > (k.kasa || 0) ? `Na dražší možnost ještě chybí ${kc(Math.max(k.choice.a.cost, k.choice.b.cost) - (k.kasa || 0))} — lajkujte a sdílejte!` : "Na obě to máme — rozhodněte!"}\n` : ""}💡 Máš lepší nápad? Napiš ho — nejlajkovanější komentář přebije A i B.\n🏒 Chceš do týmu? Napiš „beru“ + barvu a nápis svého náramku a v dalším díle tě tam dáme.\n📅 Nový díl každý den v 17:00.` : "",
    k.mode === "pribeh" ? `🧵 Náramky v barvách všech klubů — ručně pletené z tkaniček od bruslí — najdeš na offsidestore.cz. A když chceš vlastní nápis (třeba jako ten z příběhu), poskládáš si ho v konfigurátoru.` : "",
    k.mode === "pribeh" ? `🚚 Za každý komentář nebo follow ti pošlu do zpráv kód na DOPRAVU ZDARMA — náramek v barvách klubu i s vlastním nápisem si poskládáš v konfigurátoru na offsidestore.cz 🧵` : ""].filter(Boolean).join("\n\n");
  return { text, hashtags: k.mode === "pribeh" ? ["#offsidestore", "#hokejovynaramek", "#hokej", "#hokejovyhumor", "#ceskyhokej"] : ["#offsidestore", "#hokej", "#hokejovynaramek", "#extraliga", "#ceskyhokej"], comment: "Hlasujte! Výsledek a stav ukážeme v dalším díle 👀", alt: `Video: díl ${k.episode || 1} série Offside — ${first}.`, more: ["#serie", "#hokejovyfanousek", "#extraliga"] };
}

// "Kdo chce náramek?" — the final question goes to the comments; the answer is NOT in the caption
function quizCaption(spec, catalog) {
  const q = spec.quiz || {}, club = catalog.find((c) => c.id === spec.hero?.item), items = q.items || (q.final ? [q.final] : []);
  const text = [`Kdo dá 3/3? 🧠🏒 Bez googlení!`,
    items.map((x, i) => `${i + 1}. ${x.q}\n${(x.answers || []).map((a, k) => `${"ABCD"[k]}) ${a}`).join("   ")}`).join("\n\n"),
    `👇 Napiš KVÍZ + svoje 3 písmena v pořadí otázek (třeba KVÍZ BCA). Výsledek ti hned přijde do zpráv 📩`,
    `🎁 Kdo má všechny 3 správně, tomu pošlu do zpráv slevový kód na −${q.pct || 20} % na offsidestore.cz — na náramky všech klubů i na vlastní nápis.`,
    `🧵 Náramky ručně pletené z tkaniček od bruslí, v barvách klubů i s vlastním nápisem.`].join("\n\n");
  return { text, hashtags: ["#offsidestore", "#hokejovykviz", "#hokej", "#ceskyhokej", "#hokejovynaramek"], comment: "Tvoje 3 písmena sem 👇 Kdo dá 3/3? 🧠",
    alt: `Video: hokejový kvíz o slevu — tři otázky s odpověďmi A až D, odpovědi se píšou do komentářů.`, more: ["#kviz", "#hokejovyfanousek", "#extraliga"] };
}

function tribunaCaption(spec) {
  const T = spec.tribuna || {}, f = T.fans || [];
  const text = [f.length ? `Den ${T.episode}: na tribunu přibylo ${f.length} fanoušků 🏟️ Najdeš se? 👀` : `Tribuna je zatím prázdná 🏟️ Každý, kdo dá follow, tu dostane svého fanouška.`,
    f.length ? `Vítáme: ${f.map((x) => "@" + x.name).join(" ")}` : "",
    `👇 Chceš sedět na tribuně? Napiš do komentářů BARVU a NÁPIS svého náramku (třeba „červená a bílá, PEPA“) a v dalším díle tu budeš — s náramkem, jaký si navrhneš.`,
    `🔥 V 1. řadě zbývá ${T.left ?? 100} ze ${T.total || 100} míst. Kdo dá follow, nepřijde o další díl.`,
    `🧵 Svůj náramek si můžeš i koupit — v barvách klubu nebo s vlastním nápisem na offsidestore.cz.`].filter(Boolean).join("\n\n");
  return { text, hashtags: ["#offsidestore", "#hokej", "#ceskyhokej", "#hokejovynaramek", "#animace"], comment: "Barva + nápis sem 👇 a příště sedíš na tribuně 🏟️",
    alt: "Video: kreslená hokejová tribuna, na které sedí fanoušci z komentářů — každý se jménem a náramkem s vlastním nápisem.", more: ["#hokejovyfanousek", "#extraliga", "#tribuna"] };
}

// Uhodni hráče v2 — short, a dare, no shop pitch (the profile link does that); answer tomorrow → comments + return visits
function guessCaption(spec) {
  const p = spec.player || {}, m = spec.reveal || "dm";
  const text = [`Uhodneš ho? 🏒 Bez googlení!`,
    m === "dm" ? `👇 Napiš HRÁČ + svůj tip a odpověď ti hned pošlu do zpráv 📩\n👥 Označ kámoše, který by ho nedal.` : `👇 Napiš jméno + po kolikáté nápovědě jsi ho dal.\n👥 Označ kámoše, který by ho nedal.`,
    m === "zitra" ? `🤐 Odpověď zítra v připnutém komentáři. Nový hráč každý den.` : `Nový hráč každý den. Sleduj, ať ti žádný neuteče.`,
    `🧵 Náramky v barvách všech klubů. Odkaz je v profilu.`].join("\n\n");
  return { text, hashtags: ["#hokej", "#uhodnihrace", "#ceskyhokej", "#nhl", "#hokejovyfanousek"], comment: m === "dm" ? "HRÁČ + tvůj tip sem 👇 Odpověď ti přijde do zpráv 📩" : "Kolik nápověd ti stačilo? 1️⃣2️⃣3️⃣4️⃣5️⃣ 👇",
    answer: m === "zitra" ? `Odpověď: ${p.name} 🏒 Kdo ho dal po 1. nápovědě? 👇` : null,
    alt: `Video: kvíz Uhodni hráče. Kreslený hokejista s otazníkem a pět nápověd (pozice, rok narození, kariéra, úspěch, číslo dresu).`, more: ["#extraliga", "#hokejovykviz", "#sport"] };
}
// Válka klubů — the leaderboard in words + rules, so people comment for their club
function valkaCaption(spec) {
  const V = spec.valka || {}, R = (V.rows || []).filter((r) => r.to > 0).slice(0, 5), left = Math.max(0, 7 - (V.day || 1));
  const text = [`⚔️ Válka klubů — den ${V.day || 1}. Který klub má nejvěrnější fanoušky?`,
    `Rozhodují komentáře:\n💬 napiš svůj klub = +1 bod\n👥 označ fanouška svého klubu = +2 body`,
    R.length ? `🏆 Průběžné pořadí:\n${R.map((r, i) => `${i + 1}. ${r.name}: ${r.to}`).join("\n")}` : `Všichni začínají na nule. Kdo dá první bod? 👀`,
    `${left ? `Konec za ${left} ${left === 1 ? "den" : left < 5 ? "dny" : "dní"}.` : "Dnes je poslední den!"} Fanoušci vítězného klubu dostanou do zpráv −20 % na náramek svého klubu 🧵\nTvůj klub tu chybí? Napiš ho taky — nejsilnější nový klub dostane vlastní náramek.`].join("\n\n");
  return { text, hashtags: ["#hokej", "#extraliga", "#ceskyhokej", "#hokejovyfanousek", "#fanousci"], comment: "Za koho kopeš? Napiš klub a označ dalšího fanouška 👇",
    alt: "Video: Válka klubů — žebříček hokejových klubů podle počtu komentářů jejich fanoušků.", more: ["#offsidestore", "#tipsportextraliga", "#slovnaftextraliga"] };
}

// comment-to-get posts: the caption repeats the one action and the reward; codes only ever go by DM
const MAGNET = {
  kdyby: { text: ["Otázka, na kterou neexistuje špatná odpověď 🤫", "Napiš do komentářů A, B, C, nebo D. Nejlepší tip ukážu v dalším videu a za každý tip ti pošlu do zpráv malý dárek 📩", "Nesouhlasíš s ostatními? Tak se ozvi 👇"],
    comment: "Tak co, A, B, C, nebo D? 👇", tags: ["#hokej", "#hokejovememe", "#ceskyhokej", "#hokejovyfanousek", "#offsidestore"], alt: "Video: vtipná hokejová anketa se čtyřmi možnostmi A až D a náramkem z hokejové tkaničky." },
  priznej: { text: ["Jen se přiznej 🫣", "Kolik z toho na tebe sedí? Napiš číslo 0 až 4 do komentářů 👇", "A označ kámoše, na kterého sedí všechno 😂"],
    comment: "Kolik? 0–4 👇 (a označ kámoše)", tags: ["#hokej", "#hokejovememe", "#hokejovyfanousek", "#extraliga", "#offsidestore"], alt: "Video: seznam typických zvyků hokejových fanoušků, divák počítá, kolik na něj sedí." },
  nahled: { text: ["Chceš vidět svoje jméno na náramku z hokejové tkaničky? 👀", "Napiš do komentářů NÁHLED + jméno (třeba NÁHLED PEPA) a náhled ti hned pošlu do zpráv 📩", "Funguje to i pro tátu, bráchu nebo trenéra. Ideální dárek pod stromeček 🎁"],
    comment: "Napiš NÁHLED + jméno 👇 třeba NÁHLED PEPA", tags: ["#hokej", "#hokejovynaramek", "#darekprohokejistu", "#vanocnidarek", "#offsidestore"], alt: "Video: na náramku z hokejové tkaničky se postupně skládají kovová písmena různých jmen." },
  trefa: { text: ["Padne to? 👀 Vydrž až do konce.", "Kdo vydržel, napíše do komentářů GÓL a gólovou odměnu mu pošlu do zpráv 📩", "Označ kámoše, který to nevydrží 😤"],
    comment: "Vydržel jsi? Napiš GÓL 👇", tags: ["#hokej", "#gol", "#hokejovyfanousek", "#extraliga", "#offsidestore"], alt: "Video: hokejový puk se pomalu blíží k bráně, na konci padne gól a v síti se objeví náramek z hokejové tkaničky." },
  los: { text: ["🎟️ Každý, kdo napíše LOS, vyhraje. Bez výjimky.", "Na losu je sleva 10, 15, nebo 25 % na náramek tvého klubu (i na vlastní nápis). Kolik to bude u tebe, zjistíš ve zprávách 📩", "Napiš do komentářů LOS a označ kámoše, ať si taky setře 🍀"],
    comment: "Napiš LOS 👇 a pochlub se, kolik ti padlo 🍀", tags: ["#hokej", "#hokejovynaramek", "#hokejovyfanousek", "#extraliga", "#offsidestore"], alt: "Video: stírací los Offside Store, ceny 10, 15 a 25 procent slevy na hokejové náramky." },
  tapeta: { text: ["📱 Tapeta tvého klubu na mobil. Zdarma.", "Napiš do komentářů TAPETA a odkaz na tapety všech klubů ti hned pošlu do zpráv 📩", "Tvůj klub tam chybí? Napiš ho a přidám ho 🏒"],
    comment: "Napiš TAPETA 👇 a pošlu ti ji do zpráv", tags: ["#hokej", "#tapeta", "#hokejovyfanousek", "#extraliga", "#offsidestore"], alt: "Video: mobil s tapetami v barvách hokejových klubů a náramkem z tkaničky." },
  soutez: { text: ["🎁 Soutěž o náramek tvého klubu!", "Jak hrát:\n1️⃣ Sleduj @offsidestore.cz\n2️⃣ Označ kámoše (každé označení = další los)\n3️⃣ Napiš SOUTĚŽ", "Losujeme v neděli ve 20:00. Soutěž není sponzorována, podporována ani spravována Instagramem."],
    comment: "Napiš SOUTĚŽ a označ kámoše 👇", tags: ["#soutez", "#hokej", "#hokejovynaramek", "#hokejovyfanousek", "#offsidestore"], alt: "Video: soutěž o hokejový náramek v barvách klubu." },
};
const MAGNET_OPEN = {
  kdyby: ["Otázka pro správné fandy 🫡", "Tohle rozdělí komentáře na dva tábory 😂", "Jedna otázka, nula správných odpovědí 🤷", "Buď upřímný 🤫"],
  priznej: ["Tohle jsi ty. Nezapírej 😅", "Skutečný fanda se přizná 🫡", "Nikdo se nedívá 🙈 Kolik?", "Kolik bodů máš ty? 🫣"],
  trefa: ["Vydržíš až do konce? 👀", "Tohle tě bude štvát 😤", "99 % lidí odscrolluje. Ty ne?", "Sleduj puk 🏒"],
  nahled: ["Jméno, které nosíš na ruce 🧵", "Komu by tenhle náramek slušel? 👀", "Táta by brečel. Vážně 🥹", "Tvoje přezdívka, upletená z tkaničky od bruslí 🏒"],
  los: ["🎟️ Stírej a vyhraj. Každý los vyhrává.", "🍀 Test štěstí: kolik dáš ty?", "💎 Jeden z deseti dostane to nejvyšší.", "🎁 Tři písmena a výhra je jistá."],
  tapeta: ["📱 Tvůj mobil chce tvůj klub.", "🔒 Zamkni mobil a uvidíš svůj klub.", "💪 12 klubů, jedna tapeta je tvoje. Mobil i PC.", "👀 Která je tvoje?"],
  soutez: ["🎁 Tenhle náramek může být tvůj.", "🎁 Rozdávám náramky. Zdarma.", "🎁 Tvůj klub, zdarma, na ruce.", "🍀 V neděli losuju. Jsi tam?"],
};
function magnetCaption(spec) {
  const M = MAGNET[spec.template], v = (Number(spec.variant) || 1) - 1, first = [M.text[0], ...(MAGNET_OPEN[spec.template] || [])];
  return { text: [first[v % first.length], ...M.text.slice(1)].join("\n\n"), hashtags: M.tags, comment: M.comment, alt: M.alt, more: ["#ceskyhokej", "#tipsportextraliga", "#hokejovyfanousek", "#naramek"] };
}
