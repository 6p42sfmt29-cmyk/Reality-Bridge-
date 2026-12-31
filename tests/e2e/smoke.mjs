// Browser smoke test for index.html. Needs Chrome and a local server:
//   python3 -m http.server 8765    (from the repo root)
//   CHROME_PATH=/usr/bin/google-chrome BASE_URL=http://127.0.0.1:8765 npm run test:e2e
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8765';
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const results = [];
const ok = (label, cond, extra = '') => { results.push(cond); console.log(cond ? 'PASS' : 'FAIL', label, extra); };
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rb-e2e-'));

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox', '--disable-gpu'] });
try {
  const page = await browser.newPage();
  const pageErrors = [];
  page.on('pageerror', e => pageErrors.push(e.message));
  page.on('dialog', d => d.accept());
  await page.goto(`${BASE}/index.html`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.realityBridge);
  await wait(400);
  ok('page loads with no script errors', pageErrors.length === 0, pageErrors.join(' | '));

  await page.click('#save');
  const refused = await page.$eval('#status', el => el.textContent);
  ok('incomplete save is refused with reasons', /Character name is required/.test(refused), refused.slice(0, 60));

  const fill = async (sel, text) => { await page.click(sel, { clickCount: 3 }); await page.type(sel, text); };
  await fill('#name', 'Bill');
  await fill('#gender', 'Male');
  await fill('#occupation', 'Thief');
  await page.select('#genre', 'Fantasy');
  await wait(100);
  await page.select('#tone', 'Comedic');
  await page.click('input[data-group="secondaryTones"][value="Gritty"]');
  await page.click('input[data-group="motivation"][value="Love"]');
  await page.select('#ancestry', 'Elf');
  await page.select('#ancestrySub', 'Wood Elf');
  await fill('#traits', 'Scarred, Flamboyant');
  const preview = await page.$eval('#preview', el => el.textContent);
  ok('preview renders from store state', preview.includes('"name": "Bill"') && preview.includes('"Scarred"'));

  await page.click('#prompt');
  await wait(200);
  const prompt = await page.$eval('#prompt-output', el => el.textContent);
  ok('prompt is generated from the form', /Fantasy/.test(prompt) && /Scarred/.test(prompt) && /Comedic/.test(prompt) && !/undefined|NaN|null/.test(prompt), `length=${prompt.length}`);

  await page.click('#save');
  await wait(300);
  ok('complete save succeeds', (await page.$eval('#status', el => el.textContent)) === 'Saved.');
  ok('saved list shows the character', (await page.$$eval('#saved-list li', els => els.map(e => e.textContent).join(' '))).includes('Bill'));

  await fill('#occupation', 'Master Thief');
  await page.click('#save');
  await wait(300);
  ok('second save creates a second version', (await page.$$('#saved-list li')).length === 2);

  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => window.realityBridge);
  await wait(400);
  ok('saved versions persist across reload', (await page.$$('#saved-list li')).length === 2);

  const buttons = await page.$$('#saved-list li button[data-load]');
  await buttons[1].click();
  await wait(300);
  ok('loading restores the form from state', (await page.$eval('#occupation', el => el.value)) === 'Thief');

  await page.click('#save');
  await wait(300);
  const linked = await page.evaluate(async () => {
    const rows = await window.realityBridge.storage.listSnapshots();
    return { parentFound: rows.some(r => r.snapshotId === rows[0].parentSnapshotId), total: rows.length };
  });
  ok('save after load links to the loaded version', linked.parentFound && linked.total === 3, JSON.stringify(linked));

  const exported = await page.evaluate(async () => {
    const { exportPayload } = await import('/src/services/transfer.js');
    return exportPayload(await window.realityBridge.storage.listSnapshots());
  });
  const broken = path.join(tmp, 'broken.json');
  fs.writeFileSync(broken, JSON.stringify({ app: 'reality-bridge', format: 1, characters: [exported.characters[0], { ...exported.characters[1], definition: { ...exported.characters[1].definition, identity: { name: '', gender: 'x', occupation: 'y' } } }] }));
  const input = await page.$('#import-file');
  await input.uploadFile(broken);
  await wait(400);
  ok('broken import shows the reason and writes nothing',
    /Character 2: Character name is required/.test(await page.$eval('#status', el => el.textContent)) && (await page.$$('#saved-list li')).length === 3);

  const good = path.join(tmp, 'good.json');
  fs.writeFileSync(good, JSON.stringify(exported));
  await input.uploadFile(good);
  await wait(400);
  ok('re-importing the same export skips every duplicate', /Skipped 3/.test(await page.$eval('#status', el => el.textContent)));

  ok('no uncaught page errors during the run', pageErrors.length === 0, pageErrors.join(' | '));
} finally {
  await browser.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
const failed = results.filter(r => !r).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
