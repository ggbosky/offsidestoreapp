// „Na ruce“ — realistic try-on: Gemini image model gets the REAL product photo from the catalogue as a reference
// (optionally also the user's own hand photo) and returns a photo of a hand wearing exactly that bracelet.
// Custom bracelets (configurator) use the base configurator photo + colour and letters from the form.
import { models, quotaInfo, BILLING_HELP, keyOf } from "./gemini.js?v=1796888187626";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const API = "https://generativelanguage.googleapis.com/v1beta";

const HANDS = { muz: "an adult man's hand and wrist", zena: "an adult woman's slim hand and wrist", teen: "a teenager's hand and wrist", dite: "a child's small hand and wrist (about 8 years old)" };
const SKIN = { svetla: "fair skin", stredni: "medium / olive skin", tmava: "dark brown skin" };
const SCENES = {
  tribuna: ["🏟 Tribuna na zápase", "in the stands of an ice hockey arena during a game, the hand resting on the plastic seat in front, blurred crowd and bright rink lights in the background"],
  plexi: ["🧊 U plexiskla", "touching the glass (plexiglass) of an ice hockey rink, blurred ice surface and players behind the glass"],
  hokejka: ["🏒 Ruka na hokejce", "the hand gripping a wooden ice hockey stick wrapped with black tape, inside a locker room"],
  satna: ["👕 Šatna", "in an ice hockey locker room, hand resting on a folded hockey jersey on a wooden bench"],
  studio: ["⬜ Čisté studio", "on a clean light-grey studio background, soft even product lighting"],
  mesto: ["🌆 Ulice / každý den", "outdoors in a city street in winter, hand in a casual pose near a jacket sleeve, natural daylight"],
};
const ST = { item: "", hand: "muz", skin: "svetla", scene: "tribuna", custom: { color: "#E30613", color2: "", word: "TVOJE" }, own: null, results: [], busy: false };

// image-capable Gemini models for this key (generateContent with IMAGE output), best first
async function imageModels(key) {
  const all = (await models(key).catch(() => [])).filter((n) => /image/i.test(n) && !/imagen|embed/i.test(n));
  const rank = (n) => (/flash/.test(n) ? 0 : 10) + (/preview|exp/.test(n) ? 1 : 0) - parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/) || [])[1] || 0);
  const list = all.sort((a, b) => rank(a) - rank(b));
  return [...new Set([...list, "gemini-2.5-flash-image", "gemini-2.5-flash-image-preview"])];
}
async function toB64(url) {
  const blob = await fetch(url).then((r) => { if (!r.ok) throw new Error("Fotku produktu se nepodařilo načíst"); return r.blob(); });
  // shrink big photos (faster upload, fewer tokens)
  const bmp = await createImageBitmap(blob), s = Math.min(1, 1024 / Math.max(bmp.width, bmp.height));
  const c = Object.assign(document.createElement("canvas"), { width: Math.round(bmp.width * s), height: Math.round(bmp.height * s) });
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return { mimeType: "image/jpeg", data: c.toDataURL("image/jpeg", 0.88).split(",")[1] };
}
const colorName = (hex) => {
  const h = (hex || "").toLowerCase();
  const tbl = { "#e30613": "red", "#c8102e": "red", "#b3122a": "dark red / burgundy", "#1f4fbf": "royal blue", "#2f6fd6": "blue", "#003a70": "navy blue", "#ffd36b": "yellow", "#f3f3f3": "white", "#000000": "black", "#d4a017": "gold" };
  if (tbl[h]) return tbl[h];
  const r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16);
  if ([r, g, b].some(isNaN)) return "red";
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  if (mx < 50) return "black"; if (mn > 210) return "white"; if (mx - mn < 25) return mx > 140 ? "light grey" : "dark grey";
  if (r >= g && r >= b) return g > 150 ? "yellow" : g > 90 ? "orange" : b > 110 ? "pink / magenta" : "red";
  if (g >= r && g >= b) return b > 150 ? "turquoise" : "green";
  return r > 120 ? "purple" : "blue";
};

