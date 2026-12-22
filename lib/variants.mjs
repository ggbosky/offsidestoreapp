// 5 versions of every reel: different hook / CTA wording (so a different voice-over), pace, cuts, mascot, AI voice and caption.
// Posting the same format again with another version keeps it fresh for the feed and lets you see which version wins.
// applyVariant() keeps the original texts in spec._base, so switching versions never loses the content
// (fans on the tribuna, the story, the player…).

export const VARIANT_STYLES = [
  { name: "Klasika", pace: 1, cuts: null, mascot: true, voice: "Puck" },
  { name: "Rychlá", pace: 0.86, cuts: "hard", mascot: true, voice: "Fenrir" },
  { name: "Čistá (bez maskota)", pace: 0.95, cuts: "hard", mascot: false, voice: "Charon" },
  { name: "Energická (střihy s efektem)", pace: 0.9, cuts: "soft", mascot: true, voice: "Orus" },
  { name: "Klidná", pace: 1.08, cuts: "hard", mascot: false, voice: "Kore" },
];

// copy[template][version 2..5] = patches; key = scene type (first scene of that type) or "0" (the opening scene)
const H = (text, say, sub) => ({ text, say, ...(sub != null ? { sub } : {}) });
const C = (tag, sub, say, text) => ({ tag, ...(sub ? { sub } : {}), ...(say ? { say } : {}), ...(text ? { text } : {}) });
const COPY = {
  kdyby: [
    { vcta: C("B, bez debaty 😂", "📩 Za tip dárek do zpráv · označ kámoše") },
    { vcta: C("D 😂 @kámoš", "Označ kámoše, který by vybral jinak 😏") },
    { vcta: C("A a nehádej se 😤", "📩 Nejlepší koment ukážu v dalším videu") },
    { vcta: C("C, sorry jako 🤷", "📩 Za tip dárek do zpráv") },
  ],
  priznej: [
    { vhook: H("PŘIZNEJ SE. *KOLIK*? 🫣", "Přiznej se. Kolik z toho sedí na tebe?"), vcta: C("3/4 a nestydím se 😅") },
    { vhook: H("TOHLE JSI *TY*. PŘIZNEJ SE 🫣", "Tohle jsi ty. Přiznej se."), vcta: C("4/4 @kámoš 😂") },
    { vhook: H("SKUTEČNÝ FANDA *SE PŘIZNÁ* 🫡", "Skutečný fanda se přizná."), vcta: C("2/4… zatím 😏") },
    { vhook: H("NIKDO SE *NEDÍVÁ*. KOLIK? 🙈", "Nikdo se nedívá. Kolik?"), vcta: C("Všechno 🫣 @kámoš") },
  ],
  tapeta: [
    { tphone: H("TVŮJ MOBIL CHCE *TVŮJ KLUB* 📱", "Tvůj mobil chce tvůj klub."), vcta: C("TAPETA 🏒", "📩 Tapety všech klubů ti pošlu do zpráv") },
    { tphone: H("ZAMKNI MOBIL. *UVIDÍŠ KLUB* 🔒", "Zamkni mobil a uvidíš svůj klub."), vcta: C("TAPETA 🔒", "📩 Odkaz ti hned přijde do zpráv") },
    { tphone: H("12 KLUBŮ. *JEDNA* JE TVOJE", "Dvanáct klubů. Jedna je tvoje."), vcta: C("TAPETA + můj klub 💪", "📩 Mobil i PC, odkaz pošlu do zpráv", "Napiš tapeta. Mobil i počítač, pošlu ti to do zpráv.") },
    { tphone: H("KTERÁ JE *TVOJE*? 👀", "Která je tvoje?"), vcta: C("TAPETA 👀", "📩 Všech 12 ti pošlu do zpráv · zdarma") },
  ],
  los: [
    { vhook: H("STÍREJ A *VYHRAJ* 🎟️", "Stírej a vyhraj. Každý los vyhrává.", "Každý los vyhrává"), vcta: C("LOS 🎟️ @kámoš") },
    { vhook: H("TEST ŠTĚSTÍ: *KOLIK DÁŠ*? 🍀", "Test štěstí. Kolik dáš ty?", "Napiš LOS a uvidíš"), vcta: C("LOS 🍀 pls") },
    { vhook: H("1 Z 10 DOSTANE *TO NEJVYŠŠÍ* 💎", "Jeden z deseti dostane to nejvyšší.", "Jsi to ty?"), vcta: C("LOS 💎 @kámoš") },
    { vhook: H("3 PÍSMENA. *VÝHRA* JISTÁ 🎁", "Tři písmena a výhra je jistá.", "Stírací los do zpráv"), vcta: C("LOS 🎁") },
  ],
  nahled: [
    { 0: H("JMÉNO, KTERÉ *NOSÍŠ* NA RUCE", "Jméno, které nosíš na ruce."), vcta: C("NÁHLED TÁTA 🎁") },
    { 0: H("KOMU BY *SLUŠEL*? 👀", "Komu by slušel?"), vcta: C("NÁHLED BRÁCHA 👀") },
    { 0: H("TÁTA BY *BREČEL* 🥹", "Táta by brečel. Koukej."), vcta: C("NÁHLED TÁTA 🥹", "📩 Náhled ti pošlu do zpráv · ideální dárek") },
    { 0: H("TVOJE PŘEZDÍVKA *Z TKANIČKY*", "Tvoje přezdívka z tkaničky od bruslí."), vcta: C("NÁHLED KÁJA 🔥") },
  ],
  soutez: [
    { vhook: H("TENHLE NÁRAMEK *MŮŽE BÝT TVŮJ* 🎁", "Tenhle náramek může být tvůj."), vcta: C("SOUTĚŽ 🍀 @kámoš") },
    { vhook: H("ROZDÁVÁM *NÁRAMKY* 🎁", "Rozdávám náramky. Zdarma."), vcta: C("SOUTĚŽ @kámoš @kámoška") },
    { vhook: H("TVŮJ KLUB *ZDARMA* NA RUCE 🎁", "Tvůj klub, zdarma, na ruce."), vcta: C("SOUTĚŽ 🙏 @kámoš") },
    { vhook: H("V NEDĚLI LOSUJU. *JSI TAM*?", "V neděli losuju. Jsi tam?"), vcta: C("SOUTĚŽ 🔥 @kámoš") },
  ],
  valka: [ // only the start (everyone on zero); later episodes keep the live leaderboard hook
    { start: H("KTERÝ KLUB MÁ *NEJLEPŠÍ* FANOUŠKY?", "Který klub má nejlepší fanoušky? Rozhodnete vy."), vcta: C("MŮJ KLUB 🔥 @kámoš") },
    { start: H("TVŮJ KLUB *JE NA NULE* 😱", "Tvůj klub je na nule. Napiš ho."), vcta: C("JASNĚ ŽE MŮJ KLUB 💪") },
    { start: H("KDO MÁ *NEJVĚRNĚJŠÍ* FANDY?", "Kdo má nejvěrnější fandy?") },
    { start: H("SPOR, KTERÝ *ROZHODNEŠ TY* ⚔️", "Spor, který rozhodneš ty.") },
  ],
  trefa: [
    { puckshot: H("VYDRŽÍŠ AŽ *DO KONCE*? 👀", "Vydržíš až do konce?"), vcta: C("GÓL 🔥🔥") },
    { puckshot: H("TOHLE TĚ BUDE *ŠTVÁT* 😤", "Tohle tě bude štvát."), vcta: C("GÓL konečně 😤") },
    { puckshot: H("99 % LIDÍ *ODSCROLLUJE*", "Devadesát devět procent lidí odscrolluje."), vcta: C("GÓL, vydržel jsem 💪") },
    { puckshot: H("SLEDUJ *PUK* 🏒", "Sleduj puk."), vcta: C("GÓL 🥅 @kámoš") },
  ],
  "kviz-naramek": [
    { qintro: H("TŘETÍ OTÁZKU *NEDÁŠ* 😏", "Třetí otázku nedáš. Vsadíme se?") },
    { qintro: H("DÁŠ VŠECHNY 3? *JEN 1 Z 10*", "Dáš všechny tři? Jen jeden z deseti.") },
    { qintro: H("TOHLE DÁ JEN *SKUTEČNÝ FANDA*", "Tohle dá jen skutečný fanda.") },
    { qintro: H("ZVLÁDNEŠ TO *BEZ CHYBY*?", "Zvládneš to bez chyby?") },
  ],
  "uhodni-hrace": [
    { ghook: H("KDO HO NEDÁ, *NENÍ FANOUŠEK* 😏", "Kdo ho nedá, není fanoušek."), gshare: C(null, "📩 Odpověď do zpráv · označ kámoše, co ho nedá") },
    { ghook: H("TÁTA HO DAL ZA *2 SEKUNDY*. TY?", "Táta ho dal za dvě sekundy. Ty?") },
    { ghook: H("UHODNEŠ HO DŘÍV *NEŽ KÁMOŠ*?", "Uhodneš ho dřív než kámoš?") },
    { ghook: H("TOHO NEDAL *NIKDO*. ZATÍM.", "Toho zatím nedal nikdo.") },
  ],
  tribuna: [
    { tseats: H("JSI TU? *NAJDI SE* 👀", null), empty: H("PRVNÍ ŘADA JE *VOLNÁ* 👇", "První řada je volná. Napiš přezdívku a sedíš tu.") },
    { tseats: H("TOHLE JSOU *MOJI LIDI* 🔥", null), empty: H("KAŽDÝ KOMENT = *MÍSTO* 🏟️", "Každý komentář je místo na tribuně.") },
    { tseats: H("NAŠEL JSI *KÁMOŠE*? 👀", null), empty: H("CHCI TĚ *V DALŠÍM VIDEU*", "Chci tě v dalším videu. Napiš přezdívku.") },
    { tseats: H("NOVÍ FANOUŠCI *NA TRIBUNĚ* 🏟️", null), empty: H("TRIBUNA ČEKÁ *NA TEBE*", "Tribuna čeká na tebe.") },
  ],
  "nos-klub": [
    { 0: H("TOHLE NOSÍ *JEN FANOUŠCI*", "Tohle nosí jen fanoušci.") }, { 0: H("TKANIČKA Z BRUSLE. *NA RUCE*.", "Tkanička z brusle. Na ruce.") },
    { 0: H("POZNÁŠ SVŮJ *KLUB*? 👀", "Poznáš svůj klub?") }, { 0: H("ZAPLETENÉ *V BARVÁCH KLUBU*", "Zapletené v barvách tvého klubu.") },
  ],
  "poznas-klub": [
    { 0: H("POZNÁŠ KLUB *PODLE ZKRATKY*?", "Poznáš klub podle zkratky?") }, { 0: H("3 ZKRATKY. *3 SEKUNDY*.", "Tři zkratky. Tři sekundy.") },
    { 0: H("SKUTEČNÝ FANDA DÁ *3 Z 3*", "Skutečný fanda dá tři ze tří.") }, { 0: H("TU POSLEDNÍ *NEDÁŠ* 😏", "Tu poslední nedáš.") },
  ],
  "komu-fandis": [
    { 0: H("1, 2, 3, NEBO 4? *VYBER* 👇", "Jednička, dvojka, trojka, nebo čtyřka?") }, { 0: H("JEN JEDEN *MŮŽE VYHRÁT*", "Jen jeden může vyhrát.") },
    { 0: H("KTERÝ BY SIS *VZAL NA RUKU*?", "Který by sis vzal na ruku?") }, { 0: H("HLASUJ. *ČÍSLEM* 👇", "Hlasuj číslem.") },
  ],
  "jak-vznika": [
    { 0: H("JAK SE Z TKANIČKY STANE *TOHLE*", "Jak se z tkaničky stane tohle?") }, { 0: H("4 KROKY. *RUČNĚ*.", "Čtyři kroky. Všechno ručně.") },
    { 0: H("ODKUD JE TA *TKANIČKA*? 👀", "Odkud je ta tkanička?") }, { 0: H("TOHLE JE *RUČNÍ PRÁCE*", "Tohle je ruční práce.") },
  ],
  darek: [
    { 0: H("CO DÁT *HOKEJISTOVI*? 🎁", "Co dát hokejistovi?") }, { 0: H("DÁREK DO *300 KČ* 🎄", "Dárek do tří set korun.") },
    { 0: H("TÁTA, BRÁCHA, *TRENÉR* 🎁", "Táta, brácha, trenér. Mám to.") }, { 0: H("POD STROMEČEK *PRO FANDU* 🎄", "Pod stromeček pro fandu.") },
  ],
  vlastni: [
    { 0: H("JMÉNO, ČÍSLO, *PŘEZDÍVKA*", "Jméno, číslo, nebo přezdívka.") }, { 0: H("AŽ *12 ZNAKŮ* NA RUCE", "Až dvanáct znaků na ruce.") },
    { 0: H("TVŮJ NÁPIS. *TVOJE BARVA*.", "Tvůj nápis. Tvoje barva.") }, { 0: H("CO BYS NA NĚJ *NAPSAL*? 👇", "Co bys na něj napsal?") },
  ],
};

