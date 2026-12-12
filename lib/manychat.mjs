// ManyChat (Instagram comment → DM automation) for every post.
// Pattern used everywhere: viewer comments a KEYWORD → ManyChat replies publicly (so the thread grows)
// → DM asks to follow (button) → DM delivers the reward. Works whenever someone comments, not only on day one.
// Built with the marketing skills in .claude/skills: lead-magnets (reward = instant, specific, useful),
// marketing-psychology (reciprocity, curiosity gap, identity "tvůj klub", commitment via the follow button),
// referrals (tag a friend), social (comment-first CTAs, no AI tells, no em dashes).

const SHOP = "https://offsidestore.cz";
export const WALLPAPERS = "https://ggbosky.github.io/offsidestoreapp/tapety/";

const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
const strip = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "");

// the follow step: ManyChat can ask for a follow with a button before it sends the reward
const followStep = (what) => ({
  text: `Pošlu ti ${what} hned 👇 Jen mě nejdřív sleduj, ať ti neuteče další 🏒`,
  button: "Sleduju ✅",
});

export function manychat(spec, catalog = []) {
  const t = spec.template, ship = spec.shipCode || "", conf = (catalog.find((c) => c.type === "konfigurator" && /naramek/.test(`${c.id} ${c.url}`)) || catalog.find((c) => c.type === "konfigurator" && !/ksiltov|cepic|tricko/.test(`${c.id} ${c.url}`)))?.url || SHOP;
  const shopLine = `🧵 Náramek v barvách tvého klubu (nebo s vlastním nápisem): ${conf}${ship ? `\nKód na dopravu zdarma: ${ship}` : ""}`;
  const base = (keyword, o) => ({ keyword, variants: [...new Set([keyword, strip(keyword), keyword.toLowerCase(), strip(keyword).toLowerCase()])], trigger: "keyword", ...o });

  if (t === "uhodni-hrace") {
    const p = spec.player || {};
    return base("HRÁČ", {
      cta: "Napiš HRÁČ + svůj tip", ctaSub: "📩 Odpověď ti hned přijde do zpráv",
      publicReplies: ["Mrkni do zpráv 📩", "Odpověď ti letí do DM 📩 Trefil jsi to?", "Poslal jsem ti to do zpráv 👀"],
      follow: followStep("odpověď"),
      reward: `Je to ${p.name || "…"} 🏒${p.fact ? ` ${p.fact}.` : ""}\n\nTrefil jsi to? Každý den je tu nový hráč 🎯 Označ pod videem kámoše, ať to zkusí taky.\n\n${shopLine}`,
    });
  }
  if (t === "valka") return base("KLUB", {
    trigger: "any", cta: "Napiš svůj klub", ctaSub: "📩 Každý koment = bod pro tvůj klub",
    publicReplies: ["+1 pro tvůj klub ⚔️ Mrkni do zpráv 📩", "Bod připsán ⚔️ Označ dalšího fanouška a máte +2", "Zapsáno ⚔️ Poslal jsem ti zprávu 📩"],
    follow: followStep("průběžné pořadí"),
    reward: `Bod je připsaný ⚔️ Pořadí ukážu v dalším videu. Označ pod videem fanouška svého klubu a máte +2.\n\n${shopLine}`,
  });
  if (t === "kviz-naramek") {
    const q = spec.quiz || {};
    return base("KVÍZ", {
      cta: "Napiš KVÍZ + svoje 3 písmena", ctaSub: "📩 Správné odpovědi ti hned pošlu do zpráv",
      publicReplies: ["Výsledek máš ve zprávách 📩", "Mrkni do DM, kolik máš správně 👀", "Poslal jsem ti odpovědi 📩"],
      follow: followStep("správné odpovědi"),
      reward: `Správně je: ${q.key ? q.key.split("").map((l, i) => `${i + 1}. ${l}`).join(", ") : "…"} 🧠\n\nMáš 3/3? Tady je kód −${q.pct || 20} % na offsidestore.cz: ${q.prizeCode || "KVIZ20"} 🎁\n\n${shopLine}`,
    });
  }
  if (t === "kasa") return base("HLAS", {
    trigger: "any", cta: "Napiš A, nebo B", ctaSub: "📩 Za hlas ti pošlu dopravu zdarma",
    publicReplies: ["Hlas započítán 🗳️ Mrkni do zpráv 📩", "Díky! Jak to dopadne, uvidíš v dalším dílu 👀", "Zapsáno 🗳️ Poslal jsem ti zprávu 📩"],
    follow: followStep("dárek za hlas"),
    reward: `Díky za hlas 🗳️ Jak to dopadne, uvidíš v dalším dílu.\n\n${shopLine}`,
  });
  if (t === "tribuna") return base("MÍSTO", {
    trigger: "any", cta: "Napiš barvu + nápis", ctaSub: "📩 Dostaneš místo na tribuně",
    publicReplies: ["Máš místo 🎟️ Mrkni do zpráv 📩", "Sedíš v dalším dílu 🏟️", "Místo je tvoje 🎟️ Poslal jsem ti zprávu"],
    follow: followStep("potvrzení místa"),
    reward: `Tvoje místo je zapsané 🏟️ Najdeš se v dalším dílu.\n\nChceš ten náramek i doopravdy? Poskládáš si ho tady: ${conf}${ship ? `\nKód na dopravu zdarma: ${ship}` : ""}`,
  });
  if (t === "soutez") return base("SOUTĚŽ", {
    cta: "Napiš SOUTĚŽ + označ kámoše", ctaSub: "📩 Potvrzení ti přijde do zpráv",
    publicReplies: ["Jsi ve hře 🎉 Mrkni do zpráv 📩", "Zapsáno 🍀 Označ ještě kámoše, ať máš víc šancí", "Držím palce 🍀 Poslal jsem ti zprávu"],
    follow: followStep("potvrzení účasti"),
    reward: `Jsi ve hře 🎉\n\nPodmínky: sleduješ @offsidestore.cz ✅ a pod videem označíš kámoše (každé označení = další los). Losujeme každou neděli ve 20:00 a výherci napíšu sem.\n\nSoutěž není sponzorována, podporována ani spravována Instagramem.`,
  });
  if (t === "tapeta") return base("TAPETA", {
    cta: "Napiš TAPETA", ctaSub: "📩 Tapetu tvého klubu ti pošlu do zpráv",
    publicReplies: ["Tapeta ti letí do zpráv 📩", "Mrkni do DM 📱", "Poslal jsem ti odkaz 📩 Jaký klub sis vybral?"],
    follow: followStep("tapety všech klubů"),
    reward: `Tady jsou tapety na mobil v barvách všech klubů 📱 Vyber si svoji: ${WALLPAPERS}\n\nA když chceš klub i na ruce: ${conf}${ship ? `\nKód na dopravu zdarma: ${ship}` : ""}`,
  });
  // every other post: the bracelet itself
  return base("NÁRAMEK", {
    cta: "Napiš NÁRAMEK", ctaSub: "📩 Odkaz + dopravu zdarma ti pošlu do zpráv",
    publicReplies: ["Mrkni do zpráv 📩", "Poslal jsem ti odkaz do DM 🧵", "Letí ti to do zpráv 📩"],
    follow: followStep("odkaz a dárek"),
    reward: shopLine,
  });
}

// one-time automations to set up in ManyChat once (independent of posts)
export const MC_GLOBAL = [
  { name: "Tapeta (hlavní magnet na sledující)", trigger: "Komentář s TAPETA pod JAKÝMKOLI příspěvkem + zpráva TAPETA do DM + odpověď na story s TAPETA", reward: `Odkaz na tapety: ${WALLPAPERS}` },
  { name: "Náramek", trigger: "Zpráva nebo komentář NÁRAMEK kdekoli", reward: `Odkaz na e-shop / konfigurátor + kód na dopravu zdarma` },
  { name: "Uvítání nového sledujícího", trigger: "Nový sledující (pokud to tvůj tarif umí) nebo první zpráva", reward: "Díky za follow 🏒 Každý den nový kvíz. Napiš TAPETA a pošlu ti tapetu tvého klubu." },
  { name: "Story odpověď", trigger: "Odpověď na story s klíčovým slovem (KVÍZ, KLUB, TAPETA)", reward: "Stejný tok jako u komentáře" },
];
