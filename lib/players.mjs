// "Uhodni hráče" (guess the player) — a small library of well-known Czech & Slovak hockey players.
// Only public, long-settled career facts. Each player becomes 5 clues, hardest first (5 → 1 point).
// The avatar is a generic cartoon skater in the player's best-known jersey colours — no likeness.
// club = catalog code of the bracelet we link at the end ("Nos jeho klub"), if the shop has one.

export const PLAYERS = {
  jagr: {
    name: "Jaromír Jágr", nation: "CZ", pos: "útočník (pravé křídlo)", num: 68, born: 1972, from: "Kladno",
    career: ["Kladno", "Pittsburgh", "Washington", "NY Rangers", "Omsk", "Philadelphia", "Dallas", "Boston", "New Jersey", "Florida", "Calgary", "Kladno"],
    win: "2× Stanley Cup (1991, 1992) a zlato z Nagana 1998", fact: "V NHL hrál ještě ve 45 letech",
    colors: ["#111111", "#FCB514"], club: "KLA",
  },
  hasek: {
    name: "Dominik Hašek", nation: "CZ", pos: "brankář", num: 39, born: 1965, from: "Pardubice",
    career: ["Pardubice", "Jihlava", "Chicago", "Buffalo", "Detroit", "Ottawa", "Detroit", "Pardubice", "Spartak Moskva"],
    win: "zlato z Nagana 1998 a 2× Hart Trophy", fact: "Přezdívka Dominátor",
    colors: ["#002654", "#FCB514"], club: "PCE",
  },
  pastrnak: {
    name: "David Pastrňák", nation: "CZ", pos: "útočník (pravé křídlo)", num: 88, born: 1996, from: "Havířov",
    career: ["Havířov", "Södertälje", "Boston"],
    win: "mistr světa 2024", fact: "Bostonský střelec s přezdívkou Pasta",
    colors: ["#111111", "#FFB81C"], club: null,
  },
  cervenka: {
    name: "Roman Červenka", nation: "CZ", pos: "útočník", num: 10, born: 1985, from: "Praha",
    career: ["Slavia Praha", "Omsk", "Calgary", "Fribourg", "Rapperswil", "Pardubice"],
    win: "kapitán mistrů světa 2024", fact: "Kapitán zlatého týmu z Prahy",
    colors: ["#C8102E", "#FFFFFF"], club: "PCE",
  },
  elias: {
    name: "Patrik Eliáš", nation: "CZ", pos: "útočník (levé křídlo)", num: 26, born: 1976, from: "Třebíč",
    career: ["Kladno", "New Jersey"],
    win: "2× Stanley Cup (2000, 2003)", fact: "Celou kariéru v NHL odehrál za jeden klub",
    colors: ["#CE1126", "#111111"], club: "KLA",
  },
  hejduk: {
    name: "Milan Hejduk", nation: "CZ", pos: "útočník (pravé křídlo)", num: 23, born: 1976, from: "Ústí nad Labem",
    career: ["Pardubice", "Colorado"],
    win: "Stanley Cup 2001 a zlato z Nagana 1998", fact: "V roce 2003 nejlepší střelec NHL",
    colors: ["#6F263D", "#236192"], club: "PCE",
  },
  plekanec: {
    name: "Tomáš Plekanec", nation: "CZ", pos: "útočník (centr)", num: 14, born: 1982, from: "Kladno",
    career: ["Kladno", "Montreal", "Toronto", "Montreal", "Kladno"],
    win: "přes 1000 zápasů v NHL", fact: "Proslavil ho rolák pod dresem",
    colors: ["#AF1E2D", "#192168"], club: "KLA",
  },
  krejci: {
    name: "David Krejčí", nation: "CZ", pos: "útočník (centr)", num: 46, born: 1986, from: "Šternberk",
    career: ["Olomouc", "Gatineau", "Boston", "Olomouc", "Boston"],
    win: "Stanley Cup 2011", fact: "Mezi dvěma štacemi v Bostonu hrál doma v Olomouci",
    colors: ["#111111", "#FFB81C"], club: null,
  },
  chara: {
    name: "Zdeno Chára", nation: "SK", pos: "obránce", num: 33, born: 1977, from: "Trenčín",
    career: ["Trenčín", "Prince George", "NY Islanders", "Ottawa", "Boston", "Washington", "NY Islanders"],
    win: "Stanley Cup 2011 jako kapitán", fact: "Nejvyšší hráč v historii NHL (206 cm)",
    colors: ["#111111", "#FFB81C"], club: "TRE",
  },
  hossa: {
    name: "Marián Hossa", nation: "SK", pos: "útočník (pravé křídlo)", num: 81, born: 1979, from: "Stará Ľubovňa",
    career: ["Dukla Trenčín", "Portland", "Ottawa", "Atlanta", "Pittsburgh", "Detroit", "Chicago"],
    win: "3× Stanley Cup (2010, 2013, 2015)", fact: "Člen Síně slávy NHL",
    colors: ["#CF0A2C", "#111111"], club: "TRE",
  },
  // ── added: more players so the daily series never runs dry. lvl = difficulty (1 easy … 3 experts only)
  hertl: { lvl: 1, name: "Tomáš Hertl", nation: "CZ", pos: "útočník (centr)", num: 48, born: 1993, from: "Praha",
    career: ["Slavia Praha", "San Jose", "Vegas"], win: "4 góly v jednom zápase NHL jako nováček", fact: "Jeden z gólů dal mezi nohama",
    colors: ["#006D75", "#111111"], club: "SLA" },
  necas: { lvl: 1, name: "Martin Nečas", nation: "CZ", pos: "útočník (centr)", num: 88, born: 1999, from: "Nové Město na Moravě",
    career: ["Kometa Brno", "Carolina", "Colorado"], win: "mistr světa 2024", fact: "Odchovanec Komety Brno",
    colors: ["#CC0000", "#111111"], club: "KOM" },
  vejmelka: { lvl: 2, name: "Karel Vejmelka", nation: "CZ", pos: "brankář", num: 70, born: 1996, from: "Třebíč",
    career: ["Kometa Brno", "Arizona", "Utah"], win: "vychytal nulu ve finále MS 2024", fact: "Z Komety rovnou do NHL",
    colors: ["#8C2633", "#E2D6B5"], club: "KOM" },
  slafkovsky: { lvl: 1, name: "Juraj Slafkovský", nation: "SK", pos: "útočník (levé křídlo)", num: 20, born: 2004, from: "Košice",
    career: ["TPS Turku", "Montreal"], win: "MVP olympiády 2022 a jednička draftu 2022", fact: "Ve 17 letech nejlepší střelec olympiády",
    colors: ["#AF1E2D", "#192168"], club: null },
  gaborik: { lvl: 2, name: "Marián Gáborík", nation: "SK", pos: "útočník (pravé křídlo)", num: 10, born: 1982, from: "Trenčín",
    career: ["Dukla Trenčín", "Minnesota", "NY Rangers", "Columbus", "Los Angeles"], win: "Stanley Cup 2014", fact: "Dal 5 gólů v jednom zápase NHL",
    colors: ["#154734", "#A6192E"], club: "TRE" },
  satan: { lvl: 2, name: "Miroslav Šatan", nation: "SK", pos: "útočník (levé křídlo)", num: 81, born: 1974, from: "Topoľčany",
    career: ["Dukla Trenčín", "Edmonton", "Buffalo", "NY Islanders", "Pittsburgh", "Boston", "Slovan Bratislava"], win: "kapitán mistrů světa 2002 a Stanley Cup 2009", fact: "Kapitán zlatého Slovenska z Göteborgu",
    colors: ["#002654", "#FCB514"], club: "SLB" },
  bondra: { lvl: 3, name: "Peter Bondra", nation: "SK", pos: "útočník (pravé křídlo)", num: 12, born: 1968, from: "Luck (Ukrajina)",
    career: ["Košice", "Washington", "Ottawa", "Atlanta", "Chicago"], win: "vítězný gól finále MS 2002", fact: "Narodil se na Ukrajině",
    colors: ["#C8102E", "#041E42"], club: null },
  palffy: { lvl: 2, name: "Žigmund Pálffy", nation: "SK", pos: "útočník (pravé křídlo)", num: 16, born: 1972, from: "Skalica",
    career: ["Dukla Trenčín", "NY Islanders", "Los Angeles", "Pittsburgh", "Skalica"], win: "mistr světa 2002", fact: "Kariéru dohrál v rodné Skalici",
    colors: ["#00539B", "#F47D30"], club: "TRE" },
  stastny: { lvl: 3, name: "Peter Šťastný", nation: "SK", pos: "útočník (centr)", num: 26, born: 1956, from: "Bratislava",
    career: ["Slovan Bratislava", "Quebec", "New Jersey", "St. Louis"], win: "přes 1200 bodů v NHL a Síň slávy", fact: "S bratry Antonem a Mariánem utekl na Západ",
    colors: ["#003DA5", "#FFFFFF"], club: "SLB" },
  demitra: { lvl: 2, name: "Pavol Demitra", nation: "SK", pos: "útočník (centr)", num: 38, born: 1974, from: "Dubnica nad Váhom",
    career: ["Dukla Trenčín", "Ottawa", "St. Louis", "Los Angeles", "Minnesota", "Vancouver", "Jaroslavl"], win: "nejproduktivnější hráč olympiády 2010", fact: "Legenda St. Louis s číslem 38",
    colors: ["#002F87", "#FCB514"], club: "TRE" },
  vokoun: { lvl: 2, name: "Tomáš Vokoun", nation: "CZ", pos: "brankář", num: 29, born: 1976, from: "Karlovy Vary",
    career: ["Kladno", "Montreal", "Nashville", "Florida", "Pittsburgh"], win: "mistr světa 2005 a 2010", fact: "Ve finále MS 2010 porazil Rusko",
    colors: ["#041E42", "#FFB81C"], club: "KLA" },
  straka: { lvl: 2, name: "Martin Straka", nation: "CZ", pos: "útočník (centr)", num: 82, born: 1972, from: "Plzeň",
    career: ["Plzeň", "Pittsburgh", "Ottawa", "NY Islanders", "Florida", "Pittsburgh", "Los Angeles", "NY Rangers", "Plzeň"], win: "zlato z Nagana 1998", fact: "Dnes šéf plzeňského hokeje",
    colors: ["#111111", "#FCB514"], club: null },
  voracek: { lvl: 2, name: "Jakub Voráček", nation: "CZ", pos: "útočník (pravé křídlo)", num: 93, born: 1989, from: "Kladno",
    career: ["Kladno", "Halifax", "Columbus", "Philadelphia", "Columbus"], win: "přes 1000 zápasů v NHL", fact: "Kladenský odchovanec s číslem 93",
    colors: ["#F74902", "#111111"], club: "KLA" },
  palat: { lvl: 2, name: "Ondřej Palát", nation: "CZ", pos: "útočník (levé křídlo)", num: 18, born: 1991, from: "Frýdek-Místek",
    career: ["Drummondville", "Tampa Bay", "New Jersey"], win: "2× Stanley Cup (2020, 2021)", fact: "Draftovaný až v 7. kole",
    colors: ["#002868", "#FFFFFF"], club: null },
  kaberle: { lvl: 2, name: "Tomáš Kaberle", nation: "CZ", pos: "obránce", num: 15, born: 1978, from: "Rakovník",
    career: ["Kladno", "Toronto", "Boston", "Carolina", "Montreal", "Kladno"], win: "Stanley Cup 2011 a mistr světa 2005", fact: "Přes 11 let v Torontu",
    colors: ["#00205B", "#FFFFFF"], club: "KLA" },
  holik: { lvl: 3, name: "Bobby Holík", nation: "CZ", pos: "útočník (centr)", num: 16, born: 1971, from: "Jihlava",
    career: ["Jihlava", "Hartford", "New Jersey", "NY Rangers", "Atlanta", "New Jersey"], win: "2× Stanley Cup (1995, 2000)", fact: "Jeho sestra Andrea hrála profesionálně tenis",
    colors: ["#CE1126", "#111111"], club: "JIH" },
  hamrlik: { lvl: 3, name: "Roman Hamrlík", nation: "CZ", pos: "obránce", num: 44, born: 1974, from: "Zlín",
    career: ["Zlín", "Tampa Bay", "Edmonton", "NY Islanders", "Calgary", "Montreal", "Washington", "NY Rangers"], win: "jednička draftu NHL 1992 a zlato z Nagana", fact: "Úplně první volba draftu 1992",
    colors: ["#002868", "#FFFFFF"], club: "ZLN" },
  zacha: { lvl: 2, name: "Pavel Zacha", nation: "CZ", pos: "útočník (centr)", num: 18, born: 1997, from: "Brno",
    career: ["Liberec", "Sarnia", "New Jersey", "Boston"], win: "6. volba draftu NHL 2015", fact: "Z Liberce přes Kanadu do NHL",
    colors: ["#111111", "#FFB81C"], club: null },
};

