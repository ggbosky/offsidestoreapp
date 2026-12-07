// Flat cartoon backgrounds (1080×1920) for the "HC Offside" story series — thick outlines, brand palette.
// Pure SVG, no assets: zimak (old arena, leaking roof), led (rink with goal), satna (locker room), tribuna (stands).
const O = "#14141a"; // outline
const sw = 'stroke="' + O + '" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"';

// gradient ids are unique per scenery kind — every scene's SVG sits in the same document
let K = "";
function sky(top = "#1b2340", bottom = "#3a2a4a") {
  return `<defs><linearGradient id="sk-${K}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>
    <linearGradient id="ice-${K}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dff3ff"/><stop offset="1" stop-color="#a9d8f2"/></linearGradient></defs>
    <rect width="1080" height="1920" fill="url(#sk-${K})"/>`;
}
const stars = () => Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 389) % 1080}" cy="${(i * 211) % 760}" r="${2 + (i % 3)}" fill="#fff" opacity=".5"/>`).join("");

const SCENERY = {
  // old arena at night: big building with a broken roof, rain, puddles on the ice in front
  zimak: () => `${sky()}${stars()}
    <g ${sw}>
      <path d="M60 760 L540 520 L1020 760 L1020 1500 L60 1500 Z" fill="#6b5b73"/>
      <path d="M60 760 L540 520 L1020 760" fill="none" stroke-width="16"/>
      <path d="M470 560 L560 620 L520 690 L610 740" fill="none" stroke="#1b2340" stroke-width="26"/>
      <rect x="120" y="900" width="300" height="200" rx="18" fill="#2c2a3a"/><rect x="660" y="900" width="300" height="200" rx="18" fill="#ffd36b"/>
      <rect x="420" y="1150" width="240" height="350" rx="20" fill="#3b2e2e"/>
      <rect x="250" y="800" width="580" height="80" rx="16" fill="#E30613"/>
    </g>
    <text x="540" y="857" text-anchor="middle" font-family="Montserrat" font-weight="900" font-style="italic" font-size="54" fill="#fff">ZIMNÍ STADION</text>
    <rect x="0" y="1500" width="1080" height="420" fill="url(#ice-${K})"/>
    <g fill="#6fb4dd" opacity=".75"><ellipse cx="300" cy="1640" rx="170" ry="30"/><ellipse cx="820" cy="1720" rx="200" ry="34"/></g>
    <g stroke="#9fd0ff" stroke-width="6" stroke-linecap="round" opacity=".7">${Array.from({ length: 30 }, (_, i) => { const x = (i * 137) % 1080, y = (i * 263) % 1400; return `<line x1="${x}" y1="${y}" x2="${x - 14}" y2="${y + 46}"/>`; }).join("")}</g>`,
  // rink: boards with red stripe, blue/red lines, a goal
  led: () => `${sky("#232a3d", "#2b3550")}
    <g ${sw}><rect x="-20" y="760" width="1120" height="200" fill="#f3f3f3"/></g>
    <rect x="-20" y="900" width="1120" height="26" fill="#E30613"/>
    <g fill="#ffd36b">${Array.from({ length: 8 }, (_, i) => `<circle cx="${80 + i * 130}" cy="690" r="34" opacity=".9"/>`).join("")}</g>
    <rect x="0" y="960" width="1080" height="960" fill="url(#ice-${K})"/>
    <rect x="0" y="1200" width="1080" height="18" fill="#2f6fd6" opacity=".7"/><rect x="0" y="1520" width="1080" height="16" fill="#E30613" opacity=".6"/>
    <g ${sw}><path d="M700 1050 h260 v170 h-260 Z" fill="none" stroke="#E30613" stroke-width="14"/></g>
    <g stroke="#bbb" stroke-width="3" opacity=".8">${Array.from({ length: 9 }, (_, i) => `<line x1="${710 + i * 30}" y1="1056" x2="${710 + i * 30}" y2="1214"/>`).join("")}${Array.from({ length: 5 }, (_, i) => `<line x1="706" y1="${1080 + i * 30}" x2="954" y2="${1080 + i * 30}"/>`).join("")}</g>
    <ellipse cx="300" cy="1700" rx="120" ry="20" fill="#7cc2ea" opacity=".6"/>`,
  // locker room: wall, lockers with numbers, bench, a hanging jersey
  satna: () => `<rect width="1080" height="1920" fill="#2a3346"/>
    <g ${sw}>${Array.from({ length: 5 }, (_, i) => `<rect x="${40 + i * 205}" y="560" width="190" height="760" rx="14" fill="${["#465a7a", "#3d4f6c"][i % 2]}"/><rect x="${105 + i * 205}" y="640" width="60" height="14" rx="6" fill="#1b2340"/>`).join("")}</g>
    ${Array.from({ length: 5 }, (_, i) => `<text x="${135 + i * 205}" y="1260" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="64" fill="#9fb3d8">${[7, 13, 21, 68, 88][i]}</text>`).join("")}
    <g ${sw}><path d="M380 700 l-70 50 l30 60 l40 -20 v170 h160 v-170 l40 20 l30 -60 l-70 -50 q-80 40 -160 0z" fill="#E30613"/></g>
    <text x="460" y="880" text-anchor="middle" font-family="Montserrat" font-weight="900" font-style="italic" font-size="60" fill="#fff">OFF</text>
    <rect x="0" y="1320" width="1080" height="600" fill="#5b4636"/>
    <g ${sw}><rect x="60" y="1380" width="960" height="70" rx="16" fill="#a0764e"/><rect x="120" y="1450" width="40" height="160" fill="#7a5638"/><rect x="920" y="1450" width="40" height="160" fill="#7a5638"/></g>`,
  // stands: rows of seats with a few cartoon fans
  tribuna: () => `${sky("#1c2138", "#2c2440")}
    ${Array.from({ length: 6 }, (_, r) => `<rect x="0" y="${640 + r * 150}" width="1080" height="110" fill="${["#3b3f5c", "#33374f"][r % 2]}"/>` +
      Array.from({ length: 7 }, (_, c) => (r * 7 + c) % 3 ? "" : `<g ${sw}><circle cx="${90 + c * 150}" cy="${620 + r * 150}" r="38" fill="${["#ffd36b", "#f1c7a5", "#c98a5b"][(r + c) % 3]}"/><rect x="${55 + c * 150}" y="${650 + r * 150}" width="70" height="60" rx="18" fill="${["#E30613", "#2f6fd6", "#f3f3f3"][(r + c) % 3]}"/></g>`).join("")).join("")}
    <rect x="0" y="1540" width="1080" height="380" fill="url(#ice-${K})"/>`,
};

export function sceneryHTML(kind = "zimak") {
  K = SCENERY[kind] ? kind : "zimak";
  const inner = K === "satna" ? `<defs><linearGradient id="ice-${K}"><stop offset="0" stop-color="#a9d8f2"/></linearGradient></defs>` + SCENERY[K]() : SCENERY[K]();
  return `<svg class="scenery" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
}
export const SCENES_LIST = Object.keys(SCENERY);
