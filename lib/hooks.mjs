// Hook & CTA bank — proven short-form patterns, written for Czech hockey fans (tykání, max ~6 words on screen).
// text = on screen (*word* = red), say = what the voice reads. Shared by the editor, reel/carousel builders.

// every hook has `cat` = one of the 8 families in hookformulas.mjs (kontroverze, zvedavost, pribeh, nalepka, pro-tve-lidi,
// framework, autorita, riziko). The first one is the tested default; buildSpec rotates through the bank by seed (A/B test).
export const HOOKS = {
  "nos-klub": [
    { cat: "zvedavost", text: "Z TKANIČKY OD BRUSLÍ JSEM UDĚLAL *TOHLE*", say: "Z tkaničky od bruslí jsem udělal tohle." },
    { cat: "kontroverze", text: "NÁRAMEK NENÍ *DOPLNĚK*. JE TO DRES.", say: "Náramek není doplněk. Je to dres, který nosíš každý den." },
    { cat: "pro-tve-lidi", text: "JESTLI VÍŠ, CO JE *OFFSIDE*…", say: "Jestli víš, co je offside, tohle je pro tebe." },
    { cat: "nalepka", text: "JESTLI FANDÍŠ I *MIMO ZIMÁK*…", say: "Jestli fandíš i mimo zimák, tohle je tvoje znamení." },
    { cat: "kontroverze", text: "ŠÁLA NA ZIMÁK? *PŘEŽITEK*.", say: "Šála na zimák? Přežitek. Klub nosíš na ruce." },
    { cat: "zvedavost", text: "ZASTAV. JE TU I TVŮJ *KLUB*?", say: "Zastav. Je tu i tvůj klub?" },
  ],
  "poznas-klub": [
    { cat: "zvedavost", text: "VŠECHNY DÁ JEN *1 Z 10* FANOUŠKŮ", say: "Všechny kluby podle zkratky dá jen jeden z deseti." },
    { cat: "pro-tve-lidi", text: "JESTLI ZNÁŠ *EXTRALIGU*, DÁŠ TO", say: "Jestli znáš extraligu, dáš to. Tři písmena, jeden klub." },
    { cat: "nalepka", text: "KDO NEDÁ 3/3, NENÍ *FANDA* 😏", say: "Kdo nedá tři ze tří, není fanda." },
    { cat: "riziko", text: "JEDNA CHYBA A JSI *VENKU*", say: "Jedna chyba a jsi venku. Poznáš klub podle zkratky?" },
    { cat: "zvedavost", text: "TŘI PÍSMENA. JEDEN *KLUB*.", say: "Tři písmena. Jeden klub." },
  ],
  "komu-fandis": [
    { cat: "kontroverze", text: "KTERÝ JE *NEJHEZČÍ*? JEN JEDNO ČÍSLO 👇", say: "Který je nejhezčí? Jen jedno číslo." },
    { cat: "kontroverze", text: "TENHLE JE *NEJHORŠÍ*. SOUHLASÍŠ?", say: "Jeden z nich je nejhorší. Který podle tebe?" },
    { cat: "pro-tve-lidi", text: "FANOUŠCI EXTRALIGY, *ROZHODNĚTE*", say: "Fanoušci extraligy, rozhodněte." },
    { cat: "nalepka", text: "PODLE ČÍSLA POZNÁM, KOMU *FANDÍŠ*", say: "Podle čísla poznám, komu fandíš." },
  ],
  "jak-vznika": [
    { cat: "framework", text: "TKANIČKA Z BRUSLE → *TOHLE* ZA 4 KROKY", say: "Tkanička z brusle. A za čtyři kroky tohle." },
    { cat: "zvedavost", text: "PROČ TO SPLÉTÁME Z *TKANIČEK*?", say: "Proč náramky splétáme právě z tkaniček od bruslí?" },
    { cat: "kontroverze", text: "ŽÁDNÝ STROJ. JEN *RUCE*.", say: "Žádný stroj. Jen ruce." },
    { cat: "framework", text: "STARÝ VS. NOVÝ *NÁRAMEK*", say: "Potištěný náramek versus zapletená písmena. Rozdíl uvidíš hned." },
    { cat: "autorita", text: "SPLÉTÁM NÁRAMKY. TOHLE JSEM SE *NAUČIL*.", say: "Splétám náramky z tkaniček. Tohle jsem se naučil.", check: true },
  ],
  "darek": [
    { cat: "zvedavost", text: "DÁREK, KTERÝ *NIKDO JINÝ* NEMÁ 🎁", say: "Dárek pro hokejistu, který nikdo jiný nemá." },
    { cat: "riziko", text: "NEKUPUJ DÁREK, DOKUD *NEVÍŠ* TOHLE", say: "Nekupuj hokejistovi dárek, dokud nevíš tohle." },
    { cat: "kontroverze", text: "DALŠÍ ŠÁLA? *NE*. TOHLE.", say: "Další šála pod stromeček? Ne. Tohle." },
    { cat: "pro-tve-lidi", text: "MÁŠ DOMA *HOKEJISTU*?", say: "Máš doma hokejistu? Tohle ocení." },
    { cat: "nalepka", text: "JESTLI NEVÍŠ, CO *KOUPIT*…", say: "Jestli nevíš, co koupit hokejistovi, dívej se dál." },
  ],
  "vlastni": [
    { cat: "zvedavost", text: "TVOJE JMÉNO *Z TKANIČKY* OD BRUSLÍ", say: "Tvoje jméno, upletené z tkaničky od bruslí." },
    { cat: "kontroverze", text: "KLUBOVÝ NÁRAMEK? MÁ HO *KAŽDÝ*.", say: "Klubový náramek má každý. Tenhle jen ty." },
    { cat: "pro-tve-lidi", text: "JMÉNO, ČÍSLO, *PŘEZDÍVKA*?", say: "Jméno, číslo, nebo přezdívka?" },
    { cat: "framework", text: "3 ZNAKY. 12 MAX. *TVOJE* VOLBA.", say: "Tři znaky v ceně, maximálně dvanáct. Co tam dáš ty?" },
  ],
  "uhodni-hrace": [
    { cat: "zvedavost", text: "UHODNEŠ *HRÁČE*?", say: "Uhodneš tohohle hráče? Máš pět nápověd." },
    { cat: "nalepka", text: "JEN OPRAVDOVÝ FANDA TO *DÁ*", say: "Tohle dá jen opravdový fanda." },
    { cat: "zvedavost", text: "KDO JE TO? *5 NÁPOVĚD*", say: "Kdo je to? Máš pět nápověd." },
    { cat: "riziko", text: "PO 1. NÁPOVĚDĚ *NEBO* NIKDY", say: "Po první nápovědě, nebo nikdy." },
  ],
  "nahled": [
    { cat: "zvedavost", text: "TVOJE JMÉNO *NA NÁRAMKU*? 👀", say: "Tvoje jméno na náramku? Koukej." },
    { cat: "pro-tve-lidi", text: "JAK BY VYPADALO *TVOJE* JMÉNO?", say: "Jak by vypadalo tvoje jméno na náramku?" },
    { cat: "nalepka", text: "JESTLI MÁŠ *PŘEZDÍVKU* Z KABINY…", say: "Jestli máš přezdívku z kabiny, chci ji vidět." },
  ],
  "priznej": [
    { cat: "nalepka", text: "JEN SE *PŘIZNEJ* 🫣", say: "Jen se přiznej. Kolik z toho sedí na tebe?" },
    { cat: "nalepka", text: "JESTLI ŘVEŠ NA *ROZHODČÍHO*… 😅", say: "Jestli řveš na rozhodčího i v telce, kolik z toho sedí na tebe?" },
    { cat: "pro-tve-lidi", text: "FANDOVÉ, *TOHLE* ZNÁTE 🫣", say: "Fandové, tohle znáte. Kolik z toho sedí na vás?" },
  ],
  "tapeta": [
    { cat: "zvedavost", text: "TAPETA TVÉHO KLUBU *ZDARMA* 📱", say: "Tapeta tvého klubu na mobil. Zdarma." },
    { cat: "pro-tve-lidi", text: "FANDÍŠ? UKAŽ TO I NA *MOBILU*", say: "Fandíš? Ukaž to i na mobilu. Tapeta zdarma." },
    { cat: "kontroverze", text: "NUDNÁ TAPETA? *KONEC*. 📱", say: "Nudná tapeta? Konec. Tvůj klub, zdarma." },
  ],
};
// carousel covers
export const COVERS = {
  "seznam": ["SEZNAM NA *ZIMÁK*. ULOŽ SI HO 📌", "NEKUPUJ DÁREK, DOKUD *NEVÍŠ* TOHLE", "TYHLE CHYBY PROZRADÍ *NOVÁČKA*", "7 VĚCÍ, PODLE KTERÝCH POZNÁŠ *KVALITU*"],
  "nejsou-pro-kazdeho": ["EXISTUJÍ NÁRAMKY, KTERÉ NEJSOU PRO *KAŽDÉHO*…", "TYHLE NOSÍ JEN *FANOUŠCI*", "KTERÝ Z NICH JE *TVŮJ*?", "JESTLI VÍŠ, CO JE *OFFSIDE*, VYBER SI"],
  "najdi-klub": ["NAJDI *TEN SVŮJ*", "JE TU I TVŮJ *KLUB*?", "VŠECHNY KLUBY. JEDEN *TVŮJ*.", "FANOUŠCI EXTRALIGY, *NAJDĚTE SE*"],
  "jak-vznika": ["JAK VZNIKÁ *NÁRAMEK*", "OD TKANIČKY K *NÁRAMKU*", "PROČ TO *VYDRŽÍ*", "3 VĚCI, PODLE KTERÝCH POZNÁŠ *RUČNÍ PRÁCI*"],
  "darek": ["DÁREK, KTERÝ HOKEJISTA *OCENÍ*", "DÁREK ZA *290 KČ*", "4 DŮVODY, PROČ TO *POTĚŠÍ*", "NEKUPUJ DÁREK, DOKUD *NEVÍŠ* TOHLE"],
  "faq": ["ČASTÉ *OTÁZKY*", "PTALI JSTE SE, *ODPOVÍDÁME*", "VŠECHNO, CO CHCEŠ *VĚDĚT*", "NEŽ OBJEDNÁŠ, *PŘEČTI SI* TOHLE"],
  "anketa": ["KTERÝ JE *NEJHEZČÍ*?", "HLASUJ *ČÍSLEM*", "POMOZ NÁM *VYBRAT*", "JEDEN Z NICH JE *NEJHORŠÍ*. KTERÝ?"],
  "uhodni-hrace": ["UHODNEŠ *HRÁČE*?", "5 NÁPOVĚD. *1 HRÁČ*.", "ODPOVĚĎ NA *KONCI*", "KDO NEDÁ 1. SLIDE, *NENÍ FANDA*"],
};

