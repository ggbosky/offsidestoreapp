// The 8 hook families that stop the scroll (adapted from the "80 hooků ze zahraničí" carousel, jakubeoff, 12/2026)
// and rewritten for Czech hockey fans and hand-woven lace bracelets.
// Each family: what it does in the first second, the fill-in patterns and when to use it.
// Rule for every family: max. 6 words on screen, the first word is the subject, everything said must be true.
// `check: true` = a personal claim (story / authority). Use it only if it really happened.

export const HOOK_FAMILIES = {
  kontroverze: {
    name: "Kontroverzní", icon: "⚡", goal: "komentáře (lidi se chtějí ozvat)",
    why: "Postaví se proti běžnému názoru. Kdo souhlasí, dá like. Kdo nesouhlasí, napíše komentář. Obojí je dosah.",
    patterns: ["[TÉMA] není mrtvé. Jen ho lidi nechápou.", "[BĚŽNÁ RADA] je ta nejhorší rada v [NIKA].", "Nikdy, ale nikdy nedělej [BĚŽNÁ ČINNOST].",
      "Nemáš problém s [X]. Máš problém s [Y].", "Víc [ČINNOST] tvůj [PROBLÉM] nevyřeší.", "Zapomeň na [BĚŽNÝ CÍL]. Miř na [LEPŠÍ CÍL]."],
  },
  zvedavost: {
    name: "Zvědavost", icon: "👀", goal: "dosledování (otevřená smyčka)",
    why: "Otevře otázku, kterou divák musí dořešit. Odpověď přijde až v posledních vteřinách, takže dokouká.",
    patterns: ["Neříkej [BĚŽNÁ FRÁZE]. Říkej [LEPŠÍ FRÁZE].", "Má to důvod, proč [ÚSPĚŠNÍ] nikdy nedělají [ČINNOST].",
      "[VĚC], kterou ignoruješ, je důvod, proč se [PROBLÉM] opakuje.", "Každý [TOP HRÁČ] dělá nejdřív tuhle jednu věc.", "Co je pravidlo [NÁZEV]? Řeší [PROBLÉM]."],
  },
  pribeh: {
    name: "Příběhový", icon: "📖", goal: "sympatie a sledování", check: true,
    why: "Lidi zůstávají u lidí. Osobní chyba nebo zlom ve vteřině vytvoří vztah. Jen pravdivé příběhy.",
    patterns: ["Nejsem na to hrdý, ale [CHYBA].", "Myslel jsem, že už budu [CÍL].", "Málem jsem [VĚC] vzdal těsně předtím, než to začalo fungovat.",
      "Dělal jsem [ČINNOST] každý den po dobu [ČAS]. Tady je, co se stalo.", "Někdo mi řekl [KRITIKA]. Tady je, co jsem s tím udělal."],
  },
  nalepka: {
    name: "S nálepkou", icon: "🏷️", goal: "sdílení a označení (poznáš se / poznáš kámoše)",
    why: "Divák se v té větě pozná, nebo v ní pozná kámoše. Proto ho označí.",
    patterns: ["Jestli chceš [VÝSLEDEK], budeš muset [PROTISMĚRNÁ ČINNOST].", "Jestli [CHOVÁNÍ], jsi [NÁLEPKA].", "Jestli ti [SIGNÁL] zní povědomě, jsi [NÁLEPKA].",
      "Jestli pořád [ZVYK], tohle je tvoje znamení."],
  },
  "pro-tve-lidi": {
    name: "Pro tvé lidi", icon: "🫂", goal: "zacílení (přesně tvoje publikum se zastaví)",
    why: "Osloví jen fanoušky. Algoritmus pak video ukazuje dalším lidem se stejným zájmem.",
    patterns: ["Jestli víš, co znamená [POJEM Z NIKY], tohle je pro tebe.", "Znáš ten pocit, když [FRUSTRUJÍCÍ MOMENT]?", "Lidi z [NIKA], vy už znáte [SPOLEČNÁ BOLEST].",
      "Ve chvíli, kdy tvůj [X] selže, přesně tehdy tohle potřebuješ."],
  },
  framework: {
    name: "S frameworkem", icon: "🔢", goal: "uložení (seznam, ke kterému se vrátí)",
    why: "Číslo slíbí jasný konec a strukturu. Divák počítá body, dokouká a uloží si to.",
    patterns: ["O každém [TÉMA] rozhoduje [ČÍSLO] věcí.", "Moje [ČÍSLO]-kroková [METODA] na [VÝSLEDEK].", "Starý způsob vs. nový způsob, jak [ČINNOST].",
      "Každé [ROZHODNUTÍ] prožeň těmihle [ČÍSLO] otázkami.", "Jedno pravidlo pro [TÉMA]: [PRAVIDLO]."],
  },
  autorita: {
    name: "S autoritou", icon: "🎓", goal: "důvěra (proč poslouchat zrovna tebe)", check: true,
    why: "Ukáže zkušenost, kterou divák nemá. Musí být skutečná a ověřitelná, jinak důvěru zničí.",
    patterns: ["Po [ČAS] v [NIKA] je tohle jediná věc, kterou bych si nechal.", "Prostudoval jsem [X] [PŘÍKLADŮ]. Ty nejlepší mají společné [Y].",
      "Zeptal jsem se [EXPERT], jak [ČINNOST]. Odpověď: [PŘEKVAPENÍ].", "Tady je, co [TI NEJLEPŠÍ] vědí o [TÉMA] a ty ne."],
  },
  riziko: {
    name: "S rizikem", icon: "⚠️", goal: "dosledování (strach, že o něco přijde)",
    why: "Pojmenuje chybu, která diváka může stát něco, na čem mu záleží. Chce vědět, jestli ji nedělá taky.",
    patterns: ["Jsi jednu [CHYBU] od toho, abys přišel o [VÝSLEDEK].", "Nedělej [ROZHODNUTÍ], dokud neodpovíš na tyhle otázky.",
      "Tady je, jak úplně zničit svůj [VĚC].", "[VĚC], kterou jsi nikdy nezměnil, tě stojí [VÝSLEDEK].", "Ignoruj [SIGNÁL] a zaplatíš za to [CENA]."],
  },
};
export const FAMILY_IDS = Object.keys(HOOK_FAMILIES);

