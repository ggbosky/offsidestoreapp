// Products inside the story — ONE source of truth: data/catalog.json (pulled from the live shop by lib/catalog.mjs).
// Name, price, photo, link and description always come from there; nothing is typed into a script by hand.
// Only products that exist and can be ordered are ever shown. No invented reviews, stock counts or discounts.
import { utm } from "./analytics.mjs?v=1798018699984";

export const SHOP = "https://offsidestore.cz";
// shown on every video that features a product (in the frame) and in its caption
export const DISCLOSURE = { short: "NÁŠ PRODUKT · offsidestore.cz", caption: "Obchodní sdělení: náramky ručně pleteme a prodáváme na offsidestore.cz." };

export const orderable = (catalog = []) => catalog.filter((i) => i && i.source !== "upload" && i.available !== false && i.price > 0 && i.url && i.image);

/** pick the real product an episode carries: the configurator (custom text) or a club bracelet rotated by episode → never one club only */
export function productFor(type, catalog, { episode = 1, avoid = [] } = {}) {
  const ok = orderable(catalog);
  if (type === "konfigurator") return ok.find((i) => i.type === "konfigurator") || null;
  const list = ok.filter((i) => i.type === type).sort((a, b) => a.id.localeCompare(b.id));
  if (!list.length) return ok.find((i) => i.type === "konfigurator") || null;
  const fresh = list.filter((i) => !avoid.includes(i.code));
  const pool = fresh.length ? fresh : list;
  return pool[(Math.max(1, episode) - 1) % pool.length];
}

const firstSentence = (s) => (String(s || "").match(/[^.!?]+[.!?]/g) || [String(s || "")]).slice(0, 2).join(" ").trim();

/** product card for the script / end card — every field copied from the catalogue */
export function productCard(item, track = {}) {
  if (!item) throw new Error("Produkt není v katalogu");
  for (const k of ["id", "name", "price", "image", "url"]) if (!item[k]) throw new Error(`Produkt ${item.id || "?"}: chybí ${k}`);
  if (item.available === false) throw new Error(`Produkt ${item.id} teď nejde objednat`);
  return {
    id: item.id, type: item.type, code: item.code || "", name: item.name, price: item.price, image: item.image,
    color: item.color || "#E30613", short: item.short || null,
    description: firstSentence(item.description) || "Ručně pletený náramek z tkaniček od hokejových bruslí.",
    url: item.url, link: utm(item.url, track), disclosure: DISCLOSURE.short,
  };
}

/** every SALES claim (a sentence that sells: e-shop, buy, order, price of a product) must match the catalogue → list of problems.
    Story fiction ("zimák za 1 Kč", "nové dresy pro tým") is not a sales claim and is left alone. */
export function checkClaims(text, catalog) {
  const ok = orderable(catalog), prices = new Set(ok.map((i) => i.price)), out = [];
  const fold = (x) => x.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  for (const sent of String(text || "").split(/(?<=[.!?;\n])\s*/)) {
    const f = fold(sent), selling = /(e-?shop|offsidestore|koup|objedn|prodav|v nabidce|cena|stoji|najdes pres odkaz)/.test(f);
    if (!selling) continue;
    if (/(naramek|naramk|ksiltovk|kulich|konfigurator)/.test(f)) for (const m of sent.matchAll(/(\d[\d\s]{0,5})\s?(kč|korun)/gi)) {
      const n = Number(m[1].replace(/\s/g, "")); if (!prices.has(n)) out.push(`cena ${n} Kč není v katalogu`); }
    if (/(dres|mikin|trick|triko)/.test(f) && !ok.some((i) => /dres|mikin|trick|triko/i.test(fold(i.name)))) out.push("prodává produkt, který e-shop nemá (dres/mikina/tričko)");
  }
  return out;
}