// CTA by goal — say = spoken last line, bubble = carousel last slide
export const GOALS = {
  nakup: { name: "Prodej", say: "Vyber si svůj klub. Odkaz máš v profilu.", bubble: "Odkaz máš v profilu!" },
  komentare: { name: "Komentáře", say: "Napiš do komentářů, komu fandíš.", bubble: "Napiš do komentářů!" },
  sledovani: { name: "Sledující", say: "Sleduj nás, každý týden nový kvíz.", bubble: "Sleduj pro další!" },
  ulozeni: { name: "Uložení", say: "Ulož si to a pošli kámošovi, co fandí stejnému klubu.", bubble: "Ulož si to 📌" },
  sdileni: { name: "Sdílení", say: "Označ kámoše, který by to nedal.", bubble: "Označ kámoše!" },
  dm: { name: "Klíčové slovo → DM", say: "Napiš do komentářů KLUB a pošlu ti odkaz se slevou do zpráv.", bubble: "Napiš KLUB 👇", keyword: "KLUB" },
};
// keyword CTA: the word people comment → public reply without a link + DM with the link and code (comment responder)
export const keywordCta = (kw = "KLUB") => ({ say: `Napiš do komentářů ${kw} a pošlu ti odkaz se slevou do zpráv.`, sub: `Napiš *${kw}* 👇 pošlu ti odkaz`, bubble: `Napiš ${kw} 👇` });

