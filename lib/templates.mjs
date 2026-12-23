// Content templates for a hockey-merch shop. Each one turns the catalog into an editable spec:
// reels = scenes (on-screen text + "say" = what the voice reads), carousels = slides.
// *word* in text = red accent word.
import { PLAYERS, CUSTOM_PLAYER, playerClues } from "./players.mjs?v=1798018699984";
import { manychat } from "./manychat.mjs?v=1798018699984";
import { applyVariant } from "./variants.mjs?v=1798018699984";
import { episodeSpec } from "./episode.mjs?v=1798018699984";
import { HOOKS } from "./hooks.mjs?v=1798018699984";
export { applyVariant, VARIANT_STYLES } from "./variants.mjs?v=1798018699984";

export const FACTS = {
  tkanicka: ["TKANIČKA Z BRUSLE", "Stejný materiál, jaký drží brusli na noze. Snese pot, mráz i vodu."],
  barva: ["BARVA PODLE DRESU", "Odstín ladíme podle aktuálního dresu, ne podle toho, co je zrovna skladem."],
  zkratka: ["ZKRATKA V PLETENÍ", "Písmena nejsou nalepená ani potištěná. Jsou zapletená, takže se nesetřou."],
  rucne: ["SPLÉTÁNO RUKOU", "Každý kus splétáme ručně. Drobné odchylky nejsou vada — je to důkaz, že to nedělal stroj."],
  velikost: ["JEDNA VELIKOST PRO VŠECHNY", "Posuvný uzel, dotáhneš si ho přímo na ruce. Sedne na zápěstí 16–21 cm."],
  voda: ["VYDRŽÍ I SPRCHU", "Tkanička i koncovka snesou déšť i sprchu. Nemusíš ho sundávat."],
  cena: ["290 KČ", "Tři znaky v ceně. Každý další za 12 Kč, maximálně dvanáct."],
  vraceni: ["30 DNÍ NA VRÁCENÍ", "Standardní edici vrátíš do 30 dnů bez udání důvodu."],
};

const FAQ = [
  ["Z čeho je náramek?", "Z originálních hokejových tkaniček — stejných, jaké hráči mají v bruslích. Zakončený kovovou koncovkou."],
  ["Kolik znaků můžu mít?", "V ceně 290 Kč jsou tři znaky. Každý další stojí 12 Kč, maximum je dvanáct."],
  ["Jakou velikost?", "Žádnou neřešíš. Univerzální velikost s posuvným uzlem, sedne na zápěstí 16–21 cm."],
  ["Kdy dorazí?", "Každý kus splétáme ručně. Termín odeslání ti potvrdíme e-mailem hned po objednání."],
  ["Vydrží ve vodě?", "Ano. Déšť i sprchu zvládne. Jen ho dlouho nemáčej ve slané vodě a chlóru."],
  ["Můžu ho vrátit?", "Standardní edici do 30 dnů bez udání důvodu. Kusy na míru při vadě výroby."],
];

const LETTER = { A: "á", B: "bé", C: "cé", D: "dé", E: "é", F: "ef", G: "gé", H: "há", I: "í", J: "jé", K: "ká", L: "el",
  M: "em", N: "en", O: "ó", P: "pé", R: "er", S: "es", T: "té", U: "ú", V: "vé", Z: "zet", Y: "ypsilon", X: "iks" };
export const spell = (code) => code.split("").map((c) => LETTER[c] || c).join(", ");

