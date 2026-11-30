// Draws the site's illustrations as plain SVG files in public/assets/illustrations/.
// No text inside the pictures, so one file serves all three languages; the words
// (titles, numbers, steps) live in the page next to the image.
// Run: npm run illustrations
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const OUT = new URL('../public/assets/illustrations/', import.meta.url);
mkdirSync(OUT, { recursive: true });

const C = {
  ink: '#231F20',
  ink2: '#3A3436',
  amber: '#F9A11B',
  amberSoft: '#FDE7C2',
  cream: '#F6F1E7',
  ground: '#EAE2D4',
  paper: '#FFFFFF',
  line: '#E6DED0',
  grey: '#CFC6B8',
  greyDark: '#9A9288',
  blue: '#3346A8',
  blueSoft: '#DFE4FA',
  glass: '#C9D6F4',
  green: '#2E9E5B',
  greenSoft: '#D9F0E2',
};

// The Elev8x mark, taken from the logo file so it always matches.
const markSvg = readFileSync(new URL('../public/assets/elev8x-mark.svg', import.meta.url), 'utf8');
const markPath = markSvg.match(/<path[\s\S]*?\/>/)[0];
const MARK_W = 104.31, MARK_H = 191.44;
const mark = (cx, cy, h) => {
  const w = (h * MARK_W) / MARK_H;
  return `<svg x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" viewBox="316.15 0 ${MARK_W} ${MARK_H}">${markPath}</svg>`;
};

