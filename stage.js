// Renderer page. Reels: window.loadReel(spec, catalog, voice) → timeline, window.renderAt(t).
// Carousels: window.loadSlides(spec, catalog) → count, window.showSlide(i).
// Every frame is computed from t alone, so headless capture is deterministic.
import { mascotSVG, poseMascot } from "./mascot.js?v=1798018699984";
import { playerSVG, clueIcon } from "./player.js?v=1798018699984";
import { sceneryHTML, fanSVG } from "./scenery.js?v=1798018699984";

const stage = document.getElementById("stage");
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
const back = (x) => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const accent = (s) => esc(s).replace(/\*(.+?)\*/g, '<span class="red">$1</span>');
const plain = (s) => String(s ?? "").replace(/\*/g, "");
const h = (html) => { const d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstElementChild; };
const LOGO = `<svg viewBox="0 0 74 92" class="logo"><circle cx="10" cy="58" r="10" fill="#fff"/><rect x="30" y="0" width="14" height="92" rx="3" fill="#fff"/><circle cx="64" cy="20" r="10" fill="#E30613"/></svg>`;
const PAT = Array(6).fill("OFFSIDE OFFSIDE OFFSIDE").join("<br>");
const dark = () => `<div class="darkpat"><div class="pat">${PAT}</div></div>`;
const PLANE = `<svg viewBox="0 0 24 24" width="66" height="66" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M22 3 9.2 10.1M22 3l-6.6 18-3.4-7.7L3 10.6z"/></svg>`;
const SAVE = `<svg viewBox="0 0 24 24" width="66" height="66" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>`;
const actsHTML = () => `<div class="abs vact" style="left:0;right:0;top:1200px"><span class="vab">${PLANE}<b>POŠLI</b></span><span class="vab">${SAVE}<b>ULOŽ</b></span></div>`;
function drawActs(el, lt, t0 = 0.9) { el.querySelectorAll(".vab").forEach((b, i) => { const p = back((lt - t0 - i * 0.12) / 0.3); b.style.opacity = clamp((lt - t0 - i * 0.12) / 0.08);
  b.style.transform = `translateY(${(1 - p) * 80}px) scale(${1 + (lt > t0 + 0.6 ? 0.06 * Math.max(0, Math.sin((lt - i * 0.35) * 6)) : 0)})`; }); }
const studio = () => `<div class="studio"><div class="pat">${PAT}</div><div class="fade"></div></div>`;
const CART = `<svg viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="#E30613" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2.5l2.2 11h10.6l2-8H7"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg>`;

let CAT = [], SPEC = null;
const item = (id) => CAT.find((i) => i.id === id) || {};

// shrink font until the box fits (words never overflow the width)
function fit(el, maxW, maxH, start, min = 40) {
  let fs = start;
  el.style.width = maxW + "px";
  el.style.fontSize = fs + "px";
  while (fs > min && (el.scrollWidth > maxW + 1 || el.scrollHeight > maxH)) { fs -= 4; el.style.fontSize = fs + "px"; }
  return fs;
}
// one span per word; *accent* may span several words, punctuation stays glued to its word
function wordsHTML(text) {
  let on = false;
  return String(text).split(/\s+/).filter(Boolean).map((tok) => {
    const parts = tok.split("*");
    const html = parts.map((x, k) => { if (k) on = !on; return x ? (on ? `<span class="red">${esc(x)}</span>` : esc(x)) : ""; }).join("");
    return `<span class="w" style="display:inline-block">${html}</span>`;
  }).join(" ");
}

function laceHTML(code, color) {
  return `<div class="lace" style="background:${color}">${[...code].map((c) => `<span class="ch">${esc(c === " " ? " " : c)}</span>`).join("")}</div>`;
}

function makeMascot(cls = "") {
  const el = h(`<div class="mascot ${cls}">${mascotSVG()}</div>`);
  return el;
}


/* ───────── "Uhodni hráče" (guess the player) — shared by reels (H 1920) and carousels (H 1350) ───────── */
const pts = (n) => `${n} ${n === 1 ? "BOD" : n < 5 ? "BODY" : "BODŮ"}`;
const pl = () => SPEC?.player || {};
const avatar = (mystery, extra = "") => `<div class="pav${mystery ? " myst" : ""}" ${extra}>${playerSVG({ jersey: pl().colors?.[0], trim: pl().colors?.[1], num: pl().num, mystery })}</div>`;
const clueList = () => (SPEC?.scenes || SPEC?.slides || []).filter((x) => x.type === "gclue");
function clueCard(c, k, cur, total) {
  return `<div class="gcard${cur ? " cur" : ""}" data-k="${k}"><div class="gic">${clueIcon(c.icon)}</div>
    <div class="gtx"><div class="glab">${k + 1}/${total} · ${esc(plain(c.text))}</div><div class="gval">${esc(c.sub || "")}</div></div></div>`;
}
const GUESS = {
  hook(s, H) {
    const slide = H < 1500;
    const el = h(`<div class="fill">${dark()}<div class="glow"></div>
      ${avatar(true, `style="left:${slide ? 300 : 230}px;top:${slide ? 130 : 330}px;width:${slide ? 480 : 620}px"`)}
      <div class="abs it t" style="left:70px;top:${slide ? 690 : 1060}px;text-align:center">${wordsHTML(s.text)}</div>
      <div class="abs" style="left:0;right:0;top:${slide ? 955 : 1370}px;text-align:center"><span class="chip w gsub" style="${slide ? "" : "max-width:860px;white-space:normal;line-height:1.15"}">${esc(s.sub || "")}</span></div></div>`);
    const av = el.querySelector(".pav"), sub = el.querySelector(".gsub");
    return { el, after() { fit(el.querySelector(".t"), 940, slide ? 250 : 280, 150); },
      draw(lt) {
        el.querySelectorAll(".w").forEach((w, i) => { const p = back((lt - i * 0.12) / 0.28); w.style.opacity = i === 0 ? 1 : clamp((lt - i * 0.12) / 0.08); w.style.transform = `scale(${1.5 - 0.5 * p})`; });
        const a = back(lt / 0.5); av.style.transform = `translateY(${(1 - a) * 160 + Math.sin(lt * 2.4) * 10}px) scale(${1.15 - 0.15 * a}) rotate(${Math.sin(lt * 1.7) * 2}deg)`;
        sub.style.opacity = clamp((lt - 0.7) / 0.2); sub.style.transform = `translateY(${(1 - ease((lt - 0.7) / 0.3)) * 40}px)`;
      } };
  },
  clue(s, H) {
    const slide = H < 1500, all = clueList(), k = Math.max(0, all.indexOf(s)), n = all.length || 5, left = n - k;
    const top = slide ? 480 : 700, step = slide ? 156 : 158;
    const el = h(`<div class="fill">${dark()}
      <div class="abs" style="left:0;right:0;top:${slide ? 70 : 270}px;text-align:center"><span class="chip w">${s.rehookFull ? esc(s.rehookFull) : `NÁPOVĚDA ${k + 1}/${n} · ${s.rehook ? esc(s.rehook) : `ZA ${pts(left)}`}`}</span></div>
      ${avatar(true, `style="left:${slide ? 420 : 400}px;top:${slide ? 165 : 360}px;width:${slide ? 240 : 280}px"`)}
      ${slide ? "" : `<svg class="abs gring" viewBox="0 0 120 120" style="right:60px;top:380px;width:190px;height:190px"><circle cx="60" cy="60" r="52" fill="#111" stroke="#2a2a30" stroke-width="10"/>
        <circle class="arc" cx="60" cy="60" r="52" fill="none" stroke="#E30613" stroke-width="10" stroke-linecap="round" stroke-dasharray="327" transform="rotate(-90 60 60)"/>
        <text x="60" y="70" text-anchor="middle" font-family="Montserrat" font-weight="900" font-style="italic" font-size="44" fill="#fff">${left}</text>
        <text x="60" y="94" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="13" fill="#bbb" letter-spacing="1">${left === 1 ? "BOD" : left < 5 ? "BODY" : "BODŮ"}</text></svg>`}
      <div class="gcards">${all.slice(0, k + 1).map((c, j) => clueCard(c, j, j === k, n)).join("")}</div></div>`);
    const cards = [...el.querySelectorAll(".gcard")], arc = el.querySelector(".arc");
    cards.forEach((c, j) => Object.assign(c.style, { top: (top + j * step) + "px", height: (step - 18) + "px" }));
    return { el, after() { el.querySelectorAll(".gval").forEach((v) => fit(v, slide ? 770 : 760, step - 70, 46, 24)); },
      draw(lt, dur = 3) {
        const c = cards[cards.length - 1], p = back(lt / 0.4);
        c.style.transform = `translateX(${(1 - p) * 1100}px)`;
        if (arc) arc.style.strokeDashoffset = String(327 * clamp(lt / Math.max(0.5, dur - 0.2)));
      } };
  },
  count(s, H) {
    const el = h(`<div class="fill">${dark()}<div class="glow"></div>
      <div class="abs it t" style="left:70px;top:390px;text-align:center">${accent(s.text)}</div>
      <div class="abs it gnum" style="left:90px;right:90px;top:720px;text-align:center;font-size:400px;line-height:1">3</div>
      <div class="abs" style="left:0;right:0;top:1340px;text-align:center"><span class="chip w" style="white-space:normal;max-width:800px;line-height:1.15">${esc(s.sub || "Napiš jméno do komentářů")}</span></div></div>`);
    const num = el.querySelector(".gnum");
    return { el, after() { fit(el.querySelector(".t"), 940, 200, 150); },
      draw(lt, dur = 3) {
        const step = Math.max(0.6, (dur - 0.3) / 3), i = Math.min(2, Math.floor(lt / step)), f = (lt - i * step) / step;
        num.textContent = String(3 - i); num.style.transform = `scale(${1.35 - 0.35 * back(f / 0.35)})`; num.style.opacity = String(1 - clamp((f - 0.75) / 0.25) * 0.7);
        num.classList.toggle("red", i === 2);
      } };
  },
  reveal(s, H) {
    const slide = H < 1500;
    const el = h(`<div class="fill">${dark()}<div class="glow on"></div>
      ${slide ? `<div class="abs" style="left:0;right:0;top:70px;text-align:center"><span class="chip">ODPOVĚĎ</span></div>` : ""}
      ${avatar(false, `style="left:${slide ? 280 : 230}px;top:${slide ? 160 : 300}px;width:${slide ? 520 : 620}px"`)}
      <div class="abs" style="left:70px;width:940px;top:${slide ? 760 : 1010}px;display:flex;flex-direction:column;align-items:center;gap:30px">
        <div class="it t" style="text-align:center">${esc(plain(s.text))}</div>
        <div class="gfact" style="width:880px;text-align:center;font:700 44px/1.3 Montserrat">${accent(s.sub || "")}</div></div>
      <div class="abs flash" style="inset:0;background:#fff;opacity:0"></div></div>`);
    const av = el.querySelector(".pav"), t = el.querySelector(".t"), fct = el.querySelector(".gfact"), fl = el.querySelector(".flash");
    return { el, after() { fit(t, 940, slide ? 190 : 240, 140); },
      draw(lt) {
        fl.style.opacity = String(0.9 * (1 - clamp(lt / 0.35)));
        const a = back(lt / 0.45); av.style.transform = `scale(${0.6 + 0.4 * a}) rotate(${(1 - a) * -8}deg)`;
        const b = back((lt - 0.25) / 0.35); t.style.opacity = clamp((lt - 0.25) / 0.1); t.style.transform = `scale(${1.4 - 0.4 * b})`;
        fct.style.opacity = clamp((lt - 0.7) / 0.25);
      } };
  },
};