export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const shuffle = (arr, r) => arr.map((v) => [r(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

export const REELS = {
  "seznam": { name: "Odpočet bodů (seznam → napiš slovo) 📋", desc: "Otázka, která pojmenuje diváka → riziko → 7–8 bodů s velkým číslem „01 z 8“ a kartou ✗ → ✓ → odškrtaný seznam → slovo se píše do komentáře → celý seznam přijde do zpráv. Styl virálních seznamových reelů." },
  "epizoda": { name: "Krátká epizoda 20–45 s (hook A/B/C + hlasování) 🎬", desc: "Hook z katalogu (3 varianty k testu) → konflikt → zvrat → skutečný náramek z příběhu → ticho → hlasování A/B. Navazuje na díly a hlasy, smyčka na začátek." },
  "kasa": { name: "Kreslený příběh o náramcích (série) 💰", desc: "6 smyšlených sérií s Offíkem — derby, ztracený náramek, dílna, zápas… Kasa za interakce, volba A/B" },
  "trefa": { name: "Padne to? 🥅", desc: "Napětí jako u virálních videí: puk se plíží k bráně, divák čeká na konec → GÓL + náramek v síti → napiš GÓL" },
  "kdyby": { name: "Kdyby byl… (meme otázka) 🤔", desc: "Styl virálních hokejových stránek: „Ke kterému antiviru patří Jágr?“ 4 vtipné možnosti A–D, žádná správná → lidi se hádají v komentářích" },
  "priznej": { name: "Jen se přiznej 🫣", desc: "Hokejová přiznání fanoušků (šel na jedno, zůstal na čtyři…) → napiš, kolik z 0–4 na tebe sedí + označ kámoše" },
  "nahled": { name: "Tvoje jméno na náramku 👀", desc: "Napiš NÁHLED + jméno → ManyChat pošle odkaz na živý náhled náramku s tvým jménem → objednávka" },
  "los": { name: "Stírací los 🎟️", desc: "Napiš LOS → ManyChat pošle stírací los (Randomizer): −10 / −15 / −25 % → prodej" },
  "tapeta": { name: "Tapeta zdarma 📱", desc: "Magnet na sledující: napiš TAPETA → ManyChat pošle tapety všech klubů (po followu)" },
  "soutez": { name: "Soutěž o náramek 🎁", desc: "Sleduj + označ kámoše + napiš SOUTĚŽ. Nejsilnější páka na sledující, losování každou neděli" },
  "valka": { name: "Válka klubů ⚔️", desc: "Fanoušci všech klubů soutěží v komentářích — komentář = bod pro klub, označený kámoš +2, pořadí v dalším dílu" },
  "tribuna": { name: "Tribuna fanoušků 🏟️", desc: "Každý, kdo napíše barvu + nápis, dostane na tribuně svého fanouška s vlastním náramkem (styl „každý follower má místo“)" },
  "kviz-naramek": { name: "Kvíz o slevu 🏆", desc: "3 otázky A–D, odpovědi se NEukáží — lidi píšou tipy do komentů, kdo má 3/3, dostane slevový kód do zpráv" },
  "uhodni-hrace": { name: "Uhodni hráče 🐐", desc: "5 nápověd → odpočet → odhalení, body za rychlost (styl GoatGuess)" },
  "nos-klub": { name: "Nos svůj klub (showcase)", desc: "Háček → 3 náramky → jak vzniká → výzva" },
  "poznas-klub": { name: "Poznáš klub podle zkratky?", desc: "Kvíz: písmena → odhalení klubu, sbírá komentáře" },
  "komu-fandis": { name: "Komu fandíš? (anketa)", desc: "4 kluby s čísly, „napiš číslo do komentářů“" },
  "jak-vznika": { name: "Jak vzniká náramek", desc: "4 kroky výroby z webu" },
  "darek": { name: "Dárek pro hokejistu", desc: "Vánoční/dárkový reel se slevovým kódem" },
  "vlastni": { name: "Vlastní zkratka", desc: "Konfigurátor: písmena se skládají, cena podle znaků" },
};
export const CAROUSELS = {
  "seznam": { name: "Seznam k uložení 📋", desc: "Hook z 8 rodin → jeden bod na slide (✗ → ✓) → shrnutí → napiš slovo a celý seznam přijde do zpráv. Seznamy si lidi ukládají." },
  "uhodni-hrace": { name: "Uhodni hráče 🐐", desc: "Obálka → nápověda na každém slidu → odpověď na konci" },
  "nejsou-pro-kazdeho": { name: "Nejsou pro každého…", desc: "Obálka → číslované náramky → promo (jako jejich trička)" },
  "najdi-klub": { name: "Najdi svůj klub", desc: "Mřížka všech klubů po 4 + promo" },
  "jak-vznika": { name: "Jak vzniká náramek", desc: "4 kroky výroby + promo" },
  "darek": { name: "Dárek pro hokejistu", desc: "Proč je to ideální dárek + kód + promo" },
  "faq": { name: "Časté otázky", desc: "6 otázek a odpovědí z webu" },
  "anketa": { name: "Který je nejhezčí?", desc: "4 náramky s čísly → napiš číslo do komentářů" },
};

// Instagram stories (1080×1920). Interactive stickers (poll, quiz, questions, slider, countdown, link) can't be
// baked into an image — each story leaves a marked spot and `sticker` says exactly what to add in the IG app.
export const STORIES = {
  "anketa": { name: "Anketa: kdo vyhraje?", desc: "2 kluby proti sobě + nálepka Anketa", group: "Aktivita" },
  "kviz": { name: "Kvíz: uhodni hráče", desc: "Nápověda + nálepka Kvíz, další story s odpovědí", group: "Aktivita" },
  "otazky": { name: "Zeptej se nás", desc: "Nálepka Otázky — sbírá dotazy a nápady", group: "Aktivita" },
  "posuvnik": { name: "Jak moc se těšíš?", desc: "Fotka klubu + posuvník s emoji 🔥", group: "Aktivita" },
  "novinka": { name: "Novinka v e-shopu", desc: "Produkt, cena a nálepka Odkaz", group: "Oznámení" },
  "akce": { name: "Akce / sleva", desc: "Slevový kód + nálepka Odpočet", group: "Oznámení" },
  "kod-udalost": { name: "Slevový kód na událost", desc: "Čistě černá story: svátek / událost, sleva %, kód, platnost", group: "Oznámení" },
  "oznameni": { name: "Vlastní oznámení", desc: "Napiš, co chceš oznámit — AI z toho udělá story", group: "Oznámení" },
  "nove-video": { name: "Nové video venku", desc: "Upoutávka na nový reel/příspěvek", group: "Oznámení" },
};

// every post carries its ManyChat setup (keyword → public reply → follow → DM reward)
export function buildSpec(kind, template, catalog, opts = {}) {
  let spec = buildSpecRaw(kind, template, catalog, opts);
  if (kind === "reel") spec = rotateHook(spec, template, opts);
  if (kind === "reel" && opts.variant) spec = applyVariant(spec, opts.variant);
  // default: native CTA (share / save / comment a question, product = link in profile). ManyChat only when asked for.
  spec = opts.cta === "manychat" || NEEDS_MC.has(template) ? { ...spec, cta: "manychat" } : nativeCta(spec);
  return { ...spec, mc: manychat(spec, catalog) };
}
// Native CTA: nothing is promised "to your DMs", so the video works without any automation. The ending asks for the
// actions the algorithm rewards most: send it to a friend (shares), save it, answer a question in the comments.
// "los" only exists as a DM reward, so it stays a ManyChat format.
export const NEEDS_MC = new Set(["los"]);
const SHARE = "Pošli to kámošovi, ať to zkusí taky 📤";
const NATIVE_END = {
  "nos-klub": { text: "KOMU *FANDÍŠ*? 👇", tag: "Kometa navždy 💪", sub: "Náramek tvého klubu: odkaz v profilu 🧵", say: "Komu fandíš? Napiš to do komentářů. Náramek tvého klubu najdeš v odkazu v profilu." },
  "jak-vznika": { text: "KOMU *FANDÍŠ*? 👇", tag: "Kometa navždy 💪", sub: "Náramek tvého klubu: odkaz v profilu 🧵", say: "Napiš do komentářů, komu fandíš. Odkaz máš v profilu." },
  "darek": { text: "KOMU BY SE *HODIL*? 👇", tag: "@táta tohle chceš 🎁", sub: "Pošli mu to 📤 Odkaz je v profilu", say: "Komu by se hodil? Označ ho v komentářích, nebo mu to rovnou pošli." },
  "vlastni": { text: "JAKÝ *NÁPIS* BY SIS DAL? 👇", sub: "Navrhneš si ho sám: odkaz v profilu", say: "Jaký nápis by sis dal ty? Napiš ho do komentářů." },
  "poznas-klub": { tag: "3/3 easy 😎", sub: SHARE },
  "komu-fandis": { sub: "Pošli to kámošovi, ať taky hlasuje 📤", say: "Napiš číslo do komentářů a pošli to kámošovi." },
  "trefa": { text: "VYDRŽEL JSI? *ANO/NE* 👇", tag: "ano 😤🥅", sub: SHARE, say: "Vydržel jsi až do konce? Napiš ano, nebo ne, a pošli to kámošovi." },
  "nahled": { text: "JAKÉ *JMÉNO* BY TAM BYLO? 👇", tag: "PEPA 🔥", sub: "Náramek s vlastním nápisem: odkaz v profilu", say: "Jaké jméno by tam bylo u tebe? Napiš ho do komentářů." },
  "tapeta": { text: "KTERÝ *KLUB* CHCEŠ? 👇", tag: "Kometa 📱", sub: "Tapety najdeš v odkazu v profilu", say: "Který klub chceš? Napiš ho do komentářů. Tapety najdeš v odkazu v profilu." },
  "soutez": { sub: "Komentář = jsi ve hře 🍀 Označ kámoše", say: "Napiš soutěž a označ kámoše. Losujeme v neděli." },
  "kviz-naramek": { text: "NAPIŠ SVOJE *3 PÍSMENA* 👇", sub: "Řešení připnu do komentářů 📌", say: "Napiš svoje tři písmena do komentářů. Řešení připnu do komentářů.", ex: "💬 třeba: BCA 🤞" },
  "uhodni-hrace": { text: "TVŮJ *TIP*? 👇", tag: "Hossa? 🤔", sub: "Řešení připnu do komentářů 📌 Pošli to kámošovi", say: "Napiš svůj tip do komentářů a pošli to kámošovi, ať to zkusí taky." },
  "kasa": { sub: "💬 Napiš, jak má příběh pokračovat", say: "Napiš do komentářů, jak to má pokračovat. Další díl zítra v pět!" },
};
const END_TYPES = new Set(["vcta", "gshare", "qend", "kpromo"]);
function nativeCta(spec) {
  const out = { ...spec, cta: "native", keyword: null };
  if (!spec.scenes) {
    if (!spec.slides) return out;
    // carousels: the promo slide asks for a save + share instead of a keyword
    out.slides = spec.slides.map((x) => x.type === "promo" && /NAPIŠ/.test(x.text || "") ? { ...x, text: "ULOŽ SI TO *📌*", sub: spec.list ? `Celý seznam (${spec.list.rows.length} bodů) je v popisku.` : "Pošli to kámošovi, ať to má taky.", bubble: "Pošli kámošovi 📤" } : x);
    return out;
  }
  const L = spec.list;
  out.scenes = spec.scenes.map((x, i, a) => {
    if (L && x.type === "lrecap") return { ...x, more: 0, pill: "CELÝ SEZNAM JE V POPISKU 📌", say: `Tohle bylo ${L.shown} z ${L.rows.length}. Celý seznam máš v popisku.` };
    if (L && x.type === "lcta") return { type: "vcta", share: true, text: "ULOŽ SI TO *📌*", tag: L.topic === "zimak" ? "@kámoš v sobotu jdeme 🏒" : "@kámoš tohle jsi ty 😂",
      sub: `Celý seznam (${L.rows.length} bodů) je v popisku`, say: `Ulož si to a pošli to tomu, s kým jdeš na hokej. Celý seznam, všech ${L.rows.length} bodů, máš v popisku.`, dur: 3.4 };
    if (i === a.length - 1 && END_TYPES.has(x.type)) { const e = NATIVE_END[spec.template] || {}; return { ...x, ...e, share: x.type === "vcta" || x.type === "gshare" }; }
    if (x.type === "vhook" && spec.template === "soutez") return x;
    return x;
  });
  return out;
}
// every reel opens with a hook from one of the 8 families (hooks.mjs): opts.hook = index in the bank, otherwise the seed
// picks one, so consecutive reels of the same format test different families. Only the text/voice of scene 0 changes.
const HOOK_SCENES = ["hook", "vhook", "tphone"];
function rotateHook(spec, template, opts) {
  const bank = HOOKS[template], s0 = spec.scenes?.[0];
  if (!bank?.length || !s0 || !HOOK_SCENES.includes(s0.type) || opts.keepHook) return spec;
  // the 5 versions of a format = 5 different hook families; without a version the seed decides
  // (a short bank: the remaining versions keep their own wording from variants.mjs)
  if (opts.hook == null && opts.variant && +opts.variant - 1 >= bank.length) return spec;
  const i = opts.hook != null ? +opts.hook : opts.variant ? +opts.variant - 1 : (spec.seed >>> 0) % bank.length, hk = bank[i % bank.length];
  return { ...spec, hookCat: hk.cat, scenes: [{ ...s0, text: hk.text, say: hk.say }, ...spec.scenes.slice(1)] };
}
function buildSpecRaw(kind, template, catalog, opts = {}) {
  const seed = opts.seed ?? Math.floor(Math.random() * 1e9);
  const r = rng(seed);
  const code = opts.code || "OFFSIDE15";
  const clubs = catalog.filter((i) => i.type === "naramek");
  const picked = opts.items?.length ? opts.items.map((id) => catalog.find((i) => i.id === id)).filter(Boolean) : shuffle(clubs, r);
  const pick = (n) => picked.slice(0, n);
  const conf = catalog.find((i) => i.type === "konfigurator" && /naramek/.test(i.id)) || clubs[0];
  // generic posts: comment NÁRAMEK → ManyChat sends the link + free shipping (no code shown in public)
  const base = { kind, template, seed, code, keyword: kind === "reel" ? "NÁRAMEK" : null, shipCode: (opts.shipCode || "").toUpperCase(), mascot: { on: false, bubble: false }, voice: null };
  if (kind === "story") return storySpec(template, base, catalog, opts, r, shuffle(clubs, r));
  if (template === "kasa") return kasaSpec(kind, base, opts, catalog);
  if (template === "epizoda") return episodeSpec(kind, base, catalog, opts);
  if (template === "seznam") return seznamSpec(kind, base, catalog, opts, r);
  if (template === "uhodni-hrace") return guessSpec(kind, base, catalog, opts, r);
  if (template === "kviz-naramek") return quizSpec(kind, base, catalog, opts, r);
  if (template === "tribuna") return tribunaSpec(kind, base, catalog, opts, r);
  if (template === "valka") return valkaSpec(kind, base, catalog, opts);
  if (template === "soutez") return soutezSpec(kind, base, catalog);
  if (template === "tapeta") return tapetaSpec(kind, base, catalog);
  if (template === "nahled") return nahledSpec(kind, base, catalog, opts, r);
  if (template === "trefa") return trefaSpec(kind, base, catalog, r);
  if (template === "los") return losSpec(kind, base, catalog);
  if (template === "kdyby") return kdybySpec(kind, base, catalog, opts, r);
  if (template === "priznej") return priznejSpec(kind, base, catalog, r);

  if (kind === "reel") {
    // CTA = one action + the exact comment to copy + what they get (no shop logo end card: that is where people swiped away)
    const cta = (say, o = {}) => ({ type: "vcta", text: o.text || "NAPIŠ *NÁRAMEK* 👇", tag: o.tag || "NÁRAMEK 🔥", sub: o.sub || "📩 Dárek + odkaz ti hned pošlu do zpráv",
      say: o.say || "Napiš náramek a dárek ti hned pošlu do zpráv.", dur: 2.8 });
    const S = {
      "nos-klub": () => [
        { type: "hook", text: "Z TKANIČKY OD BRUSLÍ JSEM UDĚLAL *TOHLE*", say: "Z tkaničky od bruslí jsem udělal tohle.", dur: 2.0 },
        ...pick(3).map((it) => ({ type: "product", item: it.id, text: it.code, sub: it.club, say: it.short + ".", dur: 1.3 })),
        { type: "fact", text: "Z ORIGINÁLNÍCH *HOKEJOVÝCH* TKANIČEK", sub: "Ručně pletené, kus po kuse.", item: conf.id,
          say: "Z originálních hokejových tkaniček. Ručně pletené, kus po kuse.", dur: 3 },
        cta("Vyber si svůj klub. Odkaz máš v profilu."),
      ],
      "poznas-klub": () => [
        { type: "hook", text: "VŠECHNY DÁ JEN *1 Z 10* FANOUŠKŮ", say: "Všechny kluby podle zkratky dá jen jeden z deseti.", dur: 2.0 },
        ...pick(3).map((it) => ({ type: "quiz", item: it.id, text: it.code, sub: it.club, reveal: 1.7, noCaption: true,
          say: `${spell(it.code)}… ${it.short}!`, dur: 2.8 })),
        cta("", { text: "KOLIK JSI DAL? *?/3* 👇", tag: "3/3 easy 😎 NÁRAMEK", sub: "Přidej NÁRAMEK a pošlu ti dárek do zpráv 📩", say: "Kolik jsi dal? Napiš skóre do komentů." }),
      ],
      "komu-fandis": () => [
        { type: "hook", text: "KTERÝ JE *NEJHEZČÍ*? JEN JEDNO ČÍSLO 👇", say: "Který je nejhezčí? Jen jedno číslo.", dur: 1.8 },
        { type: "poll", items: pick(4).map((i) => i.id), text: "NAPIŠ ČÍSLO DO KOMENTÁŘŮ", say: "Jednička, dvojka, trojka, nebo čtyřka?", dur: 3.6 },
        cta("", { text: "JEDNO *ČÍSLO* 👇", tag: `${1 + Math.floor(r() * 4)} jasně 🔥 NÁRAMEK`, sub: "Přidej NÁRAMEK a pošlu ti dárek do zpráv 📩", say: "Napiš číslo. A s náramkem ti pošlu dárek do zpráv." }),
      ],
      "jak-vznika": () => [
        { type: "hook", text: "TKANIČKA Z BRUSLE → *TOHLE* ZA 4 KROKY", say: "Tkanička z brusle. A za čtyři kroky tohle.", dur: 2 },
        ...["tkanicka", "barva", "zkratka", "rucne"].map((k, i) => ({ type: "fact", num: i + 1, text: FACTS[k][0], sub: FACTS[k][1],
          item: pick(4)[i]?.id, say: FACTS[k][1], dur: 3 })),
        cta("Vyber si ten svůj. Odkaz máš v profilu."),
      ],
      "darek": () => [
        { type: "hook", text: "DÁREK, KTERÝ *NIKDO JINÝ* NEMÁ 🎁", say: "Dárek pro hokejistu, který nikdo jiný nemá.", dur: 2.0 },
        ...pick(3).map((it) => ({ type: "product", item: it.id, text: it.code, sub: it.club, say: it.short + ".", dur: 1.4 })),
        { type: "fact", text: "JEDNA VELIKOST PRO *VŠECHNY*", sub: "Nic neřešíš. Dotáhne se přímo na ruce.", item: conf.id,
          say: "Jedna velikost pro všechny, nic neřešíš.", dur: 2.6 },
        cta("", { tag: "NÁRAMEK pro tátu 🎁", sub: "📩 −15 % ti hned pošlu do zpráv", say: "Napiš náramek a slevu ti pošlu do zpráv." }),
      ],
      "vlastni": () => {
        const word = (opts.word || "TATA").toUpperCase();
        const extra = Math.max(0, word.length - 3);
        return [
          { type: "hook", text: "TVOJE JMÉNO *Z TKANIČKY* OD BRUSLÍ", say: "Tvoje jméno, upletené z tkaničky od bruslí.", dur: 2.0 },
          { type: "letters", text: word, color: "#E30613", sub: `${290 + extra * 12} Kč`, say: `Třeba ${word.toLowerCase()}. Až dvanáct znaků.`, dur: 3.2 },
          { type: "fact", text: "TŘI ZNAKY V *CENĚ*", sub: "Každý další za 12 Kč.", item: conf.id, say: "Tři znaky máš v ceně, každý další za dvanáct korun.", dur: 2.8 },
          cta("", { tag: `NÁRAMEK ${word} 🔥`, sub: "📩 Odkaz na konfigurátor ti pošlu do zpráv", say: "Napiš náramek a svůj nápis. Odkaz ti pošlu do zpráv." }),
        ];
      },
    };
    return { ...base, scenes: S[template]() };
  }

  const promo = (bubble) => ({ type: "promo", text: "HOKEJ JE VÍC *NEŽ HRA*.", sub: "Ukaž, že k němu patříš.", bubble, items: pick(3).map((i) => i.id) });
  const S = {
    "nejsou-pro-kazdeho": () => [
      { type: "cover", text: "EXISTUJÍ NÁRAMKY, KTERÉ NEJSOU PRO *KAŽDÉHO*…", bubble: "Přejeď →" },
      ...pick(5).map((it, i) => ({ type: "product", num: i + 1, item: it.id, text: it.code, sub: it.club })),
      promo("Který si vezmeš ty?"),
    ],
    "najdi-klub": () => {
      const all = clubs;
      const pages = [];
      for (let i = 0; i < all.length; i += 4) pages.push({ type: "grid", items: all.slice(i, i + 4).map((x) => x.id) });
      return [{ type: "cover", text: `${all.length} KLUBŮ. NAJDI *TEN SVŮJ*.`, bubble: "Přejeď →" }, ...pages, promo("Tvůj klub chybí? Udělej si vlastní!")];
    },
    "jak-vznika": () => [
      { type: "cover", text: "JAK VZNIKÁ *NÁRAMEK*", bubble: "Přejeď →" },
      ...["tkanicka", "barva", "zkratka", "rucne"].map((k, i) => ({ type: "fact", num: i + 1, text: FACTS[k][0], sub: FACTS[k][1], item: pick(4)[i]?.id })),
      { type: "fact", text: "*SHRNUTÍ* — ULOŽ SI TO 📌", sub: "✓ Tkanička z brusle  ✓ Barva podle dresu  ✓ Zapletená písmena  ✓ Ruční práce" },
      promo("Teď už víš, proč vydrží."),
    ],
    "darek": () => [
      { type: "cover", text: "DÁREK, KTERÝ HOKEJISTA *OCENÍ*", bubble: "Přejeď →" },
      ...["cena", "velikost", "voda", "zkratka"].map((k, i) => ({ type: "fact", num: i + 1, text: FACTS[k][0], sub: FACTS[k][1], item: pick(4)[i]?.id })),
      { type: "fact", text: "*SHRNUTÍ* — ULOŽ SI TO 📌", sub: "✓ 290 Kč  ✓ Sedne každému  ✓ Vydrží vodu  ✓ Písmena se nesetřou" },
      { type: "code", text: code, sub: "−15 % na celou objednávku" },
      promo("Pod stromeček ideální!"),
    ],
    "faq": () => [
      { type: "cover", text: "ČASTÉ *OTÁZKY*", bubble: "Přejeď →" },
      ...FAQ.map(([q, a], i) => ({ type: "fact", num: i + 1, text: q.toUpperCase(), sub: a, item: pick(6)[i]?.id })),
      promo("Další otázka? Napiš do komentářů!"),
    ],
    "anketa": () => [
      { type: "cover", text: "KTERÝ JE *NEJHEZČÍ*?", bubble: "Přejeď a hlasuj →" },
      ...pick(4).map((it, i) => ({ type: "product", num: i + 1, item: it.id, text: it.code, sub: it.club })),
      { type: "comment", text: "NAPIŠ *ČÍSLO* DO KOMENTÁŘŮ", items: pick(4).map((i) => i.id), bubble: "Hlasuj!" },
    ],
  };
  return { ...base, slides: S[template]() };
}

/* "Uhodni hráče" — opts.player = key in PLAYERS, "custom", or empty (random, not repeating opts.used) */
const LVL_OF = { jagr: 1, hasek: 1, pastrnak: 1, cervenka: 1, chara: 1, hossa: 1, elias: 2, hejduk: 2, plekanec: 2, krejci: 2 };
// the hook is a dare — ego makes people stay for the clues and comment
const GUESS_LVL = {
  1: { sub: "🟢 LEHKÝ · ale po 1. nápovědě ho dá málokdo", hooks: [["UHODNEŠ HO PO *1. NÁPOVĚDĚ*?", "Uhodneš ho po první nápovědě?"], ["TOHOHLE ZNÁ *KAŽDÝ* FANOUŠEK", "Tohohle zná každý fanoušek. Ty taky?"], ["KDO HO NEDÁ, *NENÍ FANOUŠEK* 😏", "Kdo ho nedá, není fanoušek."]] },
  2: { sub: "🟡 STŘEDNÍ · 5 nápověd, čím dřív, tím líp", hooks: [["OTÁZKA PRO *SPRÁVNÉ FANDY* 🫡", "Otázka pro správné fandy. Poznáš ho?"], ["UHODNEŠ HO PO *1. NÁPOVĚDĚ*?", "Uhodneš ho po první nápovědě?"], ["90 % FANOUŠKŮ HO *NEDÁ*", "Devadesát procent fanoušků ho nedá."], ["TÁTA HO DAL ZA *2 SEKUNDY*. TY?", "Táta ho dal za dvě sekundy. Ty?"]] },
  3: { sub: "🔴 JEN PRO EXPERTY", hooks: [["OTÁZKA PRO *SPRÁVNÉ FANDY* 🫡", "Otázka pro správné fandy. Poznáš ho?"], ["TOHLE DÁ JEN *SKUTEČNÝ* FANOUŠEK", "Tohohle dá jen skutečný fanoušek."], ["99 % LIDÍ HO *NEUHODNE*", "Devadesát devět procent lidí ho neuhodne."], ["TOHO NEDAL *NIKDO*. ZATÍM.", "Toho zatím nedal nikdo."]] },
};
// a plausible wrong-ish guess in the sample comment (never the answer)
const pick2 = (r) => ["Jágr", "Hašek", "Chára", "Pastrňák", "Hossa", "Eliáš"][Math.floor(r() * 6)];
const SHARE_TAGS = ["@kámoš tohle nedáš 😏", "@brácha jasně že víš 👀", "@táta tohle je tvoje generace 😂", "@spoluhráč sázka o pivo? 🍺"];
export function guessSpec(kind, base, catalog, opts, r = Math.random) {
  const keys = Object.keys(PLAYERS), fresh = keys.filter((k) => !(opts.used || []).includes(k));
  const key = opts.player === "custom" ? "custom" : PLAYERS[opts.player] ? opts.player : (fresh.length ? fresh : keys)[Math.floor(r() * (fresh.length || keys.length))];
  const p = key === "custom" ? { ...CUSTOM_PLAYER } : { ...PLAYERS[key] };
  const player = { key, name: p.name, num: p.num, colors: p.colors, club: p.club };
  const clues = playerClues(p);
  const club = p.club && catalog.find((i) => i.code === p.club && i.type === "naramek");
  const cta = (say) => ({ type: "cta", text: "OFFSIDESTORE.CZ", sub: `Kód *${base.code}* = −15 %`, say, dur: 2.8 });
  if (kind === "reel") {
    // v2 (our best reel: 1 196 views, 98 % non-followers) — short (~14 s), the game starts in second one,
    // no shop / code in the video, the end asks to TAG A FRIEND (shares = reach). The answer stays hidden by default
    // (reveal "zitra" → comments + a reason to come back tomorrow); reveal "video" shows it at the end.
    const lvl = p.lvl || LVL_OF[key] || 2, L = GUESS_LVL[lvl], reveal = ["video", "zitra"].includes(opts.reveal) ? opts.reveal : "dm";
    const hook = L.hooks[Math.floor(r() * L.hooks.length)];
    return { ...base, keyword: null, player, reveal, lvl, scenes: [
      { type: "ghook", text: hook[0], sub: L.sub, say: hook[1], dur: 1.8 },
      ...clues.map((c, i) => { const last = i === clues.length - 1, mid = i === 2 && clues.length > 3;
        const say = ((x) => x.charAt(0).toUpperCase() + x.slice(1))(c.say.replace(/^Nápověda jedna\. |^Dvojka\. |^Trojka\. |^Čtyřka\. |^A poslední nápověda: /, ""));
        return { type: "gclue", ...c, rehookFull: last ? "POSLEDNÍ NÁPOVĚDA ⏳" : null, rehook: mid ? "MÁŠ HO? 👀" : null, say: (last ? "Poslední šance! " : mid ? "Pořád nic? " : "") + say, dur: 2.1 }; }),
      { type: "gcount", text: "MÁŠ HO?", sub: "Napiš jméno + po kolikáté nápovědě 👇", say: "Máš ho?", dur: 2.0 },
      ...(reveal === "video" ? [{ type: "greveal", text: p.name.toUpperCase(), sub: p.fact, say: `Je to ${p.name}! ${p.fact}.`, dur: 2.8 }] : []),
      reveal === "dm" ? { type: "gshare", text: "NAPIŠ *HRÁČ* + TIP 👇", sub: "📩 Odpověď ti hned přijde do zpráv · označ kámoše 👥", who: "ty", tag: `HRÁČ ${pick2(r)}? 🤔`,
          say: "Napiš hráč a tip. Odpověď ti pošlu do zpráv.", dur: 2.5 }
        : { type: "gshare", text: reveal === "video" ? "ZNÁŠ NĚKOHO, KDO BY HO *NEDAL*?" : "ODPOVĚĎ *ZÍTRA* 🤐", sub: "Označ kámoše, který ho neuhodne 👇",
        tag: SHARE_TAGS[Math.floor(r() * SHARE_TAGS.length)], say: reveal === "video" ? "Označ kámoše, který by ho nedal." : "Odpověď zítra. Označ kámoše, který ho neuhodne.", dur: 2.6 },
    ] };
  }
  return { ...base, player, slides: [
    { type: "gcover", text: "UHODNEŠ *HRÁČE*?", sub: "5 nápověd · odpověď na konci", bubble: "Přejeď →" },
    ...clues.map((c) => ({ type: "gclue", icon: c.icon, text: c.text, sub: c.sub })),
    { type: "greveal", text: p.name.toUpperCase(), sub: p.fact },
    { type: "promo", text: "HOKEJ JE VÍC *NEŽ HRA*.", sub: "Kolik ti stačilo nápověd?", bubble: "Napiš do komentářů!",
      items: (club ? [club, ...catalog.filter((i) => i.type === "naramek" && i !== club)] : catalog.filter((i) => i.type === "naramek")).slice(0, 3).map((i) => i.id) },
  ] };
}

/* Stories */
// occasions for the black discount-code story (code = suggestion — it must also be created in the e-shop)
export const EVENTS = {
  vanoce: { label: "VÁNOCE", head: "VÁNOČNÍ *SLEVA*", code: "VANOCE" },
  mikulas: { label: "MIKULÁŠ", head: "MIKULÁŠSKÁ *NADÍLKA*", code: "MIKULAS" },
  blackfriday: { label: "BLACK FRIDAY", head: "BLACK *FRIDAY*", code: "BLACK" },
  novyrok: { label: "NOVÝ ROK", head: "NOVOROČNÍ *SLEVA*", code: "NOVYROK" },
  valentyn: { label: "VALENTÝN", head: "SLEVA PRO *ZAMILOVANÉ*", code: "LASKA" },
  velikonoce: { label: "VELIKONOCE", head: "VELIKONOČNÍ *SLEVA*", code: "VELIKONOCE" },
  sezona: { label: "START SEZÓNY", head: "SEZÓNA *ZAČÍNÁ*", code: "SEZONA" },
  playoff: { label: "PLAY-OFF", head: "PLAY-OFF *SLEVA*", code: "PLAYOFF" },
  vlastni: { label: "AKCE", head: "SPECIÁLNÍ *SLEVA*", code: "OFFSIDE" },
};
function storySpec(template, base, catalog, opts, r, clubs) {
  const pick = opts.items?.length ? opts.items.map((id) => catalog.find((i) => i.id === id)).filter(Boolean).concat(clubs) : clubs;
  const [a, b] = pick, url = (it) => it?.url || "https://offsidestore.cz";
  const S = {
    "anketa": () => [{ type: "spoll", text: "KDO VYHRAJE *DERBY*?", items: [a.id, b.id],
      sticker: { kind: "Anketa", text: "Kdo vyhraje?", options: [a.short, b.short] } }],
    "kviz": () => {
      const keys = Object.keys(PLAYERS), fresh = keys.filter((k) => !(opts.used || []).includes(k));
      const key = PLAYERS[opts.player] ? opts.player : (fresh.length ? fresh : keys)[Math.floor(r() * (fresh.length || keys.length))];
      const p = PLAYERS[key], clues = playerClues(p);
      const wrong = keys.filter((k) => k !== key).sort(() => r() - 0.5).slice(0, 3).map((k) => PLAYERS[k].name);
      const options = [p.name, ...wrong].sort(() => r() - 0.5);
      return [
        { type: "squiz", text: "UHODNEŠ *HRÁČE*?", sub: clues[2].sub, label: "KARIÉRA", sticker: { kind: "Kvíz", text: "Kdo to je?", options, correct: p.name } },
        { type: "sreveal", text: p.name.toUpperCase(), sub: p.fact, sticker: null },
      ].map((x) => ({ ...x, player: { key, name: p.name, num: p.num, colors: p.colors } }));
    },
    "otazky": () => [{ type: "sask", text: "ZEPTEJ SE NÁS *NA COKOLIV*", sub: "Náramky, kluby, objednávky, nápady na nový klub…",
      sticker: { kind: "Otázky", text: "Na co se chceš zeptat?" } }],
    "posuvnik": () => [{ type: "sslider", item: a.id, text: `JAK MOC SE TĚŠÍŠ NA *${a.short.toUpperCase()}*?`,
      sticker: { kind: "Posuvník s emoji", text: "🔥" } }],
    "novinka": () => [{ type: "snew", item: a.id, text: "NOVINKA", sub: `${a.club || a.name} · ${a.price || 290} Kč`,
      sticker: { kind: "Odkaz", text: url(a), label: "Koupit" } }],
    "kod-udalost": () => {
      const ev = EVENTS[opts.event] || EVENTS.vlastni, pct = String(opts.pct || 20).replace(/\D/g, "") || "20";
      return [{ type: "scode", label: opts.label || ev.label, text: opts.headline || ev.head, pct, code: (opts.code || ev.code + pct).toUpperCase(),
        until: opts.until || "", sub: "na celý e-shop", sticker: null }];
    },
    "akce": () => [{ type: "spromo", text: "−15 % NA *VŠECHNO*", sub: `Kód ${base.code} zadáš v košíku`,
      sticker: { kind: "Odpočet", text: "Konec akce" } }],
    "oznameni": () => [{ type: "sannounce", text: opts.title || "DŮLEŽITÉ *OZNÁMENÍ*", sub: opts.message || "Sem napiš, co chceš oznámit.", date: opts.date || "",
      sticker: null }],
    "nove-video": () => [{ type: "snewpost", text: "NOVÉ VIDEO *VENKU* 👀", sub: "Mrkni a napiš, co na to říkáš",
      sticker: { kind: "Sdílený příspěvek", text: "Sdílej sem svůj nejnovější reel (šipka ➤ pod reelem → Přidat příspěvek do příběhu)" } }],
  };
  return { ...base, kind: "story", slides: (S[template] || S.oznameni)() };
}

/* "Kasa: stavíme spolu" — an episode of a series about the REAL Offside Store project. Every interaction adds to a goal:
   mode "projekt" = points towards a real reward you promise (e.g. the next club in the shop, chosen by the A/B vote),
   mode "dar" = a real donation you must actually pay out and prove. Nothing fictional. */
// Czech top-flight clubs the shop doesn't carry yet → candidates for "which club do we add next?"
export const NEXT_CLUBS = [["Plzeň", "💙"], ["Olomouc", "💛"], ["Mladá Boleslav", "💚"], ["Karlovy Vary", "❤️"], ["Hradec Králové", "💜"],
  ["Liberec", "🤍"], ["České Budějovice", "🧡"], ["Vítkovice", "🖤"], ["Kladno", "💙"], ["Pardubice", "❤️"]];
// Cartoon story series — fictional and funny, always about Offside bracelets. kscene fields: scene (zimak|led|satna|tribuna|zapas|dilna),
// props (emoji), bracelet {code,color}, cast {jersey,trim,num} (a player/goalie), fans [[colour, scarf], …].
export const STORY_SERIES = {
  "prestup": { name: "Koho podepsat? ✍️ — každý kandidát něco tají", premise: "Offík je manažer HC Offside a musí vybrat, kterého hráče podepíše. Každý kandidát něco tají — lidi rozhodují v komentářích." },
  "od-nuly": { name: "Od nuly — pokaždé jiný příběh 🎲", premise: "Offík začíná od nuly a staví něco hokejového s fanoušky; peníze vydělává prodejem náramků." },
  "ztraceny": { name: "Ztracený náramek", premise: "Fanoušek Kuba ztratil svůj šťastný náramek klubu těsně před derby a s Offíkem ho hledají po celém zimáku." },
  "pepa": { name: "Šťastný náramek dědy Pepy", premise: "Brankář děda Pepa od chvíle, co nosí náramek Offside, nedostal gól — a soupeři mu ho chtějí ukrást." },
  "derby": { name: "Derby: sázka o náramek", premise: "Dva fanoušci rivalů se vsadili: kdo prohraje derby, musí týden nosit náramek soupeře." },
  "dilna": { name: "Offík v dílně", premise: "Offík ručně plete náramky z tkaniček pro všechny kluby a v dílně je chaos." },
  "zlaty": { name: "Zápas o zlatý náramek", premise: "Amatérský tým HC Offside hraje turnaj, kde je trofejí zlatý náramek." },
  "hc-offside": { name: "HC Offside od nuly", premise: "Offík koupil zimák za 1 Kč a staví hokejový tým HC Offside; peníze na tým vydělává prodejem náramků." },
};
// ── "Od nuly" — a NEW random story every time, always in the "building something from zero" style (the zimák one worked best).
// premise (what we start with) + its own two problems + a random character + a random disaster + the bracelet plan + a random cliffhanger.
const ODN_START = [
  { key: "zimak", name: "Zimák za 1 Kč", hook: { scene: "zimak", text: "ZIMÁK ZA *KORUNU*", sub: "Pak jsem zjistil proč… 😅", say: "Koupil jsem zimák za jednu korunu. Pak jsem zjistil proč." },
    own: [{ scene: "led", props: "🪣💧", text: "STŘECHOU *PRŠÍ*", sub: "Na ledě je bazén.", say: "Střechou prší. Na ledě je bazén." },
      { scene: "satna", props: "🦇", text: "V ŠATNĚ ŽIJÍ *NETOPÝŘI*", sub: "Dvanáct. Platí nájem?", say: "V šatně žije dvanáct netopýrů. A nájem neplatí." }],
    goal: "zimák", choice: { text: "ČÍM ZAČNEME?", a: { emoji: "🔧", text: "Opravit střechu" }, b: { emoji: "👕", text: "Nové dresy" } } },
  { key: "rolba", name: "Rolba za 1 Kč", hook: { scene: "led", text: "ROLBA ZA *KORUNU*", sub: "Jezdí jen pozpátku. 🚜", say: "Koupil jsem rolbu za korunu. Jezdí jen pozpátku." },
    own: [{ scene: "led", props: "🚜💨", text: "ROLBA *UJELA*", sub: "Sama. Přes celý led.", say: "Rolba ujela. Sama, přes celý led." },
      { scene: "zimak", props: "🌭", text: "SKONČILA *V BUFETU*", sub: "Bufetová: Párek je zdarma.", say: "Skončila v bufetu. Bufetová říká, že párek je zdarma." }],
    goal: "rolbu", choice: { text: "CO S ROLBOU?", a: { emoji: "🔧", text: "Opravit" }, b: { emoji: "🏁", text: "Závodit s ní" } } },
  { key: "bus", name: "Týmový autobus za 1 Kč", hook: { scene: "zimak", text: "AUTOBUS ZA *KORUNU*", sub: "Má tři kola. 🚌", say: "Koupil jsem týmový autobus za korunu. Má tři kola." },
    own: [{ scene: "zimak", props: "🚌💨", text: "VÝJEZD NA *ZÁPAS*", sub: "Řidič: Kudy je sever?", say: "První výjezd na zápas. Řidič se ptá, kudy je sever." },
      { scene: "zimak", props: "🐄", text: "ZASEKLI JSME SE *NA POLI*", sub: "Krávy fandí soupeři.", say: "Zasekli jsme se na poli. A krávy fandí soupeři." }],
    goal: "autobus", choice: { text: "JAK DOJEDEME?", a: { emoji: "🚜", text: "Traktorem" }, b: { emoji: "⛸️", text: "Na bruslích" } } },
  { key: "fanklub", name: "Fanklub od nuly", hook: { scene: "tribuna", text: "ZAKLÁDÁM *FANKLUB*", sub: "Zatím má jednoho člena. Babičku.", say: "Zakládám fanklub. Zatím má jednoho člena. Babičku." },
    own: [{ scene: "tribuna", props: "🥁", text: "PRVNÍ *CHOREO*", sub: "Babička: Kde je ta písnička?", say: "První choreo. Babička hledá text písničky." },
      { scene: "tribuna", props: "📣", text: "BUBEN *PRASKL*", sub: "Hned po prvním úderu.", say: "Buben praskl hned po prvním úderu." }],
    goal: "fanklub", choice: { text: "JAK NABEREME FANDY?", a: { emoji: "🍕", text: "Pizza zdarma" }, b: { emoji: "🥁", text: "Nový buben" } } },
  { key: "hospoda", name: "Tým z hospody", hook: { scene: "satna", text: "TÝM Z *HOSPODY*", sub: "Nikdo neumí bruslit. 🍺", say: "Postavil jsem tým z hospody. Nikdo neumí bruslit." },
    own: [{ scene: "led", props: "🧊😵", text: "PRVNÍ *TRÉNINK*", sub: "Na ledě ležíme všichni.", say: "První trénink. Na ledě ležíme všichni." },
      { scene: "satna", props: "🍽️", text: "TRENÉR: *HOSPODSKÝ*", sub: "Taktika napsaná na tácku.", say: "Trenér je hospodský. Taktiku napsal na tácek." }],
    goal: "tým", choice: { text: "KOHO NABEREME?", a: { emoji: "👵", text: "Babičku" }, b: { emoji: "🐕", text: "Psa Rexe" } } },
  { key: "zahrada", name: "Zimák na zahradě", hook: { scene: "led", text: "ZIMÁK NA *ZAHRADĚ*", sub: "Soused už volá policii. 🚓", say: "Postavil jsem zimák na zahradě. Soused už volá policii." },
    own: [{ scene: "led", props: "🚿❄️", text: "LED Z *HADICE*", sub: "Celou noc. Do rána nic.", say: "Led z hadice. Celou noc. Do rána nic." },
      { scene: "led", props: "🐔", text: "NA LEDĚ JSOU *SLEPICE*", sub: "Hrají líp než my.", say: "Na ledě bruslí slepice. A hrají líp než my." }],
    goal: "zahradu", choice: { text: "CO SOUSED?", a: { emoji: "🎁", text: "Dát mu náramek" }, b: { emoji: "🥅", text: "Vzít ho do týmu" } } },
  { key: "rybnik", name: "Liga na rybníku", hook: { scene: "led", text: "LIGA NA *RYBNÍKU*", sub: "Led má tři centimetry. 🧊", say: "Založil jsem ligu na rybníku. Led má tři centimetry." },
    own: [{ scene: "led", props: "🦆", text: "KACHNY *PROTESTUJÍ*", sub: "Obsadily obě branky.", say: "Kachny protestují. Obsadily obě branky." },
      { scene: "led", props: "💦", text: "BRANKÁŘ *PROPADL*", sub: "Chytá dál. Po krk ve vodě.", say: "Brankář propadl ledem. Chytá dál, po krk ve vodě." }],
    goal: "ligu", choice: { text: "KDE HRAJEME DÁL?", a: { emoji: "🏟️", text: "Na zimáku" }, b: { emoji: "🌊", text: "Na moři" } } },
  { key: "garaz", name: "Dílna v garáži", hook: { scene: "dilna", text: "DÍLNA V *GARÁŽI*", sub: "Jedna tkanička. Jedny nůžky. ✂️", say: "Začínám dílnu v garáži. Jedna tkanička, jedny nůžky." },
    own: [{ scene: "dilna", props: "🧵", text: "PRVNÍ *NÁRAMEK*", sub: "Nápis: SAMURAJ. Proč? Nevím.", say: "První náramek. Nápis samuraj. Proč? Nevím." },
      { scene: "dilna", props: "🐈", text: "KOČKA *SNĚDLA* TKANIČKU", sub: "Jedinou, co jsme měli.", say: "Kočka snědla tkaničku. Jedinou, co jsme měli." }],
    goal: "dílnu", choice: { text: "KDE SEHNAT TKANIČKY?", a: { emoji: "⛸️", text: "Z bruslí týmu" }, b: { emoji: "👟", text: "Z tenisek" } } },
  { key: "deti", name: "Tým prcků od nuly", hook: { scene: "led", text: "TRÉNUJU *PRCKY*", sub: "Nejmladší má 4 roky. 🧸", say: "Trénuju prcky. Nejmladšímu jsou čtyři roky." },
    own: [{ scene: "led", props: "🧸", text: "BRANKÁŘ SE *BOJÍ PUKU*", sub: "Chytá s plyšákem.", say: "Brankář se bojí puku. Chytá s plyšákem." },
      { scene: "satna", props: "🧃", text: "PŘESTÁVKA NA *SVAČINU*", sub: "Trvá déle než zápas.", say: "Přestávka na svačinu. Trvá déle než celý zápas." }],
    goal: "tým prcků", choice: { text: "CO JIM KOUPÍME?", a: { emoji: "🪖", text: "Helmy" }, b: { emoji: "🍫", text: "Čokoládu" } } },
  { key: "stanek", name: "Stánek u zimáku", hook: { scene: "zimak", text: "STÁNEK U *ZIMÁKU*", sub: "Prodali jsme 0 náramků. 😬", say: "Otevřel jsem stánek u zimáku. Prodali jsme nula náramků." },
    own: [{ scene: "zimak", props: "🌬️", text: "VÍTR ODNESL *STŘECHU*", sub: "Stánku. Ne zimáku. Zatím.", say: "Vítr odnesl střechu. Stánku. Zimáku zatím ne." },
      { scene: "tribuna", props: "🛍️", text: "KONKURENCE: *ŠÁLY*", sub: "Pán vedle prodává šály.", say: "Konkurence. Pán vedle prodává šály." }],
    goal: "stánek", choice: { text: "JAK PRODÁVAT?", a: { emoji: "📣", text: "Křičet" }, b: { emoji: "🎶", text: "Zpívat" } } },
];
const ODN_CHAR = [
  { scene: "satna", cast: { jersey: "#6b5b73", trim: "#ffd36b", num: "1" }, text: "BRANKÁŘ: *DĚDA PEPA*", sub: "Chytá v kulichu. S lopatou.", say: "Brankář? Děda Pepa. Chytá v kulichu a s lopatou." },
  { scene: "satna", cast: { jersey: "#c2185b", trim: "#ffffff", num: "77" }, text: "KAPITÁNKA: *BABIČKA BOŽENA*", sub: "Na střídačku nosí bábovku.", say: "Kapitánka? Babička Božena. Na střídačku nosí bábovku." },
  { scene: "led", cast: { jersey: "#2f6fd6", trim: "#ffd36b", num: "9" }, text: "ÚTOČNÍK: *SOUSED FRANTA*", sub: "Střílí jen do vlastní branky.", say: "Útočník? Soused Franta. Střílí jen do vlastní branky." },
  { scene: "satna", props: "🐕", text: "TRENÉR: *PES REX*", sub: "Hlavně štěká na rozhodčího.", say: "Trenér? Pes Rex. Hlavně štěká na rozhodčího." },
  { scene: "satna", cast: { jersey: "#14141a", trim: "#E30613", num: "13" }, text: "OBRÁNCE: *KUCHAŘ MIREK*", sub: "Brání s vařečkou.", say: "Obránce? Kuchař Mirek. Brání s vařečkou." },
  { scene: "satna", props: "📱", text: "TRENÉR *PŘES TELEFON*", sub: "Strejda Lojza. Z Kanárů.", say: "Trenér přes telefon. Strejda Lojza, z Kanárských ostrovů." },
];
const ODN_DISASTER = [
  { scene: "led", props: "🚜", text: "ROLBA *NEJEDE*", sub: "Tlačí ji celý tým.", say: "Rolba nejede, tak ji tlačí celý tým." },
  { scene: "zimak", props: "💡", text: "VYPADL *PROUD*", sub: "Zápas se hraje s baterkou.", say: "Vypadl proud. Zápas se hraje s baterkou." },
  { scene: "satna", props: "🧦", text: "PRAČKA SNĚDLA *DRESY*", sub: "Teď jsou všechny růžové.", say: "Pračka snědla dresy. Teď jsou všechny růžové." },
  { scene: "led", props: "🏒", text: "ZBYLA NÁM *JEDNA HOKEJKA*", sub: "Pro celý tým.", say: "Zbyla nám jedna hokejka. Pro celý tým." },
  { scene: "zimak", props: "📄", text: "PŘIŠLA *FAKTURA*", sub: "Za led. Z roku 1995.", say: "Přišla faktura. Za led. Z roku devadesát pět." },
  { scene: "led", props: "🦆", text: "NA LEDĚ JE *KACHNA*", sub: "Nechce odejít. Hraje v obraně.", say: "Na ledě je kachna. Nechce odejít, tak hraje v obraně." },
];
const ODN_CLIFF = [
  { scene: "zapas", props: "📞", text: "VOLÁ *EXTRALIGA*", sub: "Za týden s námi chtějí hrát…", say: "A pak zazvoní telefon. Za týden s námi chce hrát extraliga." },
  { scene: "zapas", props: "📺", text: "PŘIJELA *TELEVIZE*", sub: "Přímý přenos. Za pět minut.", say: "A pak přijede televize. Přímý přenos za pět minut." },
  { scene: "zimak", props: "🕵️", text: "ZÍTRA *INSPEKCE*", sub: "A zimák nemá ani dveře…", say: "Zítra přijde inspekce. A zimák nemá ani dveře." },
  { scene: "zapas", props: "🏆", text: "POZVÁNKA NA *TURNAJ*", sub: "Výhra: zlatý náramek.", say: "Přišla pozvánka na turnaj. Výhra? Zlatý náramek." },
  { scene: "dilna", props: "🧶", text: "TKANIČKY *ZAMOTANÉ*", sub: "Jeden velký uzel…", say: "Všechny tkaničky jsou zamotané. Jeden velký uzel." },
  { scene: "tribuna", props: "🎤", text: "SOUPEŘ SE *SMĚJE*", sub: "Kapitán: Do pátku zmizíte.", say: "Soupeř se nám vysmál. Prý do pátku zmizíme." },
];
const odnPick = (a) => a[Math.floor(Math.random() * a.length)];
function odNulyEp1(clubs) {
  const st = odnPick(ODN_START), club = odnPick(clubs.length ? clubs : [{ code: "OFF", color: "#E30613", short: "Offside" }]);
  const hero = { code: "HCOFF", color: "#E30613" }; // never one club: the story bracelet is a custom-text one (configurator), the end card shows all clubs
  const plan = { scene: "dilna", bracelet: { code: "HCOFF", color: "#E30613" }, text: "PLÁN: *NÁRAMKY*", sub: "Každý prodaný nás posune dál.", say: `Plán? Náramky. Každý prodaný náramek nás posune dál.` };
  const own = Math.random() < 0.5 ? st.own : [st.own[1], st.own[0]];
  return { hero, name: st.name, premise: `Offík začíná od nuly: ${st.name.toLowerCase()}. Staví to s fanoušky a peníze vydělává prodejem náramků z hokejových tkaniček.`,
    hook: st.hook, beats: [own[0], Math.random() < 0.5 ? own[1] : odnPick(ODN_DISASTER), odnPick(ODN_CLIFF)], choice: st.choice, plan };
}
// ── "Koho podepsat?" — two fictional candidates, each with a strength AND a secret; a question mark hangs over the whole video (open loop) ──
const SIGN_POOL = [
  { nick: "Blesk", pos: "útočník", emoji: "⚡", age: 19, num: "17", stats: [["Rychlost", 5], ["Střela", 4], ["Obrana", 1]], plus: "41 gólů v juniorce", secret: "Minulý klub ho pustil zadarmo. Proč?" },
  { nick: "Zeď", pos: "brankář", emoji: "🧱", age: 34, num: "1", stats: [["Reflexy", 5], ["Klid", 5], ["Rychlost", 2]], plus: "6 zápasů bez gólu", secret: "Na trénink chodí vždycky v masce…" },
  { nick: "Profesor", pos: "obránce", emoji: "🧠", age: 31, num: "44", stats: [["Přehled", 5], ["Nahrávka", 4], ["Síla", 2]], plus: "Čte hru jako knihu", secret: "V šatně mu pořád zvoní telefon…" },
  { nick: "Kanaďan", pos: "útočník", emoji: "🍁", age: 27, num: "91", stats: [["Technika", 5], ["Střela", 4], ["Bruslení", 3]], plus: "Prý hrál v zámoří", secret: "Nikdo ho tam nikdy neviděl hrát." },
  { nick: "Kladivo", pos: "obránce", emoji: "🔨", age: 29, num: "55", stats: [["Síla", 5], ["Střela", 5], ["Bruslení", 1]], plus: "Nejtvrdší střela ligy", secret: "Rozbil už tři plexi. A jedno auto." },
  { nick: "Kouzelník", pos: "centr", emoji: "🪄", age: 22, num: "10", stats: [["Technika", 5], ["Nahrávka", 5], ["Síla", 1]], plus: "Nahrává naslepo", secret: "Bez svého náramku prý nehraje." },
  { nick: "Děda", pos: "útočník", emoji: "👴", age: 41, num: "68", stats: [["Zkušenost", 5], ["Střela", 4], ["Rychlost", 1]], plus: "Přes 600 zápasů", secret: "Chce smlouvu jen na jeden zápas. Proč?" },
  { nick: "Raketa", pos: "křídlo", emoji: "🚀", age: 18, num: "88", stats: [["Rychlost", 5], ["Bruslení", 5], ["Brzdění", 0]], plus: "Nejrychlejší v kraji", secret: "Neumí zabrzdit. Vůbec." },
  { nick: "Mlčoch", pos: "obránce", emoji: "🤐", age: 25, num: "4", stats: [["Souboje", 5], ["Síla", 4], ["Komunikace", 0]], plus: "Neprohrál jediný souboj", secret: "Za tři roky neřekl ani slovo." },
  { nick: "Fantom", pos: "útočník", emoji: "👻", age: 24, num: "13", stats: [["Góly", 5], ["Technika", 4], ["Viditelnost", 1]], plus: "Gól v každém zápase", secret: "Žádné video z jeho zápasů neexistuje." },
  { nick: "Pavouk", pos: "brankář", emoji: "🕷️", age: 20, num: "30", stats: [["Reflexy", 5], ["Lapačka", 4], ["Odvaha", 1]], plus: "Chytil 3 nájezdy v řadě", secret: "Prý se bojí puku." },
  { nick: "Šéf", pos: "centr", emoji: "👑", age: 30, num: "9", stats: [["Vůdcovství", 5], ["Buly", 5], ["Pokora", 1]], plus: "Rozený kapitán", secret: "Místo peněz chce… klíče od zimáku." },
];
const SIGN_TWIST = [
  { scene: "satna", props: "📞", text: "AGENT *VOLÁ*", sub: "Jeden z nich lže v životopise.", say: "Volá agent. Jeden z nich prý lže v životopise." },
  { scene: "satna", props: "✉️", text: "PŘIŠLA *OBÁLKA*", sub: "„Nepodepisuj ho!“ … Ale koho?!", say: "Přišla obálka. Nepodepisuj ho! Jenže koho?" },
  { scene: "tribuna", props: "💸", text: "SOUPEŘ *PŘIHAZUJE*", sub: "Chce oba. My máme jeden podpis.", say: "Soupeř přihazuje. Chce oba. My máme jen jeden podpis." },
  { scene: "led", props: "🥊", text: "NA TRÉNINKU *RVAČKA*", sub: "Do šatny se vejde jen jeden.", say: "Na tréninku se poprali. Do šatny se vejde jen jeden." },
  { scene: "satna", props: "🕵️", text: "NĚKDO BYL *V KANCELÁŘI*", sub: "Chybí jedna smlouva.", say: "Někdo byl v kanceláři. A jedna smlouva chybí." },
];
const SIGN_CLIFF = [
  { scene: "zimak", props: "🕛", text: "PODPIS *DO PŮLNOCI*", sub: "Pak už nejde vzít zpět.", say: "Podpis do půlnoci. Pak už to nejde vzít zpět." },
  { scene: "satna", props: "🖊️", text: "SMLOUVA *NA STOLE*", sub: "Pero je připravené…", say: "Smlouva leží na stole. Pero je připravené." },
  { scene: "zapas", props: "🏟️", text: "ZÍTRA *DERBY*", sub: "A hrát může jen jeden.", say: "Zítra je derby. A hrát může jen jeden." },
];
const SIGN_Q = ["❓ KTERÝ Z NICH LŽE?", "❓ KDO NĚCO TAJÍ?", "❓ KDO NÁS ZACHRÁNÍ?"];
function prestupEp1(clubs) {
  const rnd = (n) => Math.floor(Math.random() * n), pool = [...SIGN_POOL];
  const A = pool.splice(rnd(pool.length), 1)[0], B = pool.splice(rnd(pool.length), 1)[0];
  const COL = ["#E30613", "#1F4FBF", "#1f9d55", "#7b3fe4", "#f08a00", "#14141a"], cA = COL[rnd(COL.length)], cB = COL.filter((x) => x !== cA)[rnd(COL.length - 1)];
  const nameB = (P) => P.nick.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").slice(0, 8);
  const ca = { code: nameB(A), color: cA }, cb = { code: nameB(B), color: cB };
  const cand = (P, c, L) => ({ type: "kcand", letter: L, text: P.nick, pos: P.pos, age: P.age, num: P.num, stats: P.stats, plus: P.plus, sub: P.secret, club: { code: c.code, color: c.color },
    say: `${L === "A" ? "Áčko" : "Béčko"}: ${P.nick}. ${P.plus}. ${P.secret}` });
  const mystery = SIGN_Q[rnd(SIGN_Q.length)];
  return { hero: { code: "OFF", color: "#E30613" }, name: `Koho podepsat: ${A.nick}, nebo ${B.nick}?`, mystery,
    premise: `Offík je manažer HC Offside a vybírá, koho podepíše: A) ${A.nick} (${A.pos}, ${A.plus}, tajemství: ${A.secret}) nebo B) ${B.nick} (${B.pos}, ${B.plus}, tajemství: ${B.secret}). Každý něco tají a pravda vyjde najevo až po podpisu.`,
    hook: { scene: "satna", props: "✍️", text: "JEDEN Z NICH *LŽE*. KTERÝ?", sub: "Podepíšeme jen jednoho. Rozhodni ty 👇", say: "Jeden z nich lže. Který? Podepíšeme jen jednoho a rozhodneš ty." },
    beats: [cand(A, ca, "A"), cand(B, cb, "B"), { ...SIGN_TWIST[rnd(SIGN_TWIST.length)], bracelet: { code: cb.code, color: cb.color } }],
    choice: { text: "KOHO PODEPSAT?", a: { emoji: A.emoji, text: A.nick }, b: { emoji: B.emoji, text: B.nick } } };
}
function seriesEp1(key, catalog) {
  const clubs = catalog.filter((i) => i.type === "naramek"), by = (code) => clubs.find((c) => c.code === code);
  const pick = clubs[Math.floor(Math.random() * Math.max(1, clubs.length))] || { code: "OFF", color: "#E30613", short: "Offside" };
  const spa = by("SPA") || { code: "SPA", color: "#B3122A", short: "Sparta" }, sla = by("SLA") || { code: "SLA", color: "#C8102E", short: "Slavia" };
  // every episode: conflict in the first second → escalation → twist → cliffhanger → A/B (comments) — short lines, ~20 s
  const S = {
    "ztraceny": {
      hero: { code: "KUBA", color: "#1F4FBF" },
      hook: { scene: "tribuna", props: "😱", fans: [["#1F4FBF", "#ffffff"]], text: "ZTRATIL ŠŤASTNÝ *NÁRAMEK*", sub: "Kuba: Za hodinu je derby!!", say: "Kuba ztratil šťastný náramek. A za hodinu je derby!" },
      beats: [
        { scene: "satna", props: "🔦🧦", text: "PROHLEDALI JSME *ŠATNU*", sub: "Jen ponožka z roku 1998.", say: "Šatnu jsme prohledali celou. Jen ponožka z roku devadesát osm." },
        { scene: "led", bracelet: { code: "KUBA", color: "#1F4FBF" }, text: "NA LEDĚ SE *NĚCO LESKNE*", sub: "Je to on?!", say: "Na ledě se něco leskne. Je to on?" },
        { scene: "led", props: "🏒😑", text: "BYL TO *PUK*", sub: "Rolbař se smál deset minut.", say: "Byl to puk. Rolbař se smál deset minut." },
        { scene: "tribuna", fans: [["#2f6fd6", "#ffd36b"]], props: "👀", text: "MÁ HO *SOUPEŘ*?!", sub: "Fanoušek hostí má úplně stejný…", say: "A pak to vidím. Fanoušek hostí má na ruce úplně stejný náramek." },
        { scene: "zapas", props: "⏱️", text: "DO BULY *5 MINUT*", sub: "Offík: Teď, nebo nikdy.", say: "Do buly zbývá pět minut. Teď, nebo nikdy." },
      ],
      choice: { text: "CO UDĚLÁ OFFÍK?", a: { emoji: "🗣️", text: "Zeptá se ho" }, b: { emoji: "🤝", text: "Nabídne výměnu" } },
    },
    "pepa": {
      hero: { code: "PEPA", color: "#E30613" },
      hook: { scene: "led", cast: { jersey: "#6b5b73", trim: "#ffd36b", num: "1" }, bracelet: { code: "PEPA", color: "#E30613" }, text: "DĚDOVI NEDALI *GÓL*", sub: "10 zápasů. Prý díky náramku.", say: "Dědovi Pepovi nikdo nedal gól. Deset zápasů. Prý díky náramku." },
      beats: [
        { scene: "zapas", props: "📣", fans: [["#E30613", "#ffffff"], ["#2f6fd6", "#ffd36b"]], text: "STADION *ŠÍLÍ*", sub: "PE-PA! PE-PA! PE-PA!", say: "Celý stadion skanduje: Pepa! Pepa!" },
        { scene: "satna", props: "🕵️", text: "NĚKDO BYL *V ŠATNĚ*", sub: "Noc před finále. Skříňka otevřená.", say: "Noc před finále. Někdo byl v šatně a skříňka je otevřená." },
        { scene: "satna", props: "😱", cast: { jersey: "#6b5b73", trim: "#ffd36b", num: "1" }, text: "NÁRAMEK *ZMIZEL*", sub: "Děda: Bez něj nechytím ani míč.", say: "Náramek zmizel. Děda říká, že bez něj nechytí ani míč." },
        { scene: "dilna", bracelet: { code: "PEPA", color: "#E30613" }, text: "OFFÍK PLETE *KOPII*", sub: "Stejné barvy. Stejná písmena.", say: "Offík do rána plete kopii. Stejné barvy, stejná písmena." },
        { scene: "zapas", props: "🥅", text: "FINÁLE. *NÁJEZDY*.", sub: "A děda neví, že je to kopie…", say: "Finále, nájezdy. A děda neví, že má na ruce kopii." },
      ],
      choice: { text: "ŘEKNEME MU TO?", a: { emoji: "🤐", text: "Mlčet" }, b: { emoji: "🗣️", text: "Říct pravdu" } },
    },
    "derby": {
      hero: { code: "DERBY", color: "#E30613" },
      hook: { scene: "tribuna", fans: [["#E30613", "#ffd36b"], ["#1F4FBF", "#ffffff"]], text: "SÁZKA O *NÁRAMEK*", sub: "Kdo prohraje, nosí barvy soupeře!", say: "Sázka! Kdo prohraje derby, nosí týden náramek soupeře." },
      beats: [
        { scene: "tribuna", fans: [["#E30613", "#ffd36b"], ["#1F4FBF", "#ffffff"]], props: "😤", text: "TONDA VS. *MAREK*", sub: "Sousedi. 20 let se nebaví.", say: "Tonda a Marek. Sousedi, co spolu dvacet let nemluví." },
        { scene: "zapas", bracelet: { code: "TONDA", color: "#E30613" }, text: "PRVNÍ TŘETINA *1:1*", sub: "Marek už okusuje šálu.", say: "První třetina jedna jedna. Marek už okusuje šálu." },
        { scene: "zapas", bracelet: { code: "MAREK", color: "#1F4FBF" }, props: "🥳", text: "GÓL! *1:2*", sub: "Tonda tančí na sedačce.", say: "Gól, jedna dva! Tonda tančí na sedačce." },
        { scene: "zapas", props: "😱", text: "VYROVNÁNO *V POSLEDNÍ VTEŘINĚ*", sub: "Jdou se nájezdy!", say: "Vyrovnáno v poslední vteřině. Jdou se nájezdy!" },
        { scene: "zapas", props: "🎯", text: "POSLEDNÍ *NÁJEZD*", sub: "Rozhodne jediná střela…", say: "Poslední nájezd. Rozhodne jediná střela." },
      ],
      choice: { text: "KDO PROMĚNÍ?", a: { emoji: "🔴", text: "Tonda" }, b: { emoji: "🔵", text: "Marek" } },
    },
    "dilna": {
      hero: { code: "KAPITÁM", color: "#E30613" },
      hook: { scene: "dilna", bracelet: { code: "KAPITÁM", color: "#E30613" }, props: "🤦", text: "UPLETL JSEM *KAPITÁM*", sub: "Místo KAPITÁN. Kapitán zuří.", say: "Upletl jsem kapitám. Místo kapitán. A kapitán zuří." },
      beats: [
        { scene: "dilna", props: "🏆", text: "TURNAJ *V PÁTEK*", sub: "Tkaničky pro celý tým nemám.", say: "Turnaj je v pátek. A tkaničky pro celý tým nemám." },
        { scene: "satna", props: "⛸️", text: "PŮJČÍM SI *TKANIČKY*", sub: "Z bruslí týmu… jen na chvíli.", say: "Tak si půjčím tkaničky z bruslí týmu. Jen na chvíli." },
        { scene: "led", props: "😬", text: "TÝM MÁ *TRÉNINK*", sub: "Nikdo nemá čím zavázat brusle.", say: "Jenže tým má trénink a nikdo nemá čím zavázat brusle." },
        { scene: "dilna", props: "👵", text: "ZAKÁZKA: *BABIČKA*", sub: "Pro babičku, co fandí od roku 1960.", say: "A do toho zakázka. Nápis babička, pro babičku, co fandí od roku šedesát." },
        { scene: "dilna", props: "🚪", text: "NĚKDO *KLEPE*", sub: "Trenér: Offíku… kde jsou tkaničky?!", say: "A pak někdo klepe. Trenér. Offíku, kde jsou tkaničky?" },
      ],
      choice: { text: "CO TEĎ?", a: { emoji: "🏃", text: "Utéct oknem" }, b: { emoji: "🎁", text: "Dát mu náramek" } },
    },
    "zlaty": {
      hero: { code: "GOLD", color: "#d4a017" },
      hook: { scene: "zapas", bracelet: { code: "GOLD", color: "#d4a017" }, text: "HRAJEME O *ZLATÝ NÁRAMEK*", sub: "Jediný na světě.", say: "Hrajeme turnaj o zlatý náramek. Je jediný na světě." },
      beats: [
        { scene: "satna", cast: { jersey: "#14141a", trim: "#E30613", num: "9" }, text: "NÁŠ TÝM: *AMATÉŘI*", sub: "Kapitán zapomněl brusle doma.", say: "Náš tým? Amatéři. Kapitán zapomněl brusle doma." },
        { scene: "zapas", props: "😰", text: "SOUPEŘ MÁ *PROFÍKA*", sub: "Trenér hrál v zámoří.", say: "Soupeř má trenéra, co hrál v zámoří." },
        { scene: "zapas", props: "🥅", text: "PO TŘETINĚ *0:4*", sub: "Brankář prosí o střídání.", say: "Po první třetině nula čtyři. Brankář prosí o střídání." },
        { scene: "satna", bracelet: { code: "OFF", color: "#E30613" }, text: "OFFÍK MÁ *PLÁN*", sub: "Každý dostane náramek pro štěstí.", say: "Offík má plán. Každý hráč dostane náramek pro štěstí." },
        { scene: "zapas", fans: [["#14141a", "#E30613"], ["#E30613", "#ffffff"]], props: "🔥", text: "3:4. *MINUTA DO KONCE*", sub: "A rozhodčí píská trest…", say: "Tři čtyři, minuta do konce. A rozhodčí píská trest." },
      ],
      choice: { text: "KDO JDE NA LED?", a: { emoji: "🧓", text: "Děda Pepa" }, b: { emoji: "🐕", text: "Pes Rex" } },
    },
    "hc-offside": {
      hero: { code: "HCOFF", color: "#E30613" },
      hook: { scene: "zimak", text: "ZIMÁK ZA *1 KČ*", sub: "Pak jsem zjistil proč… 😅", say: "Koupil jsem zimák za jednu korunu. Pak jsem zjistil proč." },
      beats: [
        { scene: "led", props: "🪣💧", text: "STŘECHOU *PRŠÍ*", sub: "Na ledě je bazén.", say: "Střechou prší. Na ledě je bazén." },
        { scene: "satna", cast: { jersey: "#6b5b73", trim: "#ffd36b", num: "1" }, text: "BRANKÁŘ: *DĚDA PEPA*", sub: "Chytá v kulichu. S lopatou.", say: "Brankář? Děda Pepa. Chytá v kulichu a s lopatou." },
        { scene: "led", props: "🚜", text: "ROLBA *NEJEDE*", sub: "Tlačí ji celý tým.", say: "Rolba nejede, tak ji tlačí celý tým." },
        { scene: "dilna", bracelet: { code: "HCOFF", color: "#E30613" }, text: "PLÁN: *NÁRAMKY*", sub: "Každý prodaný = kus zimáku.", say: "Plán? Náramky. Každý prodaný je kus nového zimáku." },
        { scene: "zapas", props: "📞", text: "VOLÁ *EXTRALIGA*", sub: "Za týden s námi chtějí hrát…", say: "A pak zazvoní telefon. Za týden s námi chce hrát extraliga." },
      ],
      choice: { text: "ČÍM ZAČNEME?", a: { emoji: "🔧", text: "Opravit střechu" }, b: { emoji: "👕", text: "Nové dresy" } },
    },
  };
  if (key === "od-nuly") return odNulyEp1(clubs);
  if (key === "prestup") return prestupEp1(clubs);
  return S[key] || S["hc-offside"];
}

export function kasaDefaults(mode, catalog = [], series = "hc-offside") {
  if (mode === "pribeh") { const e = seriesEp1(series, catalog); return {
    hook: { type: "kscene", ...e.hook }, beats: e.beats.map((b) => ({ type: "kscene", ...b })), mystery: e.mystery, goal: null, hero: e.hero,
    pledgeTitle: "KAŽDÁ INTERAKCE = *TKANIČKY* 🧵", unit: "🧵", reward: "Za tkaničky stavíme dál — *vy rozhodujete*, co koupíme.",
    values: { like: 1, com: 5, share: 10, follow: 20 }, target: 0, choice: e.choice, premise: e.premise, name: e.name,
  }; }
  if (mode === "pribeh-old") return {   // fictional cartoon story in the hockey / Offside world — the kitty is part of the story
    hook: { type: "kscene", scene: "zimak", text: "KOUPIL JSEM ZIMÁK ZA *1 KČ*", sub: "Pak jsem zjistil proč… 😅", say: "Koupil jsem zimák za jednu korunu. Pak jsem zjistil proč." },
    beats: [
      { type: "kscene", scene: "led", props: "🪣💧", text: "STŘECHOU *PRŠÍ*", sub: "Na ledě je kaluž a rolba nejede.", say: "Střechou prší, na ledě je kaluž a rolba nejede." },
      { type: "kscene", scene: "satna", props: "🧢", cast: { jersey: "#6b5b73", trim: "#ffd36b", num: "1" }, text: "V BRÁNĚ *DĚDA PEPA*", sub: "Chytá v kulichu a místo hokejky má lopatu.", say: "V bráně stojí děda Pepa. V kulichu a s lopatou." },
    ],
    goal: { text: "CÍL: *EXTRALIGA* 🏆", sub: "Tým HC Offside postavíme spolu.", say: "Cíl? Extraliga. A tým postavíme spolu." },
    pledgeTitle: "KAŽDÁ INTERAKCE JDE DO *KASY* 💰", unit: "Kč", reward: "Tým stavíme spolu — všechno jde do týmové kasy.",
    values: { like: 10, com: 50, share: 100, follow: 200 }, target: 0,
    choice: { text: "ČÍM ZAČNEME?", a: { emoji: "🔧", text: "Opravit střechu" }, b: { emoji: "👕", text: "Nové dresy" } },
  };
  const have = catalog.filter((i) => i.type === "naramek"), names = have.map((i) => (i.short || "").toLowerCase());
  const next = NEXT_CLUBS.filter(([n]) => !names.some((x) => n.toLowerCase().startsWith(x) || x.startsWith(n.toLowerCase())));
  const [a, b] = [next[0] || NEXT_CLUBS[0], next[1] || NEXT_CLUBS[1]];
  if (mode === "dar") return {
    hook: { text: "POMÁHÁME *MLÁDEŽI*", say: "Pomáháme dětem, které chtějí hrát hokej." },
    beats: [{ emoji: "🏒", text: "VÝSTROJ STOJÍ *TISÍCE*", sub: "Pro spoustu rodin je to moc.", say: "Výstroj stojí tisíce. Pro spoustu rodin je to moc." }],
    goal: { text: "CÍL: *VÝSTROJ* PRO DĚTI", sub: "Peníze opravdu pošleme a ukážeme vám to.", say: "Peníze opravdu pošleme a v dalším díle vám to ukážeme." },
    pledgeTitle: "KAŽDÁ INTERAKCE = *KORUNY* PRO DĚTI", unit: "Kč", reward: "Peníze opravdu pošleme — důkaz v dalším díle.",
    values: { like: 1, com: 5, share: 10, follow: 20 }, target: 0,
    choice: { text: "CO KOUPÍME DŘÍV?", a: { emoji: "⛸️", text: "Brusle" }, b: { emoji: "🪖", text: "Helmy" } },
  };
  return {
    hook: { text: "ZAČALI JSME S *JEDNOU TKANIČKOU*", say: "Začali jsme s jednou tkaničkou od brusle." },
    beats: [
      { emoji: "🧵", text: "KAŽDÝ NÁRAMEK *RUČNĚ*", sub: "Tkanička z brusle, barvy podle dresu, písmena zapletená.", say: "Každý náramek pleteme ručně, z tkaničky od brusle." },
      { emoji: "🏒", text: `UŽ MÁME *${have.length || 12} KLUBŮ*`, sub: have.slice(0, 5).map((i) => i.short).join(", ") + (have.length > 5 ? " a další." : "."), say: `Dneska máme ${have.length || 12} klubů.` },
    ],
    goal: { text: "CÍL: *KAŽDÝ KLUB* NA ZÁPĚSTÍ", sub: "A který přidáme dál, vyberete vy.", say: "Cíl? Každý klub na zápěstí. A ten další vyberete vy." },
    pledgeTitle: "KAŽDÁ INTERAKCE NÁS *POSUNE*", unit: "bodů", reward: `Při 2 000 bodech přidáme klub, který vyhraje.`,
    values: { like: 1, com: 5, share: 10, follow: 20 }, target: 2000,
    choice: { text: "KTERÝ KLUB PŘIDÁME?", a: { emoji: a[1], text: a[0] }, b: { emoji: b[1], text: b[0] } },
  };
}
const fmtN = (n, unit) => `${Number(n).toLocaleString("cs-CZ")} ${unit}`;
// spoken form of an amount ("🧵" = tkaničky, the in-story currency; old projects may still use Kč or points)
export const unitSay = (n, unit) => { n = Number(n) || 0; const few = n > 1 && n < 5;
  return unit === "Kč" ? `${n} ${n === 1 ? "koruna" : few ? "koruny" : "korun"}` : unit === "🧵" ? `${n} ${n === 1 ? "tkanička" : few ? "tkaničky" : "tkaniček"}` : `${n} ${n === 1 ? "bod" : few ? "body" : "bodů"}`; };
// prices of the two options in tkaničky — the vote is also a budget decision (cheap fix vs. expensive dream)
const COSTS = [[150, 600], [200, 900], [250, 750], [300, 1200], [100, 500]];
export function kasaSpec(kind, base, opts = {}, catalog = []) {
  const series = STORY_SERIES[opts.series] ? opts.series : "hc-offside";
  const mode = ["dar", "projekt"].includes(opts.mode) ? opts.mode : "pribeh", D = kasaDefaults(mode, catalog, series), ep = Number(opts.episode) || 1;
  const v = { ...D.values, ...(opts.values || {}) }, kasa = Number(opts.kasa) || 0, unit = opts.unit || D.unit;
  const target = opts.target != null ? Number(opts.target) || 0 : D.target, reward = opts.reward || D.reward;
  const scenes = [], P = mode === "pribeh";
  // money (the "kasa" price list) only fits the HC Offside series; the other stories end with the A/B vote
  const money = !P || series === "hc-offside" || series === "od-nuly";
  // pace: a scene lasts as long as its line takes to say (≈15 letters/s) — no dead air
  const dur = (say, min = 1.7, max = 3.0) => Math.min(max, Math.max(min, 0.5 + ((say || "").match(/\p{L}|\p{N}/gu) || []).length / 17));
  // the bracelet is the hero of every story scene (it is what we sell)
  const hero = opts.hero || D.hero || { code: "OFF", color: "#E30613" };
  if (ep > 1 && opts.prev && P) scenes.push({ type: "kscene", scene: "tribuna", props: "🗳️", episode: ep, text: `VYBRALI JSTE: *${opts.prev.toUpperCase()}*`,
    sub: money && kasa ? `V kase máme ${fmtN(kasa, unit)}. Jdeme na to!` : "Tak jdeme na to!", say: `Vybrali jste ${opts.prev}. ${money && kasa ? `V kase máme ${unitSay(kasa, unit)}.` : ""} Jdeme na to!`, noCaption: true });
  else if (ep > 1 && opts.prev) scenes.push({ type: "kbeat", emoji: "🗳️", text: `VYBRALI JSTE: *${opts.prev.toUpperCase()}*`, sub: kasa ? `Máme ${fmtN(kasa, unit)}${target ? ` z ${fmtN(target, unit)}` : ""}. Jdeme dál!` : "Jdeme dál!",
    say: `Vybrali jste: ${opts.prev}. ${kasa ? `Máme ${unitSay(kasa, unit)}.` : ""}`, dur: 2.6 });
  else if (D.hook.type === "kscene") scenes.push({ ...D.hook, ...(opts.hookK || {}), type: "kscene", episode: ep, noCaption: true });
  else scenes.push({ type: "hook", text: opts.hook || D.hook.text, say: opts.hookSay || D.hook.say, dur: 2.4 });
  for (const b of (ep > 1 ? opts.beats || [] : opts.beats || D.beats))
    scenes.push(P ? { type: "kscene", scene: "led", ...b, type: b.type === "kcand" ? "kcand" : "kscene", noCaption: true } : { type: "kbeat", ...b, dur: 2.6 });
  if (!P) scenes.push({ type: "kgoal", text: opts.goal || D.goal.text, sub: opts.goalSub || D.goal.sub, say: D.goal.say, episode: ep, kasa, target, unit, dur: 2.6 });
  const said = (n) => unitSay(n, unit);
  if (money && !P) scenes.push({ type: "kpledge", text: D.pledgeTitle, values: v, mode, unit, reward,
    say: P ? `Lajk ${said(v.like)}, koment ${said(v.com)}, sdílení ${said(v.share)}.` : `Lajk ${said(v.like)}, komentář ${said(v.com)}, sdílení ${said(v.share)}, follow ${said(v.follow)}.`, dur: P ? 2.6 : 4 });
  let ch = opts.choice || D.choice;
  // with the tkaničky kitty every option has a price → people argue about the budget in the comments
  if (P && money && unit === "🧵" && ch.a && ch.a.cost == null) { const [lo, hi] = COSTS[Math.floor(Math.random() * COSTS.length)], sw = Math.random() < 0.5;
    ch = { ...ch, a: { ...ch.a, cost: sw ? hi : lo }, b: { ...ch.b, cost: sw ? lo : hi } }; }
  const q = ch.text.charAt(0) + ch.text.slice(1).toLowerCase();
  scenes.push({ type: "kchoice", text: ch.text, a: ch.a, b: ch.b, own: P, unit, kasa: money ? kasa : 0,
    say: P ? `${q} Áčko, béčko, nebo lepší nápad? Do komentů!` : `${q} Napiš A, nebo B!`, noCaption: true });
  // fans who asked to join get a seat in the team (next episode) — the strongest comment magnet of the reference reels
  if (P && (opts.recruits || []).length) { const F = opts.recruits.slice(0, 9);
    scenes.splice(1, 0, { type: "tseats", mode: "fill", text: "NOVÁČCI *V TÝMU* 🏒", sub: `Přidali se z komentů — vítejte, ${F.slice(0, 2).map((f) => "@" + f.name).join(", ")}${F.length > 2 ? " a další" : ""}!`, fans: F,
      say: `Do týmu se přidali noví hráči z komentů. Vítejte, ${F.slice(0, 3).map((f) => f.name).join(", ")}!`, noCaption: true }); }
  // reward: a free-shipping code by DM for a comment / follow — the code itself is NEVER shown in the video or caption
  if (P) scenes.push({ type: "kpromo", all: true, text: "TVŮJ KLUB. TVŮJ *NÁPIS*. 👇", item: null, code: hero.code, color: hero.color,
    sub: "💬 Koment = kód na dopravu zdarma do zpráv", say: "Za komentář ti pošlu dopravu zdarma. Další díl zítra v pět!", noCaption: true });
  for (const sc of scenes) if (P && sc.type === "kscene" && !sc.bracelet) sc.bracelet = { code: hero.code, color: hero.color };
  // open loop: the same question stays on screen for the whole episode
  const mystery = opts.mystery || D.mystery || null;
  if (mystery) for (const sc of scenes) if (sc.type === "kscene" || sc.type === "kcand") sc.mystery = mystery;
  for (const sc of scenes) if (P && sc.type === "kcand" && sc.dur == null) sc.dur = dur(sc.say, 3.0, 4.6);
  for (const sc of scenes) if (P && sc.dur == null) sc.dur = sc.type === "kchoice" ? dur(sc.say, 2.8, 3.8) : sc.type === "tseats" ? dur(sc.say, 3.2, 4.8) : sc.type === "kpromo" ? dur(sc.say, 2.6, 3.6) : dur(sc.say, 1.5, 2.4);
  return { ...base, kind, keyword: null, cuts: P ? "hard" : undefined, shipCode: (opts.shipCode || "").toUpperCase(), hero, kasa: { mode, series, money, mystery, premise: opts.premise || D.premise || STORY_SERIES[series].premise, name: opts.name || D.name || STORY_SERIES[series].name, episode: ep, kasa, target, unit, reward, values: v, choice: ch }, scenes };
}

/* ── "Kdo chce náramek?" — TV-quiz reel. Three questions on a ladder (easy → medium with the 50:50 lifeline → the question FOR THE BRACELET).
   The contestant (Offík) answers the first two live; the last one is left to the viewers: answer A–D in the comments.
   q: [question, [A, B, C, D], index of the correct one] — verified hockey facts only. */
export const QUIZ_Q = {
  1: [
    ["Kolik hráčů jednoho týmu je na ledě (bez trestů)?", ["4", "5", "6", "7"], 2],
    ["Jak se v hokeji říká vhazování?", ["Buly", "Penalta", "Výkop", "Aut"], 0],
    ["Kolik minut trvá jedna třetina?", ["15", "20", "25", "30"], 1],
    ["Kolik gólů je hattrick?", ["2", "3", "4", "5"], 1],
    ["Jak dlouhý je menší trest?", ["1 minuta", "2 minuty", "5 minut", "10 minut"], 1],
    ["Jak se jmenuje trofej pro vítěze NHL?", ["Stanley Cup", "Hart Trophy", "Calder Cup", "Gagarin Cup"], 0],
    ["Čím se upravuje led o přestávce?", ["Rolbou", "Fénem", "Koštětem", "Bagrem"], 0],
    ["Jak se říká hře v přesilovce?", ["Power play", "Penalty", "Face-off", "Icing"], 0],
    ["Z čeho se pletou náramky Offside?", ["Z provázku", "Z tkaniček od bruslí", "Z kůže", "Z drátu"], 1],
  ],
  2: [
    ["Kdo vyhrál hokejový turnaj na olympiádě v Naganu 1998?", ["Kanada", "Rusko", "Česko", "Finsko"], 2],
    ["Jaké číslo dresu nosil Jaromír Jágr?", ["9", "68", "88", "99"], 1],
    ["Komu se přezdívá Dominátor?", ["Dominik Hašek", "Jaromír Jágr", "Patrik Eliáš", "David Pastrňák"], 0],
    ["Ve kterém městě hraje Kometa?", ["Ostrava", "Brno", "Zlín", "Jihlava"], 1],
    ["Ve kterém městě se hrálo finále MS 2024?", ["V Brně", "V Ostravě", "V Praze", "V Bratislavě"], 2],
    ["Jak se v pravidlech říká icingu?", ["Ofsajd", "Zakázané uvolnění", "Hákování", "Bodnutí"], 1],
    ["Z jakého materiálu je hokejový puk?", ["Z plastu", "Z tvrzené gumy", "Z korku", "Ze dřeva"], 1],
    ["Ve kterém městě se narodil Jaromír Jágr?", ["V Praze", "V Kladně", "V Litvínově", "V Plzni"], 1],
  ],
  3: [
    ["Kdo dal vítězný gól ve finále Nagana 1998?", ["Jaromír Jágr", "Petr Svoboda", "Robert Reichel", "Martin Ručinský"], 1],
    ["Kolik gólů dal Jaromír Jágr v základní části NHL?", ["566", "666", "766", "866"], 2],
    ["Kolikrát získal Dominik Hašek Hart Trophy pro MVP NHL?", ["Ani jednou", "Jednou", "Dvakrát", "Třikrát"], 2],
    ["Kolik váží hokejový puk?", ["Asi 90 g", "Asi 170 g", "Asi 300 g", "Asi 450 g"], 1],
    ["Jaký průměr má hokejový puk?", ["5 cm", "7,62 cm", "10 cm", "12,5 cm"], 1],
    ["Které roky Česko vyhrálo MS třikrát po sobě?", ["1996–1998", "1999–2001", "2005–2007", "2010–2012"], 1],
    ["Koho porazilo Česko ve finále MS 2024?", ["Kanadu", "Švédsko", "Švýcarsko", "Finsko"], 2],
    ["Koho porazilo Česko ve finále olympiády v Naganu?", ["Kanadu", "Rusko", "Finsko", "USA"], 1],
  ],
};
const LET = ["A", "B", "C", "D"], SAYL = ["áčko", "béčko", "céčko", "déčko"];
export function quizSpec(kind, base, catalog, opts = {}, r = Math.random) {
  // NO answer is ever shown in the video: viewers write all three letters in the comments; 3/3 = a discount code by DM.
  // Not tied to one club — the whole shop (all clubs) is the prize, so every fan base plays.
  const clubs = catalog.filter((i) => i.type === "naramek");
  const used = new Set(opts.usedQ || []), pickQ = (lvl) => { const pool = QUIZ_Q[lvl].filter((q) => !used.has(q[0])); const a = pool.length ? pool : QUIZ_Q[lvl]; return a[Math.floor(r() * a.length)]; };
  const qs = [pickQ(1), pickQ(2), pickQ(3)];
  const pct = Number(opts.pct) || 20, code = (opts.prizeCode || `KVIZ${pct}`).toUpperCase().replace(/\s+/g, "");
  const ladder = ["1. OTÁZKA", "2. OTÁZKA", "3. OTÁZKA"], prize = `🎁 3/3 = −${pct} %`;
  const dur = (say, min, max) => Math.min(max, Math.max(min, 0.6 + ((say || "").match(/\p{L}|\p{N}/gu) || []).length / 15));
  const mix = clubs.map((c) => ({ code: c.code, color: c.color })).sort(() => r() - 0.5);
  // retention: the old 26 s cut lost half the people after Q1 (avg 11 s). Now ≈15 s: 1.8 s hook → 3 fast questions → CTA, no shop/ad scene.
  const QH = [["TŘETÍ OTÁZKU *NEDÁŠ* 😏", "Třetí otázku nedáš. Vsadíme se?"], ["DÁŠ VŠECHNY 3? *JEN 1 Z 10*", "Dáš všechny tři? Jen jeden z deseti."], ["BEZ GOOGLU TO *NEDÁŠ*", "Bez googlu to nedáš. Zkus to."], ["OTÁZKY PRO *SPRÁVNÉ FANDY* 🫡", "Otázky pro správné fandy. Jsi jeden z nich?"]];
  const qh = QH[Math.floor(r() * QH.length)];
  const scenes = [{ type: "qintro", text: opts.hook || qh[0], sub: "3 otázky · bez googlu 🧠", clubs: mix.slice(0, 9),
    say: opts.hookSay || qh[1], noCaption: true }];
  qs.forEach((q, i) => {
    const say = i === 2 ? `A za slevu: ${q[0]}` : i === 1 ? `Teď to přituhne. ${q[0]}` : q[0];
    scenes.push({ type: "qask", step: i, ladder, prize, text: q[0], answers: q[1], correct: q[2], last: i === 2, open: true, say, noCaption: true, dur: dur(say, 3.2, 4.2) });
  });
  const keyQ = qs.map((q) => LET[q[2]]).join(""); let exQ = keyQ; while (exQ === keyQ) exQ = [0, 1, 2].map(() => LET[Math.floor(r() * 4)]).join("");
  scenes.push({ type: "qend", ex: `💬 třeba: KVÍZ ${exQ} 🤞`, text: "NAPIŠ *KVÍZ* + 3 PÍSMENA", sub: `📩 Výsledek hned do zpráv · 3/3 = −${pct} % 🎁`, say: "Napiš kvíz a tři písmena. Výsledek ti pošlu do zpráv.", noCaption: true });
  scenes[scenes.length - 1].dur = dur(scenes[scenes.length - 1].say, 2.4, 3.0);
  scenes[0].dur = dur(scenes[0].say, 1.6, 2.2);
  const key = qs.map((q) => LET[q[2]]).join("");
  return { ...base, kind, keyword: null, cuts: "hard", shipCode: (opts.shipCode || "").toUpperCase(), hero: null,
    quiz: { pct, prizeCode: code, key, items: qs.map((q) => ({ q: q[0], answers: q[1], correct: q[2], letter: LET[q[2]] })), questions: qs.map((q) => q[0]) }, scenes };
}

/* ── "Tribuna fanoušků": the viewer is IN the video. Everybody who comments a colour + text gets their own fan in the stands,
   wearing the bracelet they designed (name tag + mini bracelet). Episode 1 = empty stands (the hook). Scarcity: limited seats in row 1. ── */
export function tribunaSpec(kind, base, catalog, opts = {}, r = Math.random) {
  const fans = (opts.fans || []).filter((f) => f && f.name).slice(0, 36), total = Number(opts.total) || 100, taken = Math.min(total, (Number(opts.taken) || 0) + fans.length);
  const ep = Number(opts.episode) || 1, left = Math.max(0, total - taken), dur = (say, min, max) => Math.min(max, Math.max(min, 0.6 + ((say || "").match(/\p{L}|\p{N}/gu) || []).length / 15));
  const sc = [];
  if (!fans.length) {
    sc.push({ type: "tseats", mode: "empty", text: "TADY BUDEŠ SEDĚT *TY* 👇", sub: "Napiš přezdívku → v dalším videu tu sedíš", say: "Tady budeš sedět ty. Napiš přezdívku a v dalším videu tu sedíš.", dur: 2.6 });
  } else {
    // the hook IS the names: frame 0 already shows real @nicks → everyone scans for themselves and their friends (rewatch + tag)
    const HK = [`JSI TU? *NAJDI SE* 👀`, `@${fans[0].name.toUpperCase()} *JE TU*. TY?`, `TOHLE JSOU *MOJI LIDI* 🔥`];
    for (let i = 0; i < fans.length; i += 9) sc.push({ type: "tseats", mode: "fill", text: i ? "A *DALŠÍ*… 👀" : HK[ep % HK.length], fans: fans.slice(i, i + 9),
      say: (i ? "" : "Jsi tu? ") + fans.slice(i, i + 9).map((f) => f.name.replace(/[._]/g, " ")).slice(0, 3).join(", ") + (fans.length > 3 ? " a další." : "."), dur: i ? 2.6 : 3.0 });
    const star = fans[Math.floor(r() * fans.length)];
    sc.push({ type: "tstar", text: "NÁRAMEK *DNE* 🏆", fan: star, sub: `@${star.name}`, say: `Náramek dne: ${star.name.replace(/[._]/g, " ")}!`, dur: 2.2 });
  }
  sc.push({ type: "tcta", text: "CHYBÍŠ TU *TY* 👇", left, total, sub: "Napiš přezdívku + barvy náramku", ex: "„červená a bílá, PEPA“",
    say: `Chybíš tu ty. Napiš přezdívku a barvy náramku. V první řadě zbývá ${left} míst!` });
  for (const x of sc) { x.noCaption = true; if (x.dur == null) x.dur = dur(x.say, 2.4, 3.4); }
  return { ...base, kind, keyword: null, cuts: "hard", hero: null, tribuna: { episode: ep, total, taken, left, fans }, scenes: sc };
}
// "jméno: červená a bílá, PEPA" → { name, color, color2, text }
const TCOL = [[/červen|cerven|rud/, "#E30613"], [/modr|blue/, "#1F4FBF"], [/zelen/, "#1f9d55"], [/žlut|zlut/, "#F2C200"], [/čern|cern|black/, "#14141a"], [/bíl|bil[aáéý]|white/, "#f3f3f3"],
  [/oranž|oranz/, "#f08a00"], [/fialov/, "#7b3fe4"], [/růžov|ruzov|pink/, "#ff5fa2"], [/tyrkys/, "#19c3c3"], [/zlat|gold/, "#d4a017"], [/stříbr|stribr/, "#b8bcc6"], [/šed|sed[aáéý]/, "#8a8f99"], [/bordó|bordo|vínov|vinov/, "#7a1022"]];
export function parseFan(name, text, catalog = []) {
  const low = String(text || "").toLowerCase(), cols = [];
  for (const [re, c] of TCOL) { const m = low.search(re); if (m >= 0) cols.push([m, c]); }
  for (const c of catalog.filter((i) => i.type === "naramek")) { const k = low.search(new RegExp((c.short || "@@").toLowerCase().slice(0, 5))); if (k >= 0) cols.push([k, c.color]); }
  cols.sort((a, b) => a[0] - b[0]);
  const q = String(text || "").match(/[„"“']([^"“”']{1,14})["“”']/), caps = String(text || "").match(/\b([A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ0-9]{2,12})\b/), nap = String(text || "").match(/nápis\s*[:\-]?\s*([\p{L}0-9]{1,12})/iu);
  const clean = (t) => String(t || "").toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Z0-9 ]/g, "").trim().slice(0, 10);
  const t = clean(q?.[1] || nap?.[1] || caps?.[1] || "") || clean(String(name).replace(/[._0-9]+/g, " ").split(" ")[0]) || "FAN";
  return { name: String(name || "fanoušek").replace(/^@/, "").slice(0, 18), color: cols[0]?.[1] || "#E30613", color2: cols[1]?.[1] || "#f3f3f3", text: t };
}

/* ── "Válka klubů" — fan war. Every comment naming a club = 1 point for that club, a tagged friend = +2.
   The leaderboard is updated in the next video → every fan base mobilises its own people (comments + shares),
   and no club is favoured. Clubs without a bracelet yet compete too ("nejsilnější nový klub dostane náramek"). */
export const VALKA_EXTRA = [
  ["PLZ", "Plzeň", ["plzen", "skoda plzen", "indiani"]], ["OLO", "Olomouc", ["olomouc", "mora", "kohouti"]],
  ["MBL", "Ml. Boleslav", ["boleslav", "bruslari"]], ["KVA", "K. Vary", ["vary", "energie"]], ["HKR", "Hradec", ["hradec", "mountfield"]],
  ["LIB", "Liberec", ["liberec", "tygri"]], ["CBU", "Budějovice", ["budejovice", "budejky", "motor"]], ["VIT", "Vítkovice", ["vitkovice", "ostrava"]],
  ["KOS", "Košice", ["kosice"]], ["NIT", "Nitra", ["nitra"]], ["ZVO", "Zvolen", ["zvolen"]], ["BBY", "B. Bystrica", ["bystrica", "barani"]],
];
const VALKA_ALIAS = { ZLN: ["zlin", "berani"], SLA: ["slavia", "slavie", "sesivi"], LIT: ["litvinov", "verva", "chemici"], TRE: ["trencin"], KLA: ["kladno", "rytiri"],
  TRI: ["trinec", "ocelari"], PCE: ["pardubice", "dynamo"], VSE: ["vsetin"], SLB: ["slovan", "bratislava"], SPA: ["sparta"], KOM: ["kometa", "brno"], JIH: ["jihlava"] };
const normV = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
export function valkaClubs(catalog = []) {
  const own = catalog.filter((i) => i.type === "naramek").map((i) => ({ code: i.code, name: i.short, color: i.color, has: true, alias: VALKA_ALIAS[i.code] || [normV(i.short)] }));
  return [...own, ...VALKA_EXTRA.filter(([c]) => !own.some((o) => o.code === c)).map(([code, name, alias]) => ({ code, name, color: "#5a5a66", has: false, alias }))];
}
// comments "jméno: text" → points per club (one vote per person and club, tags +2 each, max 3 tags)
export function valkaCount(raw, catalog = []) {
  const clubs = valkaClubs(catalog), pts = {}, seen = new Set(); let votes = 0;
  for (const line of String(raw || "").split(/\n+/)) {
    const m = line.match(/^@?([\w.]{2,30})\s*[:\-–]\s*(.+)$/), who = m ? m[1].toLowerCase() : line.trim().toLowerCase(), text = normV(m ? m[2] : line);
    let best = null, at = 1e9;
    for (const c of clubs) for (const a of c.alias) { const k = text.search(new RegExp(`(^|[^a-z])${a}`)); if (k >= 0 && k < at) { at = k; best = c; } }
    if (!best || seen.has(who + best.code)) continue;
    seen.add(who + best.code); votes++;
    pts[best.code] = (pts[best.code] || 0) + 1 + 2 * Math.min(3, (text.match(/@[\w.]{2,}/g) || []).length);
  }
  return { pts, votes };
}
export function valkaSpec(kind, base, catalog, opts = {}) {
  const clubs = valkaClubs(catalog), prev = opts.prev || {}, add = opts.add || {}, day = Number(opts.day) || 1, left = Math.max(0, 7 - day);
  const cur = {}; for (const c of clubs) cur[c.code] = (prev[c.code] || 0) + (add[c.code] || 0);
  const rank = (S) => [...clubs].sort((a, b) => (S[b.code] || 0) - (S[a.code] || 0) || (b.has - a.has));
  const now = rank(cur), before = rank(prev), started = now.some((c) => cur[c.code] > 0);
  const top = now.slice(0, 8).map((c) => ({ code: c.code, name: c.name, color: c.color, has: c.has, from: prev[c.code] || 0, to: cur[c.code] || 0,
    move: before.findIndex((b) => b.code === c.code) - now.findIndex((b) => b.code === c.code) }));
  const L = now[0], L0 = before[0], over = started && Object.keys(prev).length && L0 && L.code !== L0.code && (prev[L0.code] || 0) > 0;
  const hook = !started ? { text: "KTERÝ KLUB MÁ *NEJLÍNĚJŠÍ* FANOUŠKY? 😴", sub: "Ukaž, že ten tvůj ne 👇", say: "Který klub má nejlínější fanoušky? Ukaž, že ten tvůj ne." }
    : over ? { text: `*${L.name.toUpperCase()}* JE NOVĚ PRVNÍ!`, sub: `Válka klubů · den ${day} · ${L0.name} už není na čele`, say: `${L.name} je nově první! ${L0.name} už není na čele. Tohle si nenechají líbit.` }
    : { text: `*${L.name.toUpperCase()}* VEDE!`, sub: `Válka klubů · den ${day} · kdo ho dožene?`, say: `${L.name} pořád vede. Kdo to dožene?` };
  const scenes = [
    { type: "vhook", ...hook, clubs: now.slice(0, 12).map((c) => ({ code: c.code, color: c.color })), dur: 2.4 },
    { type: "vboard", text: started ? "PRŮBĚŽNÉ *POŘADÍ*" : "START: *0 : 0*", rows: top, say: started ? `${now[1] ? `Druhý ${now[1].name}, třetí ${now[2]?.name || ""}.` : ""} Tvůj klub tu chybí? Tak ho tam dostaň.` : "Všichni na nule. Tvůj klub tu chybí? Napiš ho taky.", dur: 3.6 },
    { type: "vrules", text: "JAK *BODOVAT*", rows: [["💬", "Napiš svůj klub", "+1"], ["👥", "Označ fanouška klubu", "+2"]], sub: left ? `Konec za ${left} ${left === 1 ? "den" : left < 5 ? "dny" : "dní"} · vítěz bere −20 % na náramky klubu` : "Poslední den! Vítěz bere −20 % na náramky klubu",
      say: "Komentář se jménem klubu je bod. Za každého označeného fanouška dva navíc.", dur: 3.2 },
    { type: "vcta", text: "NAPIŠ SVŮJ *KLUB* 👇", tag: `${(now[Math.floor(Math.random() * Math.min(12, now.length))] || now[0]).name.toUpperCase()} 💪 @kámoš`, sub: "Označený kámoš = +2 body pro tvůj klub", say: "Napiš svůj klub a označ dalšího fanouška!", dur: 2.4 },
  ];
  return { ...base, keyword: null, cuts: "hard", hero: null, valka: { day, prev, add, cur, leader: started ? L.code : null, rows: top, votes: opts.votes || 0 }, scenes };
}

/* ── Follower magnets (ManyChat). Evergreen: they work whenever someone comments, not only on day one. */
// Weekly giveaway: follow + tag a friend + comment SOUTĚŽ → the strongest follower lever (referrals skill: double-sided, tag = entry)
export function soutezSpec(kind, base, catalog) {
  const clubs = catalog.filter((i) => i.type === "naramek");
  return { ...base, keyword: null, cuts: "hard", hero: null, scenes: [
    { type: "vhook", text: "VYHRAJ NÁRAMEK *SVÉHO KLUBU* 🎁", sub: "Každý týden 1 výherce · zdarma", clubs: clubs.slice(0, 12).map((c) => ({ code: c.code, color: c.color })), say: "Vyhraj náramek svého klubu. Každý týden, zdarma.", dur: 2.4 },
    { type: "vrules", text: "JAK *HRÁT*", rows: [["➕", "Sleduj nás", "1"], ["👥", "Označ kámoše", "2"], ["💬", "Napiš SOUTĚŽ", "3"]], sub: "Každé označení = další los · losujeme v neděli",
      say: "Sleduj, označ kámoše a napiš soutěž. Každé označení je další los.", dur: 3.6 },
    { type: "vcta", text: "NAPIŠ *SOUTĚŽ* 👇", tag: "SOUTĚŽ @kámoš 🎁", sub: "📩 Potvrzení ti hned přijde do zpráv", say: "Napiš soutěž. Potvrzení ti hned pošlu do zpráv.", dur: 2.4 },
  ] };
}
// Free phone wallpaper of your club: the lead magnet that keeps working on every post (lead-magnets skill)
export function tapetaSpec(kind, base, catalog) {
  const clubs = catalog.filter((i) => i.type === "naramek");
  return { ...base, keyword: null, cuts: "hard", hero: null, scenes: [
    { type: "tphone", text: "TAPETA TVÉHO KLUBU *ZDARMA* 📱", clubs: clubs.map((c) => ({ code: c.code, color: c.color, name: c.short })), say: "Tapeta tvého klubu na mobil. Zdarma.", dur: 2.9 },
    { type: "vcta", text: "NAPIŠ *TAPETA* 👇", tag: "TAPETA 📱🔥", sub: "📩 Tapety všech klubů do zpráv · pošli je kámošovi", say: "Napiš tapeta a pošlu ti ji do zpráv.", dur: 3.1 },
  ] };
}

// "Napiš NÁHLED + jméno" — personal preview of the bracelet with your own name (free-tools / lead-magnets skill:
// instant, personal, one step from the order). The DM link opens /nahled/ where the name is already typed in.
const NAMES = ["PEPA", "KUBA", "ANET", "TÁTA", "MAREK", "LUKY", "BÁRA", "DÉDA", "ADAM", "EMA", "OTA", "KÁJA"];
export function nahledSpec(kind, base, catalog, opts = {}, r = Math.random) {
  const clubs = catalog.filter((i) => i.type === "naramek"), cols = clubs.length ? clubs.map((c) => c.color) : ["#E30613", "#1F4FBF", "#1f9d55"];
  const pool = [...NAMES].sort(() => r() - 0.5), strip = (x) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const names = (opts.names?.length ? opts.names : pool).slice(0, 3).map((x) => strip(String(x).toUpperCase()).slice(0, 8));
  const ex = names[0] === "TATA" ? names[1] : names[0];
  return { ...base, keyword: null, cuts: "hard", hero: null, scenes: [
    { type: "hook", text: "TVOJE JMÉNO *NA NÁRAMKU*? 👀", say: "Tvoje jméno na náramku? Koukej.", dur: 1.8 },
    ...names.map((n, i) => ({ type: "letters", text: n, color: cols[Math.floor(r() * cols.length)], say: i === 0 ? `Třeba ${n.toLowerCase()}.` : `${n.toLowerCase()}.`, dur: Math.max(1.5, 0.45 + n.length * 0.3) })),
    { type: "vcta", text: "NAPIŠ *NÁHLED* + JMÉNO 👇", tag: `NÁHLED ${ex} 🔥`, sub: "📩 Náhled s tvým jménem ti hned pošlu do zpráv",
      say: "Napiš náhled a jméno. Pošlu ti ho do zpráv. A označ kámoše, komu by slušel.", dur: 3.0 },
  ] };
}
// "Napiš LOS" — mystery discount by DM (ManyChat Randomizer). Nobody loses, the prize is only known in the DM (curiosity),
// the codes never appear in the video or the caption.
export function losSpec(kind, base, catalog) {
  const clubs = catalog.filter((i) => i.type === "naramek");
  return { ...base, keyword: null, cuts: "hard", hero: null, scenes: [
    { type: "vhook", text: "KAŽDÝ, KDO NAPÍŠE *LOS*, VYHRAJE 🎟️", sub: "Stírací los ti pošlu do zpráv", clubs: clubs.slice(0, 12).map((c) => ({ code: c.code, color: c.color })), say: "Každý, kdo napíše los, vyhraje.", dur: 2.2 },
    { type: "vrules", text: "CO JE NA *LOSU*?", rows: [["🥉", "Sleva 10 %", "😊"], ["🥈", "Sleva 15 %", "🔥"], ["🥇", "Sleva 25 %", "💎"]], sub: "Na náramek tvého klubu i vlastní nápis",
      say: "Deset, patnáct, nebo dvacet pět procent. Kolik dáš ty?", dur: 3.0 },
    { type: "vcta", text: "NAPIŠ *LOS* 👇", tag: "LOS 🍀 @kámoš", sub: "📩 Los do zpráv · označ kámoše, ať taky stírá", say: "Napiš los a označ kámoše. Los ti hned pošlu do zpráv.", dur: 2.8 },
  ] };
}

// "Padne to?" — tension reel (inspired by the 19-second "will it land?" videos): a single long shot where the payoff is
// at the very end, so the average watch time ≈ the whole video. The voice says only the hook, the rest is suspense.
export function trefaSpec(kind, base, catalog, r = Math.random) {
  const clubs = catalog.filter((i) => i.type === "naramek"), c = clubs.length ? clubs[Math.floor(r() * clubs.length)] : { code: "OFF", color: "#E30613" };
  return { ...base, keyword: null, cuts: "hard", hero: null, scenes: [
    { type: "puckshot", text: "PADNE TO? *👀*", code: c.code, color: c.color, say: "Padne to?", noCaption: true, dur: 8.5 },
    { type: "vcta", text: "NAPIŠ *GÓL* 👇", tag: "GÓL 🥅🔥", sub: "📩 Gólová odměna ti přijde do zpráv · označ kámoše", say: "Napiš gól a odměnu ti pošlu do zpráv.", dur: 2.8 },
  ] };
}

// "Kdyby byl…" — the meme question of the big hockey pages ("Ke kterému antiviru byste přiřadili…?", 15k likes):
// a famous player + an everyday category + 4 funny options. There is NO right answer, so everybody has an opinion
// and people argue in the comments (the comment is the reach). The bracelet of the player's club stays in the shot.
const KDYBY = [
  { k: "antivir", hook: (n) => `KE KTERÉMU *ANTIVIRU* PATŘÍ ${n}? 🤫`, q: (n) => `Kdyby byl ${n} antivirus, který by to byl?`, a: ["Avast 🛡️", "ESET 🔒", "Norton 🧱", "Windows Defender 🪟"] },
  { k: "zvire", word: "zvíře", hook: (n) => `KDYBY BYL ${n} *ZVÍŘE*… 🤔`, q: (n) => `Kdyby byl ${n} zvíře, které by to bylo?`, a: ["Vlk 🐺", "Medvěd 🐻", "Liška 🦊", "Lenochod 🦥"] },
  { k: "auto", word: "auto", hook: (n) => `KDYBY BYL ${n} *AUTO*… 🤔`, q: (n) => `Kdyby byl ${n} auto, jaké by to bylo?`, a: ["Rodinné kombi 🚗", "Tank 🪖", "Formule 🏎️", "Traktor 🚜"] },
  { k: "jidlo", word: "jídlo", hook: (n) => `KDYBY BYL ${n} *JÍDLO*… 😋`, q: (n) => `Kdyby byl ${n} jídlo, co by to bylo?`, a: ["Svíčková 🍖", "Utopenec 🥒", "Párek v rohlíku 🌭", "Řízek 🍗"] },
  { k: "pocasi", word: "počasí", hook: (n) => `KDYBY BYL ${n} *POČASÍ*… ⛈️`, q: (n) => `Kdyby byl ${n} počasí, jaké by to bylo?`, a: ["Bouřka ⛈️", "Sluníčko ☀️", "Mlha 🌫️", "Vánice 🌨️"] },
  { k: "nastroj", word: "nářadí", hook: (n) => `KDYBY BYL ${n} *NÁŘADÍ*… 🔧`, q: (n) => `Kdyby byl ${n} nářadí, co by to bylo?`, a: ["Kladivo 🔨", "Pila 🪚", "Šroubovák 🪛", "Izolepa 📦"] },
];
const noEmoji = (x) => String(x).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "").trim();
export function kdybySpec(kind, base, catalog, opts = {}, r = Math.random) {
  const keys = Object.keys(PLAYERS), pk = opts.player && PLAYERS[opts.player] ? opts.player : keys[Math.floor(r() * keys.length)], p = PLAYERS[pk];
  const T = KDYBY.find((x) => x.k === opts.topic) || KDYBY[Math.floor(r() * KDYBY.length)];
  const clubs = catalog.filter((i) => i.type === "naramek"), c = clubs.find((x) => x.code === p.club) || clubs[Math.floor(r() * Math.max(1, clubs.length))] || { code: "OFF", color: "#E30613" };
  const sur = p.name.split(" ").pop(), SUR = sur.toUpperCase(), L = ["Áčko", "béčko", "céčko", "nebo déčko"];
  const fav = ["A", "B", "C", "D"][Math.floor(r() * 4)];
  return { ...base, keyword: null, cuts: "hard", hero: null, kdyby: { player: pk, topic: T.k }, scenes: [
    { type: "hook", text: T.hook(SUR), say: T.k === "antivir" ? `Ke kterému antiviru patří ${sur}?` : `Kdyby byl ${sur} ${T.word}?`, dur: 1.8 },
    { type: "qask", text: T.q(p.name), answers: T.a, code: c.code, color: c.color, ladder: [], step: 0, open: true,
      say: T.a.map((a, i) => `${L[i]} ${noEmoji(a).toLowerCase()}`).join(", ") + "?", dur: 5.6 },
    { type: "vcta", text: "TVŮJ TIP? *A–D* 👇", tag: `${fav} jasně 😂 @kámoš`, sub: "Označ kámoše, který by vybral jinak 😏",
      say: "Napiš písmeno a označ kámoše, který by vybral jinak.", dur: 2.8 },
  ] };
}

