// Browser checks for the summary card. Same setup as the other e2e files:
//   python3 -m http.server 8765    (from the repo root)
//   CHROME_PATH=/usr/bin/google-chrome BASE_URL=http://127.0.0.1:8765 node tests/e2e/dashboard.mjs
import puppeteer from 'puppeteer-core';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8765';
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const results = [];
const ok = (label, cond, extra = '') => { results.push(cond); console.log(cond ? 'PASS' : 'FAIL', label, extra); };
const wait = (ms) => new Promise(r => setTimeout(r, ms));

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox', '--disable-gpu'] });
try {
  const page = await browser.newPage();
  const pageErrors = [];
  page.on('pageerror', e => pageErrors.push(e.message));
  await page.goto(`${BASE}/index.html`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.realityBridge);
  await wait(300);

  const card = () => page.evaluate(() => {
    const el = document.getElementById('dashboard');
    const rows = Object.fromEntries([...el.querySelectorAll('dl > div')].map(d => [d.querySelector('dt').textContent, d.querySelector('dd').textContent]));
    return { title: el.querySelector('.dash-head strong').textContent, sub: el.querySelector('.dash-head span').textContent, rows };
  });
  const fill = async (sel, t) => { await page.click(sel, { clickCount: 3 }); await page.type(sel, t); };

  let c = await card();
  ok('an empty card shows placeholders', c.title === 'Unnamed character' && c.sub === 'No occupation yet' && c.rows.Genre === '—' && c.rows.Surfacing === 'None');

  await fill('#name', 'Bill');
  await fill('#gender', 'Male');
  await fill('#occupation', 'Thief');
  await page.select('#genre', 'Fantasy');
  await wait(100);
  await page.select('#tone', 'Comedic');
  await page.click('input[data-group="secondaryTones"][value="Gritty"]');
  await page.click('input[data-group="motivation"][value="Love"]');
  await fill('#traits', 'Scarred, Agile');
  await page.select('#surfacing', 'Explicit');
  await page.click('input[data-group="components"][value="HP"]');
  c = await card();
  ok('name, gender and occupation show in the header', c.title === 'Bill' && c.sub === 'Male · Thief', `${c.title} / ${c.sub}`);
  ok('genre and tone show', c.rows.Genre.startsWith('Fantasy') && c.rows.Tone === 'Comedic + Gritty');
  ok('motivation, surfacing and tracking show', c.rows.Motivation === 'Love' && c.rows.Surfacing === 'Explicit' && c.rows.Tracking === 'HP');
  ok('traits show alphabetically on the card', /build\. Agile, Scarred\.$/.test(c.rows.Appearance), c.rows.Appearance);

  await fill('#name', '<b>bold</b>');
  c = await card();
  ok('typed markup shows as plain text', c.title === '<b>bold</b>' && (await page.$('#dashboard b')) === null);

  await page.click('#new');
  await wait(100);
  c = await card();
  ok('a new draft clears the card', c.title === 'Unnamed character' && c.rows.Tracking === '—');

  ok('no uncaught page errors during the run', pageErrors.length === 0, pageErrors.join(' | '));
} finally {
  await browser.close();
}
const failed = results.filter(r => !r).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