/* ───────────────────────── REELS ───────────────────────── */
let R = null;
const SCENES = {
  // ── "HC Offside" cartoon story: drawn scenery, Offík acts (the global mascot moves in big), speech bubble, props, sidekick ──
  kscene(s) {
    // centered composition: title + bubble; the bracelet is the hero (big, in the middle); Offík below
    // (or bracelet left + sidekick/fans right when somebody else is in the scene)
    const side = !!(s.cast || s.fans);
    const el = h(`<div class="fill">${sceneryHTML(s.scene)}
      ${s.episode > 1 || s.mystery ? `<div class="abs" style="left:0;right:0;top:250px;text-align:center"><span class="chip kep${s.mystery ? " kmy" : ""}">${[s.episode > 1 ? "DÍL " + s.episode : "", esc(s.mystery || "")].filter(Boolean).join(" · ")}</span></div>` : ""}
      <div class="abs it t ksh" style="left:70px;top:360px;text-align:center">${wordsHTML(s.text)}</div>
      ${s.sub || (s.props && s.bracelet && !side) ? `<div class="abs kbubw" style="left:120px;right:120px;top:690px;text-align:center"><div class="kbub">${s.props && s.bracelet && !side ? esc(s.props) + " " : ""}${esc(s.sub || "")}</div></div>` : ""}
      ${s.bracelet ? `<div class="abs kbr" style="${side ? "left:60px;width:460px" : "left:0;right:0"};top:930px">${laceHTML(s.bracelet.code || "OFF", s.bracelet.color || "#E30613")}</div>` : ""}
      ${s.props && !s.bracelet ? `<div class="abs kprops" style="left:70px;top:${s.bracelet ? 1100 : 1010}px;font-size:80px;line-height:1;white-space:nowrap">${esc(s.props)}</div>` : ""}
      ${s.cast ? `<div class="pav kcast" style="left:660px;top:1000px;width:340px">${playerSVG({ jersey: s.cast.jersey, trim: s.cast.trim, num: s.cast.num })}</div>` : ""}
      ${s.fans ? `<div class="abs kfans" style="left:610px;top:1060px;width:390px;display:flex;gap:10px">${s.fans.map((f) => `<div style="width:190px">${fanSVG(f[0], f[1])}</div>`).join("")}</div>` : ""}</div>`);
    const bub = el.querySelector(".kbub"), props = el.querySelector(".kprops"), cast = el.querySelector(".kcast"), br = el.querySelector(".kbr"), fans = el.querySelector(".kfans"), bg = el.querySelector(".scenery");
    return { el, side, after() {
        const t = el.querySelector(".t"); fit(t, 940, 300, 140);
        if (bub) { const w = el.querySelector(".kbubw"); w.style.top = Math.max(690, t.offsetTop + t.offsetHeight + 40) + "px"; }
        if (br) { const l = br.querySelector(".lace"); const k = Math.min(side ? 0.62 : 0.85, (side ? 440 : 900) / Math.max(1, l.offsetWidth)); l.style.transform = `translateX(-50%) scale(${k.toFixed(3)})`; }
      },
      draw(lt, dur = 2.5) {
        if (bg) bg.style.transform = `scale(${(1 + 0.05 * clamp(lt / dur)).toFixed(4)})`; // slow push-in keeps the still alive
        el.querySelectorAll(".w").forEach((w, i) => { const p = back((lt - i * 0.07) / 0.22); w.style.opacity = i === 0 ? 1 : clamp((lt - i * 0.07) / 0.06); w.style.transform = `scale(${1.35 - 0.35 * p})`; });
        if (bub) { const b = back((lt - 0.3) / 0.25); bub.style.opacity = clamp((lt - 0.3) / 0.08); bub.style.transform = `scale(${0.7 + 0.3 * b})`; }
        if (br) { const b = back((lt - 0.12) / 0.3); br.style.opacity = clamp((lt - 0.12) / 0.08); br.style.transform = `scale(${0.7 + 0.3 * b})`; br.style.filter = "drop-shadow(0 0 26px rgba(255,210,80,.55))"; }
        if (props) props.style.transform = `translateY(${Math.sin(lt * 4) * 8}px)`;
        if (cast) { const c = back(lt / 0.25); cast.style.transform = `translateX(${(1 - c) * 300}px)`; }
        if (fans) [...fans.children].forEach((f, i) => { f.style.transform = `translateY(${Math.abs(Math.sin(lt * 6 + i)) * -18}px)`; });
      } };
  },
  // ── "Kdo chce náramek?" TV quiz: studio lights, the bracelet is the prize ──
  qintro(s) {
    const el = h(`<div class="fill"><div class="qbg" style="background:radial-gradient(90% 60% at 50% 42%,#2b1d52 0%,#120c26 55%,#050309 100%)"></div><div class="qrays"></div>
      <div class="abs" style="left:0;right:0;top:290px;text-align:center"><span class="chip qtag">OFFSIDE KVÍZ</span></div>
      <div class="abs it t qgold" style="left:70px;top:400px;text-align:center">${wordsHTML(s.text)}</div>
      ${s.clubs ? `<div class="abs qclubs" style="left:90px;width:900px;top:780px">${s.clubs.map((c) => `<div class="qcl">${laceHTML(c.code, c.color)}</div>`).join("")}</div>`
        : `<div class="abs kbr qbr" style="left:0;right:0;top:800px">${laceHTML(s.code || "OFF", s.color || "#E30613")}</div>`}
      <div class="abs qsub" style="left:0;right:0;top:1120px;text-align:center"><span class="chip w" style="font-size:52px;padding:20px 38px">${esc(s.sub || "")}</span></div></div>`);
    const br = el.querySelector(".qbr, .qclubs"), sub = el.querySelector(".qsub"), rays = el.querySelector(".qrays"), tag = el.querySelector(".qtag"), multi = !!s.clubs;
    return { el, after() {
        const t = el.querySelector(".t"); fit(t, 940, 320, 160);
        if (multi) { el.querySelectorAll(".qcl .lace").forEach((l) => (l.style.transform = `translateX(-50%) scale(${Math.min(0.36, 280 / Math.max(1, l.offsetWidth)).toFixed(3)})`));
          br.style.top = Math.max(760, t.offsetTop + t.offsetHeight + 70) + "px"; sub.style.top = br.offsetTop + br.offsetHeight + 50 + "px"; return; }
        const l = br.querySelector(".lace"); l.style.transform = `translateX(-50%) scale(${Math.min(0.85, 900 / Math.max(1, l.offsetWidth)).toFixed(3)})`;
        br.style.top = Math.max(800, t.offsetTop + t.offsetHeight + 90) + "px";
      },
      draw(lt) {
        rays.style.transform = `translate(-50%,-50%) rotate(${lt * 14}deg)`;
        tag.style.opacity = clamp(lt / 0.1);
        el.querySelectorAll(".w").forEach((w, i) => { const p = back((lt - 0.05 - i * 0.12) / 0.3); w.style.opacity = clamp((lt - 0.05 - i * 0.12) / 0.06); w.style.transform = `scale(${1.6 - 0.6 * p})`; });
        if (multi) [...br.children].forEach((c, i) => { const b = back((lt - 0.35 - i * 0.06) / 0.3); c.style.opacity = clamp((lt - 0.35 - i * 0.06) / 0.08); c.style.transform = `scale(${0.5 + 0.5 * b})`; });
        else { const b = back((lt - 0.45) / 0.35); br.style.opacity = clamp((lt - 0.45) / 0.08); br.style.transform = `scale(${0.6 + 0.4 * b})`; br.style.filter = `drop-shadow(0 0 ${30 + 14 * Math.sin(lt * 5)}px rgba(255,200,60,.75))`; }
        const c = back((lt - 0.9) / 0.3); sub.style.opacity = clamp((lt - 0.9) / 0.08); sub.style.transform = `scale(${0.7 + 0.3 * c})`;
      } };
  },
  kpromoAll(s) {
    const its = (CAT || []).filter((c) => c.type === "naramek").slice(0, 12);
    const el = h(`<div class="fill">${sceneryHTML("dilna")}<div class="abs" style="left:0;right:0;top:0;bottom:0;background:linear-gradient(rgba(10,10,14,.62),rgba(10,10,14,.62))"></div>
      <div class="abs it t ksh" style="left:70px;top:320px;text-align:center">${accent(s.text)}</div>
      <div class="abs qgrid" style="left:110px;width:860px;top:540px">${its.map((c) => `<div class="qph" style="background-image:url('${c.image}')"><span>${esc(c.code)}</span></div>`).join("")}</div>
      <div class="abs kpr" style="left:0;right:0;top:1230px;text-align:center"><span class="chip">Všechny kluby · i vlastní nápis</span></div>
      <div class="abs kcode" style="left:100px;right:100px;top:1330px;text-align:center"><div class="kbub" style="font-size:40px">${esc(s.sub || "")}</div></div></div>`);
    const P = [...el.querySelectorAll(".qph")], pr = el.querySelector(".kpr"), code = el.querySelector(".kcode"), g = el.querySelector(".qgrid");
    return { el, after() { const t = el.querySelector(".t"); fit(t, 940, 200, 120); g.style.top = Math.max(520, t.offsetTop + t.offsetHeight + 40) + "px";
        pr.style.top = g.offsetTop + g.offsetHeight + 34 + "px"; code.style.top = pr.offsetTop + 100 + "px"; },
      draw(lt) {
        P.forEach((p, i) => { const b = back((lt - 0.1 - i * 0.04) / 0.3); p.style.opacity = clamp((lt - 0.1 - i * 0.04) / 0.08); p.style.transform = `scale(${0.5 + 0.5 * b})`; });
        pr.style.opacity = clamp((lt - 0.7) / 0.15);
        const c = back((lt - 0.95) / 0.3); code.style.opacity = clamp((lt - 0.95) / 0.08); code.style.transform = `scale(${0.7 + 0.3 * c})`;
      } };
  },
  // ── "Tribuna fanoušků": every commenter gets a seat, a fan in their colours and the bracelet they designed ──
  // end card of the guess game: a dare + a mock comment with a tag → people tag friends (shares/reach)
  // ── Válka klubů (fan war)
  vhook(s) {
    const C = (s.clubs || []).slice(0, 12);
    const el = h(`<div class="fill">${dark()}<div class="glow on"></div>
      <div class="abs it t ksh" style="left:70px;top:330px;text-align:center">${wordsHTML(s.text)}</div>
      <div class="abs vsub" style="left:0;right:0;top:640px;text-align:center"><span class="chip w" style="font-size:40px;white-space:normal;max-width:840px;line-height:1.15">${esc(s.sub || "")}</span></div>
      <div class="abs vgrid" style="left:110px;width:820px;top:780px">${C.map((c) => `<div class="vpill" style="background:${c.color}">${esc(c.code)}</div>`).join("")}</div></div>`);
    const P = [...el.querySelectorAll(".vpill")], sub = el.querySelector(".vsub"), g = el.querySelector(".vgrid");
    return { el, after() { const t = el.querySelector(".t"); fit(t, 940, 300, 150); sub.style.top = t.offsetTop + t.offsetHeight + 30 + "px"; g.style.top = sub.offsetTop + sub.offsetHeight + 50 + "px"; },
      draw(lt) {
        el.querySelectorAll(".w").forEach((w, i) => { const p = back((lt - i * 0.08) / 0.25); w.style.opacity = i === 0 ? 1 : clamp((lt - i * 0.08) / 0.06); w.style.transform = `scale(${1.4 - 0.4 * p})`; });
        sub.style.opacity = clamp((lt - 0.3) / 0.15);
        P.forEach((x, i) => { const t0 = 0.4 + i * 0.05, b = back((lt - t0) / 0.3); x.style.opacity = clamp((lt - t0) / 0.08); x.style.transform = `scale(${0.5 + 0.5 * b}) rotate(${Math.sin(lt * 6 + i) * 3}deg)`; });
      } };
  },
  vboard(s) {
    const R = s.rows || [], max = Math.max(1, ...R.map((r) => r.to));
    const row = (r, i) => `<div class="vrow" style="top:${i * 112}px"><div class="vrk">${i + 1}.</div><div class="vpill sm" style="background:${r.color}">${esc(r.code)}</div>
      <div class="vbar"><i style="background:${r.has ? r.color : "#8a8a96"}"></i></div><div class="vpt">0</div><div class="vmv ${r.move > 0 ? "up" : r.move < 0 ? "dn" : ""}">${r.move > 0 ? "▲" : r.move < 0 ? "▼" : ""}</div></div>`;
    const el = h(`<div class="fill">${dark()}<div class="glow"></div>
      <div class="abs it t" style="left:70px;top:350px;text-align:center">${accent(s.text)}</div>
      <div class="abs vtab" style="left:100px;width:840px;top:545px;height:${R.length * 112}px">${R.map(row).join("")}</div></div>`);
    const rows = [...el.querySelectorAll(".vrow")];
    return { el, after() { fit(el.querySelector(".t"), 940, 180, 120); },
      draw(lt, dur = 3.5) {
        rows.forEach((x, i) => { const r = R[i], t0 = 0.2 + i * 0.08, p = ease((lt - t0 - 0.2) / Math.max(0.6, dur * 0.5)), v = Math.round(r.from + (r.to - r.from) * p);
          x.style.opacity = clamp((lt - t0) / 0.1); x.style.transform = `translateX(${(1 - back((lt - t0) / 0.35)) * -600}px)`;
          x.querySelector(".vbar i").style.width = `${Math.max(2, (r.from + (r.to - r.from) * p) / max * 100)}%`; x.querySelector(".vpt").textContent = v.toLocaleString("cs-CZ");
          const mv = x.querySelector(".vmv"); mv.style.opacity = clamp((lt - 1.2) / 0.2); });
      } };
  },
  vrules(s) {
    const el = h(`<div class="fill">${dark()}<div class="glow"></div>
      <div class="abs it t" style="left:70px;top:340px;text-align:center">${accent(s.text)}</div>
      ${(s.rows || []).map(([e, l, v], i) => `<div class="abs vrule" style="left:110px;width:820px;top:${600 + i * 190}px"><span class="vre">${e}</span><span class="it vrl"${s.wide ? ' style="white-space:normal;line-height:1.05"' : ""}>${esc(l)}</span><span class="it vrv">${esc(v)}</span></div>`).join("")}
      <div class="abs vfin" style="left:120px;width:800px;top:${600 + (s.rows || []).length * 190 + 30}px;text-align:center"><span class="chip" style="font-size:38px;white-space:normal;line-height:1.2">${esc(s.sub || "")}</span></div></div>`);
    const R = [...el.querySelectorAll(".vrule")], fin = el.querySelector(".vfin");
    return { el, after() { fit(el.querySelector(".t"), 940, 200, 130); el.querySelectorAll(".vrl").forEach((x) => (s.wide ? fit(x, 560, 120, 54, 36) : fit(x, 520, 110, 52, 30))); },
      draw(lt) { R.forEach((r, i) => { const t0 = 0.2 + i * 0.3, p = back((lt - t0) / 0.35); r.style.opacity = clamp((lt - t0) / 0.1); r.style.transform = `translateX(${(1 - p) * -700}px)`; });
        fin.style.opacity = clamp((lt - 1.0) / 0.2); } };
  },
  // "Padne to?" — one long tension shot: the puck slows down right before the goal line, status lines keep the question open,
  // the payoff (goal + bracelet in the net) comes only at the very end → people watch to the end and rewatch.
  puckshot(s) {
    const code = s.code || "GÓL", col = s.color || "#E30613";
    const el = h(`<div class="fill"><div class="abs" style="left:0;right:0;top:0;bottom:0;background:radial-gradient(90% 70% at 50% 55%,#3d4a62 0%,#232a3a 60%,#0d1018 100%)"></div>
      <div class="abs" style="left:0;right:0;top:0;bottom:0;opacity:.12;background:repeating-linear-gradient(115deg,transparent 0 60px,rgba(255,255,255,.5) 60px 62px,transparent 62px 140px)"></div>
      <div class="abs" style="left:0;right:0;top:1180px;height:12px;background:#1F4FBF;opacity:.8"></div>
      <div class="abs it t ksh" style="left:70px;top:350px;text-align:center">${wordsHTML(s.text)}</div>
      <div class="abs pkst" style="left:0;right:0;top:560px;text-align:center"><span class="chip w" style="font-size:50px;padding:16px 34px">Jde to…</span></div>
      <svg class="abs pkgoal" viewBox="0 0 520 300" style="left:280px;top:690px;width:520px;height:300px">
        <rect x="20" y="20" width="480" height="270" rx="8" fill="rgba(255,255,255,.07)" stroke="#E30613" stroke-width="16"/>
        ${Array.from({ length: 11 }, (_, i) => `<line x1="${40 + i * 44}" y1="28" x2="${40 + i * 44}" y2="282" stroke="rgba(255,255,255,.28)" stroke-width="3"/>`).join("")}
        ${Array.from({ length: 6 }, (_, i) => `<line x1="28" y1="${40 + i * 44}" x2="492" y2="${40 + i * 44}" stroke="rgba(255,255,255,.28)" stroke-width="3"/>`).join("")}</svg>
      <div class="abs pkline" style="left:240px;width:600px;top:1000px;height:10px;border-radius:5px;background:#E30613;opacity:.85"></div>
      <div class="abs pknet" style="left:0;right:0;top:800px;opacity:0">${laceHTML(code, col)}</div>
      <div class="abs pk" style="left:480px;top:1380px;width:120px;height:56px;border-radius:50%;background:radial-gradient(ellipse at 50% 35%,#3a3a44,#08080b 70%);box-shadow:0 10px 24px rgba(0,0,0,.6),inset 0 -8px 0 rgba(0,0,0,.5)"></div>
      <div class="abs pkgol it" style="left:240px;right:240px;top:1120px;text-align:center;font-size:150px;opacity:0;color:#fff">GÓL!</div></div>`);
    const pk = el.querySelector(".pk"), st = el.querySelector(".pkst .chip"), net = el.querySelector(".pknet"), gol = el.querySelector(".pkgol"), goal = el.querySelector(".pkgoal");
    const LINES = s.lines || ["Jde to…", "Skoro… 😬", "No tak!", "Ještě kousek…", "TEĎ?!", "…"];
    return { el, after() { fit(el.querySelector(".t"), 940, 190, 150); const l = net.querySelector(".lace"); l.style.transform = `translateX(-50%) scale(${Math.min(0.5, 440 / Math.max(1, l.offsetWidth)).toFixed(3)})`; },
      draw(lt, dur = 9) {
        el.querySelectorAll(".w").forEach((w, i) => { const p = back((lt - i * 0.08) / 0.25); w.style.opacity = i === 0 ? 1 : clamp((lt - i * 0.08) / 0.06); w.style.transform = `scale(${1.4 - 0.4 * p})`; });
        const hitAt = Math.max(2, dur - 1.6), u = clamp(lt / hitAt);
        // it keeps moving the whole time but slows down right before the line: the last quarter of the way takes half the video
        const f = u < 0.5 ? 0.75 * ease(u / 0.5) : 0.75 + 0.25 * Math.pow((u - 0.5) / 0.5, 2.2);
        const y = 1380 + (880 - 1380) * f, wob = u > 0.5 && u < 1 ? Math.sin(lt * 9) * 5 : 0;
        pk.style.transform = `translate(${wob}px,${y - 1380}px) scale(${1 - 0.25 * f})`;
        const k = Math.min(LINES.length - 1, Math.floor(u * LINES.length));
        st.textContent = lt >= hitAt ? "GÓÓÓL! 🔥" : LINES[k];
        st.parentElement.style.transform = `scale(${1 + 0.05 * Math.sin(lt * (6 + 6 * u))})`;
        const g = lt - hitAt;
        gol.style.opacity = g > 0 ? clamp(g / 0.1) : 0; gol.style.transform = `scale(${g > 0 ? Math.min(1.25, 1.5 - 0.5 * back(g / 0.3)) : 1})`;
        net.style.opacity = g > 0.15 ? clamp((g - 0.15) / 0.1) : 0; net.style.transform = `scale(${g > 0.15 ? 0.6 + 0.4 * back((g - 0.15) / 0.3) : 0.6})`;
        pk.style.opacity = g > 0.1 ? 0 : 1;
        goal.style.transform = g > 0 && g < 0.4 ? `translateX(${Math.sin(g * 80) * 10 * (1 - g / 0.4)}px)` : "";
      } };
  },
  // ── "Odpočet bodů" (numbered list reel): hook + list preview → risk flash → numbered cards ✗→✓ → ticking recap → typed comment
  lhook(s) {
    const P = s.preview || [];
    const el = h(`<div class="fill">${dark()}<div class="glow on"></div>
      <div class="abs it t ksh" style="left:70px;top:320px;text-align:center">${wordsHTML(s.text)}</div>
      <div class="abs lstack" style="left:90px;width:900px;top:700px">${P.map(([ic, tt], i) => `<div class="lrow" style="top:${i * 158}px"><span class="lno">${String(i + 1).padStart(2, "0")}</span><span class="lic">${esc(ic)}</span><span class="ltt">${esc(tt)}</span><span class="lok">✓</span></div>`).join("")}
      <div class="lmore" style="top:${P.length * 158 + 14}px">+ DALŠÍ BODY ↓</div></div></div>`);
    const R = [...el.querySelectorAll(".lrow")], more = el.querySelector(".lmore"), st = el.querySelector(".lstack");
    return { el, after() { const t = el.querySelector(".t"); fit(t, 940, 300, 150); st.style.top = t.offsetTop + t.offsetHeight + 60 + "px"; el.querySelectorAll(".ltt").forEach((x) => { const n = x.textContent.length; x.style.fontSize = (n > 14 ? 50 : n > 10 ? 58 : 68) + "px"; }); },
      draw(lt) {
        el.querySelectorAll(".w").forEach((w, i) => { const p = back((lt - i * 0.08) / 0.25); w.style.opacity = i === 0 ? 1 : clamp((lt - i * 0.08) / 0.06); w.style.transform = `scale(${1.4 - 0.4 * p})`; });
        R.forEach((x, i) => { const t0 = 0.45 + i * 0.12, p = back((lt - t0) / 0.3); x.style.opacity = clamp((lt - t0) / 0.08); x.style.transform = `translateY(${(1 - p) * 90}px) rotate(${(i % 2 ? 1 : -1) * (1 - p) * 4}deg)`; });
        more.style.opacity = clamp((lt - 1.1) / 0.15) * (0.7 + 0.3 * Math.sin(lt * 7));
      } };
  },
  lstakes(s) {
    const el = h(`<div class="fill"><div class="abs" style="left:0;right:0;top:0;bottom:0;background:radial-gradient(80% 60% at 50% 45%,#7a0710 0%,#2a0306 70%,#0b0102 100%)"></div>
      <div class="abs" style="left:0;right:0;top:0;bottom:0;opacity:.18;background:repeating-linear-gradient(0deg,transparent 0 6px,rgba(0,0,0,.9) 6px 9px)"></div>
      <div class="abs it t lstk" style="left:70px;top:640px;text-align:center;color:#fff">${accent(s.text)}</div></div>`);
    const t = el.querySelector(".t");
    return { el, after() { fit(t, 940, 380, 170); },
      draw(lt) { const p = back(lt / 0.22), j = lt < 0.5 ? (Math.sin(lt * 120) * 14 * (1 - lt / 0.5)) : 0;
        t.style.opacity = clamp(lt / 0.06); t.style.transform = `translateX(${j}px) scale(${1.35 - 0.35 * p})`; } };
  },
  litem(s) {
    const n = String(s.num).padStart(2, "0"), hl = String(s.hl || "").toLowerCase();
    const title = esc(s.text);
    const el = h(`<div class="fill">${dark()}<div class="glow"></div>
      <div class="abs lcnt" style="left:80px;top:290px"><span class="it lnum">${n}</span><span class="lof">z ${s.of}</span></div>
      <div class="abs lico" style="left:770px;top:300px">${esc(s.icon || "✓")}</div>
      <div class="abs lcard" style="left:70px;width:940px;top:580px">
        <div class="it lct">${title}</div>
        <div class="lbad"><b>✗</b><span>${esc(s.bad)}</span></div>
        <div class="lgood"><b>✓</b><span>${esc(s.good)}</span></div></div></div>`);
    const card = el.querySelector(".lcard"), bad = el.querySelector(".lbad"), good = el.querySelector(".lgood"), num = el.querySelector(".lcnt"), ico = el.querySelector(".lico");
    void hl;
    return { el, after() { fit(el.querySelector(".lct"), 800, 190, 110, 56); el.querySelectorAll(".lbad span, .lgood span").forEach((x) => fit(x, 680, 150, 68, 40)); },
      draw(lt, dur = 2.2) {
        const p = back(lt / 0.25); num.style.opacity = 1; num.style.transform = `scale(${1.5 - 0.5 * p})`;
        ico.style.transform = `scale(${back((lt - 0.08) / 0.3)}) rotate(${Math.sin(lt * 5) * 6}deg)`;
        const c = back((lt - 0.05) / 0.3); card.style.opacity = clamp((lt - 0.05) / 0.08); card.style.transform = `translateY(${(1 - c) * 120}px)`;
        const flip = Math.min(1.1, dur * 0.42), k = clamp((lt - flip) / 0.18);
        bad.style.opacity = 1 - 0.55 * k; bad.classList.toggle("off", lt >= flip);
        good.style.opacity = clamp((lt - flip) / 0.1); good.style.transform = `scale(${0.8 + 0.2 * back((lt - flip) / 0.3)})`;
        card.classList.toggle("ok", lt >= flip + 0.1);
      } };
  },
  lrecap(s) {
    const R = s.rows || [], two = R.length > 5, rows = two ? Math.ceil(R.length / 2) : R.length;
    const el = h(`<div class="fill">${dark()}<div class="glow on"></div>
      <div class="abs it t ksh" style="left:70px;top:330px;text-align:center">${accent(s.text)}</div>
      <div class="abs lrec" style="left:90px;width:900px;top:560px;height:${rows * 140}px">${R.map((x, i) => `<div class="lrr" style="left:${two && i >= rows ? 460 : 0}px;top:${(two ? i % rows : i) * 140}px;width:${two ? 440 : 900}px"><span class="lbx"></span><span class="lrt">${esc(x)}</span></div>`).join("")}
        ${s.more || s.pill ? `<div class="lrm" style="top:${rows * 140 + 14}px">${esc(s.pill || `+ ${s.more} DALŠÍCH BODŮ VE ZPRÁVÁCH 📩`)}</div>` : ""}</div></div>`);
    const X = [...el.querySelectorAll(".lrr")], rec = el.querySelector(".lrec"), rm = el.querySelector(".lrm");
    return { el, after() { const t = el.querySelector(".t"); fit(t, 940, 200, 120); rec.style.top = t.offsetTop + t.offsetHeight + 60 + "px"; el.querySelectorAll(".lrt").forEach((x) => fit(x, two ? 320 : 760, 70, 52, 28)); },
      draw(lt, dur = 2.6) { const step = Math.max(0.1, Math.min(0.16, (dur - 1.4) / Math.max(1, X.length)));
        X.forEach((x, i) => { const t0 = 0.2 + i * 0.06, p = back((lt - t0) / 0.3); x.style.opacity = clamp((lt - t0) / 0.08); x.style.transform = `translateX(${(1 - p) * -200}px)`;
          x.classList.toggle("on", lt >= 0.6 + i * step); });
        if (rm) { const t1 = 0.6 + X.length * step, p = back((lt - t1) / 0.3); rm.style.opacity = clamp((lt - t1) / 0.1); rm.style.transform = `scale(${0.6 + 0.4 * p + 0.03 * Math.sin(lt * 8)})`; } } };
  },
  lcta(s) {
    const kw = String(s.keyword || "NÁRAMEK");
    const el = h(`<div class="fill">${dark()}<div class="glow on"></div>
      <div class="abs it t ksh" style="left:70px;top:320px;text-align:center">${wordsHTML(s.text)}</div>
      <div class="abs lbox" style="left:130px;width:820px;top:600px"><div class="gcmA">👤</div><div class="lin"><span class="lty"></span><i class="lcur">|</i></div><div class="lsend">➤</div></div>
      <div class="abs it lbig" style="left:60px;width:960px;top:790px;text-align:center">${esc(kw)}</div>
      <div class="abs ldm" style="left:130px;width:820px;top:1060px"><div class="ldh"><span class="ldav">${LOGO}</span><b>offsidestore.cz</b><span>teď</span></div>
        <div class="ldt">${esc(String(s.dm || "").split(/(?<=[.!?📋🎁😅])\s/)[0])}</div><div class="ldb">Otevřít seznam 📋</div></div></div>`);
    const ty = el.querySelector(".lty"), cur = el.querySelector(".lcur"), big = el.querySelector(".lbig"), dm = el.querySelector(".ldm"), box = el.querySelector(".lbox");
    return { el, after() { const t = el.querySelector(".t"); fit(t, 940, 220, 150); box.style.top = t.offsetTop + t.offsetHeight + 50 + "px";
        big.style.top = box.offsetTop + box.offsetHeight + 40 + "px"; fit(big, 940, 230, 200, 90); dm.style.top = big.offsetTop + big.offsetHeight + 40 + "px"; },
      draw(lt, dur = 4.2) {
        el.querySelectorAll(".w").forEach((w, i) => { const p = back((lt - i * 0.1) / 0.28); w.style.opacity = i === 0 ? 1 : clamp((lt - i * 0.1) / 0.08); w.style.transform = `scale(${1.5 - 0.5 * p})`; });
        const b = back((lt - 0.2) / 0.3); box.style.opacity = clamp((lt - 0.2) / 0.08); box.style.transform = `translateY(${(1 - b) * 100}px)`;
        const typed = Math.max(0, Math.min(kw.length, Math.floor((lt - 0.5) / 0.14))); ty.textContent = kw.slice(0, typed);
        cur.style.opacity = Math.floor(lt * 3) % 2 ? 0.2 : 1;
        const tb = 0.5 + kw.length * 0.14 + 0.15, g = back((lt - tb) / 0.3); big.style.opacity = clamp((lt - tb) / 0.08); big.style.transform = `scale(${lt < tb ? 0.4 : 0.4 + 0.6 * g + 0.03 * Math.sin(lt * 8)})`;
        const td = Math.min(dur - 1.2, tb + 0.7), d = back((lt - td) / 0.35); dm.style.opacity = clamp((lt - td) / 0.1); dm.style.transform = `translateY(${(1 - d) * 160}px)`;
      } };
  },
  vcta(s) {
    const el = h(`<div class="fill">${dark()}<div class="glow on"></div>
      <div class="abs it t ksh" style="left:70px;top:${s.tag ? 420 : 520}px;text-align:center">${wordsHTML(s.text)}</div>
      ${s.tag ? `<div class="abs gcm" style="left:140px;width:800px;top:760px"><div class="gcmA">👤</div><div class="gcmB"><b>ty</b><span>${esc(s.tag)}</span></div><div class="gcmH">♡</div></div>` : ""}
      <div class="abs vsub" style="left:0;right:0;top:900px;text-align:center"><span class="chip w kask" style="font-size:46px;white-space:normal;max-width:820px;line-height:1.15">${esc(s.sub || "")}</span></div>${s.share ? actsHTML() : ""}</div>`);
    const sub = el.querySelector(".vsub"), cm = el.querySelector(".gcm"), acts = el.querySelector(".vact");
    return { el, after() { const t = el.querySelector(".t"); fit(t, 940, s.tag ? 280 : 320, 170);
        if (cm) cm.style.top = t.offsetTop + t.offsetHeight + 60 + "px";
        sub.style.top = (cm ? cm.offsetTop + cm.offsetHeight : t.offsetTop + t.offsetHeight) + 60 + "px";
        if (acts) acts.style.top = sub.offsetTop + sub.offsetHeight + 60 + "px"; },
      draw(lt) { el.querySelectorAll(".w").forEach((w, i) => { const p = back((lt - i * 0.1) / 0.28); w.style.opacity = i === 0 ? 1 : clamp((lt - i * 0.1) / 0.08); w.style.transform = `scale(${1.5 - 0.5 * p})`; });
        if (cm) { const c = back((lt - 0.4) / 0.35); cm.style.opacity = clamp((lt - 0.4) / 0.1); cm.style.transform = `translateY(${(1 - c) * 120}px)`; }
        const k = back((lt - 0.6) / 0.35); sub.style.opacity = clamp((lt - 0.6) / 0.1); sub.style.transform = `scale(${0.7 + 0.3 * k + 0.03 * Math.sin(lt * 8) * (lt > 1 ? 1 : 0)})`; drawActs(el, lt); } };
  },
  // phone mockup cycling through club wallpapers (lead magnet "TAPETA")
  tphone(s) {
    const C = s.clubs || [];
    const el = h(`<div class="fill">${dark()}<div class="glow on"></div>
      <div class="abs it t ksh" style="left:70px;top:350px;text-align:center">${wordsHTML(s.text)}</div>
      <div class="abs tph" style="left:340px;width:400px;top:650px;height:760px"><div class="tscr"><div class="tclk">20:15</div><div class="tdt">sobota 12. prosince</div>
        <div class="tlw">${laceHTML(C[0]?.code || "OFF", C[0]?.color || "#E30613")}</div><div class="tnm2">${esc((C[0]?.name || "").toUpperCase())}</div></div></div></div>`);
    const scr = el.querySelector(".tscr"), lw = el.querySelector(".tlw"), nm = el.querySelector(".tnm2"), ph = el.querySelector(".tph");
    const shade = (hex, f) => { const n = parseInt(String(hex).slice(1), 16) || 0, c = (k) => Math.round(((n >> k) & 255) * f); return `rgb(${c(16)},${c(8)},${c(0)})`; };
    let cur = -1;
    const show = (i) => { if (i === cur || !C.length) return; cur = i; const c = C[i % C.length];
      scr.style.background = `radial-gradient(circle at 50% 62%, ${shade(c.color, 0.85)} 0%, ${shade(c.color, 0.32)} 45%, #050507 85%)`;
      lw.innerHTML = laceHTML(c.code, c.color); nm.textContent = (c.name || "").toUpperCase(); const l = lw.querySelector(".lace"); if (l) l.style.transform = `translateX(-50%) scale(${Math.min(0.42, 330 / Math.max(1, l.offsetWidth)).toFixed(3)})`; };
    return { el, after() { fit(el.querySelector(".t"), 940, 260, 140); cur = -1; show(0); },
      draw(lt) {
        el.querySelectorAll(".w").forEach((w, i) => { const p = back((lt - i * 0.08) / 0.25); w.style.opacity = i === 0 ? 1 : clamp((lt - i * 0.08) / 0.06); w.style.transform = `scale(${1.4 - 0.4 * p})`; });
        const p = back((lt - 0.3) / 0.45); ph.style.opacity = clamp((lt - 0.3) / 0.1); ph.style.transform = `translateY(${(1 - p) * 200}px) rotate(${Math.sin(lt * 1.5) * 1.5}deg)`;
        show(Math.max(0, Math.floor((lt - 0.8) / 0.42)));
      } };
  },
  gshare(s) {
    const el = h(`<div class="fill">${dark()}<div class="glow on"></div>
      <div class="abs it t" style="left:70px;top:400px;text-align:center">${wordsHTML(s.text)}</div>
      <div class="abs gcm" style="left:140px;width:800px;top:760px"><div class="gcmA">👤</div><div class="gcmB"><b>ty</b><span>${esc(s.tag || "@kámoš tohle nedáš 😏")}</span></div><div class="gcmH">♡</div></div>
      <div class="abs gsh" style="left:0;right:0;top:1060px;text-align:center"><span class="chip w" style="font-size:46px;white-space:normal;max-width:820px;line-height:1.15">${esc(s.sub || "")}</span></div>${s.share ? actsHTML() : ""}</div>`);
    const cm = el.querySelector(".gcm"), sh = el.querySelector(".gsh"), acts = el.querySelector(".vact");
    return { el, after() { const t = el.querySelector(".t"); fit(t, 940, 300, 150); cm.style.top = t.offsetTop + t.offsetHeight + 70 + "px"; sh.style.top = cm.offsetTop + cm.offsetHeight + 60 + "px";
        if (acts) acts.style.top = sh.offsetTop + sh.offsetHeight + 60 + "px"; },
      draw(lt) {
        el.querySelectorAll(".w").forEach((w, i) => { const p = back((lt - i * 0.1) / 0.28); w.style.opacity = clamp((lt - i * 0.1) / 0.08); w.style.transform = `scale(${1.4 - 0.4 * p})`; });
        const c = back((lt - 0.5) / 0.35); cm.style.opacity = clamp((lt - 0.5) / 0.1); cm.style.transform = `translateY(${(1 - c) * 120}px)`;
        const k = back((lt - 0.9) / 0.35); sh.style.opacity = clamp((lt - 0.9) / 0.1); sh.style.transform = `scale(${0.7 + 0.3 * k + 0.03 * Math.sin(lt * 8) * (lt > 1.3 ? 1 : 0)})`;
        drawActs(el, lt, 1.2);
      } };
  },
  tseats(s) {
    const empty = s.mode === "empty", F = s.fans || [], n = empty ? 9 : F.length, big = s.mode === "hook";
    const seat = (f, i) => f ? `<div class="tseat${big ? " big" : ""}"><div class="tfan">${fanSVG(f.color, f.color2)}</div><div class="tlace">${laceHTML(f.text, f.color)}</div><div class="tname">@${esc(f.name)}</div></div>`
      : `<div class="tseat empty"><div class="tq">?</div><div class="tname">volné místo</div></div>`;
    const el = h(`<div class="fill">${sceneryHTML("tribuna")}<div class="abs" style="left:0;right:0;top:0;bottom:0;background:linear-gradient(rgba(10,10,14,.55),rgba(10,10,14,.55))"></div>
      <div class="abs it t ksh" style="left:70px;top:330px;text-align:center">${wordsHTML(s.text)}</div>
      ${s.sub ? `<div class="abs tsub" style="left:0;right:0;top:560px;text-align:center"><span class="chip ${empty ? "w" : ""}" style="font-size:40px;white-space:normal;max-width:860px">${esc(s.sub)}</span></div>` : ""}
      <div class="abs tgrid${big ? " big" : ""}" style="left:100px;width:880px;top:680px">${Array.from({ length: n }, (_, i) => seat(empty ? null : F[i], i)).join("")}</div></div>`);
    const S = [...el.querySelectorAll(".tseat")], sub = el.querySelector(".tsub"), g = el.querySelector(".tgrid"), bg = el.querySelector(".scenery");
    return { el, after() {
        const t = el.querySelector(".t"); fit(t, 940, 240, 140);
        if (sub) sub.style.top = t.offsetTop + t.offsetHeight + 30 + "px";
        g.style.top = (sub ? sub.offsetTop + sub.offsetHeight + 40 : t.offsetTop + t.offsetHeight + 50) + "px";
        el.querySelectorAll(".tlace .lace").forEach((l) => (l.style.transform = `translateX(-50%) scale(${Math.min(big ? 0.34 : 0.26, (big ? 250 : 220) / Math.max(1, l.offsetWidth)).toFixed(3)})`));
      },
      draw(lt, dur = 3) {
        if (bg) bg.style.transform = `scale(${(1 + 0.04 * clamp(lt / dur)).toFixed(4)})`;
        el.querySelectorAll(".w").forEach((w, i) => { const p = back((lt - i * 0.08) / 0.25); w.style.opacity = clamp((lt - i * 0.08) / 0.06); w.style.transform = `scale(${1.4 - 0.4 * p})`; });
        if (sub) sub.style.opacity = clamp((lt - 0.3) / 0.15);
        const step = empty ? 0.05 : Math.min(0.22, (dur * 0.6) / Math.max(1, n));
        S.forEach((x, i) => { const t0 = 0.35 + i * step, b = back((lt - t0) / 0.3); x.style.opacity = clamp((lt - t0) / 0.08); x.style.transform = `translateY(${(1 - b) * 60}px) scale(${0.7 + 0.3 * b})`;
          const fan = x.querySelector(".tfan"); if (fan && lt > t0 + 0.3) fan.style.transform = `translateY(${-Math.abs(Math.sin(lt * 5 + i)) * 10}px)`; });
      } };
  },
  tstar(s) {
    const f = s.fan || { name: "fan", color: "#E30613", color2: "#fff", text: "OFF" };
    const el = h(`<div class="fill">${sceneryHTML("zapas")}<div class="abs" style="left:0;right:0;top:0;bottom:0;background:linear-gradient(rgba(10,10,14,.5),rgba(10,10,14,.5))"></div><div class="qrays"></div>
      <div class="abs it t ksh qgold" style="left:70px;top:330px;text-align:center">${wordsHTML(s.text)}</div>
      <div class="abs tbig" style="left:340px;width:400px;top:520px">${fanSVG(f.color, f.color2)}</div>
      <div class="abs kbr tbl" style="left:0;right:0;top:1040px">${laceHTML(f.text, f.color)}</div>
      <div class="abs tnm" style="left:0;right:0;top:1250px;text-align:center"><span class="chip" style="font-size:50px">@${esc(f.name)}</span></div></div>`);
    const fan = el.querySelector(".tbig"), br = el.querySelector(".tbl"), nm = el.querySelector(".tnm"), rays = el.querySelector(".qrays");
    return { el, after() { fit(el.querySelector(".t"), 940, 200, 140); const l = br.querySelector(".lace"); l.style.transform = `translateX(-50%) scale(${Math.min(0.8, 860 / Math.max(1, l.offsetWidth)).toFixed(3)})`; },
      draw(lt) {
        rays.style.transform = `translate(-50%,-50%) rotate(${lt * 14}deg)`;
        el.querySelectorAll(".w").forEach((w, i) => { const p = back((lt - i * 0.1) / 0.28); w.style.opacity = clamp((lt - i * 0.1) / 0.06); w.style.transform = `scale(${1.5 - 0.5 * p})`; });
        const a = back((lt - 0.2) / 0.35); fan.style.opacity = clamp((lt - 0.2) / 0.08); fan.style.transform = `translateY(${(1 - a) * 200 - Math.abs(Math.sin(lt * 4)) * 14}px)`;
        const b = back((lt - 0.55) / 0.3); br.style.opacity = clamp((lt - 0.55) / 0.08); br.style.transform = `scale(${0.6 + 0.4 * b})`; br.style.filter = `drop-shadow(0 0 ${26 + 12 * Math.sin(lt * 5)}px rgba(255,200,60,.7))`;
        const c = back((lt - 0.9) / 0.3); nm.style.opacity = clamp((lt - 0.9) / 0.08); nm.style.transform = `scale(${0.7 + 0.3 * c})`;
      } };
  },
  tcta(s) {
    const el = h(`<div class="fill">${sceneryHTML("tribuna")}<div class="abs" style="left:0;right:0;top:0;bottom:0;background:linear-gradient(rgba(10,10,14,.6),rgba(10,10,14,.6))"></div>
      <div class="abs it t ksh" style="left:70px;top:330px;text-align:center">${wordsHTML(s.text)}</div>
      <div class="abs kcode tc1" style="left:110px;right:110px;top:560px;text-align:center"><div class="kbub" style="font-size:46px">${esc(s.sub || "")}<br><span style="color:#E30613">${esc(s.ex || "")}</span></div></div>
      <div class="abs tgrid tc2" style="left:190px;width:700px;top:860px;grid-template-columns:repeat(3,1fr)">${[0, 1, 2].map(() => `<div class="tseat empty"><div class="tq" style="font-size:84px;top:56px">TY?</div><div class="tname">tvoje místo</div></div>`).join("")}</div>
      <div class="abs tc3" style="left:0;right:0;top:1190px;text-align:center"><span class="chip" style="font-size:44px">🔥 1. řada: zbývá ${Number(s.left || 0)} ze ${Number(s.total || 100)} míst</span></div>
      <div class="abs tc4" style="left:0;right:0;top:1300px;text-align:center"><span class="chip w" style="font-size:40px">➕ Follow = tvoje místo na tribuně</span></div></div>`);
    const A = [".tc1", ".tc2", ".tc3", ".tc4"].map((k) => el.querySelector(k));
    return { el, after() { const t = el.querySelector(".t"); fit(t, 940, 220, 140); A[0].style.top = t.offsetTop + t.offsetHeight + 50 + "px";
        A[1].style.top = A[0].offsetTop + A[0].offsetHeight + 60 + "px"; A[2].style.top = A[1].offsetTop + A[1].offsetHeight + 40 + "px"; A[3].style.top = A[2].offsetTop + 100 + "px"; },
      draw(lt) {
        el.querySelectorAll(".w").forEach((w, i) => { const p = back((lt - i * 0.08) / 0.25); w.style.opacity = clamp((lt - i * 0.08) / 0.06); w.style.transform = `scale(${1.4 - 0.4 * p})`; });
        A.forEach((x, i) => { const t0 = 0.3 + i * 0.3, b = back((lt - t0) / 0.3); x.style.opacity = clamp((lt - t0) / 0.08); x.style.transform = `scale(${0.7 + 0.3 * b + (i === 2 && lt > 1.6 ? 0.03 * Math.sin(lt * 8) : 0)})`; });
      } };
  },
  qshop(s) {
    const its = (s.items || []).map((id) => (CAT || []).find((c) => c.id === id)).filter(Boolean);
    const el = h(`<div class="fill"><div class="qbg" style="background:radial-gradient(90% 60% at 50% 42%,#2b1d52 0%,#120c26 55%,#050309 100%)"></div>
      <div class="abs it t qgold" style="left:70px;top:320px;text-align:center">${accent(s.text)}</div>
      <div class="abs qgrid" style="left:110px;width:860px;top:560px">${its.map((c) => `<div class="qph" style="background-image:url('${c.image}')"><span>${esc(c.code)}</span></div>`).join("")}</div>
      <div class="abs qs1" style="left:0;right:0;top:1250px;text-align:center"><span class="chip" style="font-size:42px;padding:18px 32px">${esc(s.sub || "")}</span></div>
      <div class="abs kurl" style="left:0;right:0;top:1360px;text-align:center"><span class="chip w" style="font-size:40px">🧵 offsidestore.cz</span></div></div>`);
    const P = [...el.querySelectorAll(".qph")], s1 = el.querySelector(".qs1"), url = el.querySelector(".kurl"), g = el.querySelector(".qgrid");
    return { el, after() { const t = el.querySelector(".t"); fit(t, 940, 200, 120); g.style.top = Math.max(540, t.offsetTop + t.offsetHeight + 50) + "px";
        s1.style.top = g.offsetTop + g.offsetHeight + 40 + "px"; url.style.top = s1.offsetTop + 110 + "px"; },
      draw(lt) {
        P.forEach((p, i) => { const b = back((lt - 0.1 - i * 0.05) / 0.3); p.style.opacity = clamp((lt - 0.1 - i * 0.05) / 0.08); p.style.transform = `scale(${0.5 + 0.5 * b})`; });
        const c = back((lt - 0.9) / 0.3); s1.style.opacity = clamp((lt - 0.9) / 0.08); s1.style.transform = `scale(${0.7 + 0.3 * c})`;
        url.style.opacity = clamp((lt - 1.2) / 0.2);
      } };
  },
  qend(s) {
    const el = h(`<div class="fill"><div class="qbg" style="background:radial-gradient(90% 60% at 50% 42%,#2b1d52 0%,#120c26 55%,#050309 100%)"></div><div class="qrays"></div>
      <div class="abs it t qgold" style="left:70px;top:330px;text-align:center">${wordsHTML(s.text)}</div>
      <div class="abs qslots" style="left:0;right:0;top:660px;text-align:center">${[1, 2, 3].map((n) => `<span class="qslot"><small>${n}.</small>?</span>`).join("")}</div>
      <div class="abs qask2" style="left:0;right:0;top:980px;text-align:center"><span class="chip" style="font-size:44px;padding:18px 32px">${esc(s.ex || "Napiš 3 písmena do komentů 👇")}</span></div>
      <div class="abs kcode" style="left:110px;right:110px;top:1130px;text-align:center"><div class="kbub" style="font-size:46px">${esc(s.sub || "")}</div></div></div>`);
    const slots = [...el.querySelectorAll(".qslot")], ask = el.querySelector(".qask2"), bub = el.querySelector(".kcode"), rays = el.querySelector(".qrays");
    return { el, after() { fit(el.querySelector(".t"), 940, 260, 140); },
      draw(lt) {
        rays.style.transform = `translate(-50%,-50%) rotate(${lt * 14}deg)`;
        el.querySelectorAll(".w").forEach((w, i) => { const p = back((lt - i * 0.1) / 0.28); w.style.opacity = clamp((lt - i * 0.1) / 0.06); w.style.transform = `scale(${1.5 - 0.5 * p})`; });
        slots.forEach((x, i) => { const p = back((lt - 0.3 - i * 0.15) / 0.3); x.style.opacity = clamp((lt - 0.3 - i * 0.15) / 0.08); x.style.transform = `scale(${(0.5 + 0.5 * p) * (1 + (lt > 1.2 ? 0.05 * Math.sin(lt * 6 + i) : 0))})`; });
        const a = back((lt - 0.9) / 0.3); ask.style.opacity = clamp((lt - 0.9) / 0.08); ask.style.transform = `scale(${0.7 + 0.3 * a})`;
        const b = back((lt - 1.3) / 0.3); bub.style.opacity = clamp((lt - 1.3) / 0.08); bub.style.transform = `scale(${0.7 + 0.3 * b})`;
      } };
  },
  qask(s0) {
    // the video NEVER shows the right answer (also for quizzes created before this rule): no 50:50, no lock-in, no green
    const s = { ...s0, open: true, hide: [], fifty: false };
    const L = ["A", "B", "C", "D"], hide = s.hide;
    const steps = (s.ladder || []).map((x, k) => `<span class="qstep ${k < s.step ? (s.open ? "seen" : "done") : k === s.step ? "cur" : ""}">${k < s.step && !s.open ? "✓ " : ""}${esc(x)}</span>`).join("");
    const el = h(`<div class="fill"><div class="qbg" style="background:radial-gradient(90% 60% at 50% 40%,#2b1d52 0%,#120c26 55%,#050309 100%)"></div>
      <div class="abs qlad" style="left:70px;right:70px;top:250px;text-align:center">${steps}</div>
      ${s.code ? `<div class="abs kbr qbr" style="left:0;right:0;top:350px">${laceHTML(s.code, s.color || "#E30613")}</div>` : `<div class="abs qprz" style="left:0;right:0;top:360px;text-align:center"><span class="chip qtag" style="font-size:44px">${esc(s.prize || "🎁 3/3 = SLEVA")}</span></div>`}
      <div class="abs qbox" style="left:90px;width:900px;top:500px"><div class="qq">${esc(s.text)}</div></div>
      ${(s.answers || []).map((a, k) => `<div class="abs qa" data-k="${k}" style="left:90px;width:900px;top:${800 + k * 140}px"><b>${L[k]}</b><span>${esc(a)}</span></div>`).join("")}
      ${s.fifty ? `<div class="abs qfifty" style="left:0;right:0;top:1010px;text-align:center"><span>50:50</span></div>` : ""}
      <div class="abs qend" style="left:0;right:0;top:1380px;text-align:center"><span class="chip ${s.last && !s.open ? "" : "w"}" style="font-size:44px;padding:18px 34px">${s.last && !s.open ? "Napiš A, B, C nebo D 👇" : "⏱ 10"}</span></div></div>`);
    const A = [...el.querySelectorAll(".qa")], box = el.querySelector(".qbox"), br = el.querySelector(".qbr"), end = el.querySelector(".qend"), endC = end.querySelector(".chip"), ff = el.querySelector(".qfifty");
    return { el, after() {
        const q = el.querySelector(".qq"); fit(q, 820, 260, 70, 40);
        if (br) { const l = br.querySelector(".lace"); l.style.transform = `translateX(-50%) scale(${Math.min(0.6, 560 / Math.max(1, l.offsetWidth)).toFixed(3)})`; }
        const top = Math.max(800, box.offsetTop + box.offsetHeight + 46); A.forEach((a, k) => (a.style.top = top + k * 140 + "px"));
        end.style.top = Math.max(1380, top + 4 * 140 + 10) + "px";
        if (ff) ff.style.top = top + 190 + "px";
      },
      draw(lt, dur = 5) {
        const qb = back(lt / 0.3); box.style.opacity = clamp(lt / 0.06); box.style.transform = `scale(${0.8 + 0.2 * qb})`;
        if (br) { br.style.opacity = 1; br.style.filter = `drop-shadow(0 0 ${18 + 10 * Math.sin(lt * 5)}px rgba(255,200,60,.7))`; }
        const tFifty = Math.min(dur * 0.42, 2.4), tLock = dur - 1.5, tShow = dur - 0.95;
        A.forEach((a, k) => {
          const t0 = 0.35 + k * 0.12, p = ease((lt - t0) / 0.25);
          a.style.opacity = hide.includes(k) && lt > tFifty + 0.35 ? 0.18 : clamp((lt - t0) / 0.08);
          a.style.transform = `translateX(${(1 - p) * (k % 2 ? 260 : -260)}px)`;
          a.classList.toggle("gone", hide.includes(k) && lt > tFifty + 0.35);
          a.classList.toggle("lock", !s.open && !s.last && k === s.correct && lt > tLock && lt < tShow);
          a.classList.toggle("ok", !s.open && !s.last && k === s.correct && lt >= tShow);
          if (!s.open && !s.last && k === s.correct && lt >= tShow) a.style.transform = `scale(${1 + 0.06 * Math.exp(-(lt - tShow) * 6)})`;
          if (s.last && !s.open) a.style.transform += ` scale(${lt > 1.6 ? 1 + 0.025 * Math.sin(lt * 7 + k) : 1})`;
        });
        if (ff) { const f = back((lt - tFifty) / 0.25); ff.style.opacity = lt < tFifty ? 0 : clamp(1 - (lt - tFifty - 0.7) / 0.2); ff.style.transform = `scale(${0.5 + 0.5 * f}) rotate(-6deg)`; }
        if (s.open) { const tEnd = Math.max(1.5, dur - 1.1), left = Math.max(0, Math.ceil(10 * (1 - lt / tEnd))); endC.textContent = lt >= tEnd ? "🤔 TVŮJ TIP?" : `⏱ ${left}`; endC.classList.toggle("qtip", lt >= tEnd); end.style.opacity = clamp((lt - 0.8) / 0.15); end.style.transform = lt >= tEnd ? `scale(${1 + 0.12 * Math.exp(-(lt - tEnd) * 6)})` : ""; }
        else if (s.last) { const c = back((lt - 1.4) / 0.3); end.style.opacity = clamp((lt - 1.4) / 0.08); end.style.transform = `scale(${0.7 + 0.3 * c + (lt > 2 ? 0.04 * Math.sin(lt * 8) : 0)})`; }
        else { const left = Math.max(0, Math.ceil(10 * (1 - lt / Math.max(0.1, tLock)))); endC.textContent = lt >= tShow ? "✓ SPRÁVNĚ!" : lt >= tLock ? "🔒 KONEČNÁ" : `⏱ ${left}`; endC.classList.toggle("qok", lt >= tShow); end.style.opacity = clamp((lt - 0.8) / 0.15); }
      } };
  },
  // "Koho podepsat?" candidate card: player, club bracelet, 3 stats, strength — and the secret (the open loop)
  kcand(s) {
    const stars = (n) => "★".repeat(n) + "☆".repeat(Math.max(0, 5 - n)), c = s.club || {};
    const el = h(`<div class="fill">${sceneryHTML("satna")}<div class="abs" style="left:0;right:0;top:0;bottom:0;background:linear-gradient(rgba(10,10,14,.6),rgba(10,10,14,.6))"></div>
      ${s.mystery ? `<div class="abs" style="left:0;right:0;top:250px;text-align:center"><span class="chip kep kmy">${esc(s.mystery)}</span></div>` : ""}
      <div class="abs kcd" style="left:110px;width:860px;top:360px">
        <div class="kcL">${esc(s.letter || "A")}</div>
        <div class="kcTop"><div class="pav kcAv">${playerSVG({ jersey: c.color || "#E30613", trim: "#ffffff", num: s.num || "" })}</div>
          <div class="kcId"><div class="it kcN">${esc(s.text || "")}</div><div class="kcP">${esc((s.pos || "").replace(/^./, (x) => x.toUpperCase()))} · ${esc(String(s.age || ""))} let</div>
            <div class="kcBr">${laceHTML(c.code || "OFF", c.color || "#E30613")}</div></div></div>
        ${(s.stats || []).map(([l, n]) => `<div class="kcS"><span>${esc(l)}</span><b>${stars(n)}</b></div>`).join("")}
        <div class="kcPlus">✅ ${esc(s.plus || "")}</div>
        <div class="kcSec">❓ ${esc(s.sub || "")}</div></div></div>`);
    const card = el.querySelector(".kcd"), sec = el.querySelector(".kcSec"), S = [...el.querySelectorAll(".kcS, .kcPlus")], br = el.querySelector(".kcBr");
    return { el, after() {
        fit(el.querySelector(".kcN"), 440, 110, 96, 50);
        const l = br.querySelector(".lace"); l.style.transform = `scale(${Math.min(0.5, 420 / Math.max(1, l.offsetWidth)).toFixed(3)})`;
      },
      draw(lt, dur = 3.5) {
        const k = back(lt / 0.3); card.style.opacity = clamp(lt / 0.06); card.style.transform = `translateX(${(1 - k) * (s.letter === "B" ? 500 : -500)}px) rotate(${(s.letter === "B" ? 1.2 : -1.2) * k}deg)`;
        br.style.filter = `drop-shadow(0 0 ${14 + 8 * Math.sin(lt * 5)}px rgba(255,200,60,.6))`;
        S.forEach((x, i) => { x.style.opacity = clamp((lt - 0.3 - i * 0.12) / 0.1); });
        const t = Math.max(0.9, dur * 0.55), p = back((lt - t) / 0.3); sec.style.opacity = clamp((lt - t) / 0.08); sec.style.transform = `scale(${0.7 + 0.3 * p + (lt > t + 0.4 ? 0.02 * Math.sin(lt * 9) : 0)})`;
      } };
  },
  // reward card: a custom bracelet weaves itself letter by letter + discount code by DM + configurator
  kpromo(s) {
    // stories: never one club — the end card shows the whole range (every fan base) + custom text in the configurator
    if (s.all || SPEC?.kasa?.mode === "pribeh") return SCENES.kpromoAll(s);
    // sales card: REAL product photo of the story's bracelet (catalog), price, free shipping for a comment, configurator
    const item = (CAT || []).find((c) => c.id === s.item) || (CAT || []).find((c) => c.type === "naramek" && c.code === s.code);
    const conf = (CAT || []).find((c) => /zakladni-konfiguracni-naramek/.test(c.image || ""));
    const photo = item?.image || conf?.image, price = item?.price || conf?.price;
    const el = h(`<div class="fill">${sceneryHTML("dilna")}<div class="abs" style="left:0;right:0;top:0;bottom:0;background:rgba(10,10,14,.6)"></div>
      <div class="abs it t ksh" style="left:70px;top:330px;text-align:center">${accent(s.text)}</div>
      <div class="abs kph" style="left:290px;width:500px;top:580px;height:460px;border-radius:44px;border:8px solid #fff;overflow:hidden;background:#222 center/cover no-repeat;${photo ? `background-image:url('${photo}')` : ""};box-shadow:0 30px 80px rgba(0,0,0,.6)"></div>
      <div class="abs kpr" style="left:0;right:0;top:1075px;text-align:center"><span class="chip">${esc(item ? `${item.code} · ${item.short || item.club || ""}` : `„${s.code || "TVŮJ NÁPIS"}“ · na míru`)}${price ? ` · ${price} Kč` : ""}</span></div>
      <div class="abs kcode" style="left:100px;right:100px;top:1185px;text-align:center"><div class="kbub" style="font-size:42px">${esc(s.sub || "")}</div></div>
      <div class="abs kurl" style="left:0;right:0;top:1400px;text-align:center"><span class="chip w" style="font-size:40px">🧵 offsidestore.cz${item ? "" : " · konfigurátor"}</span></div></div>`);
    const ph = el.querySelector(".kph"), pr = el.querySelector(".kpr"), code = el.querySelector(".kcode"), url = el.querySelector(".kurl");
    return { el, after() { fit(el.querySelector(".t"), 940, 200, 120); },
      draw(lt) {
        const k = back((lt - 0.1) / 0.35); ph.style.opacity = clamp((lt - 0.1) / 0.08); ph.style.transform = `rotate(${(-3 * k).toFixed(2)}deg) scale(${(0.75 + 0.25 * k + 0.02 * Math.sin(lt * 3)).toFixed(4)})`;
        pr.style.opacity = clamp((lt - 0.45) / 0.15);
        const c = back((lt - 0.7) / 0.3); code.style.opacity = clamp((lt - 0.7) / 0.08); code.style.transform = `scale(${0.7 + 0.3 * c})`;
        url.style.opacity = clamp((lt - 1.0) / 0.2);
      } };
  },
  // product inside the story: the REAL catalogue item (photo, name, price, description) + the "our product" label. No CTA here.
  eprod(s) {
    const c = s.card || {}, it = (CAT || []).find((x) => x.id === s.item) || {}, photo = it.image || c.image;
    const el = h(`<div class="fill">${sceneryHTML("dilna")}<div class="abs" style="left:0;right:0;top:0;bottom:0;background:rgba(10,10,14,.72)"></div>
      <div class="abs edis" style="left:0;right:0;top:250px;text-align:center"><span class="chip" style="font-size:34px;padding:12px 26px;background:#fff;color:#111">${esc(s.disclosure || "NÁŠ PRODUKT")}</span></div>
      <div class="abs it t ksh" style="left:70px;top:350px;text-align:center">${accent(s.text)}</div>
      <div class="abs kph" style="left:290px;width:500px;top:620px;height:460px;border-radius:44px;border:8px solid #fff;overflow:hidden;background:#222 center/cover no-repeat;${photo ? `background-image:url('${photo}')` : ""};box-shadow:0 30px 80px rgba(0,0,0,.6)"></div>
      <div class="abs kpr" style="left:0;right:0;top:1125px;text-align:center"><span class="chip">${esc(c.name || it.name || "")}${c.price || it.price ? ` · ${c.price || it.price} Kč` : ""}</span></div>
      <div class="abs sb" style="left:110px;right:110px;top:1235px;text-align:center"><div class="kbub" style="font-size:40px">${esc(s.sub || "")}</div></div></div>`);
    const ph = el.querySelector(".kph"), pr = el.querySelector(".kpr"), sb = el.querySelector(".sb");
    return { el, after() { fit(el.querySelector(".t"), 940, 220, 110); const pc = pr.querySelector(".chip"); if (pc.offsetWidth > 940) pc.style.fontSize = Math.floor(parseFloat(getComputedStyle(pc).fontSize) * 920 / pc.offsetWidth) + "px"; },
      draw(lt) {
        const k = back((lt - 0.1) / 0.35); ph.style.opacity = clamp((lt - 0.1) / 0.08); ph.style.transform = `rotate(${(-3 * k).toFixed(2)}deg) scale(${(0.75 + 0.25 * k + 0.02 * Math.sin(lt * 3)).toFixed(4)})`;
        pr.style.opacity = clamp((lt - 0.45) / 0.15); sb.style.opacity = clamp((lt - 0.7) / 0.2);
      } };
  },
  // ── "Kasa: stavíme spolu" series ──
  kbeat(s) {
    const el = h(`<div class="fill">${dark()}<div class="glow"></div>
      <div class="abs kemo" style="left:70px;right:70px;top:400px;text-align:center;font-size:250px;line-height:1">${esc(s.emoji || "🏒")}</div>
      <div class="abs it t" style="left:70px;top:760px;text-align:center">${wordsHTML(s.text)}</div>
      <div class="abs sb" style="left:100px;right:100px;top:1110px;text-align:center;font:700 50px/1.3 Montserrat">${esc(s.sub || "")}</div></div>`);
    const emo = el.querySelector(".kemo"), sb = el.querySelector(".sb");
    return { el, after() { const t = el.querySelector(".t"); fit(t, 940, 300, 140); sb.style.top = (t.offsetTop + t.offsetHeight + 44) + "px"; },
      draw(lt) {
        const a = back(lt / 0.4); emo.style.transform = `scale(${0.3 + 0.7 * a}) rotate(${(1 - a) * -20 + Math.sin(lt * 3) * 3}deg)`;
        el.querySelectorAll(".w").forEach((w, i) => { const p = back((lt - 0.15 - i * 0.09) / 0.28); w.style.opacity = i === 0 ? 1 : clamp((lt - 0.15 - i * 0.09) / 0.08); w.style.transform = `scale(${1.5 - 0.5 * p})`; });
        sb.style.opacity = clamp((lt - 0.6) / 0.25); sb.style.transform = `translateY(${(1 - ease((lt - 0.6) / 0.3)) * 40}px)`;
      } };
  },
  kgoal(s) {
    const pct = s.target ? Math.min(1, s.kasa / s.target) : 0;
    const el = h(`<div class="fill">${dark()}<div class="glow"></div>
      <div class="abs" style="left:0;right:0;top:340px;text-align:center"><span class="chip">DÍL ${s.episode || 1}</span></div>
      <div class="abs it t" style="left:70px;top:470px;text-align:center">${accent(s.text)}</div>
      ${s.target || s.kasa ? `<div class="abs kbar" style="left:110px;right:110px;top:860px"><i></i></div>
        <div class="abs it kval" style="left:70px;right:70px;top:960px;text-align:center;font-size:84px">0</div>` : `<div class="abs" style="left:0;right:0;top:860px;text-align:center;font-size:230px;line-height:1">🏆</div>`}
      <div class="abs sb" style="left:100px;right:100px;top:1130px;text-align:center;font:700 50px/1.3 Montserrat">${esc(s.sub || "")}</div></div>`);
    const bar = el.querySelector(".kbar i"), val = el.querySelector(".kval"), sbk = el.querySelector(".sb");
    return { el, after() {
        fit(el.querySelector(".t"), 940, 330, 140);
        if (val) { val.textContent = `⭐ ${Number(s.kasa || 0).toLocaleString("cs-CZ")}${s.target ? " / " + Number(s.target).toLocaleString("cs-CZ") : ""} ${s.unit === "Kč" ? "Kč" : s.unit === "🧵" ? "🧵" : "bodů"}`;
          val.style.whiteSpace = "nowrap"; fit(val, 940, 100, 84, 40); sbk.style.top = Math.max(1130, val.offsetTop + val.offsetHeight + 50) + "px"; }
      },
      draw(lt) {
        const p = ease((lt - 0.3) / 1.1);
        if (bar) bar.style.width = `${Math.max(4, (s.target ? pct : 0.5) * 100 * p)}%`;
        const u = s.unit === "Kč" ? "Kč" : s.unit === "🧵" ? "tkaniček" : "bodů";
        if (val) val.textContent = `${s.unit === "Kč" ? "💰" : "⭐"} ${Math.round((s.kasa || 0) * p).toLocaleString("cs-CZ")}${s.target ? ` / ${Number(s.target).toLocaleString("cs-CZ")}` : ""} ${u}`;
      } };
  },
  kpledge(s) {
    const v = s.values || {}, rows = [["❤️", "LAJK", v.like], ["💬", "KOMENTÁŘ", v.com], ["🔁", "SDÍLENÍ", v.share], ["➕", "FOLLOW", v.follow]];
    const el = h(`<div class="fill">${dark()}<div class="glow"></div>
      <div class="abs it t" style="left:70px;top:330px;text-align:center">${accent(s.text)}</div>
      ${rows.map(([e, l], i) => `<div class="krow" style="top:${600 + i * 180}px"><span class="kic">${e}</span><span class="it kl">${l}</span><span class="it kam" data-v="${rows[i][2]}">0</span></div>`).join("")}
      <div class="abs sb" style="left:100px;right:100px;top:1350px;text-align:center;font:700 44px/1.3 Montserrat;opacity:.9">${accent(s.reward || "")}</div></div>`);
    const unit = s.unit || "Kč";
    const R = [...el.querySelectorAll(".krow")], sb = el.querySelector(".sb");
    return { el, after() { fit(el.querySelector(".t"), 940, 230, 120); },
      draw(lt) {
        R.forEach((r, i) => {
          const t0 = 0.15 + i * 0.28, p = ease((lt - t0) / 0.3), am = r.querySelector(".kam"), target = +am.dataset.v;
          r.style.opacity = clamp((lt - t0) / 0.1); r.style.transform = `translateX(${(1 - p) * -700}px)`;
          const nn = Math.round(target * ease((lt - t0 - 0.1) / 0.5)); am.textContent = unit === "Kč" ? `${nn.toLocaleString("cs-CZ")} Kč` : unit === "🧵" ? `+${nn.toLocaleString("cs-CZ")} 🧵` : `+${nn.toLocaleString("cs-CZ")} b.`;
          am.style.transform = `scale(${1 + 0.25 * Math.exp(-Math.max(0, lt - t0 - 0.6) * 8) * (lt > t0 + 0.6 ? 1 : 0)})`;
        });
        sb.style.opacity = clamp((lt - 1.4) / 0.3);
      } };
  },
  kchoice(s) {
    const card = (L, o, x) => `<div class="kcard" style="left:${x}px"><div class="it kL">${L}</div><div class="kce">${esc(o?.emoji || "")}</div><div class="it kct">${esc(o?.text || "")}</div>${o?.cost ? `<div class="kcost${s.kasa && o.cost > s.kasa ? " no" : ""}">${Number(o.cost).toLocaleString("cs-CZ")} 🧵</div>` : ""}</div>`;
    const el = h(`<div class="fill">${dark()}<div class="glow"></div>
      <div class="abs it t" style="left:70px;top:380px;text-align:center">${accent(s.text)}</div>
      ${card("A", s.a, 90)}${card("B", s.b, 570)}
      <div class="abs" style="left:0;right:0;top:1250px;text-align:center"><span class="chip w kask" style="font-size:54px;padding:20px 40px">Napiš A, nebo B 👇</span></div>
      ${s.own ? `<div class="abs kown" style="left:140px;width:800px;top:1372px;text-align:center;font:700 34px/1.3 Montserrat;color:#fff;opacity:0">…nebo vlastní nápad 💡 vyhrává nejlajkovanější koment</div>` : ""}</div>`);
    const C = [...el.querySelectorAll(".kcard")], ask = el.querySelector(".kask"), own = el.querySelector(".kown");
    return { el, after() { fit(el.querySelector(".t"), 940, 240, 140); el.querySelectorAll(".kct").forEach((x) => fit(x, 360, 130, 60, 30)); },
      draw(lt) {
        C.forEach((c, i) => { const p = back((lt - 0.2 - i * 0.2) / 0.4); c.style.opacity = clamp((lt - 0.2 - i * 0.2) / 0.1); c.style.transform = `translateY(${(1 - p) * 300}px) rotate(${i ? 2 : -2}deg)`; });
        const k = back((lt - 0.9) / 0.35); ask.style.opacity = clamp((lt - 0.9) / 0.1); ask.style.display = "inline-block"; ask.style.transform = `scale(${0.6 + 0.4 * k + 0.04 * Math.sin(lt * 8) * (lt > 1.3 ? 1 : 0)})`;
        if (own) own.style.opacity = clamp((lt - 1.5) / 0.2);
      } };
  },
  ghook: (s) => GUESS.hook(s, 1920), gclue: (s) => GUESS.clue(s, 1920), gcount: (s) => GUESS.count(s, 1920), greveal: (s) => GUESS.reveal(s, 1920),
  hook(s) {
    const el = h(`<div class="fill">${dark()}<div class="abs it" style="left:70px;top:0;text-align:center">${wordsHTML(s.text)}</div></div>`);
    return { el, after() { const t = el.querySelector(".it"); fit(t, 940, 560, 170); t.style.top = (790 - t.offsetHeight / 2) + "px"; },
      draw(lt) { el.querySelectorAll(".w").forEach((w, i) => { const p = back((lt - i * 0.1) / 0.28); w.style.opacity = i === 0 ? 1 : clamp((lt - i * 0.1) / 0.08); w.style.transform = `scale(${1.5 - 0.5 * p})`; }); } };
  },
  product(s) {
    const it = item(s.item);
    const el = h(`<div class="fill"><div class="photo dim" style="background-image:url('${it.image}')"></div>
      ${s.num ? `<div class="abs it" style="right:60px;top:240px;font-size:180px">${s.num}</div>` : ""}
      <div class="abs chip w" style="right:60px;top:${s.num ? 440 : 260}px">${it.price ? it.price + " Kč" : ""}</div>
      <div class="abs it code" style="left:64px;top:1250px;font-size:250px;text-shadow:0 10px 40px rgba(0,0,0,.6)">${esc(s.text)}</div>
      <div class="abs chip club" style="left:70px;top:1140px">${esc(s.sub || "")}</div></div>`);
    const ph = el.querySelector(".photo"), code = el.querySelector(".code"), club = el.querySelector(".club");
    return { el, draw(lt, dur) {
      ph.style.transform = `scale(${1.22 - 0.1 * ease(lt / 0.3) - 0.05 * (lt / dur)})`;
      const p = back((lt - 0.08) / 0.3); code.style.transform = `translateX(${(1 - p) * -300}px)`; code.style.opacity = clamp(lt / 0.12);
      const q = back((lt - 0.25) / 0.3); club.style.transform = `scale(${q})`; club.style.opacity = clamp((lt - 0.25) / 0.1);
    } };
  },
  fact(s) {
    const it = s.item ? item(s.item) : null;
    const el = h(`<div class="fill">${dark()}
      ${it ? `<div class="photo" style="bottom:840px;background-image:url('${it.image}')"></div><div class="abs" style="left:0;right:0;top:610px;height:480px;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.75) 55%,#000)"></div>` : ""}
      <div class="abs txt" style="left:70px;right:70px;top:${it ? 1010 : 620}px">
        ${s.num ? `<div class="it red" style="font-size:92px;margin-bottom:12px">0${s.num}</div>` : ""}
        <div class="it hl" style="font-size:104px">${accent(s.text)}</div>
        <div class="sb" style="font:600 46px/1.3 Montserrat;margin-top:30px;max-width:${it ? 560 : 940}px;opacity:.92">${esc(s.sub || "")}</div></div></div>`);
    const ph = el.querySelector(".photo"), txt = el.querySelector(".txt");
    return { el, after() {
        fit(el.querySelector(".hl"), 940, 340, 104);
        // keep the whole text block inside the safe zone (design bottom 1600): shrink the subtitle if needed
        const sb = el.querySelector(".sb"); let fs = 46;
        while (txt.offsetTop + txt.offsetHeight > 1600 && fs > 30) { fs -= 2; sb.style.fontSize = fs + "px"; }
      },
      draw(lt, dur) {
        if (ph) ph.style.transform = `scale(${1.15 - 0.12 * (lt / dur)})`;
        const p = ease(lt / 0.35); txt.style.transform = `translateY(${(1 - p) * 120}px)`; txt.style.opacity = p;
      } };
  },
  quiz(s) {
    const it = item(s.item);
    const el = h(`<div class="fill">${dark()}<div class="photo dim" style="opacity:0;background-image:url('${it.image}')"></div>
      <div class="abs" style="left:0;right:0;top:300px;text-align:center"><span class="chip w q">POZNÁŠ KLUB?</span></div>
      <div class="lw abs" style="left:0;right:0;top:700px">${laceHTML(s.text, it.color || "#E30613")}</div>
      <div class="abs bar" style="left:240px;top:960px;height:16px;width:600px;border-radius:9px;background:rgba(255,255,255,.18)"><div style="height:100%;width:0;background:#E30613;border-radius:9px"></div></div>
      <div class="abs it name" style="left:80px;right:80px;top:1000px;text-align:center;font-size:100px;opacity:0">${esc(it.short || s.sub)}</div>
      <div class="abs" style="left:0;right:0;top:1140px;text-align:center"><span class="chip full" style="opacity:0">${esc(s.sub || "")}</span></div></div>`);
    const chs = el.querySelectorAll(".ch"), lw = el.querySelector(".lw"), ph = el.querySelector(".photo"), bar = el.querySelector(".bar div"),
      barW = el.querySelector(".bar"), name = el.querySelector(".name"), full = el.querySelector(".full"), q = el.querySelector(".q");
    const rv = s.reveal || 1.7;
    return { el, draw(lt) {
      chs.forEach((c, i) => { const p = back((lt - 0.1 - i * 0.22) / 0.3); c.style.transform = `translateY(${(1 - p) * -260}px)`; c.style.opacity = clamp((lt - 0.1 - i * 0.22) / 0.08); });
      bar.style.width = clamp(lt / rv) * 100 + "%";
      const r = ease((lt - rv) / 0.3);
      ph.style.opacity = r; barW.style.opacity = 1 - r; q.style.opacity = 1 - r;
      lw.style.transform = `translateY(${-r * 260}px)`;
      const b = back((lt - rv) / 0.32); name.style.opacity = clamp((lt - rv) / 0.08); name.style.transform = `scale(${0.4 + 0.6 * Math.min(1, b)})`;
      full.style.opacity = clamp((lt - rv - 0.2) / 0.15);
    } };
  },
  letters(s) {
    const el = h(`<div class="fill">${dark()}<div class="lw abs" style="left:0;right:0;top:640px">${laceHTML(s.text, s.color || "#E30613")}</div>
      <div class="abs" style="left:0;right:0;top:900px;text-align:center"><span class="chip w price">290 Kč</span></div></div>`);
    const chs = [...el.querySelectorAll(".ch")], price = el.querySelector(".price"), lace = el.querySelector(".lace");
    return { el, after() { const w = lace.offsetWidth; if (w > 930) lace.style.transform = `translateX(-50%) scale(${930 / w})`; },
      draw(lt) {
        let n = 0;
        chs.forEach((c, i) => { const t0 = 0.15 + i * 0.3; const p = back((lt - t0) / 0.3); if (lt >= t0) n++;
          c.style.transform = `translateY(${(1 - p) * -260}px) rotate(${(1 - p) * -25}deg)`; c.style.opacity = clamp((lt - t0) / 0.08); });
        price.textContent = (290 + Math.max(0, n - 3) * 12) + " Kč";
      } };
  },
  poll(s) {
    const its = (s.items || []).map(item);
    const el = h(`<div class="fill">${dark()}<div class="abs it ttl" style="left:70px;top:360px;font-size:96px">${accent(s.text)}</div>
      ${its.map((it, i) => `<div class="row" style="top:${570 + i * 228}px;right:80px"><div class="n">${i + 1}</div><div class="th" style="background-image:url('${it.image}')"></div>
        <div><div class="t">${esc(it.short || it.name)}</div><div class="s">${esc(it.club || "")}</div></div></div>`).join("")}</div>`);
    const rows = el.querySelectorAll(".row"), ttl = el.querySelector(".ttl");
    return { el, after() { fit(ttl, 940, 190, 96); },
      draw(lt) {
        ttl.style.opacity = clamp(lt / 0.2);
        rows.forEach((r, i) => { const p = back((lt - 0.2 - i * 0.32) / 0.3); r.style.opacity = clamp((lt - 0.2 - i * 0.32) / 0.1); r.style.transform = `translateX(${(1 - Math.min(1, p)) * 500}px)`; });
      } };
  },
  code(s) {
    const el = h(`<div class="fill">${dark()}<div class="ticket" style="top:420px"><div style="font:800 46px Montserrat;letter-spacing:.18em;opacity:.8">SLEVOVÝ KÓD</div>
      <div class="it" style="font-size:150px;margin:30px 0">${esc(s.text)}</div><div class="it red" style="font-size:210px">−15 %</div>
      <div style="font:600 44px Montserrat;margin-top:30px;opacity:.9">${esc(s.sub || "")}</div></div></div>`);
    const t = el.querySelector(".ticket");
    return { el, draw(lt) { const p = back(lt / 0.35); t.style.transform = `scale(${0.6 + 0.4 * p}) rotate(${(1 - p) * -8}deg)`; t.style.opacity = clamp(lt / 0.1); } };
  },
  cta(s) {
    const shop = plain(s.text).replace(/\.cz$/i, "");
    const el = h(`<div class="fill">${dark()}
      <svg viewBox="0 0 74 92" class="abs big" style="left:465px;top:250px;width:150px;height:186px"><circle cx="10" cy="58" r="10" fill="#fff"/><rect x="30" y="0" width="14" height="92" rx="3" fill="#fff"/><circle cx="64" cy="20" r="10" fill="#E30613"/></svg>
      <div class="abs" style="left:0;right:0;top:510px;text-align:center"><div class="shop">${CART}<span>${esc(shop)}<b>.CZ</b></span></div></div>
      <div class="abs it sb" style="left:60px;right:60px;top:700px;text-align:center;font-size:64px">${accent(s.sub || "")}</div>
      <div class="abs" style="left:0;right:0;top:815px;text-align:center"><span class="chip w">${SPEC?.keyword ? `💬 NAPIŠ ${esc(SPEC.keyword)} 👇` : "Odkaz máš v profilu ↗"}</span></div></div>`);
    const parts = [el.querySelector(".big"), el.querySelector(".shop").parentElement, el.querySelector(".sb"), el.querySelector(".chip")];
    return { el, after() { const sh = el.querySelector(".shop"); if (sh.offsetWidth > 1000) sh.style.transform = `scale(${1000 / sh.offsetWidth})`;
        const sb = el.querySelector(".sb"), ch = el.querySelector(".chip").parentElement; ch.style.top = Math.max(815, sb.offsetTop + sb.offsetHeight + 30) + "px"; },
      draw(lt) { parts.forEach((p, i) => { const k = back((lt - i * 0.12) / 0.3); p.style.opacity = clamp((lt - i * 0.12) / 0.1); p.style.transform = `translateY(${(1 - k) * 80}px)`; }); } };
  },
};