const FIELDS = ["text", "sub", "say", "tag", "dur"];
export function applyVariant(spec, v) {
  if (!spec?.scenes) return spec;
  v = Math.min(5, Math.max(1, Number(v) || 1));
  const base = spec._base || spec.scenes.map((s) => Object.fromEntries(FIELDS.map((k) => [k, s[k]])));
  const baseCuts = spec._baseCuts !== undefined ? spec._baseCuts : spec.cuts ?? null;
  const scenes = spec.scenes.map((s, i) => { const o = { ...s }; for (const k of FIELDS) { if (base[i]?.[k] === undefined) delete o[k]; else o[k] = base[i][k]; } return o; });
  const st = VARIANT_STYLES[v - 1], story = spec.template === "kasa";
  const patch = v > 1 ? COPY[spec.template]?.[v - 2] : null;
  if (patch) for (const [key, p] of Object.entries(patch)) {
    let i = -1;
    if (key === "0") i = 0;
    else if (key === "start") i = spec.valka && !spec.valka.leader ? 0 : -1;
    else if (key === "empty") i = scenes[0]?.mode === "empty" ? 0 : -1;
    else if (key === "tseats") i = scenes.findIndex((s) => s.type === "tseats" && s.mode === "fill");
    else i = scenes.findIndex((s) => s.type === key);
    if (i < 0) continue;
    if (i === 0 && spec.hookCat) continue; // the opening comes from the hook bank: version N = hook family N (hooks.mjs)
    for (const [k, val] of Object.entries(p)) if (val != null) scenes[i][k] = val;
  }
  for (const s of scenes) if (s.dur) s.dur = Math.round(s.dur * st.pace * 100) / 100;
  if (scenes[0]?.dur > 3 && (base[0]?.dur || 0) <= 3) scenes[0].dur = 3; // the hook stays under 3 s in every version
  const cuts = story ? baseCuts : st.cuts === "hard" ? "hard" : st.cuts === "soft" ? undefined : baseCuts ?? undefined;
  const out = { ...spec, scenes, _base: base, _baseCuts: baseCuts, variant: v, voiceName: st.voice, mascot: { ...(spec.mascot || {}), on: story ? true : spec.list ? false : st.mascot } };
  if (cuts) out.cuts = cuts; else delete out.cuts;
  return out;
}
