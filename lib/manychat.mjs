// ManyChat (Instagram comment → DM automation) for every post.
// Pattern used everywhere: viewer comments a KEYWORD → ManyChat replies publicly (so the thread grows)
// → DM asks to follow (button) → DM delivers the reward. Works whenever someone comments, not only on day one.
// Built with the marketing skills in .claude/skills: lead-magnets (reward = instant, specific, useful),
// marketing-psychology (reciprocity, curiosity gap, identity "tvůj klub", commitment via the follow button),
// referrals (tag a friend), social (comment-first CTAs, no AI tells, no em dashes).

const SHOP = "https://offsidestore.cz";
export const WALLPAPERS = "https://ggbosky.github.io/offsidestoreapp/tapety/";
export const PREVIEW = "https://ggbosky.github.io/offsidestoreapp/nahled/";

const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
const strip = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "");

// the follow step: ManyChat can ask for a follow with a button before it sends the reward
const followStep = (what) => ({
  text: `Pošlu ti ${what} hned 👇 Jen mě nejdřív sleduj, ať ti neuteče další 🏒`,
  button: "Sleduju ✅",
});

// ManyChat (Instagram) allows max. 1000 characters in one text block: longer rewards are sent as several messages in a row
export const MC_MAX = 1000;
export function splitMessage(text, max = MC_MAX - 40) {
  const out = []; let cur = "";
  for (const line of String(text).split("\n")) {
    const next = cur ? cur + "\n" + line : line;
    if ([...next].length > max && cur) { out.push(cur.trim()); cur = line; } else cur = next;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
export function manychat(spec, catalog = []) {
  const m = manychatRaw(spec, catalog);
  return { ...m, rewardParts: splitMessage(m.reward) };
}
function manychatRaw(spec, catalog = []) {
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
  // short episode: every comment = a vote → DM with the story's real product (UTM link for this episode / hook variant). No promise we can't keep.
  if (t === "epizoda") { const pr = spec.ep?.product, link = spec.ep?.links?.dm || pr?.url || conf;
    return base("HLAS", {
      trigger: "any", cta: "Napiš A, nebo B", ctaSub: ship ? "📩 Za hlas ti pošlu dopravu zdarma" : "📩 Hlas započítán, odpověď ti přijde do zpráv",
      publicReplies: ["Hlas započítán 🗳️ Mrkni do zpráv 📩", "Díky! Jak to dopadne, uvidíš v dalším dílu 👀", "Zapsáno 🗳️"],
      follow: followStep("další díl"),
      reward: `Díky za hlas 🗳️ Jak to dopadne, uvidíš v dalším dílu.\n\n🧵 ${pr ? (pr.type === "konfigurator" ? "Náramek s vlastním nápisem" : pr.name) + `: ${link}` : link}${ship ? `\nKód na dopravu zdarma: ${ship}` : ""}`,
    }); }
  // numbered-list reel: the comment unlocks the whole list (the promise of the video) + the relevant next step
  if (t === "seznam") { const L = spec.list || {}, kw = L.keyword || "SEZNAM";
    const extra = L.topic === "fanda" ? `Tapeta tvého klubu na mobil: ${WALLPAPERS}\n\n${shopLine}` : L.topic === "darek" ? `Nápis si vyzkoušej tady: ${PREVIEW}\n\n${shopLine}` : shopLine;
    return base(kw, {
      cta: `Napiš ${kw}`, ctaSub: L.more ? `📩 Všech ${L.rows.length} bodů ti hned pošlu do zpráv` : "📩 Celý seznam ti hned pošlu do zpráv",
      publicReplies: ["Seznam ti letí do zpráv 📋", "Mrkni do DM 📩 Který bod jsi nevěděl?", "Poslal jsem ti ho 📩 Označ kámoše, ať ho má taky"],
      follow: followStep(L.more ? `kompletní seznam (${L.rows.length} bodů)` : "celý seznam"),
      reward: `${L.dm || "Tady máš celý seznam 📋"}\n\n${(L.rows || []).map(([a, b], i) => `${String(i + 1).padStart(2, "0")} ${a}: ${b}`).join("\n")}\n\n${extra}`,
    }); }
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
  if (t === "kdyby") return base("TIP", {
    trigger: "any", cta: "Napiš A, B, C nebo D", ctaSub: "📩 Za tip ti pošlu dárek do zpráv",
    publicReplies: ["Dobrá volba 😂 Mrkni do zpráv 📩", "S tímhle se tu někdo pohádá 😏 Poslal jsem ti zprávu", "Zapsáno 📝 Mrkni do DM 📩"],
    follow: followStep("dárek za tip"),
    reward: `Díky za tip 😂 Nejlepší komentáře ukážu v dalším videu.\n\nDárek: ${ship ? `doprava zdarma s kódem ${ship}` : "doprava zdarma (kód doplň v ManyChatu)"} na náramek tvého klubu: ${conf}`,
  });
  if (t === "priznej") return base("PŘIZNÁNÍ", {
    trigger: "any", cta: "Napiš číslo 0–4", ctaSub: "📩 Za přiznání ti pošlu dárek do zpráv",
    publicReplies: ["Upřímnost se cení 🫡 Mrkni do zpráv 📩", "Tak to jsi skutečný fanda 😅 Poslal jsem ti zprávu", "😂 Mrkni do DM 📩"],
    follow: followStep("dárek za přiznání"),
    reward: `Upřímnost se cení 🫡\n\n${shopLine}`,
  });
  if (t === "trefa") return base("GÓL", {
    cta: "Napiš GÓL", ctaSub: "📩 Gólová odměna ti přijde do zpráv",
    publicReplies: ["Vydržel jsi 💪 Mrkni do zpráv 📩", "GÓÓÓL 🥅 Odměna ti letí do DM", "Poslal jsem ti to do zpráv 🔥"],
    follow: followStep("gólovou odměnu"),
    reward: `Vydržel jsi až do konce, to se cení 🥅🔥\n\nTady je tvoje gólová odměna: ${ship ? `doprava zdarma s kódem ${ship}` : "doprava zdarma (kód doplň v ManyChatu)"} na náramek tvého klubu nebo s vlastním nápisem: ${conf}`,
  });
  if (t === "nahled") return base("NÁHLED", {
    cta: "Napiš NÁHLED + jméno", ctaSub: "📩 Náhled s tvým jménem ti pošlu do zpráv",
    publicReplies: ["Náhled ti letí do zpráv 📩", "Mrkni do DM, vypadá to dobře 👀", "Poslal jsem ti ho 📩 Komu ho dáš?"],
    follow: followStep("náhled tvého náramku"),
    reward: `Tady je tvůj náramek 👀 Napiš tam jméno, vyber barvy klubu a hned ho uvidíš: ${PREVIEW}\n\nLíbí? Jedním klikem ho objednáš: ${conf}${ship ? `\nKód na dopravu zdarma: ${ship}` : ""}`,
    setup: `Chceš, aby v náhledu bylo jméno rovnou vyplněné? V ManyChatu ulož text komentáře do pole (např. „jmeno“) a odkaz pošli jako ${PREVIEW}?t={{jmeno}}. Stránka si slovo NÁHLED sama umaže.`,
  });
  if (t === "los") return base("LOS", {
    cta: "Napiš LOS", ctaSub: "📩 Stírací los ti hned přijde do zpráv",
    publicReplies: ["Los ti letí do zpráv 🎟️", "Stírej 🍀 Mrkni do DM", "Poslal jsem ti los 📩 Kolik jsi vyhrál?"],
    follow: followStep("stírací los"),
    reward: `🎟️ Stírám… stírám…\n\n🎉 Vyhrál jsi −[X] %! Tvůj kód: [KÓD]\nPlatí na celý offsidestore.cz, i na vlastní nápis: ${conf}\n\nKód má omezenou platnost, tak ho neodkládej ⏳`,
    setup: `Krok 4 v ManyChatu = blok „Randomizer“ se 3 větvemi, každá pošle zprávu výš s vlastním [X] a [KÓD]:\n• 60 % → −10 % · kód např. LOS10\n• 30 % → −15 % · kód např. LOS15\n• 10 % → −25 % · kód např. LOS25\nKódy založ v e-shopu s datem konce platnosti (třeba neděle) a každý týden je obměň. Ve videu ani v popisku kódy nikdy nejsou.`,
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
  { name: "Náhled se jménem", trigger: "Komentář nebo zpráva NÁHLED kdekoli", reward: `Odkaz na živý náhled: ${PREVIEW} + odkaz na objednání` },
  { name: "Stírací los", trigger: "Komentář nebo zpráva LOS kdekoli", reward: "Randomizer: −10 / −15 / −25 % (kódy s platností do neděle)" },
  { name: "Náramek", trigger: "Zpráva nebo komentář NÁRAMEK kdekoli", reward: `Odkaz na e-shop / konfigurátor + kód na dopravu zdarma` },
  { name: "Uvítání nového sledujícího", trigger: "Nový sledující (pokud to tvůj tarif umí) nebo první zpráva", reward: "Díky za follow 🏒 Každý den nový kvíz. Napiš TAPETA a pošlu ti tapetu tvého klubu." },
  { name: "Story odpověď", trigger: "Odpověď na story s klíčovým slovem (KVÍZ, KLUB, TAPETA)", reward: "Stejný tok jako u komentáře" },
];