function timeline(spec, voice) {
  const sc = spec.scenes, off = voice?.at ?? 0.25;
  const out = [];
  if (voice?.words?.length) {
    let wi = 0;
    sc.forEach((s, i) => {
      const n = (s.say || "").split(/\s+/).filter(Boolean).length;
      s._w = [wi, wi + n];
      const first = n && voice.words[wi] ? voice.words[wi][0] + off : null;
      wi += n;
      let start = i === 0 ? 0 : first != null ? first - 0.12 : out[i - 1].start + (sc[i - 1].dur || 2);
      if (i > 0) start = Math.max(start, out[i - 1].start + 0.5);
      out.push({ start });
    });
    const last = voice.words[voice.words.length - 1][1] + off;
    out.forEach((o, i) => (o.end = i < out.length - 1 ? out[i + 1].start : Math.max(last + 1.3, o.start + 2.6)));
  } else {
    let t = 0;
    sc.forEach((s) => { out.push({ start: t, end: t + (s.dur || 2) }); t += s.dur || 2; });
  }
  // no voice yet but karaoke wanted (episodes): word timings estimated from the text (≈15 letters / s) → same captions as with a voice
  let synth = null;
  if (!voice?.words?.length && spec.karaoke) {
    synth = [];
    sc.forEach((s, i) => {
      const ws = (s.say || "").split(/\s+/).filter(Boolean); s._w = [synth.length, synth.length + ws.length];
      const len = (w) => (w.match(/[\p{L}\p{N}]/gu) || []).length + 1, tot = ws.reduce((a, w) => a + len(w), 0) || 1;
      const t0 = out[i].start + 0.15 + (s.hush || 0), span = Math.min(out[i].end - t0 - 0.2, tot / 15);
      let u = t0; for (const w of ws) { const d = span * len(w) / tot; synth.push([u - off, u + d - off, w]); u += d; }
    });
  }
  return { scenes: out, total: out[out.length - 1].end, off, synth };
}