function prompt(item, own) {
  const isCustom = !item || item.type !== "naramek";
  const letters = isCustom ? (ST.custom.word || "").toUpperCase().slice(0, 12) : item.code;
  const colour = isCustom ? `${colorName(ST.custom.color)}${ST.custom.color2 ? " and " + colorName(ST.custom.color2) + " (two-colour lace)" : ""}` : `the same colour(s) as in the reference (${colorName(item.color)})`;
  const product = `a hand-made bracelet woven from a flat ice hockey skate lace (a flat braided band about 8 mm wide, slightly frayed texture), colour: ${colour}, with separate small polished silver metal letter charms threaded on the lace spelling "${letters}" (each letter a separate charm, evenly spaced), tied with a small adjustable sliding knot`;
  const ref = isCustom
    ? `The first image shows the bracelet type. Keep its construction, lace texture and the silver letter charms exactly, but change the lace colour to ${colour} and the letters to exactly "${letters}".`
    : `The first image is a photo of the real product. Reproduce it EXACTLY: same lace colour, same weave, same silver letters "${letters}" in the same order and size.`;
  const rules = `The bracelet must look real-size on the wrist (not oversized), the letters "${letters}" clearly readable and spelled correctly, facing the camera. Photorealistic, natural skin texture, correct anatomy with five fingers, sharp focus on the bracelet, shallow depth of field. No text overlays, no watermark, no logos, no extra jewellery.`;
  if (own) return `${ref} The second image is a photo of a real hand. Edit the second image: put ${product} on the wrist of that hand. Keep the hand, skin, pose, background and lighting of the second image unchanged; only add the bracelet with realistic shadows and perspective. ${rules}`;
  return `${ref} Create a photorealistic Instagram product photo (portrait 4:5): close-up of ${HANDS[ST.hand]}, ${SKIN[ST.skin]}, wearing ${product} on the wrist. Setting: ${SCENES[ST.scene][1]}. ${rules}`;
}