const rect = (x, y, w, h, r, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const circle = (cx, cy, r, fill, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
const bars = (x, y, widths, gap, color, h = 10) => widths.map((w, i) => rect(x, y + i * gap, w, h, h / 2, color)).join('');
const card = (x, y, w, h, extra = '') => rect(x, y, w, h, 18, C.paper, `filter="url(#lift)" ${extra}`);
const tick = (cx, cy, r = 18, bg = C.green) =>
  circle(cx, cy, r, bg) +
  `<path d="M${cx - r * 0.42},${cy + r * 0.02} l${r * 0.3},${r * 0.3} l${r * 0.55},${-r * 0.6}" fill="none" stroke="#fff" stroke-width="${Math.max(3, r * 0.2)}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dots = (d) => `<path d="${d}" fill="none" stroke="${C.greyDark}" stroke-width="4" stroke-linecap="round" stroke-dasharray="0.1 12"/>`;
const wheel = (cx, cy, r = 28) => circle(cx, cy, r, C.ink) + circle(cx, cy, r * 0.42, C.greyDark);

const frame = (w, h, body, blobs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<defs>
  <filter id="lift" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#231F20" flood-opacity="0.10"/></filter>
  <clipPath id="frame"><rect width="${w}" height="${h}" rx="28"/></clipPath>
</defs>
<g clip-path="url(#frame)">
  <rect width="${w}" height="${h}" fill="${C.cream}"/>
  ${blobs}
  ${body}
</g>
</svg>
`;

// Home hero, still version: the Elev8x mark made of amber dots, grey work drifting
// towards it and green finished work leaving on the right. The home page draws the
// moving version on a canvas (src/lib/hero-particles.ts); this file is the fallback
// without JavaScript and the default picture for detail pages.
function hero() {
  const W = 640, H = 560, CX = 320, CY = 280;
  let seed = 8;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const MH = 400, s = MH / MARK_H, MW = MARK_W * s;
  const markT = `translate(${(CX - MW / 2).toFixed(2)} ${(CY - MH / 2).toFixed(2)}) scale(${s.toFixed(4)}) translate(-316.15 0)`;
  const markD = markPath.match(/ d="([^"]+)"/)[1];
  let drift = '';
  for (let i = 0; i < 26; i++) {
    const x = 20 + rnd() * 190, y = 40 + rnd() * 480;
    drift += circle(x.toFixed(1), y.toFixed(1), (2.2 + rnd() * 2.4).toFixed(1), rnd() < 0.3 ? '#6F86D6' : '#B0A79E', `opacity="${(0.5 + rnd() * 0.4).toFixed(2)}"`);
  }
  let done = '';
  [0, 1, 2].forEach((j) => { done += circle(440 + j * 58, 212 - j * 6, 5 - j * 0.8, C.green, `opacity="${(1 - j * 0.25).toFixed(2)}"`); });
  const body = `
  <defs>
    <pattern id="dotsDeep" width="9" height="7.8" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="3.9" r="2.5" fill="#EE8608"/></pattern>
    <pattern id="dotsLight" width="9" height="7.8" patternUnits="userSpaceOnUse" patternTransform="translate(4.5 0)"><circle cx="4.5" cy="3.9" r="2" fill="#FDC870"/></pattern>
  </defs>
  ${drift}
  <clipPath id="heroMark"><path d="${markD}" transform="${markT} translate(-132.54 -175.09)"/></clipPath>
  <rect width="${W}" height="${H}" fill="url(#dotsLight)" clip-path="url(#heroMark)"/>
  <rect width="${W}" height="${H}" fill="url(#dotsDeep)" clip-path="url(#heroMark)"/>
  ${done}`;
  return frame(W, H, body, circle(CX, CY, 230, C.amberSoft, 'opacity="0.3"'));
}

// Digital worker: an AI colleague with a badge, keeping an eye on the processes around it.
function worker() {
  const W = 640, H = 520;
  const tile = (x, y, dot) => card(x, y, 150, 70) + circle(x + 30, y + 35, 10, dot) + bars(x + 52, y + 22, [72, 50], 20, C.line, 10);
  const body = `
  <path d="M262,0 L320,98 L378,0" fill="none" stroke="${C.amber}" stroke-width="12" stroke-linejoin="round"/>
  ${rect(300, 88, 40, 28, 7, C.greyDark)}
  ${card(196, 108, 248, 330)}
  <path d="M196,132 Q196,108 220,108 L420,108 Q444,108 444,132 L444,180 L196,180 Z" fill="${C.ink}"/>
  ${rect(292, 128, 56, 12, 6, C.ink2)}
  ${circle(320, 252, 60, C.amberSoft)}
  ${mark(320, 252, 84)}
  ${rect(248, 330, 144, 14, 7, C.ink)}
  ${rect(270, 356, 100, 10, 5, C.line)}
  ${rect(260, 384, 120, 32, 16, C.greenSoft)}
  ${circle(282, 400, 7, C.green)}
  ${rect(296, 395, 66, 10, 5, '#9BD3B1')}
  ${tile(22, 150, C.green)}
  ${tile(22, 260, C.amber)}
  ${tile(22, 370, C.green)}
  ${tile(468, 214, C.green)}
  ${tile(468, 324, C.green)}
  ${dots('M172,185 C184,190 186,200 194,206')}
  ${dots('M172,295 C180,295 186,295 194,295')}
  ${dots('M172,405 C184,400 186,392 194,386')}
  ${dots('M466,250 C458,250 452,250 446,250')}
  ${dots('M466,360 C458,360 452,360 446,360')}
  ${circle(560, 92, 26, C.amber)}
  <g stroke="${C.amber}" stroke-width="5" stroke-linecap="round">
    <path d="M560,48 v-10 M560,136 v10 M516,92 h-10 M604,92 h10 M529,61 l-7,-7 M591,123 l7,7 M591,61 l7,-7 M529,123 l-7,7"/>
  </g>`;
  const blobs = circle(120, 80, 140, C.amberSoft, 'opacity="0.5"') + circle(560, 470, 130, '#EFE7DA');
  return frame(W, H, body, blobs);
}

const files = {
  'hero.svg': hero(),
  'digital-worker.svg': worker(),
};
for (const [name, svg] of Object.entries(files)) {
  writeFileSync(new URL(name, OUT), svg);
  console.log(`public/assets/illustrations/${name}  ${svg.length} bytes`);
}
