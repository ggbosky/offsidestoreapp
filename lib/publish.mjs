// Publishing plan. NOTHING is posted automatically: the plan is a checklist a person ticks off after posting by hand.
// (Comment replies: Nástroje → Odpovědi na komentáře — drafts you copy, nothing is sent by the app.)

const DAYS = ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"];

/** week plan: one short episode a day (alternating two test slots), one main episode on Sunday; IG + TikTok each with its own caption */
export function weekPlan({ start = new Date(), slots = ["12:15", "19:30"], main = { day: 6, time: "18:30" }, themes = [] } = {}) {
  const d0 = new Date(start); d0.setHours(0, 0, 0, 0);
  const shift = (d0.getDay() + 6) % 7; d0.setDate(d0.getDate() - shift); // Monday
  return DAYS.map((day, i) => {
    const date = new Date(d0); date.setDate(d0.getDate() + i);
    const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const isMain = i === main.day, slot = isMain ? main.time : slots[i % slots.length];
    return { day, date: iso, kind: isMain ? "hlavní epizoda (35–45 s)" : "krátký díl (20–30 s)", slot, slotTest: isMain ? null : `slot ${(i % slots.length) + 1}`,
      theme: themes.length ? themes[i % themes.length] : null,
      steps: ["IG: reel s variantou A, popisek pro IG", "TikTok: stejné video s variantou B, popisek pro TikTok", "Story: anketa A/B ze stejné otázky", "Po 24 h zapsat čísla do CSV (zhlédnutí, 3 s, dokoukání, komenty, kliky, sledující)"],
      approved: false };
  });
}