async function generate(X) {
  const key = keyOf();
  if (!key) throw new Error("Realistická ruka potřebuje Gemini klíč — vlož ho v Nastavení");
  const cat = X.cat(), item = cat.find((c) => c.id === ST.item);
  const base = item && item.type === "naramek" ? item : cat.find((c) => /zakladni-konfiguracni-naramek/.test(c.image || "")) || cat.find((c) => c.type === "naramek");
  const parts = [{ inlineData: await toB64(base.image) }];
  if (ST.own) parts.push({ inlineData: ST.own });
  parts.push({ text: prompt(item, !!ST.own) });
  let last = null;
  for (const model of await imageModels(key)) {
    for (const withCfg of [true, false]) {
      const r = await fetch(`${API}/models/${model}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseModalities: ["IMAGE", "TEXT"], ...(withCfg && !ST.own ? { imageConfig: { aspectRatio: "4:5" } } : {}) } }) });
      const j = await r.json().catch(() => ({}));
      const img = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
      if (img) return { src: `data:${img.mimeType || "image/png"};base64,${img.data}`, model };
      const msg = j.error?.message || "";
      if (r.status === 400 && withCfg && /imageConfig|aspect/i.test(msg)) continue;
      if (/API key|API_KEY|PERMISSION/i.test(msg)) throw new Error("Gemini klíč nefunguje — zkontroluj ho v Nastavení");
      if (r.status === 429) { const q = quotaInfo(j); last = q.freeTier ? new Error("Generování obrázků bezplatný klíč nepovoluje nebo je limit vyčerpaný. " + BILLING_HELP) : new Error(`Limit obrázků vyčerpaný (${q.perDay ? "denní" : "minutový"}) — zkus to ${q.perDay ? "zítra" : "za minutu"}.`); break; }
      last = new Error(`${model}: ${msg || (j.candidates?.[0]?.finishReason ? "bez obrázku (" + j.candidates[0].finishReason + ")" : r.status)}`);
      break;
    }
  }
  throw last || new Error("Žádný obrázkový model Gemini není pro tvůj klíč dostupný");
}

export function tryonTool(X) {
  const cat = X.cat(), br = cat.filter((c) => c.type === "naramek");
  if (!ST.item && br[0]) ST.item = br[0].id;
  const item = cat.find((c) => c.id === ST.item), custom = ST.item === "__custom";
  const conf = cat.find((c) => c.type === "konfigurator" && /naramek/.test(c.id))?.url || "https://offsidestore.cz/";
  $("#toolBody").innerHTML = `<div class="tHead"><h2>👋 Na ruce</h2><p class="muted">Uvidíš, jak bude náramek vypadat na skutečné ruce. AI vychází z opravdové fotky produktu z e-shopu. Hodí se pro tebe, na Instagram i jako odpověď zákazníkovi.</p></div>
    <div class="tGrid">
      <div class="tCol">
        <h4>1 · Náramek</h4>
        <div class="toPick">${br.map((c) => `<button data-it="${c.id}" class="${ST.item === c.id ? "on" : ""}"><img src="${esc(c.image)}" alt="" loading="lazy"><b>${esc(c.code)}</b><small>${esc(c.short || c.club || "")}</small></button>`).join("")}
          <button data-it="__custom" class="${custom ? "on" : ""}"><span class="toCustom" style="--a:${ST.custom.color};--b:${ST.custom.color2 || ST.custom.color}">${esc((ST.custom.word || "ABC").slice(0, 6))}</span><b>Vlastní</b><small>z konfigurátoru</small></button></div>
        ${custom ? `<div class="toRow"><label class="small">Barva tkaničky <input type="color" id="toC1" value="${ST.custom.color}"></label>
          <label class="small"><span><input type="checkbox" id="toTwo" ${ST.custom.color2 ? "checked" : ""} style="width:auto;vertical-align:-2px;accent-color:#E30613"> 2. barva</span><input type="color" id="toC2" value="${ST.custom.color2 || "#ffffff"}"></label>
          <label class="small">Nápis (max 12) <input id="toWord" maxlength="12" value="${esc(ST.custom.word)}"></label></div>` : ""}
        <h4>2 · Ruka</h4>
        <div class="chips" id="toHand">${[["muz", "👨 Muž"], ["zena", "👩 Žena"], ["teen", "🧑 Teenager"], ["dite", "🧒 Dítě"]].map(([k, l]) => `<button data-v="${k}" class="${ST.hand === k ? "on" : ""}">${l}</button>`).join("")}</div>
        <div class="chips" id="toSkin">${[["svetla", "Světlá pleť"], ["stredni", "Střední"], ["tmava", "Tmavá"]].map(([k, l]) => `<button data-v="${k}" class="${ST.skin === k ? "on" : ""}">${l}</button>`).join("")}</div>
        <h4>3 · Prostředí</h4>
        <div class="chips" id="toScene">${Object.entries(SCENES).map(([k, [l]]) => `<button data-v="${k}" class="${ST.scene === k ? "on" : ""}">${l}</button>`).join("")}</div>
        <h4>…nebo tvoje ruka <span class="muted small">(nepovinné)</span></h4>
        <div class="row"><label class="pill small" style="cursor:pointer">📷 Nahrát fotku ruky<input type="file" id="toOwn" accept="image/*" hidden></label>${ST.own ? `<img class="toOwnPrev" src="data:${ST.own.mimeType};base64,${ST.own.data}" alt=""><button class="pill small ghost" id="toOwnDel">Odebrat</button>` : `<span class="muted small">Náramek se nasadí přímo na tvoji fotku.</span>`}</div>
        <button class="pill red big" id="toGo" ${ST.busy ? "disabled" : ""}>${ST.busy ? "Fotím…" : "✨ Ukázat na ruce"}</button>
        <p class="muted small">${keyOf() ? "Jedna fotka trvá zhruba 10–30 s. Generování obrázků musí tvůj Gemini klíč povolovat (placená úroveň)." : `🔒 Potřebuje Gemini klíč — <button class="voiceSet" data-goto="nastaveni">vložit v Nastavení</button>.`} Je to AI vizualizace, skutečný náramek se může mírně lišit.</p>
      </div>
      <div class="tCol">
        <h4>Výsledek</h4>
        <div id="toOut">${ST.results.length ? "" : `<div class="toEmpty">${item && !custom ? `<img src="${esc(item.image)}" alt="">` : ""}<p class="muted">Vyber náramek, ruku a prostředí a klikni na <b>Ukázat na ruce</b>.</p></div>`}</div>
        ${ST.results.map((r, i) => `<figure class="toRes"><img src="${r.src}" alt="Náramek ${esc(r.label)} na ruce"><figcaption><span><b>${esc(r.label)}</b> · ${esc(r.scene)}</span>
          <span class="row" style="margin:0"><a class="pill small" href="${r.src}" download="offside-na-ruce-${esc(r.label.toLowerCase())}-${i + 1}.png">⬇ Stáhnout</a><button class="pill small ghost" data-del="${i}">✕</button></span></figcaption></figure>`).join("")}
        ${ST.results.length ? `<p class="muted small">Tip: pošli zákazníkovi do DM s odkazem na <a href="${esc(custom ? conf : item?.url || conf)}" target="_blank" rel="noopener">${custom ? "konfigurátor" : "produkt"}</a>, nebo ji použij jako fotku do carouselu (Katalog → Vlastní produkt).</p>` : ""}
      </div>
    </div>`;
  const redraw = () => tryonTool(X);
  $("#toolBody").querySelectorAll("[data-it]").forEach((b) => b.onclick = () => { ST.item = b.dataset.it; redraw(); });
  for (const [id, k] of [["#toHand", "hand"], ["#toSkin", "skin"], ["#toScene", "scene"]]) $(id).querySelectorAll("button").forEach((b) => b.onclick = () => { ST[k] = b.dataset.v; redraw(); });
  if (custom) {
    $("#toC1").oninput = (e) => { ST.custom.color = e.target.value; };
    $("#toC2").oninput = (e) => { if ($("#toTwo").checked) ST.custom.color2 = e.target.value; };
    $("#toTwo").onchange = (e) => { ST.custom.color2 = e.target.checked ? $("#toC2").value : ""; redraw(); };
    $("#toC2").onchange = () => { if ($("#toTwo").checked) redraw(); };
    $("#toWord").oninput = (e) => { ST.custom.word = e.target.value.toUpperCase().replace(/[^A-Z0-9ÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ ]/g, "").slice(0, 12); };
    $("#toWord").onblur = redraw; $("#toC1").onchange = redraw;
  }
  $("#toOwn").onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { ST.own = await toB64(URL.createObjectURL(f)); redraw(); } catch (er) { X.toast("Chyba: " + er.message); } };
  $("#toOwnDel") && ($("#toOwnDel").onclick = () => { ST.own = null; redraw(); });
  $("#toolBody").querySelectorAll("[data-del]").forEach((b) => b.onclick = () => { ST.results.splice(+b.dataset.del, 1); redraw(); });
  $("#toGo").onclick = async () => {
    ST.busy = true; redraw();
    try {
      const r = await generate(X), it = X.cat().find((c) => c.id === ST.item);
      ST.results.unshift({ src: r.src, label: it && it.type === "naramek" ? it.code : (ST.custom.word || "VLASTNÍ"), scene: ST.own ? "tvoje ruka" : SCENES[ST.scene][0].replace(/^\S+\s/, "") });
      ST.results = ST.results.slice(0, 8);
    } catch (e) { X.toast("Chyba: " + e.message); console.error(e); }
    ST.busy = false; if ($("#toGo")) redraw();
  };
}
export function tryonSelect(id) { ST.item = id; }
