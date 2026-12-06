// Renders public/og/{en,de,bg}.png and the contact page's public/og/contact-{en,de,bg}.png
// (1200×630) with headless Chrome, in the site's look: the night, the amber 8, paper-white type.
// Run locally after changing the copy: `npm run og` (needs Chrome; set CHROME_PATH if not on PATH).
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';

const chrome = process.env.CHROME_PATH || 'google-chrome';
const nm = resolve('node_modules');
const logo = readFileSync(resolve('public/assets/elev8x-logo-light.svg'), 'utf8')
  .replace(/<\?xml[^>]*>/, '')
  .replace('<svg', '<svg style="height:60px;width:auto"');
const mark = readFileSync(resolve('public/assets/elev8x-mark.svg'), 'utf8')
  .replace(/<\?xml[^>]*>/, '')
  .replace('<svg', '<svg class="mark"');

const copy = {
  en: {
    h1: 'We take the routine work off your team.',
    facts: ['2 h → 17 min per freight enquiry', '6 h a week back for fuel stations', 'Free analysis', 'Hosted in the EU'],
  },
  de: {
    h1: 'Wir nehmen Ihrem Team die Routinearbeit ab.',
    facts: ['2 h → 17 min pro Frachtanfrage', '6 h pro Woche für Tankstellen', 'Kostenlose Analyse', 'Gehostet in der EU'],
  },
  bg: {
    h1: 'Поемаме рутинната работа на вашия екип.',
    facts: ['2 ч → 17 мин на запитване', '6 ч седмично за бензиностанции', 'Безплатен анализ', 'Хостинг в ЕС'],
  },
};

// The contact page is shared on social media as the automation check.
const contactCopy = {
  en: {
    h1: 'How much of your work could run on its own?',
    facts: ['7 quick questions', 'About 60 seconds', 'Instant score', 'No email needed'],
    ring: 'Your score',
  },
  de: {
    h1: 'Wie viel Ihrer Arbeit könnte von selbst laufen?',
    facts: ['7 kurze Fragen', 'Etwa 60 Sekunden', 'Sofort ein Ergebnis', 'Ohne E-Mail'],
    ring: 'Ihr Score',
  },
  bg: {
    h1: 'Колко от работата ви може да върви сама?',
    facts: ['7 бързи въпроса', 'Около 60 секунди', 'Резултат веднага', 'Без имейл'],
    ring: 'Вашият резултат',
  },
};

const css = [
  `${nm}/@fontsource-variable/inter/index.css`,
  `${nm}/@fontsource/open-sauce-sans/latin-600.css`,
  `${nm}/@fontsource-variable/onest/index.css`,
]
  .map((p) => `<link rel="stylesheet" href="file://${p}">`)
  .join('');

const base = `*{box-sizing:border-box}
  body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;font-family:'Inter Variable',sans-serif;color:#F5F2EC;
    background:#000;padding:60px 72px;display:flex;flex-direction:column}
  body::before{content:'';position:absolute;inset:0;background-image:radial-gradient(rgba(245,242,236,.09) 1.2px,transparent 1.5px);
    background-size:30px 30px;-webkit-mask-image:radial-gradient(ellipse 70% 80% at 80% 50%,#000 10%,transparent 70%)}
  .glow{position:absolute;right:40px;top:50%;width:520px;height:520px;transform:translateY(-50%);border-radius:50%;
    background:radial-gradient(closest-side,rgba(249,161,27,.32),rgba(249,161,27,.08) 55%,transparent)}
  .mark{position:absolute;right:150px;top:50%;height:330px;width:auto;transform:translateY(-50%)}
  .top{position:relative;display:flex;justify-content:space-between;align-items:center}
  .url{font-size:22px;color:#918B84}
  h1{position:relative;margin:auto 0 0;max-width:720px;font-family:'Open Sauce Sans','Onest Variable',sans-serif;font-weight:600;
    font-size:68px;line-height:1.02;letter-spacing:-.04em;color:#F5F2EC;text-wrap:balance}
  :lang(bg) h1{font-family:'Onest Variable',sans-serif;letter-spacing:-.03em}
  .facts{position:relative;margin:36px 0 0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:12px 32px;max-width:760px;font-size:23px;color:#B7B2AB}
  .facts li{display:flex;align-items:center;gap:12px}
  .facts li::before{content:'';width:10px;height:10px;border-radius:50%;background:#42C67E}
  .facts li:first-child{color:#F9A11B}
  .facts li:first-child::before{background:#F9A11B}`;
const top = `<div class="top">${logo}<div class="url">elev8x.eu</div></div>`;

function render(name, lang, html) {
  const file = resolve(tmpdir(), `og-${name}.html`);
  writeFileSync(file, html);
  execFileSync(chrome, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--hide-scrollbars',
    '--allow-file-access-from-files',
    '--virtual-time-budget=3000',
    '--window-size=1200,630',
    `--screenshot=${resolve('public/og', `${name}.png`)}`,
    `file://${file}`,
  ], { stdio: 'ignore' });
  console.log(`public/og/${name}.png`);
}

mkdirSync('public/og', { recursive: true });
for (const [lang, c] of Object.entries(copy)) {
  render(lang, lang, `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">${css}<style>${base}</style></head><body>
  <div class="glow"></div>${mark}${top}
  <h1>${c.h1}</h1>
  <ul class="facts">${c.facts.map((r) => `<li>${r}</li>`).join('')}</ul></body></html>`);
}

// Contact page: the check's question, with an empty score ring the reader wants to fill.
for (const [lang, c] of Object.entries(contactCopy)) {
  const r = 104;
  const arc = 2 * Math.PI * r;
  render(`contact-${lang}`, lang, `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">${css}<style>${base}
  .ring{position:absolute;right:96px;top:50%;width:300px;height:300px;transform:translateY(-50%)}
  .ring svg{width:100%;height:100%;transform:rotate(-90deg)}
  .ring circle{fill:none;stroke-width:20}
  .ring b{position:absolute;inset:0;display:grid;place-content:center;text-align:center;font-family:'Open Sauce Sans','Onest Variable',sans-serif;font-weight:600;font-size:104px;line-height:1;color:#F5F2EC}
  .ring small{display:block;margin-top:8px;font-family:'Inter Variable',sans-serif;font-weight:500;font-size:22px;color:#918B84}
  .ring p{position:absolute;left:0;right:0;bottom:-44px;margin:0;text-align:center;font-size:21px;color:#F9A11B}
  h1{max-width:700px}
  .facts{max-width:700px}
  </style></head><body><div class="glow"></div>${top}
  <div class="ring"><svg viewBox="0 0 240 240"><circle cx="120" cy="120" r="${r}" stroke="rgba(245,242,236,.14)"/>
  <circle cx="120" cy="120" r="${r}" stroke="#F9A11B" stroke-linecap="round" stroke-dasharray="${arc}" stroke-dashoffset="${arc * 0.32}"/></svg>
  <b>?<small>/100</small></b><p>${c.ring}</p></div>
  <h1>${c.h1}</h1>
  <ul class="facts">${c.facts.map((r) => `<li>${r}</li>`).join('')}</ul></body></html>`);
}