// hook angles (proven short-form patterns) — used for the AI hook prompt and labels
// = the 8 hook families (hookformulas.mjs), written as prompt angles
export const ANGLES = ["kontroverzní („[běžná rada] je ta nejhorší rada“, „nemáš problém s X, máš problém s Y“)", "zvědavost („každý top hráč dělá nejdřív tuhle jednu věc“)",
  "příběh, jen pravdivý („myslel jsem, že…“)", "nálepka („jestli [chování], jsi [nálepka]“)", "pro tvé lidi („jestli víš, co znamená [pojem], tohle je pro tebe“)",
  "framework („[číslo] věcí, které rozhodují o…“, „starý vs. nový způsob“)", "autorita, jen pravdivá („po [čas] v [nika] je tohle jediná věc…“)",
  "riziko („jsi jednu chybu od toho, abys přišel o…“, „nedělej X, dokud…“)"];
// what the first 3 seconds must do (condensed from Ootto's 8-point hook checklist, MIT)
export const HOOK_RULES = ["snímek 0 se už hýbe (žádné prázdno, žádné prolínání)", "hned je jasné, o čem to je (klub, hráč, náramek)",
  "hlavní prvek zabírá ≥ 40 % obrazu", "něco se stane do 3 s", "tvrzení dopadne kolem 1,2–1,6 s slovo po slově, velké a kontrastní",
  "první slovo zazní do 0,5 s a je to podmět, ne vata", "funguje bez zvuku", "je o divákovi („ty / tvůj klub“), ne o nás"];
