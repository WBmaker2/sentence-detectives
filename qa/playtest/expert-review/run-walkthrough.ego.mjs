// Expert heuristic walkthrough of the deployed build. Not human evidence.
const ROOT = '/Volumes/ External Drive 256G/Dev2/opencode/sentence-detectives';
const OUT = ROOT + '/qa/playtest/expert-review';
const fs = await import('node:fs/promises');
const task = await taskSpace('sentence detectives expert walkthrough');
const page = task.page('p1');
await page.cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await page.cdp('Network.enable');
await page.cdp('Network.setCacheDisabled', { cacheDisabled: true });
const timeline = [];
const started = Date.now();
let step = 'boot';
async function mark(label) {
  const shot = await page.screenshot();
  const file = `${OUT}/${String(timeline.length + 1).padStart(2, '0')}-${label}.png`;
  await fs.copyFile(shot, file);
  timeline.push({ label, atMs: Date.now() - started, screenshot: file.replace(ROOT + '/', '') });
  console.log(label, Date.now() - started + 'ms');
}
async function snap(label) {
  const text = await page.snapshot();
  await fs.writeFile(`${OUT}/${label}.snapshot.txt`, text);
}
try {
  await page.goto('https://wbmaker2.github.io/sentence-detectives/game/?lang=ko-KR');
  await page.waitForFunction(() => Boolean(window.__GA__), undefined, { timeout: 20000 });
  await page.evaluate(async () => {
    localStorage.clear();
    const regs = await navigator.serviceWorker.getRegistrations();
    for (const reg of regs) await reg.unregister();
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    }
  });
  await page.goto('https://wbmaker2.github.io/sentence-detectives/game/?lang=ko-KR');
  await page.waitForFunction(() => Boolean(window.__GA__), undefined, { timeout: 20000 });
  await page.waitForTimeout(600);
  await mark('01-title');
  await snap('01-title');

  step = 'start';
  await page.click('#start-btn');
  await page.waitForSelector('g[data-ga-action="sign-ga"]', { timeout: 10000 });
  await page.waitForTimeout(300);
  await mark('02-sign');
  await snap('02-sign');

  step = 'sign';
  await page.click('g[data-ga-action="sign-ga"]');
  await page.waitForSelector('[data-ga-action="start-case"]', { timeout: 10000 });
  await page.waitForTimeout(300);
  await mark('03-intro');
  await snap('03-intro');

  step = 'start-case';
  await page.click('[data-ga-action="start-case"]');
  await page.waitForSelector('[data-ga-action="inspect-paw"]', { timeout: 10000 });
  await page.waitForTimeout(300);
  await mark('04-case1');
  await snap('04-case1');

  step = 'inspect';
  for (const id of ['inspect-paw', 'inspect-bones', 'inspect-ledger']) {
    await page.click(`[data-ga-action="${id}"]`);
    await page.waitForTimeout(150);
  }
  await page.waitForFunction(() => document.querySelectorAll('#file-clues .found').length >= 3, undefined, { timeout: 5000 });
  await mark('05-clues');

  step = 'place';
  await page.click('[data-ga-action="select-subject"]');
  await page.click('[data-ga-action="place-subject-ga"]');
  await page.click('[data-ga-action="select-object"]');
  await page.click('[data-ga-action="place-object-reul"]');
  await page.waitForTimeout(200);
  await mark('06-sentence');
  await page.click('[data-ga-action="replay"]');
  await page.waitForSelector('[data-ga-action="open-verdict"]', { timeout: 10000 });
  await page.waitForTimeout(800);
  await mark('07-replay');

  step = 'verdict';
  await page.click('[data-ga-action="open-verdict"]');
  await page.waitForSelector('#verdict-suspects button', { timeout: 5000 });
  await mark('08-verdict');
  await page.click('[data-ga-action="verdict-cat"]');
  await page.waitForSelector('[data-ga-action="to-map"]', { timeout: 10000 });
  await page.waitForTimeout(500);
  await mark('09-result');
  await snap('09-result');
  await page.click('[data-ga-action="to-map"]');
  await page.waitForSelector('[data-ga-action="enter-case"]', { timeout: 10000 });
  await page.waitForTimeout(300);
  await mark('10-map');
  await snap('10-map');

  const state = await page.evaluate(() => ({
    status: window.__GA__.status(),
    phase: window.__GA__.phase(),
    solved: window.__GA__.state().solved,
    progress: window.__GA__.progress()
  }));
  await fs.writeFile(`${OUT}/timeline.json`, JSON.stringify({ source: 'expert-heuristic', build: 'deployed 1.1.0', url: 'https://wbmaker2.github.io/sentence-detectives/game/?lang=ko-KR', timeline, final: state }, null, 2) + '\n');
  console.log('PASS', JSON.stringify(state));
} catch (error) {
  await fs.writeFile(`${OUT}/timeline.json`, JSON.stringify({ source: 'expert-heuristic', step, error: String(error), timeline }, null, 2) + '\n');
  console.error('FAIL at', step, String(error));
  throw error;
} finally {
  try { await task.finish({ keep: [] }); } catch { /* closed */ }
}