// Safe zone for Instagram Reels + TikTok UI (top bar, bottom caption, right action rail):
// every reel's foreground (texts, cards, avatar, captions, bubble) lives in a layer that maps the design
// area x 60–1020 / y 230–1610 into the middle of x 60–1020 / y 250–1480. Backgrounds (photos, pattern, gradients) stay full-bleed.
// centered horizontally (x 60–1020 → ≈116–953; the rail rule below y 800 is right ≤ 945) and vertically in y 250–1480
const SAFE = { s: 0.86 }; SAFE.tx = 530 - 540 * SAFE.s; SAFE.ty = 250 + (1230 - 1380 * SAFE.s) / 2 - 230 * SAFE.s;
const safeLayer = () => { const d = h(`<div class="safe"></div>`); d.style.transform = `translate(${SAFE.tx}px,${SAFE.ty}px) scale(${SAFE.s})`; return d; };
const isBg = (c) => c.matches(".darkpat, .studio, .photo, .glow, .flash, .scenery") ||
  (!c.textContent.trim() && !c.querySelector("svg, .pav, .lace, .ch, div[style*='background-image']") && /gradient/.test(c.getAttribute("style") || ""));
function safeWrap(el) { const box = safeLayer(); [...el.children].forEach((c) => { if (!isBg(c)) box.appendChild(c); }); el.appendChild(box); }