// "Jen se přiznej 🫣" — relatable fan confessions (the format of the hockey meme pages). Everybody sees himself in it,
// answers with a number and tags the friend it fits. The last line always ties back to the bracelet.
const PRIZNANI = [["📺", "Řve na rozhodčího v telce"], ["🍺", "Šel na jedno, zůstal na čtyři"], ["🧦", "Má šťastné ponožky"], ["🙈", "Nájezdy nevydrží sledovat"],
  ["😴", "Spí v dresu"], ["💒", "Skóre kouká i na svatbě"], ["🥶", "Na zimáku je víc než doma"], ["📱", "Přenos sleduje v práci"], ["🗣️", "Ochraptí v 1. třetině"]];
export function priznejSpec(kind, base, catalog, r = Math.random) {
  const clubs = catalog.filter((i) => i.type === "naramek"), rows = shuffle(PRIZNANI, r).slice(0, 3).concat([["🧵", "Nosí klub i na ruce"]]);
  return { ...base, keyword: null, cuts: "hard", hero: null, scenes: [
    { type: "vhook", text: "JEN SE *PŘIZNEJ* 🫣", sub: "Kolik z toho sedí na tebe?", clubs: clubs.slice(0, 12).map((x) => ({ code: x.code, color: x.color })), say: "Jen se přiznej. Kolik z toho sedí na tebe?", dur: 2.2 },
    { type: "vrules", text: "HOKEJOVÝ FANDA, *KTERÝ…*", rows: rows.map(([e, l]) => [e, l, "?"]), wide: true, sub: "Buď upřímný 😅",
      say: rows.map(([, l]) => l).join(". ") + ".", dur: 4.4 },
    { type: "vcta", text: "KOLIK SEDÍ? *0–4* 👇", tag: "4/4 😅 @kámoš", sub: "Označ kámoše, na kterého sedí všechno 😂",
      say: "Napiš číslo do komentářů a označ kámoše, na kterého sedí všechno.", dur: 2.8 },
  ] };
}