// what the reel "Udělal sis web přes AI?" (dyntr.ai, 101 likes / 334 comments in 2 days) does second by second.
// It is the blueprint of the "seznam" reel format.
export const LIST_BLUEPRINT = [
  ["0–1,5 s", "Otázka, která pojmenuje diváka („Udělal sis web přes AI?“) + obraz výsledku, který zná"],
  ["1,5–3 s", "Slib konkrétní věci („Dej tenhle seznam Claudovi“) + náhled seznamu, ať je vidět, že je dlouhý"],
  ["3–4 s", "Riziko: červený záblesk („než tě někdo hackne“), důvod se dívat dál"],
  ["4–36 s", "20 bodů po ~1,6 s: velké číslo „01 z 20“, karta stav ✗ → ✓, titulek slovo po slově se zvýrazněným klíčovým slovem"],
  ["36–40 s", "Shrnutí: kontrolní seznam se odškrtává (pocit, že to celé dostaneš)"],
  ["40–45 s", "CTA: pole komentáře, do kterého se píše klíčové slovo, obří slovo, náhled zprávy „Tady máš celý seznam“"],
];

// ready hockey hooks per family (screen ≤ 6 words, *word* = accent). Used by the hook bank and the AI prompt as examples.
export const FAMILY_EXAMPLES = {
  kontroverze: [["NÁRAMEK NENÍ *DOPLNĚK*. JE TO DRES.", "Náramek není doplněk. Je to dres, který nosíš každý den."],
    ["FANDIT JEN NA ZIMÁKU *NESTAČÍ*", "Fandit jen na zimáku nestačí."], ["ŠÁLA NA ZIMÁK? *PŘEŽITEK*.", "Šála na zimák? Přežitek. Klub nosíš na ruce."]],
  zvedavost: [["PROČ TO SPLÉTÁME Z *TKANIČEK*?", "Proč náramky splétáme právě z tkaniček od bruslí?"],
    ["TOHLE MÁ KAŽDÝ *SKUTEČNÝ* FANDA", "Tohle má každý skutečný fanda. Víš co?"], ["JEDNA VĚC, KTEROU NA *ZIMÁKU* PŘEHLÍŽÍŠ", "Jedna věc, kterou na zimáku přehlížíš."]],
  pribeh: [["MYSLEL JSEM, ŽE TO *NIKDO* NECHCE", "Myslel jsem, že náramek z tkaničky nikdo nechce."],
    ["MŮJ PRVNÍ NÁRAMEK BYL *KATASTROFA*", "Můj první náramek byl katastrofa. Tady je proč."]],
  nalepka: [["JESTLI ŘVEŠ NA *ROZHODČÍHO*… 😅", "Jestli řveš na rozhodčího i v telce, tohle je pro tebe."],
    ["JESTLI MÁŠ ŠŤASTNÉ *PONOŽKY*…", "Jestli máš na zápas šťastné ponožky, jsi jeden z nás."]],
  "pro-tve-lidi": [["JESTLI VÍŠ, CO JE *OFFSIDE*…", "Jestli víš, co je offside, tohle je pro tebe."],
    ["ZNÁŠ TEN POCIT PO *PRODLOUŽENÍ*?", "Znáš ten pocit, když vaši prohrají v prodloužení?"], ["FANOUŠCI EXTRALIGY, *TOHLE* ZNÁTE", "Fanoušci extraligy, tohle znáte."]],
  framework: [["3 VĚCI, PODLE KTERÝCH POZNÁŠ *RUČNÍ PRÁCI*", "Tři věci, podle kterých poznáš ruční práci."],
    ["SEZNAM NA *ZIMÁK*. 10 BODŮ.", "Než vyrazíš na zimák, projdi tenhle seznam."], ["STARÝ VS. NOVÝ *FANDA*", "Starý fanda versus nový fanda. Který jsi ty?"]],
  autorita: [["SPLÉTÁM NÁRAMKY. TOHLE JSEM SE *NAUČIL*.", "Splétám náramky z tkaniček. Tohle jsem se naučil."],
    ["CO VÍ HRÁČI O *TKANIČKÁCH*", "Tady je, co hráči vědí o tkaničkách a ty ne."]],
  riziko: [["TAKHLE SI *ZNIČÍŠ* NÁRAMEK", "Takhle si zničíš náramek. Nedělej to."],
    ["NEKUPUJ DÁREK, DOKUD *NEVÍŠ* TOHLE", "Nekupuj hokejistovi dárek, dokud nevíš tohle."], ["JEDNA CHYBA A JE *PO ZÁPASE*", "Jedna chyba a je po zápase."]],
};