// measure only once every face is really loaded — otherwise fit() sizes text with a fallback font and it overflows later
let fontsP = null;
const fontsReady = () => (fontsP ||= Promise.all(["600 40px Montserrat", "700 40px Montserrat", "800 40px Montserrat", "800 italic 40px Montserrat", "900 italic 40px Montserrat", "700 40px Oswald"]
  .map((f) => document.fonts.load(f, "AÁČĎŽž09"))).then(() => document.fonts.ready));
// ── Look: the bracelet is always on screen. Every scene that used the black OFFSIDE pattern gets a real product photo
// behind it (scene 0 sharp = the product is visible in the very first frame; the rest blurred and darkened so text reads).
// Photos rotate through the products of the video, so the background changes on every cut.
function heroImages(spec) {
  const ids = [];
  const add = (id) => { const it = item(id); if (it.image && !ids.includes(it.image)) ids.push(it.image); };
  if (spec.hero) add(spec.hero);
  (spec.scenes || spec.slides || []).forEach((x) => { if (x.item) add(x.item); (x.items || []).forEach(add); });
  const clubs = CAT.filter((i) => i.type === "naramek" && i.image);
  let r = (spec.seed >>> 0) || 7; const rnd = () => (r = (r * 1103515245 + 12345) >>> 0) / 4294967296;
  const pool = [...clubs].sort(() => rnd() - 0.5);
  for (const it of pool) { if (ids.length >= 4) break; if (!ids.includes(it.image)) ids.push(it.image); }
  return ids;
}
function photoBg(el, img, sharp) {
  const dp = el.querySelector(":scope > .darkpat"); if (!dp || !img) return false;
  dp.classList.add("herobg"); dp.innerHTML = `<div class="hph${sharp ? " sharp" : ""}" style="background-image:url('${img}')"></div><div class="hsh"></div>`;
  el.classList.add("onphoto"); return true;
}
// ── Size: most scenes were designed top-heavy (content in the upper half, empty bottom). After layout, the foreground
// is measured (ink, not boxes) and scaled up to 1.35× and centred in the safe area (scene 0: kept in the upper part
// so the product photo stays visible below the hook). Scenes built around their own photo/scenery are left alone.
const NOZOOM = new Set(["lstakes", "kscene", "kbeat", "kgoal", "kpledge", "kchoice", "kpromo", "kcand", "eprod", "product", "letters", "puckshot", "tseats", "tstar"]);
function inkBox(root) {
  // box of everything visible: element boxes (what the safe-zone audit checks) + text ink
  const sr = stage.getBoundingClientRect(), k = stage.offsetWidth / sr.width; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const take = (r) => { if (r.width < 2 || r.height < 2) return; x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); };
  const walk = (n, top) => {
    if (n.nodeType === 3) { if (n.textContent.trim()) { const rg = document.createRange(); rg.selectNodeContents(n); [...rg.getClientRects()].forEach(take); } return; }
    if (n.nodeType !== 1) return; const cs = getComputedStyle(n); if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity < 0.05) return;
    if (!top) take(n.getBoundingClientRect());
    if (!n.matches("svg")) [...n.childNodes].forEach((c) => walk(c, false));
  };
  walk(root, true); if (x0 > 1e8) return null;
  const toD = (x, y) => [((x - sr.left) * k - SAFE.tx) / SAFE.s, ((y - sr.top) * k - SAFE.ty) / SAFE.s];
  const [a, b] = toD(x0, y0), [c, d] = toD(x1, y1); return { x: a, y: b, w: c - a, h: d - b };
}
// design area of the safe layer: x 60–1020, y 230–1610 (= the IG/TikTok safe zone on screen)
const AREA = { x0: 70, x1: 1010, y0: 236, y1: 1600 };
function autofill(sc, i, dur, type) {
  const safe = sc.el.querySelector(":scope > .safe"); sc.zoom = { k: 1, dx: 0, dy: 0 };
  if (!safe || NOZOOM.has(type) || sc.el.querySelector(".photo, .scenery, .studio")) return;
  const pre = i === 0 ? 1.2 : 0; sc.el.style.transform = "";
  // measure the widest state of the scene (early pop-ins overshoot, late states add rows)
  let b = null; for (const f of [0.35, 0.6, 0.92]) { sc.draw(dur * f + pre, dur + pre); const m = inkBox(safe);
    if (m) b = b ? (() => { const x = Math.min(b.x, m.x), y = Math.min(b.y, m.y); return { x, y, w: Math.max(b.x + b.w, m.x + m.w) - x, h: Math.max(b.y + b.h, m.y + m.h) - y }; })() : m; }
  if (!b || b.w < 50) return;
  // already touching the edges: leave the scene exactly as designed
  if (b.x < AREA.x0 || b.x + b.w > AREA.x1 || b.y < AREA.y0 || b.y + b.h > AREA.y1) return;
  const top = 345, bot = i === 0 ? 1180 : AREA.y1 - 140; // below the logo (screen y ≈ 342); room for captions at the bottom
  let k = Math.max(1, Math.min(1.3, (AREA.x1 - AREA.x0) / b.w, (bot - top) / b.h));
  if (b.h * k > bot - top) k = 1;
  const cy = i === 0 && b.h * k <= bot - top ? top + (b.h * k) / 2 : (top + bot) / 2;
  let dx = 540 - (b.x + b.w / 2) * k, dy = cy - (b.y + b.h / 2) * k;
  // clamp into the area (never move content out of the safe zone)
  const nx0 = b.x * k + dx, nx1 = (b.x + b.w) * k + dx, ny0 = b.y * k + dy, ny1 = (b.y + b.h) * k + dy;
  if (nx0 < AREA.x0) dx += AREA.x0 - nx0; if (nx1 > AREA.x1) dx -= nx1 - AREA.x1;
  if (ny0 < Math.min(345, b.y)) dy += Math.min(345, b.y) - ny0; if (ny1 > AREA.y1) dy -= ny1 - AREA.y1;
  if (k < 1.02 && Math.abs(dy) < 40 && Math.abs(dx) < 20) return;
  const z = document.createElement("div"); z.className = "zoom"; [...safe.childNodes].forEach((n) => z.appendChild(n)); safe.appendChild(z);
  z.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${k.toFixed(3)})`; sc.zoom = { k, dx, dy };
}
window.loadReel = async (spec, catalog, voice) => {
  CAT = catalog; SPEC = spec;
  stage.className = "";
  stage.innerHTML = "";
  await fontsReady();
  const tl = timeline(spec, voice);
  const scenes = spec.scenes.map((s) => { const sc = (SCENES[s.type] || SCENES.hook)(s); safeWrap(sc.el); sc.el.style.display = "none"; stage.appendChild(sc.el); return sc; });
  const wipe = h(`<div class="wipe"></div>`); stage.appendChild(wipe);
  const flash = h(`<div class="cutflash"></div>`); stage.appendChild(flash);
  stage.insertAdjacentHTML("beforeend", LOGO.replace('class="logo"', 'class="logo reel"'));
  const fg = safeLayer(); stage.appendChild(fg);
  const cap = h(`<div class="cap" style="top:1250px"></div>`); fg.appendChild(cap);
  const bubble = h(`<div class="bubble" style="display:none"></div>`); fg.appendChild(bubble);
  const masc = makeMascot("sticker"); stage.appendChild(masc);
  if (!spec.mascot?.on) masc.style.display = "none";
  const imgs = spec.bg === "dark" ? [] : heroImages(spec);
  scenes.forEach((sc, i) => { sc.el.style.display = "";
    if (imgs.length) photoBg(sc.el, imgs[i % imgs.length], i === 0); // before layout: the photo look changes text metrics
    sc.after?.();
    if (spec.fill !== false) autofill(sc, i, tl.scenes[i].end - tl.scenes[i].start, spec.scenes[i].type);
    sc.el.style.display = "none"; });
  R = { spec, tl, scenes, cap, bubble, masc, voice, wipe, flash, last: -1 };
  return { total: tl.total, scenes: tl.scenes };
};

function mouthAt(t) {
  const v = R.voice;
  if (v?.env?.length) {
    const k = Math.floor((t - R.tl.off) * 30);
    if (k < 0 || k >= v.env.length) return 0;
    const a = ((v.env[k - 1] || 0) + 2 * v.env[k] + (v.env[k + 1] || 0)) / 4;
    return clamp((a - 0.1) * 1.9);
  }
  return null;
}

// skip captions when (almost) every spoken word is already written in the scene
const toks = (x) => plain(x).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9]+/).filter((w) => w.length > 1);
function onScreen(s) {
  if (s._on !== undefined) return s._on;
  const have = new Set(toks(`${s.text || ""} ${s.sub || ""} ${(s.items || []).map((id) => item(id).short).join(" ")}`));
  const said = toks(s.say);
  return (s._on = said.length > 0 && said.filter((w) => have.has(w)).length / said.length >= 0.75);
}

// captions never cover anything: find the free horizontal band nearest to the preferred spot
// (layout boxes without animation transforms, so the caption does not jump while things fly in)
const OBST = ".vact, .lrm, .lstack, .lcnt, .lico, .lcard, .lrec, .lbox, .lbig, .ldm, .pkst, .pkgoal, .pkgol, .pknet, .tph, .vgrid, .vsub, .vtab, .vrule, .vfin, .gcm, .gsh, .kown, .tgrid, .tsub, .tbig, .tbl, .tnm, .tc1, .tc3, .tc4, .qgrid, .qs1, .qclubs, .qprz, .qslots, .qask2, .kcd, .qa, .qbox, .qlad, .qend, .qsub, .kph, .kcode, .kbub, .kprops, .kcast, .kbr, .kfans, .it, .sb, .chip, .gcard, .gfact, .shop, .ticket, .lace, .row, .pav, .gring, .big, .txt > *, .ch";
function boxOf(el, root) {
  let x = 0, y = 0, e = el;
  while (e && e !== root) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}
function placeCaption(cap, sceneEl, pref, key) {
  const root = sceneEl.querySelector(".safe") || stage;
  if (R.capKey === key) { cap.style.top = R.capTop + "px"; if (R.capTop < 0) cap.style.display = "none"; return; }
  const sr = stage.getBoundingClientRect(), k = stage.offsetWidth / sr.width;
  const obs = [...sceneEl.querySelectorAll(OBST)].filter((e) => !e.closest(".pat")).map((e) => {
    if (e.offsetParent !== undefined) { if (!e.offsetParent || !e.offsetWidth) return null; const b = boxOf(e, root), z = R.scenes.find((x) => x.el === sceneEl)?.zoom; return z && z.k !== 1 || z?.dy ? { x: b.x * z.k + z.dx, y: b.y * z.k + z.dy, w: b.w * z.k, h: b.h * z.k } : b; }
    const r = e.getBoundingClientRect(); if (!r.width) return null; // SVG: screen → design coordinates of the safe layer
    return { x: ((r.left - sr.left) * k - SAFE.tx) / SAFE.s, y: ((r.top - sr.top) * k - SAFE.ty) / SAFE.s, w: r.width * k / SAFE.s, h: r.height * k / SAFE.s };
  }).filter(Boolean);
  const m = R.masc, b = R.bubble, cta = sceneEl === R.scenes[R.spec.scenes.findIndex((x) => x.type === "cta")]?.el;
  const mw = cta ? 660 : 400; // resting size/place, not mid-animation
  const toD = (x, y, w, hh) => ({ x: (x - SAFE.tx) / SAFE.s, y: (y - SAFE.ty) / SAFE.s, w: w / SAFE.s, h: hh / SAFE.s });
  const si = R.scenes.findIndex((x) => x.el === sceneEl), acting = R.spec.scenes[si]?.type === "kscene";
  if (m.style.display !== "none" && acting) { const side = R.scenes[si].side, aw = side ? 480 : 520; obs.push(toD(side ? 40 : 290, side ? 1040 : 1010, aw, aw * 700 / 640)); } // Offík plays the scene
  else if (m.style.display !== "none") obs.push(toD(cta ? 210 : 660, 1920 - mw * 700 / 640 + 40, mw, mw * 700 / 640));
  if (b.style.display !== "none") obs.push(boxOf(b, b.offsetParent));
  obs.push(toD(0, 0, 1080, 345)); // logo + top bar
  cap.style.top = pref + "px";
  const h = cap.offsetHeight, x0 = 60, x1 = 1020, pad = 18;
  const free = (top) => top + h < 1610 && obs.every((o) => o.x + o.w < x0 || o.x > x1 || top + h + pad <= o.y || top >= o.y + o.h + pad);
  const cands = [pref]; for (let d = 40; d < 1400; d += 40) cands.push(pref + d, pref - d);
  const top = cands.find((c) => c >= 240 && free(c));
  R.capKey = key; R.capTop = top ?? -1;
  if (top == null) cap.style.display = "none"; else cap.style.top = top + "px";
}

window.renderAt = (t) => {
  const { spec, tl, scenes, cap, bubble, masc } = R;
  let i = tl.scenes.findIndex((s) => t < s.end);
  if (i < 0) i = tl.scenes.length - 1;
  const s = spec.scenes[i], seg = tl.scenes[i], lt = t - seg.start, dur = seg.end - seg.start;
  if (R.last !== i) { scenes.forEach((sc, k) => (sc.el.style.display = k === i ? "" : "none")); R.last = i; }
  // frame 0 must already show the full hook (people decide in the first frame) → the opening scene is pre-rolled
  const pre = i === 0 ? 1.2 : 0;
  scenes[i].draw(lt + pre, dur + pre);
  // seamless loop: the last 0.35 s fades into the opening frame, so the replay starts without a visible cut
  if (spec.loop && scenes.length > 1) {
    // (dip, never both at once: 0.15 s the last scene fades out, then 0.15 s the hook frame fades in)
    const rem = i === scenes.length - 1 ? dur - lt : 9, s0 = scenes[0].el;
    if (rem < 0.15) { scenes[i].el.style.opacity = "0"; s0.style.display = ""; s0.style.opacity = clamp(1 - rem / 0.15).toFixed(3); scenes[0].draw(1.2, 3.2); }
    else if (rem < 0.3) { scenes[i].el.style.opacity = ((rem - 0.15) / 0.15).toFixed(3); if (i !== 0) s0.style.display = "none"; }
    else { scenes[i].el.style.opacity = ""; s0.style.opacity = ""; if (i !== 0) s0.style.display = "none"; }
  }
  const hph = scenes[i].el.querySelector(".hph"); if (hph) hph.style.transform = `scale(${(1.08 + 0.05 * clamp(lt / Math.max(1, dur))).toFixed(4)})`;
  const pat = scenes[i].el.querySelector(".pat"); if (pat) pat.style.transform = `rotate(-28deg) translateX(${-60 - t * 38}px)`;
  // transitions: each scene punches in, a red diagonal wipe covers the cut (±0.17 s)
  const hard = spec.cuts === "hard"; // cartoon stories: clean hard cuts, no wipe / flash / punch-in
  const punch = hard ? 0 : 1 - ease(lt / 0.28);
  // energy: pulse on every beat of the 128 BPM bed, shake on the hook / reveal hit
  const beatPh = (t % (60 / 128)) / (60 / 128), pulse = spec.music !== false ? 0.016 * Math.exp(-beatPh * 9) : 0;
  const hit = !hard && (s.type === "hook" || s.type === "ghook" || s.type === "greveal") && lt < 0.3 ? (1 - lt / 0.3) : 0;
  const sx = hit ? Math.sin(t * 97) * 14 * hit : 0, sy = hit ? Math.cos(t * 83) * 10 * hit : 0;
  const sc = 1 + (i > 0 ? 0.07 * punch : 0) + pulse;
  scenes[i].el.style.transform = sc !== 1 || hit ? `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) scale(${sc.toFixed(4)})` : "";
  // white flash right after every cut
  const since = i > 0 ? t - tl.scenes[i].start : 9;
  R.flash.style.opacity = !hard && since >= 0 && since < 0.12 ? String(0.32 * (1 - since / 0.12)) : "0";
  let wd = null;
  if (!hard) for (let k = 1; k < tl.scenes.length; k++) { const d = t - tl.scenes[k].start; if (Math.abs(d) < 0.17) { wd = d; break; } }
  R.wipe.style.display = wd == null ? "none" : "";
  if (wd != null) R.wipe.style.transform = `translateX(${(wd / 0.17) * 1700}px) skewX(-16deg)`;

  // captions: the 1–3 word group around the current word
  const words = R.voice?.words?.length ? R.voice.words : tl.synth;
  cap.style.display = "none";
  if (words?.length && !s.noCaption && s._w && s._w[1] > s._w[0] && !onScreen(s)) {
    const say = s.say.split(/\s+/).filter(Boolean);
    let cur = -1;
    for (let w = s._w[0]; w < s._w[1]; w++) if (words[w] && words[w][0] + tl.off <= t) cur = w;
    if (cur >= 0 && t < words[Math.min(cur, words.length - 1)][1] + tl.off + 0.6) {
      const groups = []; let g = [];
      say.forEach((w, k) => { g.push(k); if (g.length >= 3 || g.map((x) => say[x]).join(" ").length > 14 || /[.,!?…]$/.test(w)) { groups.push(g); g = []; } });
      if (g.length) groups.push(g);
      const rel = cur - s._w[0], grp = groups.find((x) => x.includes(rel)) || [];
      cap.innerHTML = grp.map((k) => `<span class="${k === rel ? "on" : ""}">${esc(say[k].replace(/[,.]$/, ""))}</span>`).join(" ");
      cap.style.display = "";
      placeCaption(cap, scenes[i].el, ({ cta: 900, poll: 1640, code: 1420, letters: 1150, ghook: 1500, gclue: 1500, gcount: 1440, greveal: 1420, gshare: 1440 }[s.type] || 1250), `${i}:${grp[0]}`);
    }
  }

  // mascot: sticker bottom-right, big for the CTA
  const isCta = s.type === "cta", actor = s.type === "kscene";
  const k = isCta ? back(lt / 0.45) : 0;
  const enter = back(t / 0.5);
  let w = 400 + (660 - 400) * k;
  let x = 660 + (210 - 660) * k;
  let y = 1920 - w * 700 / 640 + 40 + (1 - enter) * 500;
  if (actor) { const a = i > 0 && spec.scenes[i - 1].type === "kscene" ? 1 : back(lt / 0.35), side = scenes[i].side; w = side ? 480 : 520; x = (side ? 40 : 290) - (1 - a) * 700; y = (side ? 1040 : 1010) + Math.sin(t * 6) * 8; } // Offík plays the scene
  Object.assign(masc.style, { width: w + "px", left: x + "px", top: y + "px" });
  let open = mouthAt(t);
  bubble.style.display = "none";
  if (open == null && !R.voice?.words?.length) { // no voice: talk while the bubble shows the line
    const talking = s.say && lt < Math.min(dur * 0.75, 0.2 + s.say.length * 0.06);
    open = talking ? Math.abs(Math.sin(t * Math.PI * 5.2)) * 0.8 : 0;
    const norm = (x) => plain(x).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const adds = !["product", "fact", "quiz", "poll", "ghook", "gclue", "gcount", "greveal", "gshare", "tphone", "puckshot", "vhook", "vboard", "vrules", "vcta", "kbeat", "kgoal", "kpledge", "kchoice", "kscene", "kpromo", "eprod", "qintro", "qask", "qend", "qshop", "kcand", "tseats", "tstar", "tcta"].includes(s.type) && norm(s.say) !== norm(s.text);
    if (spec.mascot?.bubble && s.say && spec.mascot?.on && !s.noBubble && adds) {
      bubble.textContent = plain(s.say);
      bubble.style.display = "";
      bubble.style.opacity = clamp((lt - 0.15) / 0.15);
      if (isCta) Object.assign(bubble.style, { left: "120px", right: "", top: "915px", bottom: "" });
      else Object.assign(bubble.style, { left: "", right: "300px", top: "", bottom: "500px" });
    }
  }
  poseMascot(masc.querySelector("svg"), { t, open, wave: isCta ? 1 : actor ? 0.6 : 0.35, excited: isCta || actor ? 1 : 0 });
  return i;
};

/* ───────────────────────── CAROUSELS ───────────────────────── */
let C = null;
const mascotAt = (left, top, width, bubble, opts = {}) => {
  const m = makeMascot("sticker");
  Object.assign(m.style, { left: left + "px", top: top + "px", width: width + "px" });
  poseMascot(m.querySelector("svg"), { t: opts.t ?? 0.15, open: opts.open ?? 0.55, wave: 1, excited: 1 });
  const frag = [m];
  if (bubble) {
    const b = h(`<div class="bubble">${esc(bubble)}</div>`);
    b.classList.add("side");
    Object.assign(b.style, { right: (1080 - left + 8) + "px", top: (top + 20) + "px" });
    frag.unshift(b);
  }
  return frag;
};

// story safe zone: y 250–1580 (profile header above, reply bar below), x 60–1020
const stk = (top, hh, label, l = 90, r = 90) => `<div class="stk" style="left:${l}px;right:${r}px;top:${top}px;height:${hh}px"><span>${esc(label)}</span></div>`;
const stkLabel = (s) => s.sticker ? `Sem dej nálepku: ${s.sticker.kind}` : "";
const SPL = () => SPEC?.slides?.find((x) => x.player)?.player || {};
const storyAvatar = (mystery, style) => `<div class="pav${mystery ? " myst" : ""}" style="${style}">${playerSVG({ jersey: SPL().colors?.[0], trim: SPL().colors?.[1], num: SPL().num, mystery })}</div>`;
const SLIDES = {
  spoll(s) {
    const [a, b] = (s.items || []).map(item);
    const card = (it, x, rot) => `<div class="abs scard" style="left:${x}px;top:770px;transform:rotate(${rot}deg)"><div class="photo" style="background-image:url('${it.image}')"></div>
      <div class="abs" style="left:0;right:0;bottom:26px;text-align:center"><span class="chip">${esc(it.code)}</span><div class="it" style="font-size:54px;margin-top:10px;text-shadow:0 4px 18px rgba(0,0,0,.7)">${esc(it.short)}</div></div></div>`;
    const el = h(`<div class="fill">${dark()}<div class="glow"></div>
      <div class="abs it t" style="left:70px;top:330px;text-align:center">${accent(s.text)}</div>
      ${card(a, 70, -3)}${card(b, 560, 3)}<div class="abs it vs" style="left:70px;right:70px;top:1010px;text-align:center;font-size:120px">VS</div>
      ${stk(1365, 190, stkLabel(s))}</div>`);
    return { el, after() { fit(el.querySelector(".t"), 940, 250, 130); } };
  },
  squiz(s) {
    const el = h(`<div class="fill">${dark()}<div class="glow"></div>
      ${storyAvatar(true, "left:330px;top:290px;width:420px")}
      <div class="abs it t" style="left:70px;top:780px;text-align:center">${accent(s.text)}</div>
      <div class="gcard cur" style="top:960px;left:70px;right:70px;height:150px"><div class="gic">${clueIcon("career")}</div><div class="gtx"><div class="glab">NÁPOVĚDA · ${esc(s.label || "")}</div><div class="gval">${esc(s.sub || "")}</div></div></div>
      ${stk(1160, 400, stkLabel(s))}</div>`);
    return { el, after() { fit(el.querySelector(".t"), 940, 150, 130); fit(el.querySelector(".gval"), 760, 80, 46, 24); } };
  },
  sreveal(s) {
    const el = h(`<div class="fill">${dark()}<div class="glow on"></div>
      <div class="abs" style="left:0;right:0;top:290px;text-align:center"><span class="chip">ODPOVĚĎ</span></div>
      ${storyAvatar(false, "left:260px;top:400px;width:560px")}
      <div class="abs" style="left:70px;width:940px;top:1040px;display:flex;flex-direction:column;align-items:center;gap:30px">
        <div class="it t" style="text-align:center">${esc(plain(s.text))}</div>
        <div style="width:880px;text-align:center;font:700 46px/1.3 Montserrat">${accent(s.sub || "")}</div>
        <span class="chip w">Kolik z vás to dalo? 👀</span></div></div>`);
    return { el, after() { fit(el.querySelector(".t"), 940, 240, 140); } };
  },
  sask(s) {
    const el = h(`<div class="fill">${dark()}<div class="glow"></div>
      <div class="abs it t" style="left:70px;top:360px;text-align:center">${accent(s.text)}</div>
      <div class="abs sb" style="left:110px;right:110px;top:720px;text-align:center;font:700 46px/1.3 Montserrat;opacity:.9">${esc(s.sub || "")}</div>
      ${stk(870, 330, stkLabel(s))}</div>`);
    return { el, extra: () => mascotAt(720, 1250, 270, null), after() { fit(el.querySelector(".t"), 940, 320, 150); } };
  },
  sslider(s) {
    const it = item(s.item);
    const el = h(`<div class="fill">${dark()}<div class="photo" style="bottom:820px;background-image:url('${it.image}')"></div>
      <div class="abs" style="left:0;right:0;top:640px;height:480px;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.8) 60%,#000)"></div>
      <div class="abs it t" style="left:70px;top:1000px;text-align:center;text-shadow:0 6px 30px rgba(0,0,0,.7)">${accent(s.text)}</div>
      ${stk(1300, 220, stkLabel(s))}</div>`);
    return { el, after() { fit(el.querySelector(".t"), 940, 260, 130); } };
  },
  snew(s) {
    const it = item(s.item);
    const el = h(`<div class="fill">${studio()}
      <div class="abs" style="left:0;right:0;top:280px;text-align:center"><span class="chip" style="font-size:56px;padding:18px 40px">✨ ${esc(s.text)}</span></div>
      <div class="abs" style="left:150px;top:430px;width:780px;height:820px;border-radius:30px;overflow:hidden;transform:rotate(-2deg);box-shadow:0 40px 80px rgba(0,0,0,.45);border:10px solid #fff">
        <div class="photo" style="background-image:url('${it.image}')"></div>
        <div class="abs" style="left:28px;bottom:28px"><span class="chip">${esc(it.code || "")}</span></div></div>
      <div class="abs sb" style="left:70px;right:70px;top:1300px;text-align:center;font:900 italic 56px Montserrat;text-transform:uppercase">${esc(s.sub || "")}</div>
      ${stk(1410, 150, stkLabel(s), 240, 240)}</div>`);
    return { el, after() { fit(el.querySelector(".sb"), 940, 80, 56, 30); } };
  },
  spromo(s) {
    const el = h(`<div class="fill">${dark()}<div class="glow"></div>
      <div class="abs it t" style="left:70px;top:330px;text-align:center">${accent(s.text)}</div>
      <div class="ticket" style="top:620px"><div style="font:800 44px Montserrat;letter-spacing:.18em;opacity:.8">SLEVOVÝ KÓD</div>
        <div class="it" style="font-size:150px;margin:26px 0">${esc(SPEC?.code || "OFFSIDE15")}</div>
        <div style="font:600 42px Montserrat;opacity:.9">${esc(s.sub || "")}</div></div>
      ${stk(1300, 230, stkLabel(s))}</div>`);
    return { el, after() { fit(el.querySelector(".t"), 940, 240, 150); } };
  },
  scode(s) {   // plain black discount-code story: occasion, big %, code, validity — nothing else
    const el = h(`<div class="fill" style="background:#000">
      <div class="abs" style="left:70px;right:70px;top:400px;text-align:center;font:800 44px Montserrat;letter-spacing:.32em;color:#bdbdbd">${esc(s.label || "")}</div>
      <div class="abs it t" style="left:70px;top:480px;text-align:center">${accent(s.text)}</div>
      <div class="abs it pct" style="left:70px;right:70px;top:780px;text-align:center;font-size:300px;color:#E30613">−${esc(s.pct || "")} %</div>
      <div class="abs code" style="left:150px;right:150px;top:1110px;border:6px dashed #fff;border-radius:36px;padding:34px 20px;text-align:center">
        <div style="font:800 38px Montserrat;letter-spacing:.24em;color:#bdbdbd">KÓD</div><div class="it cv" style="font-size:130px;margin-top:10px">${esc(s.code || "")}</div></div>
      <div class="abs sb" style="left:70px;right:70px;top:1420px;text-align:center;font:700 42px Montserrat">${esc([s.sub, s.until ? "platí " + s.until : ""].filter(Boolean).join(" · "))}</div>
      <div class="abs" style="left:70px;right:70px;top:1500px;text-align:center;font:800 36px Montserrat;letter-spacing:.12em;color:#8a8a8a">OFFSIDESTORE.CZ</div></div>`);
    return { el, after() { fit(el.querySelector(".t"), 940, 260, 140); fit(el.querySelector(".cv"), 700, 140, 130, 60); fit(el.querySelector(".sb"), 940, 60, 42, 26); } };
  },
  sannounce(s) {
    const el = h(`<div class="fill">${dark()}<div class="glow"></div>
      <div class="abs" style="left:0;right:0;top:300px;text-align:center"><span class="chip">📣 OZNÁMENÍ</span></div>
      <div class="abs" style="left:70px;width:940px;top:440px;display:flex;flex-direction:column;align-items:center;gap:40px">
        <div class="it t" style="text-align:center">${accent(s.text)}</div>
        <div class="sb" style="width:880px;text-align:center;font:700 48px/1.32 Montserrat">${esc(s.sub || "")}</div>
        ${s.date ? `<span class="chip w">📅 ${esc(s.date)}</span>` : ""}</div></div>`);
    return { el, extra: () => mascotAt(720, 1250, 270, null), after() {
      fit(el.querySelector(".t"), 940, 360, 150); const sb = el.querySelector(".sb"); let fs = 48;
      while (sb.parentElement.offsetTop + sb.parentElement.offsetHeight > 1230 && fs > 30) { fs -= 2; sb.style.fontSize = fs + "px"; } } };
  },
  snewpost(s) {
    const el = h(`<div class="fill">${dark()}<div class="glow"></div>
      <div class="abs it t" style="left:70px;top:290px;text-align:center">${accent(s.text)}</div>
      <div class="abs sb" style="left:70px;right:70px;top:520px;text-align:center;font:700 44px Montserrat;opacity:.9">${esc(s.sub || "")}</div>
      ${stk(640, 920, stkLabel(s), 200, 200)}</div>`);
    return { el, after() { fit(el.querySelector(".t"), 940, 200, 130); } };
  },
  gcover(s) { const g = GUESS.hook(s, 1350); g.draw(3); return { el: g.el, extra: () => mascotAt(790, 1070, 250, s.bubble), after: g.after }; },
  gclue(s) { const g = GUESS.clue(s, 1350); return { el: g.el, after() { g.after(); g.draw(3, 3); } }; },
  greveal(s) { const g = GUESS.reveal(s, 1350); return { el: g.el, after() { g.after(); g.draw(3); } }; },
  cover(s) {
    const el = h(`<div class="fill">${dark()}<div class="abs it t" style="left:70px;text-align:center">${accent(s.text)}</div></div>`);
    return { el, extra: () => mascotAt(720, 1000, 340, s.bubble), after() { const t = el.querySelector(".t"); fit(t, 940, 640, 150); t.style.top = (500 - t.offsetHeight / 2) + "px"; } };
  },
  product(s) {
    const it = item(s.item);
    const el = h(`<div class="fill">${studio()}
      <div class="abs" style="left:160px;top:120px;width:760px;height:900px;border-radius:30px;overflow:hidden;transform:rotate(-2deg);box-shadow:0 40px 80px rgba(0,0,0,.45);border:10px solid #fff">
        <div class="photo" style="background-image:url('${it.image}')"></div>
        <div class="abs" style="left:28px;bottom:28px"><span class="chip">${esc(s.text)} · ${it.price || 290} Kč</span></div></div>
      ${s.num ? `<div class="abs it" style="left:0;right:0;top:1040px;text-align:center;font-size:230px;text-shadow:0 12px 40px rgba(0,0,0,.5)">${s.num}</div>` : ""}
      <div class="abs" style="left:0;right:0;top:${s.num ? 1270 : 1110}px;text-align:center;font:800 40px Montserrat;letter-spacing:.06em;text-transform:uppercase">${esc(s.sub || "")}</div></div>`);
    return { el };
  },
  fact(s) {
    const it = s.item ? item(s.item) : null;
    const el = h(`<div class="fill">${dark()}
      ${it ? `<div class="photo" style="bottom:120px;background-image:url('${it.image}')"></div><div class="abs" style="left:0;right:0;top:700px;height:530px;background:linear-gradient(180deg,transparent 0%,rgba(0,0,0,.55) 40%,rgba(0,0,0,.92) 75%,#000 100%)"></div>` : ""}
      <div class="abs txt" style="left:70px;right:70px;${it ? "bottom:100px;text-shadow:0 4px 24px rgba(0,0,0,.6)" : "top:380px"}">
        <div class="it hl" style="font-size:96px">${accent(s.text)}</div>
        <div style="font:600 46px/1.32 Montserrat;margin-top:28px;opacity:.92">${esc(s.sub || "")}</div></div></div>`);
    return { el, after() { fit(el.querySelector(".hl"), 940, 300, 96); } };
  },
  grid(s) {
    const its = (s.items || []).map(item);
    const el = h(`<div class="fill">${dark()}<div class="abs" style="left:0;right:0;top:80px;text-align:center;font:800 40px Montserrat;letter-spacing:.2em">NAJDI SVŮJ KLUB</div>
      ${its.map((it, i) => `<div class="abs" style="left:${60 + (i % 2) * 500}px;top:${180 + Math.floor(i / 2) * 580}px;width:460px;height:540px;border-radius:30px;overflow:hidden">
        <div class="photo dim" style="background-image:url('${it.image}')"></div>
        <div class="abs" style="left:28px;bottom:26px"><div class="it" style="font-size:100px">${esc(it.code)}</div>
        <div style="font:700 30px Montserrat;margin-top:8px">${esc(it.club || it.name)}</div></div></div>`).join("")}</div>`);
    return { el };
  },
  code(s) {
    const el = h(`<div class="fill">${dark()}<div class="ticket" style="top:300px"><div style="font:800 46px Montserrat;letter-spacing:.18em;opacity:.8">SLEVOVÝ KÓD</div>
      <div class="it" style="font-size:140px;margin:30px 0">${esc(s.text)}</div><div class="it red" style="font-size:200px">−15 %</div>
      <div style="font:600 42px Montserrat;margin-top:30px;opacity:.9">${esc(s.sub || "")}<br>Napiš ho v košíku na offsidestore.cz</div></div></div>`);
    return { el };
  },
  promo(s) {
    const its = (s.items || []).map(item);
    const m = String(s.text).match(/^(.*?)\*(.+?)\*(.*)$/) || [0, s.text, "", ""];
    const el = h(`<div class="fill">${dark()}
      <div class="abs it l1" style="left:60px;top:190px;text-align:center">${esc(m[1].trim())}</div>
      <div class="abs it red l2" style="left:60px;top:300px;text-align:center">${esc((m[2] + m[3]).trim())}</div>
      <div class="abs" style="left:0;right:0;top:530px;text-align:center"><span class="it" style="display:inline-block;background:#fff;color:#000;font-size:54px;padding:16px 34px;transform:rotate(-2deg)">${esc(s.sub || "")}</span></div>
      ${its.map((it, i) => `<div class="abs" style="left:${60 + i * 327}px;top:670px;width:305px;height:290px;border-radius:24px;overflow:hidden;background:url('${it.image}') center/cover"></div>`).join("")}
      <div class="abs" style="left:60px;top:1200px"><div class="shop" style="font-size:54px;padding:18px 34px">${CART.replace(/64/g, "52")}<span>OFFSIDESTORE<b>.CZ</b></span></div></div></div>`);
    return { el, extra: () => mascotAt(770, 1010, 290, s.bubble, { t: 0.3 }),
      after() { const a = el.querySelector(".l1"), b = el.querySelector(".l2"); fit(a, 960, 175, 190); fit(b, 960, 140, 130); b.style.top = (200 + a.offsetHeight + 10) + "px"; } };
  },
  comment(s) {
    const its = (s.items || []).map(item);
    const el = h(`<div class="fill">${dark()}<div class="abs it t" style="left:70px;top:190px;text-align:center">${accent(s.text)}</div>
      ${its.map((it, i) => `<div class="abs" style="left:${90 + (i % 2) * 470}px;top:${430 + Math.floor(i / 2) * 330}px;width:430px;height:300px;border-radius:26px;overflow:hidden;background:url('${it.image}') center/cover">
        <div class="abs" style="left:18px;top:18px;width:96px;height:96px;border-radius:24px;background:#E30613;font:900 italic 70px/96px Montserrat;text-align:center">${i + 1}</div></div>`).join("")}</div>`);
    return { el, extra: () => mascotAt(700, 1080, 330, s.bubble), after() { fit(el.querySelector(".t"), 940, 250, 110); } };
  },
};

window.loadSlides = async (spec, catalog, opts = {}) => {
  CAT = catalog; SPEC = spec;
  stage.className = spec.kind === "story" ? "slide story" + (opts.export ? " export" : "") : "slide";
  await fontsReady();
  C = { spec };
  return spec.slides.length;
};
window.showSlide = async (i) => {
  const s = C.spec.slides[i];
  stage.innerHTML = "";
  const sl = (SLIDES[s.type] || SLIDES.cover)(s);
  stage.appendChild(sl.el);
  if (C.spec.bg !== "dark" && C.spec.kind !== "story") { const imgs = C.imgs ||= heroImages(C.spec); if (imgs.length) photoBg(sl.el, imgs[i % imgs.length], i === 0); }
  if (C.spec.kind !== "story") stage.insertAdjacentHTML("beforeend", LOGO); // stories show the account avatar in the header anyway
  if (C.spec.mascot?.on && sl.extra) sl.extra().forEach((n) => stage.appendChild(n));
  sl.after?.();
  await window.preload();
  return true;
};

// wait until every background photo on the stage is decoded
window.preload = () => Promise.all([...stage.querySelectorAll("[style*=url]")].map((e) => {
  const m = (e.style.backgroundImage || "").match(/url\("?(.*?)"?\)/); if (!m) return null;
  return new Promise((r) => { const im = new Image(); im.onload = im.onerror = r; im.src = m[1]; });
}));

// preview helpers for the studio iframe
window.addEventListener("message", async (e) => {
  const d = e.data || {};
  if (d.cmd === "reel") { const tl = await window.loadReel(d.spec, d.catalog, d.voice); parent.postMessage({ cmd: "tl", tl }, "*"); window.renderAt(d.t || 0); }
  if (d.cmd === "at") window.renderAt(d.t);
  if (d.cmd === "slides") { await window.loadSlides(d.spec, d.catalog); await window.showSlide(d.i || 0); parent.postMessage({ cmd: "slid" }, "*"); }
  if (d.cmd === "slide") await window.showSlide(d.i);
});
window.ready = true;
