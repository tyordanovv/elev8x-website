// Renders public/og/{en,de,bg}.png and the contact page's public/og/contact-{en,de,bg}.png
// (1200×630) with headless Chrome.
// Run locally after changing the copy: `npm run og` (needs Chrome; set CHROME_PATH if not on PATH).
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';

const chrome = process.env.CHROME_PATH || 'google-chrome';
const nm = resolve('node_modules');
const logo = readFileSync(resolve('public/assets/elev8x-logo.svg'), 'utf8')
  .replace(/<\?xml[^>]*>/, '')
  .replace('<svg', '<svg style="height:56px;width:auto"');

const copy = {
  en: {
    pill: 'AI and process automation for logistics and operations',
    h1: 'Automate the <mark>decisions</mark> your team makes all day.',
    results: ['2 h → 17 min per freight enquiry', '6 h a week back for fuel stations', 'Fixed price · EU-hosted'],
  },
  de: {
    pill: 'KI- und Prozessautomatisierung für Logistik und Operations',
    h1: 'Automatisieren Sie die <mark>Entscheidungen</mark>, die Ihr Team täglich trifft.',
    results: ['2 h → 17 min pro Frachtanfrage', '6 h pro Woche für Tankstellen', 'Festpreis · EU-Hosting'],
  },
  bg: {
    pill: 'AI и автоматизация на процеси за логистика и операции',
    h1: 'Автоматизирайте <mark>решенията</mark>, които екипът ви взема всеки ден.',
    results: ['2 ч → 17 мин на запитване за превоз', '6 ч седмично за бензиностанции', 'Фиксирана цена · Хостинг в ЕС'],
  },
};

// The contact page is shared on social media as the automation check.
const contactCopy = {
  en: {
    pill: 'Free · About 60 seconds · No email needed',
    h1: 'How automatable is <mark>your business</mark>?',
    chips: ['7 quick questions', 'Instant score', 'Your top 3 opportunities'],
    ring: 'Your score',
  },
  de: {
    pill: 'Kostenlos · Etwa 60 Sekunden · Ohne E-Mail',
    h1: 'Wie automatisierbar ist <mark>Ihr Unternehmen</mark>?',
    chips: ['7 kurze Fragen', 'Sofort ein Ergebnis', 'Ihre 3 größten Hebel'],
    ring: 'Ihr Score',
  },
  bg: {
    pill: 'Безплатно · Около 60 секунди · Без имейл',
    h1: 'Колко от бизнеса ви може да се <mark>автоматизира</mark>?',
    chips: ['7 бързи въпроса', 'Резултат веднага', '3-те най-големи възможности'],
    ring: 'Вашият резултат',
  },
};

const css = [
  `${nm}/@fontsource-variable/inter/index.css`,
  `${nm}/@fontsource/source-serif-4/700.css`,
  `${nm}/@fontsource/jetbrains-mono/500.css`,
]
  .map((p) => `<link rel="stylesheet" href="file://${p}">`)
  .join('');

const base = `*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;overflow:hidden;font-family:'Inter Variable',sans-serif;
  background-color:#1E1B19;background-image:linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),
  linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px);background-size:44px 44px;
  color:#F4F2EF;padding:56px 72px;display:flex;flex-direction:column}
  .top{display:flex;justify-content:space-between;align-items:center}
  .logo{background:#fff;border-radius:999px;padding:10px 22px}
  .pill{font-family:'JetBrains Mono',monospace;font-size:20px;letter-spacing:.03em;color:#BDB6AF}
  h1{margin:28px 0 0;font-family:'Source Serif 4',serif;font-weight:700;font-size:60px;line-height:1.06;letter-spacing:-.02em;color:#fff;max-width:1000px}
  mark{background:linear-gradient(transparent 62%,rgba(249,161,27,.7) 62%);color:inherit}
  .results{margin-top:auto;display:flex;gap:16px;flex-wrap:wrap}
  .results span{border:1px solid #3A3532;background:#262220;border-radius:999px;padding:12px 20px;font-size:22px;font-weight:600}
  .results span:first-child{border-color:#F9A11B;color:#F9A11B}`;
const top = `<div class="top"><div class="logo">${logo}</div><div class="pill">elev8x.eu</div></div>`;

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
  render(lang, lang, `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">${css}<style>${base}</style></head><body>${top}
  <p class="pill" style="margin:40px 0 0">${c.pill}</p><h1>${c.h1}</h1>
  <div class="results">${c.results.map((r) => `<span>${r}</span>`).join('')}</div></body></html>`);
}

// Contact page: the check's question, with an empty score ring the reader wants to fill.
for (const [lang, c] of Object.entries(contactCopy)) {
  const r = 104;
  const arc = 2 * Math.PI * r;
  render(`contact-${lang}`, lang, `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">${css}<style>${base}
  .main{flex:1;display:flex;align-items:center;gap:56px}
  .copy{flex:1;min-width:0}
  .copy h1{font-size:58px;max-width:none}
  .ring{flex:none;position:relative;width:260px;height:260px}
  .ring svg{width:100%;height:100%;transform:rotate(-90deg)}
  .ring circle{fill:none;stroke-width:22}
  .ring b{position:absolute;inset:0;display:grid;place-content:center;text-align:center;font-family:'Source Serif 4',serif;font-size:96px;line-height:1;color:#fff}
  .ring small{display:block;margin-top:6px;font-family:'JetBrains Mono',monospace;font-size:20px;font-weight:500;color:#BDB6AF;letter-spacing:.06em}
  .ring p{position:absolute;left:0;right:0;bottom:-46px;margin:0;text-align:center;font-family:'JetBrains Mono',monospace;font-size:18px;letter-spacing:.08em;text-transform:uppercase;color:#F9A11B}
  </style></head><body>${top}
  <div class="main"><div class="copy"><p class="pill" style="margin:0">${c.pill}</p><h1>${c.h1}</h1>
  <div class="results" style="margin-top:34px">${c.chips.map((r) => `<span>${r}</span>`).join('')}</div></div>
  <div class="ring"><svg viewBox="0 0 240 240"><circle cx="120" cy="120" r="${r}" stroke="#3A3532"/>
  <circle cx="120" cy="120" r="${r}" stroke="#F9A11B" stroke-linecap="round" stroke-dasharray="${arc}" stroke-dashoffset="${arc * 0.32}"/></svg>
  <b>?<small>/100</small></b><p>${c.ring}</p></div></div></body></html>`);
}