// "Odpočet bodů" — the numbered-list reel (blueprint: dyntr.ai "Udělal sis web přes AI? … napiš HACK", 334 comments in 2 days):
// a question that names the viewer → promise of the list (preview) → risk flash → N fast points, each with a big counter
// "01 z 8" and a card that flips ✗ → ✓ → the checklist ticks itself off → the keyword is typed into a comment box → DM preview.
// Every point is either a shop fact (FACTS/FAQ) or plain fan know-how. The full list is the DM reward (ManyChat),
// so the comment is worth it and nothing is promised that we do not send.
export const SEZNAM = {
  zimak: { name: "Seznam na zimák", keyword: "ZIMÁK", dm: "Tady je kompletní seznam na zimák, všech {N} bodů 📋 Prvních {V} jsi viděl ve videu, zbytek je navíc. Ulož si ho a pošli ho tomu, s kým jdeš.",
    hooks: [{ cat: "framework", text: "JDEŠ NA *ZIMÁK*? PROJDI SEZNAM", say: "Jdeš na zimák? Než vyrazíš, projdi tenhle seznam." },
      { cat: "riziko", text: "JEDNA CHYBA A ZÁPAS *PROMRZNEŠ*", say: "Jedna chyba a celý zápas promrzneš. Projdi tenhle seznam." },
      { cat: "pro-tve-lidi", text: "ZNÁŠ TEN POCIT VE *2. TŘETINĚ*?", say: "Znáš ten pocit, když ve druhé třetině necítíš nohy? Projdi tenhle seznam." }],
    stakes: ["NEBO *PROMRZNEŠ*", "Jinak promrzneš."],
    items: [
      ["🎟️", "VSTUPENKA", "Screenshot, mobil na 3 %", "Offline + nabitý mobil", "Vstupenku si stáhni *offline* a nabij mobil."],
      ["🧥", "VRSTVY", "Jen mikina", "Vrstva navíc", "Vezmi si *vrstvu* navíc, na tribuně je zima."],
      ["🧦", "PONOŽKY", "Tenké ponožky", "Teplé ponožky", "*Teplé ponožky.* Nohy mrznou první."],
      ["⏱️", "ČAS", "Přijdeš na buly", "O 20 minut dřív", "Přijď *dřív*, rozbruslení je půlka zážitku."],
      ["💳", "PLACENÍ", "Jen hotovost", "Karta i drobné", "Měj *kartu* i drobné na občerstvení."],
      ["🗣️", "HLAS", "Ochraptíš v 1. třetině", "Šetři ho na konec", "Šetři *hlas* na třetí třetinu."],
      ["🎨", "BARVY", "Neutrální bunda", "Barvy klubu", "Vezmi si *barvy* svého klubu."],
      ["🧵", "NA RUCE", "Po zápase nic", "Klub i na ruce", "A klub i na *ruce*, ten sundávat nemusíš."],
    ], extra: [["ČEPICE", "Čepice nebo kulich, teplo utíká hlavou"], ["RUKAVICE", "Tenké rukavice, ať můžeš tleskat"], ["POWERBANKA", "Malá powerbanka do kapsy"],
      ["SEDADLO", "Sektor, řadu a vchod si zkontroluj už doma"], ["DOPRAVA", "Parkoviště se plní, jeď MHD nebo dřív"], ["PRAVIDLA STADIONU", "Zjisti, co se nesmí nést dovnitř (lahve, velké tašky)"],
      ["OBČANKA", "Měj ji u sebe, na pivo ji můžou chtít"], ["SESTAVA", "Mrkni na sestavu a čísla hráčů"], ["POKŘIKY", "Nauč se hlavní pokřiky svého kotle"],
      ["DĚKOVAČKA", "Po zápase počkej, až hráči poděkují fanouškům"], ["CESTA DOMŮ", "Naplánuj si spoj, po zápase je hlava na hlavě"], ["KÁMOŠ", "Vezmi někoho, kdo na hokeji ještě nebyl"]] },
  darek: { name: "Dárek pro hokejistu", keyword: "DÁREK", dm: "Tady je kompletní seznam na dárek pro hokejistu, všech {N} bodů 🎁 Prvních {V} bylo ve videu, zbytek je navíc.",
    hooks: [{ cat: "riziko", text: "NEKUPUJ DÁREK, DOKUD *NEVÍŠ* TOHLE", say: "Nekupuj hokejistovi dárek, dokud neodpovíš na těchhle sedm otázek." },
      { cat: "framework", text: "DÁREK PRO HOKEJISTU: *7 OTÁZEK*", say: "Dárek pro hokejistu? Stačí sedm otázek." },
      { cat: "kontroverze", text: "DALŠÍ ŠÁLA? *NE*. TOHLE.", say: "Další šála pod stromeček? Ne. Projdi těchhle sedm otázek." }],
    stakes: ["JINAK DOSTANE *PONOŽKY*", "Jinak zase dostane ponožky."],
    items: [
      ["🏒", "HRAJE, NEBO FANDÍ?", "Dárek naslepo", "Víš, komu fandí", "Hraje, nebo *fandí*? Podle toho vybírej."],
      ["🎨", "JAKÝ KLUB?", "Náhodná barva", "Barva podle dresu", "Barvy ladíme podle *dresu* jeho klubu."],
      ["📏", "VELIKOST?", "Hádáš obvod", "Posuvný uzel", "Velikost neřešíš, *uzel* sedne na 16 až 21 centimetrů."],
      ["🔤", "JMÉNO, NEBO ČÍSLO?", "Bez nápisu", "Až 12 znaků", "Jméno, číslo, nebo *přezdívka*, až dvanáct znaků."],
      ["💧", "VYDRŽÍ TO?", "Potisk se setře", "Písmena zapletená", "Písmena jsou *zapletená*, nesetřou se."],
      ["💰", "ROZPOČET?", "Drahý dres", "290 Kč", "Tři znaky v ceně, *290* korun."],
      ["📅", "KDY OBJEDNAT?", "Na poslední chvíli", "S předstihem", "Každý kus pleteme ručně, objednej s *předstihem*."],
    ], extra: [["ČÍSLO DRESU", "Zjisti jeho číslo, třeba z fotky ze zápasu"], ["PŘÁNÍ", "Přidej pár vlastních slov, potěší víc než dárek"],
      ["STEJNÝ KLUB", "Jeden pro něj, jeden pro tebe, chodíte spolu"], ["DORUČENÍ", "Termín odeslání ti přijde e-mailem, zkontroluj adresu"]] },
  fanda: { name: "Chyby na zimáku", keyword: "FANDA", dm: "Tady je kompletní seznam, všech {N} bodů 😅 Prvních {V} bylo ve videu, zbytek je navíc. A jako bonus tapeta tvého klubu na mobil.",
    hooks: [{ cat: "nalepka", text: "TYHLE CHYBY PROZRADÍ *NOVÁČKA*", say: "Tyhle chyby na zimáku prozradí nováčka za pět vteřin." },
      { cat: "riziko", text: "NA ZIMÁKU TĚ *PROZRADÍ* TOHLE", say: "Na zimáku tě prozradí tohle. Kolik z toho děláš?" },
      { cat: "kontroverze", text: "ODCHÁZÍŠ PŘED KONCEM? *CHYBA*.", say: "Odcházíš ze zimáku před koncem? Chyba. A není jediná." }],
    stakes: ["PROZRADÍ TĚ *ZA 5 VTEŘIN*", "Prozradí tě za pět vteřin."],
    items: [
      ["🚪", "ODCHOD", "Odejdeš 2 minuty před koncem", "Zůstaneš do sirény", "Zápas končí *sirénou*, ne skóre."],
      ["😤", "PÍSKÁNÍ", "Pískáš na vlastní", "Podržíš je", "Skutečný fanda podrží i při *prohře*."],
      ["©️", "KAPITÁN", "Nevíš, kdo to je", "Znáš kapitána", "Kapitána svého týmu *znát* musíš."],
      ["📱", "MOBIL", "Natáčíš celý zápas", "Díváš se", "Gól uvidíš *jednou*. Dívej se."],
      ["👕", "DERBY", "Cizí barvy", "Jen tvoje barvy", "Na derby jen *tvoje* barvy."],
      ["🥤", "KELÍMKY", "Necháš je na sedačce", "Odneseš je", "Kelímky po sobě *odnes*."],
      ["🧵", "PO ZÁPASE", "Barvy jen na zimáku", "Barvy i v pondělí", "Barvy nosíš i v *pondělí* v práci."],
    ], extra: [["ROZHODČÍ", "Nadávky nejsou fandění"], ["MINUTA TICHA", "Když je ticho, buď zticha"], ["DĚTI VEDLE TEBE", "Hlídej si pusu"],
      ["KOTEL", "Nechceš zpívat celý zápas? Nesedej si do kotle"], ["SOUPEŘ", "Respekt k hostům, fandíš svým, ne proti lidem"]] },
  kvalita: { name: "Jak poznat ruční práci", keyword: "NÁRAMEK", dm: "Tady je kompletní seznam, všech {N} bodů 🧵 Prvních {V} bylo ve videu, zbytek je navíc.",
    hooks: [{ cat: "framework", text: "7 VĚCÍ, PODLE KTERÝCH POZNÁŠ *KVALITU*", say: "Sedm věcí, podle kterých poznáš kvalitní náramek." },
      { cat: "riziko", text: "TAKHLE POZNÁŠ NÁRAMEK, KTERÝ *NEVYDRŽÍ*", say: "Takhle poznáš náramek, který nevydrží ani sezónu." },
      { cat: "zvedavost", text: "PROČ Z *TKANIČKY* OD BRUSLÍ?", say: "Proč náramek z tkaničky od bruslí? Sedm důvodů." }],
    stakes: ["JINAK VYHODÍŠ *PENÍZE*", "Jinak vyhodíš peníze."],
    items: [
      ["🧵", "MATERIÁL", "Obyčejná šňůrka", "Tkanička z brusle", "*Tkanička* z brusle snese pot, mráz i vodu."],
      ["🔤", "PÍSMENA", "Nalepená", "Zapletená", "Písmena jsou *zapletená*, nesetřou se."],
      ["🎨", "BARVA", "Co je skladem", "Podle dresu", "Odstín ladíme podle *dresu*."],
      ["✋", "VÝROBA", "Stroj", "Ruce", "Každý kus se plete *ručně*."],
      ["📏", "VELIKOST", "S, M, nebo L?", "Posuvný uzel", "Posuvný *uzel* sedne každému."],
      ["🚿", "VODA", "Sundávat do sprchy", "Nech ho na ruce", "Déšť i *sprchu* zvládne."],
      ["↩️", "VRÁCENÍ", "Bez možnosti vrácení", "30 dní", "Standardní edici vrátíš do *30 dnů*."],
    ], extra: [["KONCOVKA", "Kovová koncovka, ne roztřepený konec"], ["ZNAKY", "Až 12 znaků, jméno i číslo"], ["KONTAKT", "E-shop s e-mailem, kterému napíšeš: offsidestore@email.cz"]] },
};
export function seznamSpec(kind, base, catalog, opts = {}, r = Math.random) {
  const keys = Object.keys(SEZNAM), key = SEZNAM[opts.topic] ? opts.topic : keys[Math.floor(r() * keys.length)], T = SEZNAM[key];
  // version N of the format opens with hook N (different family), otherwise random
  const hook = T.hooks[(opts.hook ?? (opts.variant ? opts.variant - 1 : Math.floor(r() * T.hooks.length))) % T.hooks.length], n = T.items.length;
  const clubs = catalog.filter((i) => i.type === "naramek"), c = clubs[Math.floor(r() * Math.max(1, clubs.length))] || { code: "OFF", color: "#E30613" };
  const plainSay = (x) => x.replace(/\*/g, "");
  // the video shows the main points, the DM carries the complete list (main + extra): the comment always unlocks something new
  const more = (T.extra || []).length, all = n + more, dm = T.dm.replace("{N}", all).replace("{V}", n);
  const list = { topic: key, name: T.name, keyword: T.keyword, dm, shown: n, more, rows: [...T.items.map((x) => [x[1], x[4].replace(/\*/g, "").replace(/\.$/, "")]), ...(T.extra || [])] };
  // carousel = the same list as swipeable slides (lists get saved): cover hook → one point per slide (✗ → ✓) → recap → comment the word
  if (kind === "carousel") { const sh = shuffle(clubs, r);
    return { ...base, keyword: T.keyword, hookCat: hook.cat, list, slides: [
      { type: "cover", text: hook.text, bubble: "Přejeď →" },
      ...T.items.map(([icon, title, bad, good], i) => ({ type: "fact", num: i + 1, text: `${icon} ${title}`, sub: `✗ ${bad}   ✓ ${good}`, item: sh[i % Math.max(1, sh.length)]?.id })),
      { type: "fact", text: "*SHRNUTÍ* — ULOŽ SI TO 📌", sub: T.items.map((x) => `✓ ${x[3]}`).join("  ") },
      { type: "promo", text: `NAPIŠ *${T.keyword}* 👇`, sub: more ? `Všech ${all} bodů ti pošlu do zpráv.` : "Celý seznam ti pošlu do zpráv.", bubble: `Napiš ${T.keyword} 👇`, items: sh.slice(0, 3).map((i) => i.id) },
    ] }; }
  return { ...base, keyword: T.keyword, cuts: "hard", hero: null, karaoke: true, mascot: { on: false }, hookCat: hook.cat, list, hooks: T.hooks, scenes: [
    { type: "lhook", text: hook.text, cat: hook.cat, say: hook.say, preview: T.items.slice(0, 4).map((x) => [x[0], x[1]]), noCaption: true, dur: 2.6 },
    { type: "lstakes", text: T.stakes[0], say: T.stakes[1], noCaption: true, dur: 1.3 },
    ...T.items.map(([icon, title, bad, good, say], i) => ({ type: "litem", num: i + 1, of: n, icon, text: title, bad, good, hl: (say.match(/\*(.+?)\*/) || [])[1] || "",
      say: plainSay(say), dur: 2.2 })),
    { type: "lrecap", text: more ? `TOHLE BYLO ${n} Z *${all}*` : `CELÝ SEZNAM *${n} BODŮ*`, rows: T.items.map((x) => x[1]), more,
      say: more ? `Tohle bylo ${n} z ${all}. Zbylých ${more} ti pošlu do zpráv.` : `Celý seznam, ${n} bodů, ti pošlu do zpráv.`, noCaption: true, dur: 2.8 },
    { type: "lcta", text: `NAPIŠ *${T.keyword}* 👇`, keyword: T.keyword, dm, code: c.code, color: c.color,
      say: `Napiš ${T.keyword.toLowerCase()} do komentáře a ${more ? `kompletní seznam, všech ${all} bodů,` : "celý seznam"} ti pošlu do zpráv. A označ kámoše, se kterým jdeš.`, noCaption: true, dur: 4.2 },
  ] };
}
