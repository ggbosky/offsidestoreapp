// GENERATED from data/hooks.json by tools/gen-hooks.mjs — do not edit by hand, run: npm run hooks
export default {
 "$comment": "Katalog hooků pro krátké epizody. Téma = série příběhu (STORY_SERIES). text = v obraze (max 8 slov, *slovo* = červeně), say = mluvené (max ~2 s), visual = co je vidět v prvních 20 snímcích, product = jaký skutečný produkt z katalogu příběh nese. Schéma: data/hooks.schema.json. Kontrola: npm test.",
 "version": 2,
 "themes": {
  "hc-offside": {
   "name": "HC Offside od nuly",
   "series": "hc-offside",
   "product": "konfigurator"
  },
  "prestup": {
   "name": "Koho podepsat?",
   "series": "prestup",
   "product": "konfigurator"
  },
  "ztraceny": {
   "name": "Ztracený náramek",
   "series": "ztraceny",
   "product": "konfigurator"
  },
  "pepa": {
   "name": "Šťastný náramek dědy Pepy",
   "series": "pepa",
   "product": "konfigurator"
  },
  "derby": {
   "name": "Derby: sázka o náramek",
   "series": "derby",
   "product": "naramek"
  },
  "dilna": {
   "name": "Offík v dílně",
   "series": "dilna",
   "product": "konfigurator"
  },
  "zlaty": {
   "name": "Zápas o zlatý náramek",
   "series": "zlaty",
   "product": "naramek"
  },
  "od-nuly": {
   "name": "Od nuly",
   "series": "od-nuly",
   "product": "konfigurator"
  }
 },
 "hooks": [
  {
   "id": "hc-offside-01",
   "theme": "hc-offside",
   "formula": "absurdni-cena",
   "text": "KOUPIL JSEM ZIMÁK ZA *KORUNU*",
   "say": "Koupil jsem zimák za korunu.",
   "visual": "Zimák zvenku, Offík drží minci, červené slovo KORUNU naskočí v 1. snímku",
   "product": "konfigurator"
  },
  {
   "id": "hc-offside-02",
   "theme": "hc-offside",
   "formula": "problem-hned",
   "text": "MÁM ZIMÁK. A STŘECHOU *PRŠÍ*",
   "say": "Mám zimák a střechou prší.",
   "visual": "Kaluž na ledě, kapky, kýbl, Offík s deštníkem",
   "product": "konfigurator"
  },
  {
   "id": "hc-offside-03",
   "theme": "hc-offside",
   "formula": "otazka-pro-divaka",
   "text": "POSTAVÍŠ SE MNOU *TÝM*?",
   "say": "Postavíš se mnou tým?",
   "visual": "Prázdná šatna, jeden dres na věšáku, náramek uprostřed",
   "product": "konfigurator"
  },
  {
   "id": "hc-offside-04",
   "theme": "hc-offside",
   "formula": "konkretni-cislo",
   "text": "TÝM BEZ *KORUNY*. JDE TO?",
   "say": "Tým bez koruny. Jde to?",
   "visual": "Prázdná tribuna, velká nula, náramek na zábradlí",
   "product": "konfigurator"
  },
  {
   "id": "hc-offside-05",
   "theme": "hc-offside",
   "formula": "postava",
   "text": "V BRÁNĚ CHYTÁ *DĚDA* S LOPATOU",
   "say": "V bráně chytá děda s lopatou.",
   "visual": "Děda Pepa v kulichu v brance, lopata místo hokejky",
   "product": "konfigurator"
  },
  {
   "id": "hc-offside-06",
   "theme": "hc-offside",
   "formula": "ty-rozhodujes",
   "text": "TY ROZHODUJEŠ, CO *KOUPÍME*",
   "say": "Ty rozhoduješ, co koupíme.",
   "visual": "Dvě karty A a B se otočí, náramek mezi nimi",
   "product": "konfigurator"
  },
  {
   "id": "hc-offside-07",
   "theme": "hc-offside",
   "formula": "tajemstvi",
   "text": "PROČ STÁL ZIMÁK *KORUNU*?",
   "say": "Proč stál zimák jen korunu?",
   "visual": "Cedule NA PRODEJ 1 KČ, Offík se škrábe na hlavě",
   "product": "konfigurator"
  },
  {
   "id": "hc-offside-08",
   "theme": "hc-offside",
   "formula": "problem-hned",
   "text": "ROLBA NEJEDE. *TLAČÍME* JI.",
   "say": "Rolba nejede. Tlačíme ji.",
   "visual": "Celý tým tlačí rolbu po ledě",
   "product": "konfigurator"
  },
  {
   "id": "hc-offside-09",
   "theme": "hc-offside",
   "formula": "plan",
   "text": "TÝM ZAPLATÍ *NÁRAMKY* Z TKANIČEK",
   "say": "Tým zaplatí náramky z tkaniček.",
   "visual": "Detail náramku z tkaničky, ruce ho utahují",
   "product": "konfigurator"
  },
  {
   "id": "hc-offside-10",
   "theme": "hc-offside",
   "formula": "zvrat-predem",
   "text": "PAK ZAZVONIL *TELEFON*",
   "say": "A pak zazvonil telefon.",
   "visual": "Zvonící telefon na mantinelu, Offík ztuhne",
   "product": "konfigurator"
  },
  {
   "id": "hc-offside-11",
   "theme": "hc-offside",
   "formula": "otazka-pro-divaka",
   "text": "STŘECHA, NEBO *DRESY*?",
   "say": "Střecha, nebo dresy?",
   "visual": "Díra ve střeše vlevo, hromada dresů vpravo",
   "product": "konfigurator"
  },
  {
   "id": "hc-offside-12",
   "theme": "hc-offside",
   "formula": "konflikt",
   "text": "SOUSEDNÍ KLUB NÁS *VYSMÁL*",
   "say": "Sousední klub se nám vysmál.",
   "visual": "Soupeř ukazuje prstem na rozbitý zimák",
   "product": "konfigurator"
  },
  {
   "id": "prestup-01",
   "theme": "prestup",
   "formula": "tajemstvi",
   "text": "JEDEN Z NICH *LŽE*",
   "say": "Jeden z nich lže.",
   "visual": "Dva hráči vedle sebe, otazník nad jedním",
   "product": "konfigurator"
  },
  {
   "id": "prestup-02",
   "theme": "prestup",
   "formula": "ty-rozhodujes",
   "text": "KOHO PODEPÍŠEME? *TY* VYBEREŠ",
   "say": "Koho podepíšeme? Vybereš ty.",
   "visual": "Smlouva a pero na stole, náramek jako těžítko",
   "product": "konfigurator"
  },
  {
   "id": "prestup-03",
   "theme": "prestup",
   "formula": "konkretni-cislo",
   "text": "DVA HRÁČI. *JEDNA* SMLOUVA.",
   "say": "Dva hráči. Jedna smlouva.",
   "visual": "Jedna smlouva, dvě ruce po ní sahají",
   "product": "konfigurator"
  },
  {
   "id": "prestup-04",
   "theme": "prestup",
   "formula": "tajemstvi",
   "text": "CO TAJÍ *KOUZELNÍK*?",
   "say": "Co tají Kouzelník?",
   "visual": "Hráč s kloboukem kouzelníka, puk mizí",
   "product": "konfigurator"
  },
  {
   "id": "prestup-05",
   "theme": "prestup",
   "formula": "problem-hned",
   "text": "ZMIZELA *SMLOUVA*",
   "say": "Z kanceláře zmizela smlouva.",
   "visual": "Prázdný stůl, otevřené šuplíky, Offík v šoku",
   "product": "konfigurator"
  },
  {
   "id": "prestup-06",
   "theme": "prestup",
   "formula": "otazka-pro-divaka",
   "text": "VZAL BYS *PROFESORA*?",
   "say": "Vzal bys Profesora?",
   "visual": "Hráč s brýlemi čte taktiku jako knihu",
   "product": "konfigurator"
  },
  {
   "id": "prestup-07",
   "theme": "prestup",
   "formula": "konflikt",
   "text": "OBA CHTĚJÍ *STEJNÝ* DRES",
   "say": "Oba chtějí stejný dres.",
   "visual": "Jeden dres, dva hráči ho přetahují",
   "product": "konfigurator"
  },
  {
   "id": "prestup-08",
   "theme": "prestup",
   "formula": "postava",
   "text": "MANAŽER BEZ *ROZPOČTU*",
   "say": "Jsem manažer bez rozpočtu.",
   "visual": "Offík obrací prázdnou peněženku",
   "product": "konfigurator"
  },
  {
   "id": "prestup-09",
   "theme": "prestup",
   "formula": "zvrat-predem",
   "text": "PODEPSAL BYS HO? *POČKEJ*.",
   "say": "Podepsal bys ho? Počkej.",
   "visual": "Pero těsně nad smlouvou, ruka se zastaví",
   "product": "konfigurator"
  },
  {
   "id": "prestup-10",
   "theme": "prestup",
   "formula": "konkretni-cislo",
   "text": "*24 HODIN* NA ROZHODNUTÍ",
   "say": "Máme dvacet čtyři hodin.",
   "visual": "Velké hodiny nad kanceláří, ručička běží",
   "product": "konfigurator"
  },
  {
   "id": "prestup-11",
   "theme": "prestup",
   "formula": "tajemstvi",
   "text": "KDO BYL V *KANCELÁŘI*?",
   "say": "Kdo byl v noci v kanceláři?",
   "visual": "Pootevřené dveře, stopy bruslí na koberci",
   "product": "konfigurator"
  },
  {
   "id": "prestup-12",
   "theme": "prestup",
   "formula": "ty-rozhodujes",
   "text": "ÁČKO, NEBO *BÉČKO*? PODPIS.",
   "say": "Áčko, nebo béčko?",
   "visual": "Karty A a B, mezi nimi smlouva",
   "product": "konfigurator"
  },
  {
   "id": "ztraceny-01",
   "theme": "ztraceny",
   "formula": "problem-hned",
   "text": "ZTRATIL ŠŤASTNÝ *NÁRAMEK*",
   "say": "Kuba ztratil šťastný náramek.",
   "visual": "Prázdné zápěstí, Kuba drží hlavu, tribuna za ním",
   "product": "konfigurator"
  },
  {
   "id": "ztraceny-02",
   "theme": "ztraceny",
   "formula": "konkretni-cislo",
   "text": "*HODINA* DO DERBY. NÁRAMEK NIKDE.",
   "say": "Hodina do derby. Náramek nikde.",
   "visual": "Hodiny nad ledem, prázdné zápěstí",
   "product": "konfigurator"
  },
  {
   "id": "ztraceny-03",
   "theme": "ztraceny",
   "formula": "otazka-pro-divaka",
   "text": "KDE BYS HLEDAL *TY*?",
   "say": "Kde bys hledal ty?",
   "visual": "Mapa zimáku se třemi křížky",
   "product": "konfigurator"
  },
  {
   "id": "ztraceny-04",
   "theme": "ztraceny",
   "formula": "tajemstvi",
   "text": "KDO MÁ KUBŮV *NÁRAMEK*?",
   "say": "Kdo má Kubův náramek?",
   "visual": "Tribuna plná fanoušků, lupa jede po řadách",
   "product": "konfigurator"
  },
  {
   "id": "ztraceny-05",
   "theme": "ztraceny",
   "formula": "zvrat-predem",
   "text": "LESKLO SE TO NA *LEDĚ*",
   "say": "Na ledě se něco lesklo.",
   "visual": "Záblesk uprostřed ledu, Offík běží",
   "product": "konfigurator"
  },
  {
   "id": "ztraceny-06",
   "theme": "ztraceny",
   "formula": "postava",
   "text": "BEZ NĚJ KUBA *NEFANDÍ*",
   "say": "Bez náramku Kuba nefandí.",
   "visual": "Kuba sedí zády k ledu, šála přes hlavu",
   "product": "konfigurator"
  },
  {
   "id": "ztraceny-07",
   "theme": "ztraceny",
   "formula": "konflikt",
   "text": "MÁ HO FANOUŠEK *HOSTÍ*?",
   "say": "Má ho fanoušek hostí?",
   "visual": "Fanoušek v cizích barvách, na ruce stejný náramek",
   "product": "konfigurator"
  },
  {
   "id": "ztraceny-08",
   "theme": "ztraceny",
   "formula": "problem-hned",
   "text": "ŠATNA PROHLEDANÁ. *NIC*.",
   "say": "Šatna prohledaná. Nic.",
   "visual": "Baterka svítí do skříněk, jen ponožka",
   "product": "konfigurator"
  },
  {
   "id": "ztraceny-09",
   "theme": "ztraceny",
   "formula": "otazka-pro-divaka",
   "text": "ZEPTAT SE, NEBO *VYMĚNIT*?",
   "say": "Zeptat se, nebo vyměnit?",
   "visual": "Dvě cesty: bublina se slovy a podané ruce",
   "product": "konfigurator"
  },
  {
   "id": "ztraceny-10",
   "theme": "ztraceny",
   "formula": "konkretni-cislo",
   "text": "*5 MINUT* DO BULY",
   "say": "Pět minut do buly.",
   "visual": "Rozhodčí s pukem, odpočet na kostce",
   "product": "konfigurator"
  },
  {
   "id": "ztraceny-11",
   "theme": "ztraceny",
   "formula": "postava",
   "text": "ROLBAŘ SE SMÁL *DESET MINUT*",
   "say": "Rolbař se smál deset minut.",
   "visual": "Rolbař se drží za břicho, v ruce puk",
   "product": "konfigurator"
  },
  {
   "id": "ztraceny-12",
   "theme": "ztraceny",
   "formula": "tajemstvi",
   "text": "TEN NÁRAMEK MÁ *JMÉNO*",
   "say": "Ten náramek má jméno.",
   "visual": "Detail písmen KUBA na tkaničce",
   "product": "konfigurator"
  },
  {
   "id": "pepa-01",
   "theme": "pepa",
   "formula": "konkretni-cislo",
   "text": "DĚDOVI NEDALI GÓL *10 ZÁPASŮ*",
   "say": "Dědovi nedali gól deset zápasů.",
   "visual": "Děda Pepa v brance, náramek na lapačce",
   "product": "konfigurator"
  },
  {
   "id": "pepa-02",
   "theme": "pepa",
   "formula": "tajemstvi",
   "text": "PRÝ ZA TO MŮŽE *NÁRAMEK*",
   "say": "Prý za to může náramek.",
   "visual": "Detail náramku PEPA, záře kolem",
   "product": "konfigurator"
  },
  {
   "id": "pepa-03",
   "theme": "pepa",
   "formula": "problem-hned",
   "text": "DĚDŮV NÁRAMEK *ZMIZEL*",
   "say": "Dědův náramek zmizel.",
   "visual": "Otevřená skříňka v šatně, prázdný háček",
   "product": "konfigurator"
  },
  {
   "id": "pepa-04",
   "theme": "pepa",
   "formula": "otazka-pro-divaka",
   "text": "ŘEKNEŠ MU *PRAVDU*?",
   "say": "Řekneš mu pravdu?",
   "visual": "Děda si utahuje náramek, Offík se nervózně dívá",
   "product": "konfigurator"
  },
  {
   "id": "pepa-05",
   "theme": "pepa",
   "formula": "postava",
   "text": "BRANKÁŘ V *KULICHU*",
   "say": "Brankář v kulichu.",
   "visual": "Děda Pepa v kulichu chytá puk",
   "product": "konfigurator"
  },
  {
   "id": "pepa-06",
   "theme": "pepa",
   "formula": "konflikt",
   "text": "SOUPEŘI CHTĚJÍ JEHO *NÁRAMEK*",
   "say": "Soupeři chtějí jeho náramek.",
   "visual": "Dva soupeři se plíží k brance",
   "product": "konfigurator"
  },
  {
   "id": "pepa-07",
   "theme": "pepa",
   "formula": "zvrat-predem",
   "text": "MÁ NA RUCE *KOPII*",
   "say": "Má na ruce kopii.",
   "visual": "Dva stejné náramky vedle sebe",
   "product": "konfigurator"
  },
  {
   "id": "pepa-08",
   "theme": "pepa",
   "formula": "konkretni-cislo",
   "text": "FINÁLE. *NÁJEZDY*. DĚDA V BRÁNĚ.",
   "say": "Finále. Nájezdy. Děda v bráně.",
   "visual": "Hráč se rozjíždí, děda v brance",
   "product": "konfigurator"
  },
  {
   "id": "pepa-09",
   "theme": "pepa",
   "formula": "tajemstvi",
   "text": "KDO BYL V NOCI *V ŠATNĚ*?",
   "say": "Kdo byl v noci v šatně?",
   "visual": "Tmavá šatna, stín u skříněk",
   "product": "konfigurator"
  },
  {
   "id": "pepa-10",
   "theme": "pepa",
   "formula": "postava",
   "text": "DĚDA: BEZ NĚJ *NECHYTÍM*",
   "say": "Děda: Bez něj nechytím.",
   "visual": "Děda drží prázdné zápěstí",
   "product": "konfigurator"
  },
  {
   "id": "pepa-11",
   "theme": "pepa",
   "formula": "otazka-pro-divaka",
   "text": "VĚŘÍŠ NA *ŠŤASTNÉ* VĚCI?",
   "say": "Věříš na šťastné věci?",
   "visual": "Náramek na lapačce, hvězdičky kolem",
   "product": "konfigurator"
  },
  {
   "id": "pepa-12",
   "theme": "pepa",
   "formula": "plan",
   "text": "OFFÍK PLETE *KOPII* DO RÁNA",
   "say": "Offík plete kopii do rána.",
   "visual": "Ruce pletou tkaničku, hodiny ukazují 3:00",
   "product": "konfigurator"
  },
  {
   "id": "derby-01",
   "theme": "derby",
   "formula": "konflikt",
   "text": "KDO PROHRAJE, NOSÍ *SOUPEŘE*",
   "say": "Kdo prohraje, nosí soupeře.",
   "visual": "Dva fanoušci si podávají ruce, dva náramky",
   "product": "naramek"
  },
  {
   "id": "derby-02",
   "theme": "derby",
   "formula": "konkretni-cislo",
   "text": "SÁZKA: *TÝDEN* V CIZÍCH BARVÁCH",
   "say": "Sázka: týden v cizích barvách.",
   "visual": "Kalendář se sedmi křížky, cizí náramek",
   "product": "naramek"
  },
  {
   "id": "derby-03",
   "theme": "derby",
   "formula": "postava",
   "text": "SOUSEDI. *20 LET* SE HÁDAJÍ.",
   "say": "Sousedi. Dvacet let se hádají.",
   "visual": "Dva ploty, dvě vlajky různých barev",
   "product": "naramek"
  },
  {
   "id": "derby-04",
   "theme": "derby",
   "formula": "otazka-pro-divaka",
   "text": "VSADIL BY SES *TAKHLE*?",
   "say": "Vsadil by ses takhle?",
   "visual": "Podané ruce, nad nimi náramek soupeře",
   "product": "naramek"
  },
  {
   "id": "derby-05",
   "theme": "derby",
   "formula": "zvrat-predem",
   "text": "VYROVNÁNO V *POSLEDNÍ* VTEŘINĚ",
   "say": "Vyrovnáno v poslední vteřině.",
   "visual": "Ukazatel 0:01, puk v síti",
   "product": "naramek"
  },
  {
   "id": "derby-06",
   "theme": "derby",
   "formula": "konkretni-cislo",
   "text": "ROZHODNE *JEDNA* STŘELA",
   "say": "Rozhodne jediná střela.",
   "visual": "Puk na modré čáře, brankář se krčí",
   "product": "naramek"
  },
  {
   "id": "derby-07",
   "theme": "derby",
   "formula": "konflikt",
   "text": "MAREK UŽ *OKUSUJE* ŠÁLU",
   "say": "Marek už okusuje šálu.",
   "visual": "Fanoušek kouše šálu na tribuně",
   "product": "naramek"
  },
  {
   "id": "derby-08",
   "theme": "derby",
   "formula": "otazka-pro-divaka",
   "text": "KDO PROMĚNÍ? *TIPNI* SI.",
   "say": "Kdo promění? Tipni si.",
   "visual": "Dva hráči, každý s jedním puk na hokejce",
   "product": "naramek"
  },
  {
   "id": "derby-09",
   "theme": "derby",
   "formula": "problem-hned",
   "text": "PROHRÁL SÁZKU. TEĎ *TRPÍ*.",
   "say": "Prohrál sázku. Teď trpí.",
   "visual": "Fanoušek s cizím náramkem, kyselý obličej",
   "product": "naramek"
  },
  {
   "id": "derby-10",
   "theme": "derby",
   "formula": "tajemstvi",
   "text": "TONDA MÁ *TAJNÝ* PLÁN",
   "say": "Tonda má tajný plán.",
   "visual": "Fanoušek si něco šeptá, schovává ruku",
   "product": "naramek"
  },
  {
   "id": "derby-11",
   "theme": "derby",
   "formula": "konflikt",
   "text": "DERBY. SÁZKA. *ŽÁDNÁ* SLITOVÁNÍ.",
   "say": "Derby. Sázka. Žádné slitování.",
   "visual": "Dvě tribuny proti sobě, bubny",
   "product": "naramek"
  },
  {
   "id": "derby-12",
   "theme": "derby",
   "formula": "otazka-pro-divaka",
   "text": "S KÝM BY SES *VSADIL*?",
   "say": "S kým by ses vsadil ty?",
   "visual": "Prázdné místo vedle fanouška, otazník",
   "product": "naramek"
  },
  {
   "id": "dilna-01",
   "theme": "dilna",
   "formula": "problem-hned",
   "text": "UPLETL JSEM *KAPITÁM*",
   "say": "Upletl jsem kapitám.",
   "visual": "Náramek s překlepem KAPITÁM, Offík se chytá za hlavu",
   "product": "konfigurator"
  },
  {
   "id": "dilna-02",
   "theme": "dilna",
   "formula": "konkretni-cislo",
   "text": "TURNAJ V PÁTEK. *NEMÁM* TKANIČKY.",
   "say": "Turnaj v pátek. Nemám tkaničky.",
   "visual": "Kalendář s pátkem, prázdná krabice od tkaniček",
   "product": "konfigurator"
  },
  {
   "id": "dilna-03",
   "theme": "dilna",
   "formula": "problem-hned",
   "text": "DOŠLY *TKANIČKY*",
   "say": "A došly tkaničky.",
   "visual": "Prázdná krabice od tkaniček, Offík ji obrací",
   "product": "konfigurator"
  },
  {
   "id": "dilna-04",
   "theme": "dilna",
   "formula": "plan",
   "text": "TKANIČKY Z BRUSLÍ *TÝMU*",
   "say": "Půjčím si tkaničky týmu.",
   "visual": "Řada bruslí bez tkaniček",
   "product": "konfigurator"
  },
  {
   "id": "dilna-05",
   "theme": "dilna",
   "formula": "otazka-pro-divaka",
   "text": "CO BYS NECHAL *NAPSAT*?",
   "say": "Co bys nechal napsat?",
   "visual": "Prázdná písmenka vedle tkaničky",
   "product": "konfigurator"
  },
  {
   "id": "dilna-06",
   "theme": "dilna",
   "formula": "postava",
   "text": "ZAKÁZKA: NÁPIS *BABIČKA*",
   "say": "Zakázka: nápis babička.",
   "visual": "Písmena BABIČKA se řadí na tkaničku",
   "product": "konfigurator"
  },
  {
   "id": "dilna-07",
   "theme": "dilna",
   "formula": "zvrat-predem",
   "text": "KLEPE *TRENÉR*. PROBLÉM.",
   "say": "Klepe trenér. Problém.",
   "visual": "Dveře dílny, stín trenéra s píšťalkou",
   "product": "konfigurator"
  },
  {
   "id": "dilna-08",
   "theme": "dilna",
   "formula": "tajemstvi",
   "text": "ŽÁDNÝ STROJ. JEN *RUCE*.",
   "say": "Žádný stroj. Jen ruce.",
   "visual": "Detail rukou při pletení",
   "product": "konfigurator"
  },
  {
   "id": "dilna-09",
   "theme": "dilna",
   "formula": "problem-hned",
   "text": "V DÍLNĚ JE *CHAOS*",
   "say": "V dílně je chaos.",
   "visual": "Tkaničky všude, Offík zamotaný",
   "product": "konfigurator"
  },
  {
   "id": "dilna-10",
   "theme": "dilna",
   "formula": "tajemstvi",
   "text": "ZE ČEHO JE TEN *NÁRAMEK*?",
   "say": "Ze čeho je ten náramek?",
   "visual": "Brusle, tkanička se vytahuje z očka",
   "product": "konfigurator"
  },
  {
   "id": "dilna-11",
   "theme": "dilna",
   "formula": "otazka-pro-divaka",
   "text": "OPRAVIT, NEBO *NECHAT*?",
   "say": "Opravit, nebo nechat?",
   "visual": "Náramek s chybou, nůžky vedle",
   "product": "konfigurator"
  },
  {
   "id": "dilna-12",
   "theme": "dilna",
   "formula": "postava",
   "text": "TÝM NEMÁ ČÍM *ZAVÁZAT* BRUSLE",
   "say": "Tým nemá čím zavázat brusle.",
   "visual": "Hráči drží brusle bez tkaniček",
   "product": "konfigurator"
  },
  {
   "id": "zlaty-01",
   "theme": "zlaty",
   "formula": "konkretni-cislo",
   "text": "TROFEJ: *ZLATÝ* NÁRAMEK",
   "say": "Trofej je zlatý náramek.",
   "visual": "Zlatý náramek na podstavci, světla",
   "product": "naramek"
  },
  {
   "id": "zlaty-02",
   "theme": "zlaty",
   "formula": "postava",
   "text": "KAPITÁN ZAPOMNĚL *BRUSLE*",
   "say": "Kapitán zapomněl brusle.",
   "visual": "Kapitán v ponožkách na ledě",
   "product": "naramek"
  },
  {
   "id": "zlaty-03",
   "theme": "zlaty",
   "formula": "konkretni-cislo",
   "text": "PO TŘETINĚ *0:4*",
   "say": "Po první třetině nula čtyři.",
   "visual": "Ukazatel skóre 0:4, smutná střídačka",
   "product": "naramek"
  },
  {
   "id": "zlaty-04",
   "theme": "zlaty",
   "formula": "konflikt",
   "text": "SOUPEŘ MÁ TRENÉRA ZE *ZÁMOŘÍ*",
   "say": "Soupeř má trenéra ze zámoří.",
   "visual": "Trenér s tabulkou, vlajka za ním",
   "product": "naramek"
  },
  {
   "id": "zlaty-05",
   "theme": "zlaty",
   "formula": "otazka-pro-divaka",
   "text": "KOHO POŠLEŠ NA *LED*?",
   "say": "Koho pošleš na led?",
   "visual": "Dvě karty hráčů na střídačce",
   "product": "naramek"
  },
  {
   "id": "zlaty-06",
   "theme": "zlaty",
   "formula": "plan",
   "text": "OFFÍK MÁ *PLÁN*",
   "say": "Offík má plán.",
   "visual": "Taktická tabule, náramky místo magnetů",
   "product": "naramek"
  },
  {
   "id": "zlaty-07",
   "theme": "zlaty",
   "formula": "zvrat-predem",
   "text": "ROZHODČÍ *PÍSKÁ*. MINUTA DO KONCE.",
   "say": "Rozhodčí píská. Minuta do konce.",
   "visual": "Rozhodčí s píšťalkou, ukazatel 1:00",
   "product": "naramek"
  },
  {
   "id": "zlaty-08",
   "theme": "zlaty",
   "formula": "postava",
   "text": "AMATÉŘI PROTI *PROFÍKŮM*",
   "say": "Amatéři proti profíkům.",
   "visual": "Rozbité hokejky vs. nové výstroje",
   "product": "naramek"
  },
  {
   "id": "zlaty-09",
   "theme": "zlaty",
   "formula": "otazka-pro-divaka",
   "text": "OTOČÍME TO? *TIPNI* SI.",
   "say": "Otočíme to? Tipni si.",
   "visual": "Skóre 3:4, střídačka vstává",
   "product": "naramek"
  },
  {
   "id": "zlaty-10",
   "theme": "zlaty",
   "formula": "problem-hned",
   "text": "BRANKÁŘ *PROSPAL* ROZCVIČKU",
   "say": "Brankář prospal rozcvičku.",
   "visual": "Brankář zívá v brance",
   "product": "naramek"
  },
  {
   "id": "zlaty-11",
   "theme": "zlaty",
   "formula": "tajemstvi",
   "text": "PROČ MAJÍ VŠICHNI *NÁRAMEK*?",
   "say": "Proč mají všichni náramek?",
   "visual": "Pět zápěstí s náramky v kruhu",
   "product": "naramek"
  },
  {
   "id": "zlaty-12",
   "theme": "zlaty",
   "formula": "konkretni-cislo",
   "text": "*JEDINÝ* ZLATÝ NÁRAMEK",
   "say": "Je jediný a zlatý.",
   "visual": "Zlatý náramek se točí, odlesky",
   "product": "naramek"
  },
  {
   "id": "od-nuly-01",
   "theme": "od-nuly",
   "formula": "absurdni-cena",
   "text": "VŠECHNO ZA *KORUNU*. CO SE POKAZÍ?",
   "say": "Všechno za korunu. Co se pokazí?",
   "visual": "Koruna se kutálí po ledě",
   "product": "konfigurator"
  },
  {
   "id": "od-nuly-02",
   "theme": "od-nuly",
   "formula": "ty-rozhodujes",
   "text": "ZAČÍNÁM OD NULY. *TY* RADÍŠ.",
   "say": "Začínám od nuly. Ty radíš.",
   "visual": "Prázdný led, Offík s prázdnou krabicí",
   "product": "konfigurator"
  },
  {
   "id": "od-nuly-03",
   "theme": "od-nuly",
   "formula": "konkretni-cislo",
   "text": "*NULA* PENĚZ. JEDEN PLÁN.",
   "say": "Nula peněz. Jeden plán.",
   "visual": "Prázdná peněženka a náramek",
   "product": "konfigurator"
  },
  {
   "id": "od-nuly-04",
   "theme": "od-nuly",
   "formula": "problem-hned",
   "text": "PRVNÍ DEN. *VŠECHNO* SE POKAZILO.",
   "say": "První den. Všechno se pokazilo.",
   "visual": "Offík leží na ledě, kolem chaos",
   "product": "konfigurator"
  },
  {
   "id": "od-nuly-05",
   "theme": "od-nuly",
   "formula": "otazka-pro-divaka",
   "text": "CO BYS POSTAVIL *TY*?",
   "say": "Co bys postavil ty?",
   "visual": "Plánek na ubrousku, tužka",
   "product": "konfigurator"
  },
  {
   "id": "od-nuly-06",
   "theme": "od-nuly",
   "formula": "plan",
   "text": "ZAPLATÍ TO *NÁRAMKY*",
   "say": "Zaplatí to náramky.",
   "visual": "Náramky se skládají do řady",
   "product": "konfigurator"
  },
  {
   "id": "od-nuly-07",
   "theme": "od-nuly",
   "formula": "tajemstvi",
   "text": "PROČ TO BYLO TAK *LEVNÉ*?",
   "say": "Proč to bylo tak levné?",
   "visual": "Cedule 1 KČ, Offík zvedá obočí",
   "product": "konfigurator"
  },
  {
   "id": "od-nuly-08",
   "theme": "od-nuly",
   "formula": "postava",
   "text": "SOUSED UŽ VOLÁ *POLICII*",
   "say": "Soused už volá policii.",
   "visual": "Soused s telefonem přes plot",
   "product": "konfigurator"
  },
  {
   "id": "od-nuly-09",
   "theme": "od-nuly",
   "formula": "zvrat-predem",
   "text": "PŘES NOC SE *VŠECHNO* ZMĚNILO",
   "say": "Přes noc se všechno změnilo.",
   "visual": "Offík se probudí, kolem úplně jiný svět",
   "product": "konfigurator"
  },
  {
   "id": "od-nuly-10",
   "theme": "od-nuly",
   "formula": "otazka-pro-divaka",
   "text": "ČÍM ZAČNEME? *A*, NEBO *B*?",
   "say": "Čím začneme? A, nebo B?",
   "visual": "Dvě karty se otočí",
   "product": "konfigurator"
  },
  {
   "id": "od-nuly-11",
   "theme": "od-nuly",
   "formula": "konflikt",
   "text": "VŠICHNI ŘÍKALI: *NEJDE* TO",
   "say": "Všichni říkali, že to nejde.",
   "visual": "Bubliny NEJDE TO kolem Offíka",
   "product": "konfigurator"
  },
  {
   "id": "od-nuly-12",
   "theme": "od-nuly",
   "formula": "konkretni-cislo",
   "text": "DEN *1*. NEMÁM NIC.",
   "say": "Den jedna. Nemám nic.",
   "visual": "Kalendář na 1, prázdná místnost",
   "product": "konfigurator"
  },
  {
   "id": "hc-offside-13",
   "theme": "hc-offside",
   "formula": "nalepka",
   "text": "JESTLI HRAJEŠ OKRESKU, *SLEDUJ*",
   "say": "Jestli hraješ okresku, sleduj.",
   "visual": "Šatna amatérů, Offík ukazuje prstem do kamery, SLEDUJ naskočí",
   "product": "konfigurator"
  },
  {
   "id": "hc-offside-14",
   "theme": "hc-offside",
   "formula": "riziko",
   "text": "JEDNA CHYBA A TÝM *KONČÍ*",
   "say": "Jedna chyba a tým končí.",
   "visual": "Prázdná střídačka, blikající červená tabule KONČÍ",
   "product": "konfigurator"
  },
  {
   "id": "prestup-13",
   "theme": "prestup",
   "formula": "kontroverze",
   "text": "LEPŠÍ HRÁČ JE *HORŠÍ* VOLBA",
   "say": "Lepší hráč je horší volba.",
   "visual": "Dvě karty hráčů, ta lepší se otočí na červenou",
   "product": "konfigurator"
  },
  {
   "id": "prestup-14",
   "theme": "prestup",
   "formula": "riziko",
   "text": "PODEPIŠ ŠPATNĚ A *SESTOUPÍŠ*",
   "say": "Podepiš špatně a sestoupíš.",
   "visual": "Pero nad smlouvou, tabulka padá dolů",
   "product": "konfigurator"
  },
  {
   "id": "ztraceny-13",
   "theme": "ztraceny",
   "formula": "riziko",
   "text": "BEZ NĚJ DERBY *NEHRAJU*",
   "say": "Bez něj derby nehraju.",
   "visual": "Prázdné zápěstí zblízka, hodiny do derby tikají",
   "product": "konfigurator"
  },
  {
   "id": "ztraceny-14",
   "theme": "ztraceny",
   "formula": "nalepka",
   "text": "JESTLI MÁŠ *TALISMAN*, ROZUMÍŠ",
   "say": "Jestli máš talisman, rozumíš.",
   "visual": "Offík drží prázdnou krabičku, otazník nad hlavou",
   "product": "konfigurator"
  },
  {
   "id": "pepa-13",
   "theme": "pepa",
   "formula": "kontroverze",
   "text": "ŠTĚSTÍ NENÍ *NÁHODA*",
   "say": "Štěstí není náhoda.",
   "visual": "Děda Pepa v masce, náramek na lapačce",
   "product": "konfigurator"
  },
  {
   "id": "pepa-14",
   "theme": "pepa",
   "formula": "pro-tve-lidi",
   "text": "BRANKÁŘI, *TOHLE* ZNÁTE",
   "say": "Brankáři, tohle znáte.",
   "visual": "Brankoviště zblízka, puk se odráží od betonu",
   "product": "konfigurator"
  },
  {
   "id": "derby-13",
   "theme": "derby",
   "formula": "kontroverze",
   "text": "DERBY NENÍ ZÁPAS. *JE TO VÁLKA*.",
   "say": "Derby není zápas. Je to válka.",
   "visual": "Dvě skupiny fanoušků proti sobě, šály nahoře",
   "product": "naramek"
  },
  {
   "id": "derby-14",
   "theme": "derby",
   "formula": "nalepka",
   "text": "JESTLI NESNESEŠ *SOUPEŘE*…",
   "say": "Jestli nesneseš soupeře, sleduj.",
   "visual": "Fanoušek se mračí na dres soupeře",
   "product": "naramek"
  },
  {
   "id": "dilna-13",
   "theme": "dilna",
   "formula": "riziko",
   "text": "JEDEN UZEL ŠPATNĚ. *KONEC*.",
   "say": "Jeden uzel špatně. Konec.",
   "visual": "Ruce na pletení zblízka, uzel se rozjede",
   "product": "konfigurator"
  },
  {
   "id": "dilna-14",
   "theme": "dilna",
   "formula": "framework",
   "text": "TŘI UZLY. *JEDEN* PROJDE.",
   "say": "Tři uzly. Jeden projde.",
   "visual": "Tři uzly vedle sebe, dva zčervenají",
   "product": "konfigurator"
  },
  {
   "id": "zlaty-13",
   "theme": "zlaty",
   "formula": "riziko",
   "text": "PROHRA ZNAMENÁ *BEZ NÁRAMKU*",
   "say": "Prohra znamená bez náramku.",
   "visual": "Zlatý náramek na podstavci, světlo zhasíná",
   "product": "naramek"
  },
  {
   "id": "zlaty-14",
   "theme": "zlaty",
   "formula": "pro-tve-lidi",
   "text": "AMATÉŘI, TOHLE JE *VÁŠ* TURNAJ",
   "say": "Amatéři, tohle je váš turnaj.",
   "visual": "Rozpis turnaje na tabuli, amatérské týmy",
   "product": "naramek"
  },
  {
   "id": "od-nuly-13",
   "theme": "od-nuly",
   "formula": "nalepka",
   "text": "JESTLI ZAČÍNÁŠ *OD NULY*…",
   "say": "Jestli začínáš od nuly, sleduj.",
   "visual": "Prázdný zimák, jedna brusle na ledě",
   "product": "konfigurator"
  },
  {
   "id": "od-nuly-14",
   "theme": "od-nuly",
   "formula": "riziko",
   "text": "JEDEN ŠPATNÝ KROK. *ZPÁTKY* NA NULE.",
   "say": "Jeden špatný krok a zpátky na nule.",
   "visual": "Počítadlo skočí zpátky na nulu",
   "product": "konfigurator"
  }
 ]
};
