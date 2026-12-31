// Browser checks for the progression form. Same setup as smoke.mjs:
//   python3 -m http.server 8765    (from the repo root)
//   CHROME_PATH=/usr/bin/google-chrome BASE_URL=http://127.0.0.1:8765 node tests/e2e/progression.mjs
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
  page.on('dialog', d => d.accept());
  await page.goto(`${BASE}/index.html`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.realityBridge);
  await wait(300);

  const config = () => page.evaluate(() => window.realityBridge.store.getState().draft.modules.progression.config);
  const value = (sel) => page.$eval(sel, el => el.value);
  const text = (sel) => page.$eval(sel, el => el.textContent);
  const visible = (sel) => page.$eval(sel, el => !el.hidden && el.offsetParent !== null);
  const fill = async (sel, t) => { await page.click(sel, { clickCount: 3 }); await page.type(sel, t); };
  const tick = (group, v, on = true) => page.evaluate((g, val, want) => {
    const box = document.querySelector(`input[data-group="${g}"][value="${val}"]`);
    if (box.checked !== want) box.click();
  }, group, v, on);

  // Nothing is tracked by default, so no progression field shows.
  ok('no progression fields show until a component is tracked', !(await visible('[data-comp="EXP"]')) && !(await visible('[data-comp="Stats"]')));
  ok('the default EXP curve is Steady and starts at level 1', (await value('#expCurve')) === 'Steady' && (await value('#startLevel')) === '1');

  // Tracking Stats reveals the stat block, and a block fills the tracked values.
  await tick('components', 'Stats');
  ok('ticking Stats reveals the stat block', await visible('[data-comp="Stats"]'));
  await page.select('#statBlock', 'Basic RPG');
  await wait(100);
  ok('a stat block fills the stats line', (await value('#progStats')).startsWith('Strength 5'));
  ok('a stat block derives HP, stamina and MP', (await value('#progHpMax')) === '20' && (await value('#progHpGain')) === '5' && (await value('#progStaminaMax')) === '10' && (await value('#progMpMax')) === '10');
  let c = await config();
  ok('a stat block adds its components', ['HP', 'Stamina', 'MP', 'EXP', 'Level'].every(x => c.components.includes(x)) && (await page.$eval('input[data-group="components"][value="HP"]', el => el.checked)));
  ok('the EXP field shows once the block adds EXP', await visible('[data-comp="EXP"]'));
  ok('the block sets its EXP rule', (await value('#progExpRule')) === 'completing scenes and overcoming obstacles');

  // Starting level snaps starting EXP. Steady: level 5 costs 4000 EXP to reach.
  await page.select('#startLevel', '5');
  c = await config();
  ok('starting EXP snaps to the starting level', c.exp.start === '4000', `start=${c.exp.start}`);

  // A different curve changes the hint, and the custom box shows only for Custom.
  await page.select('#expCurve', 'D&D 5E');
  c = await config();
  ok('D&D 5E at level 5 snaps to 6500', c.exp.start === '6500', `start=${c.exp.start}`);
  ok('the curve hint follows the choice', /standard 5E XP table/.test(await text('#expHint')));
  ok('the custom curve box hides for a preset curve', !(await visible('#customCurveGroup')));

  await page.select('#expCurve', 'Custom');
  ok('the custom curve box shows for Custom', await visible('#customCurveGroup'));
  await fill('#progCustomCurve', '300, 900');
  c = await config();
  ok('a custom curve drives starting EXP past its list', c.exp.start === '900', `start=${c.exp.start}`);

  // Recalculate works from the stats line as typed.
  await fill('#progStats', 'Endurance 14, Wits 3');
  await page.click('#deriveStatsBtn');
  await wait(100);
  ok('Recalculate uses the typed stats', (await value('#progHpMax')) === '38' && (await value('#progStaminaMax')) === '28');

  // Level, inventory and capabilities fields.
  await tick('components', 'Level');
  await tick('components', 'Inventory');
  await tick('components', 'Class Capabilities');
  ok('ticking components reveals their fields', (await visible('[data-comp="Level"]')) && (await visible('[data-comp="Inventory"]')) && (await visible('[data-comp="Class Capabilities"]')));
  await fill('#occupation', 'Thief');
  await page.click('#suggestBaselineBtn');
  await wait(100);
  ok('capabilities are suggested for a known occupation', /Enables: moving unseen/.test(await value('#progCapabilities')));
  await fill('#occupation', 'Astronaut');
  await page.click('#suggestBaselineBtn');
  await wait(100);
  ok('an unknown occupation says so and changes nothing', /No preset capabilities for "Astronaut"/.test(await text('#status')));

  // Surfacing: Custom shows its box, and the hint follows the mode.
  await page.select('#surfacing', 'Custom');
  ok('custom surfacing shows its behaviour box', await visible('#surfacingCustomGroup'));
  await fill('#surfacingCustom', 'Magic costs stamina; fatigue surfaces below 30%.');
  ok('the surfacing hint follows the mode', /User-defined/.test(await text('#surfacingHint')));

  // A complete character saves with its progression, and loading restores it.
  await fill('#name', 'Bill');
  await fill('#gender', 'Male');
  await fill('#occupation', 'Thief');
  await page.select('#genre', 'Fantasy');
  await wait(100);
  await page.select('#tone', 'Comedic');
  await fill('#traits', 'Scarred');
  await page.click('#save');
  await wait(400);
  ok('a character with progression saves', (await text('#status')) === 'Saved.', await text('#status'));

  await page.evaluate(() => { window.realityBridge.store.dispatch({ type: 'draft/reset' }); });
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => window.realityBridge);
  await wait(300);
  await page.click('#saved-list button[data-load]');
  await wait(300);
  ok('loading restores the stat block', (await value('#statBlock')) === 'Basic RPG');
  ok('loading restores the EXP curve and start', (await value('#expCurve')) === 'Custom' && (await value('#progCustomCurve')) === '300, 900');
  ok('loading restores the custom surfacing text', (await value('#surfacingCustom')) === 'Magic costs stamina; fatigue surfaces below 30%.');
  ok('loading restores ticked components', (await page.$eval('input[data-group="components"][value="Level"]', el => el.checked)) && (await visible('[data-comp="Level"]')));

  // The prompt reads the progression that was set.
  await page.click('#prompt');
  await wait(100);
  const prompt = await text('#prompt-output');
  ok('the prompt is generated with no undefined or NaN values', prompt.length > 0 && !/undefined|NaN|null/.test(prompt));

  ok('no uncaught page errors during the run', pageErrors.length === 0, pageErrors.join(' | '));
} finally {
  await browser.close();
}
const failed = results.filter(r => !r).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
