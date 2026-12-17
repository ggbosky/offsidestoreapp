// A/B votes from Instagram/TikTok comments (pasted text) + the story poll result → the next episode's choice.
// Only counts are kept — names / handles never leave this function (no viewer personal data in logs).
const norm = (t) => String(t || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
const RA = /^(a|acko|ackem|ackoo+|moznost a|varianta a|🅰️?)\b|^a[!.)?\s👍🔥]*$|\b(hlasuju|volim|beru|davam|jasne|tym) a\b/;
const RB = /^(b|becko|beckem|beckoo+|moznost b|varianta b|🅱️?)\b|^b[!.)?\s👍🔥]*$|\b(hlasuju|volim|beru|davam|jasne|tym) b\b/;

/** comments: one per line, optionally "username: text" / "@username text". One vote per account (last one counts). */
export function tallyComments(raw) {
  const by = new Map(); let anon = 0, a = 0, b = 0, other = 0;
  for (const line of String(raw || "").split(/\n+/)) {
    if (!line.trim()) continue;
    const m = line.match(/^@?([\w.]{2,30})\s*[:\-–]\s*(.*)$/) || line.match(/^@([\w.]{2,30})\s+(.*)$/);
    const who = m ? m[1].toLowerCase() : null, t = norm(m ? m[2] : line).trim();
    const v = RA.test(t) ? "a" : RB.test(t) ? "b" : null;
    if (!v) { other++; continue; }
    if (who) by.set(who, v); else { anon++; v === "a" ? a++ : b++; }
  }
  for (const v of by.values()) v === "a" ? a++ : b++;
  return { a, b, other, voters: by.size + anon };
}

/** merge comment votes with the story poll (people, not percentages) and decide; small samples are flagged */
export function decide({ comments = { a: 0, b: 0 }, poll = { a: 0, b: 0 }, minVotes = 10 } = {}) {
  const a = (comments.a || 0) + (poll.a || 0), b = (comments.b || 0) + (poll.b || 0), total = a + b;
  const winner = a === b ? null : a > b ? "a" : "b";
  return { a, b, total, winner, tie: a === b, lowData: total < minVotes, note: total < minVotes ? `Málo dat (${total} hlasů) — výsledek ber jako orientační.` : "" };
}
