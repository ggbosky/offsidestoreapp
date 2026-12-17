// Hook & CTA bank — proven short-form patterns, written for Czech hockey fans (tykání, max ~6 words on screen).
// text = on screen (*word* = red), say = what the voice reads. Shared by the editor, reel/carousel builders.

export const HOOKS = {
  "nos-klub": [
    { text: "NOS SVŮJ *KLUB*. KDEKOLIV.", say: "Nos svůj klub. Kdekoliv." },
    { text: "FANDÍŠ I MIMO *ZIMÁK*?", say: "Fandíš i mimo zimák?" },
    { text: "TKANIČKA Z BRUSLE. NA *ZÁPĚSTÍ*.", say: "Tkanička z brusle. Na zápěstí." },
    { text: "TOHLE NOSÍ JEN *SKUTEČNÍ* FANOUŠCI", say: "Tohle nosí jen skuteční fanoušci." },
    { text: "ZASTAV. JE TU I TVŮJ *KLUB*?", say: "Zastav. Je tu i tvůj klub?" },
    { text: "TVŮJ KLUB. *VŽDYCKY* S TEBOU.", say: "Tvůj klub. Vždycky s tebou." },
  ],
  "poznas-klub": [
    { text: "POZNÁŠ KLUB PODLE *ZKRATKY*?", say: "Poznáš klub podle zkratky?" },
    { text: "DÁŠ VŠECHNY *TŘI*? BEZ GOOGLU!", say: "Dáš všechny tři? Bez googlu!" },
    { text: "KVÍZ PRO OPRAVDOVÉ *FANOUŠKY*", say: "Kvíz pro opravdové fanoušky." },
    { text: "TŘI PÍSMENA. JEDEN *KLUB*.", say: "Tři písmena. Jeden klub." },
    { text: "TOHLE DÁ JEN *FANDA*", say: "Tohle dá jen opravdový fanda." },
  ],
  "komu-fandis": [
    { text: "KOMU *FANDÍŠ*?", say: "Tak komu fandíš?" },
    { text: "ROZHODNI *HLASOVÁNÍ*", say: "Rozhodni hlasování." },
    { text: "KTERÝ KLUB MÁ NEJVÍC *FANOUŠKŮ*?", say: "Který klub má nejvíc fanoušků?" },
    { text: "NAPIŠ ČÍSLO. UVIDÍME, KDO *VYHRAJE*.", say: "Napiš číslo. Uvidíme, kdo vyhraje." },
  ],
  "jak-vznika": [
    { text: "JAK VZNIKÁ *NÁRAMEK*", say: "Jak vzniká náš náramek?" },
    { text: "Z BRUSLE AŽ NA *RUKU*", say: "Z brusle až na ruku." },
    { text: "ŽÁDNÝ STROJ. JEN *RUCE*.", say: "Žádný stroj. Jen ruce." },
    { text: "PROČ NÁŠ NÁRAMEK *VYDRŽÍ*?", say: "Proč náš náramek vydrží?" },
  ],
  "darek": [
    { text: "DÁREK PRO *HOKEJISTU* ZA 290 KČ", say: "Nevíš, co dát hokejistovi pod stromeček?" },
    { text: "NEVÍŠ, CO POD *STROMEČEK*?", say: "Nevíš, co pod stromeček?" },
    { text: "DÁREK, KTERÝ HOKEJISTA *OCENÍ*", say: "Dárek, který hokejista ocení." },
    { text: "TIP NA DÁREK PRO *FANOUŠKA*", say: "Tip na dárek pro fanouška." },
  ],
  "vlastni": [
    { text: "TVOJE *ZKRATKA*. TVOJE BARVA.", say: "Tvoje zkratka. Tvoje barva." },
    { text: "JMÉNO, ČÍSLO, *PŘEZDÍVKA*?", say: "Jméno, číslo, nebo přezdívka?" },
    { text: "NÁRAMEK, KTERÝ NIKDO *NEMÁ*", say: "Náramek, který nikdo jiný nemá." },
  ],
  "uhodni-hrace": [
    { text: "UHODNEŠ *HRÁČE*?", say: "Uhodneš tohohle hráče? Máš pět nápověd." },
    { text: "DÁŠ TO NA PRVNÍ *NÁPOVĚDU*?", say: "Dáš to na první nápovědu?" },
    { text: "JEN OPRAVDOVÝ FANDA TO *DÁ*", say: "Tohle dá jen opravdový fanda." },
    { text: "KDO JE TO? *5 NÁPOVĚD*", say: "Kdo je to? Máš pět nápověd." },
    { text: "TOHLE JE *LEGENDA*. POZNÁŠ HO?", say: "Tohle je legenda. Poznáš ho?" },
  ],
};
// carousel covers
export const COVERS = {
  "nejsou-pro-kazdeho": ["EXISTUJÍ NÁRAMKY, KTERÉ NEJSOU PRO *KAŽDÉHO*…", "TYHLE NOSÍ JEN *FANOUŠCI*", "KTERÝ Z NICH JE *TVŮJ*?"],
  "najdi-klub": ["NAJDI *TEN SVŮJ*", "JE TU I TVŮJ *KLUB*?", "VŠECHNY KLUBY. JEDEN *TVŮJ*."],
  "jak-vznika": ["JAK VZNIKÁ *NÁRAMEK*", "OD TKANIČKY K *NÁRAMKU*", "PROČ TO *VYDRŽÍ*"],
  "darek": ["DÁREK, KTERÝ HOKEJISTA *OCENÍ*", "DÁREK ZA *290 KČ*", "4 DŮVODY, PROČ TO *POTĚŠÍ*"],
  "faq": ["ČASTÉ *OTÁZKY*", "PTALI JSTE SE, *ODPOVÍDÁME*", "VŠECHNO, CO CHCEŠ *VĚDĚT*"],
  "anketa": ["KTERÝ JE *NEJHEZČÍ*?", "HLASUJ *ČÍSLEM*", "POMOZ NÁM *VYBRAT*"],
  "uhodni-hrace": ["UHODNEŠ *HRÁČE*?", "5 NÁPOVĚD. *1 HRÁČ*.", "ODPOVĚĎ NA *KONCI*"],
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
export const ANGLES = ["odvážné tvrzení / proti proudu", "„Jestli X, udělej tohle“", "chyba („přestaň dělat X“)", "číslo + odměna („3 věci, které…“)",
  "otevřená smyčka / zvědavost", "výsledek nejdřív", "otázka, která pojmenuje bolest / výzva pro fanouška"];
// what the first 3 seconds must do (condensed from Ootto's 8-point hook checklist, MIT)
export const HOOK_RULES = ["snímek 0 se už hýbe (žádné prázdno, žádné prolínání)", "hned je jasné, o čem to je (klub, hráč, náramek)",
  "hlavní prvek zabírá ≥ 40 % obrazu", "něco se stane do 3 s", "tvrzení dopadne kolem 1,2–1,6 s slovo po slově, velké a kontrastní",
  "první slovo zazní do 0,5 s a je to podmět, ne vata", "funguje bez zvuku", "je o divákovi („ty / tvůj klub“), ne o nás"];
export const GOAL_FOR = { "uhodni-hrace": "komentare", "poznas-klub": "sdileni", "komu-fandis": "komentare", "nos-klub": "nakup",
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
      : [dur >= 6 && dur <= 16, "Délka 6–16 s (26 s video = průměr 11 s sledování → kratší = dokoukané = dosah)", `${dur.toFixed(0)} s`],
    [sc.some((s) => ["cta", "kpromo", "kchoice", "gshare", "vcta", "tcta", "qend"].includes(s.type)), "Konec má výzvu (CTA)", ""],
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
