// Optional browser smoke. Requires Playwright and a running static server.
// PLAYWRIGHT_PATH=/path/to/playwright SD_URL=http://127.0.0.1:8765/game/index.html node qa/ui-smoke.cjs
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(process.env.SD_URL || 'http://127.0.0.1:8765/game/index.html?lang=ko-KR');
  await page.waitForFunction(() => window.__GA__ && window.__GA__.state);
  await page.click('#start-btn');

  // A wrong replay makes one gallery entry.
  await page.evaluate(() => {
    const G = window.__GA__;
    G.step('sign-ga'); G.step('start-case');
    G.step('select-subject'); G.step('place-subject-reul');
    G.step('select-object'); G.step('place-object-ga');
    G.step('replay');
  });
  let gallery = await page.evaluate(() => window.__GA__.state().gallery);
  assert.equal(gallery.length, 1);
  assert.equal(gallery[0].kind, 'swapped');

  // Notebook hint ladder.
  await page.click('#notebook-btn');
  await page.waitForSelector('#notebook-hint [data-hint-next]');
  await page.click('#notebook-hint [data-hint-next]');
  await page.click('#notebook-hint [data-hint-next]');
  const hintText = await page.textContent('#notebook-hint');
  assert.ok(hintText.includes('도움말'), 'hint panel is visible');
  await page.screenshot({ path: 'qa/ui/notebook-hint.png' });
  await page.click('#notebook-close');

  // Modal focus trap: Tab from the last control wraps inside the settings modal.
  await page.click('#settings-btn');
  await page.evaluate(() => {
    const root = document.querySelector('#settings-modal .modal');
    const items = Array.from(root.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
      .filter((el) => !el.disabled && !el.hidden && el.offsetParent !== null);
    items[items.length - 1].focus();
  });
  await page.keyboard.press('Tab');
  const trapped = await page.evaluate(() => document.querySelector('#settings-modal .modal').contains(document.activeElement));
  assert.equal(trapped, true, 'Tab stays inside the open modal');
  await page.click('#settings-close');
  await page.waitForTimeout(50);
  const restored = await page.evaluate(() => document.activeElement && document.activeElement.id);
  assert.equal(restored, 'settings-btn', 'focus returns to the opener');

  // Gallery modal.
  await page.click('#gallery-btn');
  await page.waitForSelector('#gallery-pages .gallery-card');
  const cards = await page.locator('#gallery-pages .gallery-card').count();
  assert.equal(cards, 1);
  const galleryText = await page.textContent('#gallery-pages');
  assert.ok(galleryText.includes('물고기'), 'gallery caption is shown');
  await page.screenshot({ path: 'qa/ui/gallery.png' });
  await page.click('#gallery-close');

  // Save exists at v2 and survives reload.
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('sentence-detectives:save:v2')));
  assert.equal(saved.schemaVersion, 2);
  await page.reload();
  await page.waitForFunction(() => window.__GA__ && window.__GA__.state);
  const startLabel = await page.textContent('#start-btn');
  assert.ok(startLabel.includes('이어서'), 'title offers continue after reload');
  await page.click('#start-btn');

  // Solve the current case correctly, then cases 2-4.
  async function solve() {
    await page.evaluate(() => {
      const G = window.__GA__, R = window.GAME_RULES;
      const S = G.state(); const c = R.cases[S.caseIndex];
      if (S.phase === 'intro') G.step('start-case');
      for (const clue of c.clues) if (!G.state().case.clues.includes(clue.id)) G.step('inspect-' + clue.id);
      for (const slot of c.slots) {
        if (G.state().case.slots[slot.id]) continue;
        G.step('select-' + slot.id);
        const final = c.nouns[slot.noun].final;
        const card = c.cards.find((id) => {
          const cardDef = R.cards[id];
          return slot.truth.includes(cardDef.fn) && (!final || cardDef.allomorph === 'any' || cardDef.allomorph === final);
        });
        G.step('place-' + slot.id + '-' + card);
      }
      G.step('replay'); G.step('open-verdict'); G.step('verdict-' + c.truth.verdict);
    });
  }
  // The wrong-sentence case is unsolved, so remove the cards and solve it.
  await page.evaluate(() => {
    const G = window.__GA__, R = window.GAME_RULES;
    const S = G.state(); const c = R.cases[S.caseIndex];
    for (const slot of c.slots) if (S.case.slots[slot.id]) G.step('remove-' + slot.id);
  });
  await solve();
  for (const expected of ['case-02-umbrella', 'case-03-picnic', 'case-04-promise']) {
    await page.evaluate(() => window.__GA__.step('to-map'));
    await page.evaluate(() => window.__GA__.step('enter-case'));
    await solve();
    const solved = await page.evaluate(() => window.__GA__.state().solved);
    assert.ok(solved.includes(expected), expected + ' solved');
  }

  // K6 lesson.
  await page.evaluate(() => window.__GA__.step('to-map'));
  const lessonAvailable = await page.evaluate(() => window.__GA__.legalActions().some((a) => a.id === 'enter-lesson'));
  assert.equal(lessonAvailable, true);
  await page.evaluate(() => window.__GA__.step('enter-lesson'));
  await page.screenshot({ path: 'qa/ui/lesson.png' });
  await page.evaluate(() => {
    const G = window.__GA__;
    G.step('lesson-select-cat'); G.step('lesson-place-cat-neun');
    G.step('lesson-select-magpie'); G.step('lesson-place-magpie-ga');
    G.step('finish-lesson');
  });
  const lessonDone = await page.evaluate(() => window.__GA__.state().lessonDone);
  assert.equal(lessonDone, true);

  // Case 5, then chapter 2 map.
  await page.evaluate(() => window.__GA__.step('enter-case'));
  await solve();
  await page.evaluate(() => window.__GA__.step('to-map'));
  const mapChapter = await page.evaluate(() => window.__GA__.state().mapChapter);
  assert.equal(mapChapter, 2);
  await page.screenshot({ path: 'qa/ui/map-chapter2.png' });

  // Cases 6-8 and the ending.
  for (const expected of ['case-06-newspaper', 'case-07-call', 'case-08-letter']) {
    await page.evaluate(() => window.__GA__.step('enter-case'));
    await solve();
    const solved = await page.evaluate(() => window.__GA__.state().solved);
    assert.ok(solved.includes(expected), expected + ' solved');
    if (expected !== 'case-08-letter') await page.evaluate(() => window.__GA__.step('to-map'));
  }
  await page.evaluate(() => window.__GA__.step('finish'));
  const status = await page.evaluate(() => window.__GA__.status());
  assert.equal(status, 'won');
  await page.screenshot({ path: 'qa/ui/ending.png' });

  assert.deepEqual(errors, []);
  console.log('UI smoke PASS: hint, gallery, save/reload, lesson, chapter 2, ending');
  await browser.close();
})().catch((error) => { console.error(error); process.exit(1); });
