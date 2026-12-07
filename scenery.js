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
  // live match: packed stands, scoreboard, lights, rink with center circle
  zapas: () => `${sky("#11131f", "#1d2133")}
    <g fill="#ffd36b">${Array.from({ length: 6 }, (_, i) => `<circle cx="${90 + i * 180}" cy="120" r="40" opacity=".9"/><rect x="${70 + i * 180}" y="150" width="40" height="40" fill="#555"/>`).join("")}</g>
    ${Array.from({ length: 5 }, (_, r) => `<rect x="0" y="${300 + r * 110}" width="1080" height="90" fill="${["#2b3050", "#252a46"][r % 2]}"/>` +
      Array.from({ length: 12 }, (_, c) => `<circle cx="${45 + c * 90 + (r % 2) * 45}" cy="${300 + r * 110}" r="30" fill="${["#E30613", "#2f6fd6", "#ffd36b", "#f3f3f3", "#1F4FBF"][(r * 3 + c) % 5]}" stroke="${O}" stroke-width="6"/>`).join("")).join("")}
    <rect x="0" y="230" width="1080" height="640" fill="#0b0d16" opacity=".62"/>
    <g ${sw}><rect x="330" y="40" width="420" height="150" rx="18" fill="#1b1b22"/></g>
    <text x="540" y="140" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="88" fill="#ffd36b">2 : 2</text>
    <g ${sw}><rect x="-20" y="860" width="1120" height="110" fill="#f3f3f3"/></g><rect x="-20" y="925" width="1120" height="20" fill="#E30613"/>
    <rect x="0" y="970" width="1080" height="950" fill="url(#ice-${K})"/>
    <rect x="530" y="970" width="20" height="950" fill="#E30613" opacity=".55"/>
    <circle cx="540" cy="1500" r="200" fill="none" stroke="#2f6fd6" stroke-width="12" opacity=".6"/>`,
  // workshop: wooden table, spools of hockey laces, metal letters, a lamp
  dilna: () => `<rect width="1080" height="1920" fill="#3a2f3f"/>
    <g ${sw}><rect x="100" y="300" width="380" height="260" rx="20" fill="#4c4155"/><rect x="600" y="300" width="380" height="260" rx="20" fill="#4c4155"/></g>
    ${["#E30613", "#2f6fd6", "#ffd36b", "#5BE33A", "#f3f3f3"].map((c, i) => `<g ${sw}><circle cx="${170 + i * 180}" cy="700" r="70" fill="${c}"/><circle cx="${170 + i * 180}" cy="700" r="22" fill="#2a2230"/></g>`).join("")}
    <g ${sw}><rect x="-20" y="1180" width="1120" height="120" rx="10" fill="#a0764e"/><rect x="60" y="1300" width="60" height="620" fill="#7a5638"/><rect x="960" y="1300" width="60" height="620" fill="#7a5638"/></g>
    ${"OFFSIDE".split("").map((ch, i) => `<g ${sw}><rect x="${150 + i * 115}" y="1090" width="90" height="90" rx="14" fill="#cfd6df"/></g><text x="${195 + i * 115}" y="1160" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="64" fill="#3a3f48">${ch}</text>`).join("")}
    <path d="M540 0 v180" stroke="${O}" stroke-width="10"/><g ${sw}><path d="M440 180 h200 l-40 -60 h-120 z" fill="#ffd36b"/></g>
    <path d="M440 180 L240 900 H840 L640 180 Z" fill="#ffd36b" opacity=".08"/>`,
};

// cartoon fan (head + scarf in club colours) — for crowds next to Offík
export function fanSVG(c1 = "#E30613", c2 = "#f3f3f3", skin = "#f1c7a5") {
  return `<svg viewBox="0 0 300 380" xmlns="http://www.w3.org/2000/svg"><g ${sw}>
    <path d="M40 380 C50 290 90 250 150 250 C210 250 250 290 260 380 Z" fill="${c1}"/>
    <circle cx="150" cy="150" r="95" fill="${skin}"/><path d="M60 120 C70 40 230 40 240 120 C200 100 100 100 60 120 Z" fill="${c1}"/>
    <circle cx="150" cy="40" r="22" fill="${c2}"/>
    <path d="M70 245 C120 275 180 275 230 245 L232 290 C180 315 120 315 68 290 Z" fill="${c2}"/><rect x="180" y="280" width="34" height="90" fill="${c1}"/><rect x="180" y="300" width="34" height="18" fill="${c2}"/>
  </g><circle cx="118" cy="150" r="11" fill="${O}"/><circle cx="182" cy="150" r="11" fill="${O}"/>
  <path d="M110 195 C135 225 165 225 190 195" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/></svg>`;
}

export function sceneryHTML(kind = "zimak") {
  K = SCENERY[kind] ? kind : "zimak";
  const inner = K === "satna" ? `<defs><linearGradient id="ice-${K}"><stop offset="0" stop-color="#a9d8f2"/></linearGradient></defs>` + SCENERY[K]() : SCENERY[K]();
  return `<svg class="scenery" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
}
export const SCENES_LIST = Object.keys(SCENERY);
