// ego-browser + axe-core accessibility audit.
// Run: ego-browser nodejs < tools/a11y-audit.ego.mjs
// Requires `npm install` (axe-core) and network access to the deployed URL.
const ROOT = '/Volumes/ External Drive 256G/Dev2/opencode/sentence-detectives';
const BASE = process.env.SD_AUDIT_URL || 'https://wbmaker2.github.io/sentence-detectives/game/';
const ROOT_URL = BASE.replace(/game\/?$/, '');
const fs = await import('node:fs/promises');
const axeSource = await fs.readFile(ROOT + '/node_modules/axe-core/axe.min.js', 'utf8');
const task = await taskSpace('sentence detectives axe audit');
const page = task.page('p1');
await page.cdp('Network.enable');
await page.cdp('Network.setCacheDisabled', { cacheDisabled: true });
const states = [];
let axeVersion = '';

async function audit(label) {
  const result = await page.evaluate(async () => {
    const r = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }
    });
    return {
      violations: r.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        nodes: v.nodes.slice(0, 8).map((n) => ({ target: n.target, html: String(n.html || '').slice(0, 240) }))
      })),
      passes: r.passes.length,
      incomplete: r.incomplete.length
    };
  });
  states.push({ state: label, ...result });
  console.log(label, 'violations:', result.violations.length, 'passes:', result.passes);
}

try {
  // Clear on the landing page (same origin) before the game loads, so the
  // game's save-on-unload cannot write the previous run back into storage.
  await page.goto(ROOT_URL);
  await page.evaluate(async () => {
    localStorage.clear();
    const regs = await navigator.serviceWorker.getRegistrations();
    for (const reg of regs) await reg.unregister();
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    }
  });
  await page.goto(BASE + '?lang=ko-KR');
  await page.waitForFunction(() => Boolean(window.__GA__), undefined, { timeout: 10000 });
  await page.evaluate((source) => {
    const script = document.createElement('script');
    script.textContent = source;
    document.head.appendChild(script);
  }, axeSource);
  await page.waitForFunction(() => typeof window.axe !== 'undefined', undefined, { timeout: 10000 });
  axeVersion = await page.evaluate(() => window.axe.version);

  await audit('title');
  await page.click('#title-updates');
  await page.waitForSelector('#updates-modal:not([hidden])');
  await audit('updates');
  await page.click('#updates-close');
  await page.click('#start-btn');
  await page.evaluate(() => window.__GA__.step('sign-ga'));
  await audit('sign');
  await page.evaluate(() => {
    window.__GA__.step('start-case');
    window.__SD_AUDIT_SOLVE__ = function solve() {
      const G = window.__GA__, R = window.GAME_RULES;
      const S = G.state(); const c = R.cases[S.caseIndex];
      if (S.phase === 'intro') G.step('start-case');
      for (const clue of c.clues) if (!G.state().case.clues.includes(clue.id)) G.step('inspect-' + clue.id);
      for (const slot of c.slots) {
        if (G.state().case.slots[slot.id]) continue;
        G.step('select-' + slot.id);
        const final = c.nouns[slot.noun].final;
        const card = c.cards.find((id) => {
          const cd = R.cards[id];
          return slot.truth.includes(cd.fn) && (!final || cd.allomorph === 'any' || cd.allomorph === final);
        });
        G.step('place-' + slot.id + '-' + card);
      }
      G.step('replay'); G.step('open-verdict'); G.step('verdict-' + c.truth.verdict);
    };
    window.__SD_AUDIT_CLEAR__ = function clear() {
      const G = window.__GA__, R = window.GAME_RULES;
      const S = G.state(); const c = R.cases[S.caseIndex];
      for (const slot of c.slots) if (S.case.slots[slot.id]) G.step('remove-' + slot.id);
    };
  });
  await audit('investigate');

  // Wrong replay -> gallery.
  await page.evaluate(() => {
    const G = window.__GA__;
    window.__SD_AUDIT_CLEAR__();
    G.step('select-subject'); G.step('place-subject-reul');
    G.step('select-object'); G.step('place-object-ga');
    G.step('replay');
  });
  await page.click('#gallery-btn');
  await page.waitForSelector('#gallery-pages .gallery-card');
  await audit('gallery');
  await page.click('#gallery-close');

  // Notebook hint panel.
  await page.click('#notebook-btn');
  await page.waitForSelector('#notebook-hint [data-hint-next]');
  await page.click('#notebook-hint [data-hint-next]');
  await audit('notebook-hint');
  await page.click('#notebook-close');

  // Solve case 1, then cases 2-4.
  await page.evaluate(() => {
    window.__SD_AUDIT_CLEAR__();
    window.__SD_AUDIT_SOLVE__();
  });
  for (const expected of ['case-02-umbrella', 'case-03-picnic', 'case-04-promise']) {
    await page.evaluate(() => { window.__GA__.step('to-map'); window.__GA__.step('enter-case'); window.__SD_AUDIT_SOLVE__(); });
    const solved = await page.evaluate(() => window.__GA__.state().solved);
    if (!solved.includes(expected)) throw new Error(expected + ' was not solved');
  }

  // K6 lesson; first audit the chapter-1 overworld.
  await page.evaluate(() => window.__GA__.step('to-map'));
  await page.waitForTimeout(500);
  await audit('town-chapter1');
  await page.evaluate(() => window.__GA__.step('enter-lesson'));
  await audit('lesson');
  await page.evaluate(() => {
    const G = window.__GA__;
    G.step('lesson-select-cat'); G.step('lesson-place-cat-neun');
    G.step('lesson-select-magpie'); G.step('lesson-place-magpie-ga');
    G.step('finish-lesson');
  });

  // Case 5 and chapter 2 map.
  await page.evaluate(() => { window.__GA__.step('enter-case'); window.__SD_AUDIT_SOLVE__(); window.__GA__.step('to-map'); });
  await page.waitForTimeout(500);
  await audit('town-chapter2');

  // Cases 6-8 and ending.
  for (const expected of ['case-06-newspaper', 'case-07-call', 'case-08-letter']) {
    await page.evaluate(() => { window.__GA__.step('enter-case'); window.__SD_AUDIT_SOLVE__(); });
    const solved = await page.evaluate(() => window.__GA__.state().solved);
    if (!solved.includes(expected)) throw new Error(expected + ' was not solved');
    if (expected !== 'case-08-letter') await page.evaluate(() => window.__GA__.step('to-map'));
  }
  await page.evaluate(() => window.__GA__.step('finish'));
  await audit('ending');

  const report = {
    generatedAt: new Date().toISOString(),
    url: BASE + '?lang=ko-KR',
    axeVersion,
    standard: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
    states
  };
  await fs.writeFile(ROOT + '/qa/a11y-axe.json', JSON.stringify(report, null, 2) + '\n');
  const total = states.reduce((sum, state) => sum + state.violations.length, 0);
  console.log('Axe audit complete. States:', states.length, 'Violations:', total);
} finally {
  try { await task.finish({ keep: [] }); } catch { /* already closed */ }
}
