// Content QA shared by the hook catalogue, the episode generator, captions and the weekly report.
// Everything a post says must be true: no invented reviews, fake scarcity, made-up customers or misleading discounts.

const fold = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/\*/g, "");

// phrases that are either untrue/unprovable claims or tired clickbait (they lower trust and retention)
export const BANNED = [
  ["nejlepsi na trhu", "nepodložené superlativy"], ["nejlepsi v cesku", "nepodložené superlativy"], ["garantujeme", "záruka, kterou nedáváme"],
  ["zarucene", "záruka, kterou nedáváme"], ["100 %", "nepodložené tvrzení"], ["100%", "nepodložené tvrzení"],
  ["zbyva(ji)? (uz )?(jen )?\\d+ kus", "falešný nedostatek"], ["posledni kusy", "falešný nedostatek"], ["jen dnes", "falešná naléhavost"],
  ["limitovana edice", "falešný nedostatek"], ["vyprodano", "falešný nedostatek"], ["uz jen do pulnoci", "falešná naléhavost"],
  ["zakaznici (nas )?miluji", "vymyšlená recenze"], ["tisice spokojenych", "vymyšlení zákazníci"], ["hodnoceni 5", "vymyšlená recenze"],
  ["napsal nam zakaznik", "vymyšlená recenze"], ["(\\d+|sto|tisic|stovky|tisice) objednav", "nepodložený zájem / počet objednávek"], ["zakaznik (uz )?ceka", "vymyšlený zákazník"], ["objednavek je hromada", "nepodložený zájem"], ["recenze", "recenze jen skutečné, ne ve scénáři"],
  ["sleva \\d+ ?%", "sleva ve videu (kódy jen do zpráv)"], ["-\\d+ ?%", "sleva ve videu (kódy jen do zpráv)"],
  ["nebudes verit", "klišé"], ["musis videt", "klišé"], ["pockej (si )?do konce", "klišé"], ["sokujici", "klišé"],
  ["tohle te dostane", "klišé"], ["nikdo ti to nerekne", "klišé"], ["viralni", "klišé"], ["link v biu", "anglicismus, piš „odkaz v profilu“"],
];
const RX = BANNED.map(([p, why]) => [new RegExp(`(^|[^a-z0-9])${p}`), p, why]);

/** → [{phrase, why}] for every banned phrase found in the text */
export function lint(text) {
  const t = fold(text);
  return RX.filter(([rx]) => rx.test(t)).map(([, phrase, why]) => ({ phrase, why }));
}

export const words = (s) => String(s || "").replace(/\*/g, "").split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
export const letters = (s) => (String(s || "").match(/[\p{L}\p{N}]/gu) || []).length;
// spoken length estimate used across the app (≈15 letters / s + a short breath)
export const speakSec = (s) => +(0.2 + letters(s) / 15).toFixed(2);

// personal data must never end up in logs / reports (e-mails, phone numbers, @handles)
export const PII = [/[\w.+-]+@[\w-]+\.[\w.-]+/, /(\+?420)?\s?\d{3}\s?\d{3}\s?\d{3}\b/, /(^|\s)@[a-z0-9._]{2,}/i];
export const hasPII = (s) => PII.some((rx) => rx.test(String(s || "")));
export const scrubPII = (s) => String(s || "").replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[e-mail]").replace(/(\+?420)?\s?\d{3}\s?\d{3}\s?\d{3}\b/g, " [telefon]").replace(/(^|\s)@[a-z0-9._]{2,}/gi, "$1[účet]");