export const GOAL_FOR = { "seznam": "dm", "uhodni-hrace": "komentare", "poznas-klub": "sdileni", "komu-fandis": "komentare", "nos-klub": "nakup",
  "jak-vznika": "ulozeni", "darek": "nakup", "vlastni": "nakup", "faq": "ulozeni", "anketa": "komentare", "najdi-klub": "sdileni", "nejsou-pro-kazdeho": "nakup" };

const norm = (x) => String(x || "").replace(/\*/g, "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, "").trim();
// quick quality check of a reel spec — what top-performing short-form gets right
export function reelScore(spec, voice) {
  const sc = spec.scenes || [], first = sc[0] || {}, words = (x) => String(x || "").replace(/\*/g, "").split(/\s+/).filter(Boolean).length;
  const total = sc.reduce((a, s) => a + (s.dur || 2), 0), dur = voice?.duration ? voice.duration + 1.5 : total;
  const checks = [
    [words(first.text) <= 6, "Hook má max. 6 slov na obrazovce", `má ${words(first.text)}`],
    [(first.dur || 2) <= 3 || first.type === "puckshot", "Hook do 3 sekund", `${first.dur || 2} s`],
    [!!first.say && /\?|!|\./.test(first.say), "Hook je i namluvený", ""],
    spec.ep ? [dur >= 20 && dur <= 45, "Epizoda 20–45 s (hook do 2 s, hlasování na konci, smyčka)", `${dur.toFixed(0)} s`]
      : spec.list ? [dur >= 18 && dur <= 45, "Seznam 18–45 s (divák počítá body „01 z 8“, tak dokouká; nový podnět každé ~2 s)", `${dur.toFixed(0)} s`]
      : [dur >= 6 && dur <= 16, "Délka 6–16 s (26 s video = průměr 11 s sledování → kratší = dokoukané = dosah)", `${dur.toFixed(0)} s`],
    [sc.some((s) => ["cta", "kpromo", "kchoice", "gshare", "vcta", "tcta", "qend", "lcta"].includes(s.type)), "Konec má výzvu (CTA)", ""],
    [!/(sleva|slevu|slevov|kod|%|kc\b|eshop|e-shop|koupit|objednej)/.test(norm((first.text || "") + " " + (first.sub || "") + " " + (first.say || ""))), "První vteřina není reklama (žádná sleva / kód / cena)", ""],
    [!/^dil \d/.test(norm(first.text || "")), "Žádné „Díl 1“ na začátku (cizí lidi to odradí)", ""],
    [/(oznac|sdil|posli|kamos)/.test(norm(sc.map((s) => (s.text || "") + " " + (s.sub || "") + " " + (s.say || "")).join(" "))), "Výzva ke sdílení / označení kámoše (sdílení = dosah)", ""],
    [!!voice, "Má hlas (vyšší retence)", ""],
    [sc.every((s) => (s.dur || 2) <= (s.type === "puckshot" ? 10 : s.type === "qask" ? 6.5 : ["vboard", "kcand", "kpromo", "kchoice", "tseats"].includes(s.type) ? 5.6 : 4.5)), "Žádná scéna nedelší než 4,5 s (tempo; otázka kvízu 6,5 s)", ""],
    [spec.music !== false || !!voice, "Zvuk: hudba nebo hlas", ""],
    [sc.every((s) => words(s.text) <= 7 || ["gclue", "poll", "qask", "vboard"].includes(s.type)), "Text na obrazovce max. 7 slov na scénu (čitelné před střihem)", ""],
    [sc.filter((s) => s.text && s.say).filter((s) => norm(s.text) === norm(s.say)).length <= sc.length / 2, "Text na obrazovce není jen přepis hlasu", ""],
    [/\b(ty|tvuj|tvoje|tvym|tebe|svuj|svoje|fandis|uhodnes|das|nosis|vis|napis|vyber)\b/.test(norm(sc.map((s) => (s.text || "") + " " + (s.say || "")).join(" "))), "Mluví k divákovi („ty / tvůj“)", ""],
  ];
  return { score: Math.round((checks.filter((c) => c[0]).length / checks.length) * 100), checks };
}