const NATION = { CZ: "Česko", SK: "Slovensko" };
const FLAG = { CZ: "🇨🇿", SK: "🇸🇰" };
export const nationOf = (p) => NATION[p.nation] || p.nation;
export const flagOf = (p) => FLAG[p.nation] || "🏳️";

// 5 clues, hardest first → each clue = { text: label, sub: value, icon, say }
export function playerClues(p) {
  const c = p.career, path = c.length > 6 ? [...c.slice(0, 3), "…", ...c.slice(-2)].join(" → ") + ` (${c.length} štací)` : c.join(" → ");
  return [
    { icon: "pos", text: "POZICE A NÁROD", sub: `${p.pos} · ${nationOf(p)}`, say: `Nápověda jedna. ${cap(p.pos.replace(/\s*\(.*\)/, ""))}, ${nationOf(p)}.` },
    { icon: "born", text: "NAROZEN", sub: `${p.born} · ${p.from}`, say: `Dvojka. Narodil se v roce ${p.born}.` },
    { icon: "career", text: "KARIÉRA", sub: path, say: `Trojka. Kariéra: ${p.career.slice(0, 4).join(", ")}${p.career.length > 4 ? " a dál" : ""}.` },
    { icon: "trophy", text: "ÚSPĚCH", sub: p.win, say: `Čtyřka. ${cap(p.win)}.` },
    { icon: "num", text: "ČÍSLO DRESU", sub: `#${p.num}`, say: `A poslední nápověda: číslo ${p.num}.` },
  ];
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const CUSTOM_PLAYER = {
  name: "Jméno Hráče", nation: "CZ", pos: "útočník", num: 9, born: 2000, from: "Město",
  career: ["Klub 1", "Klub 2", "Klub 3"], win: "největší úspěch", fact: "zajímavost", colors: ["#E30613", "#FFFFFF"], club: null,
};
