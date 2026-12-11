// Town smoke: movement, dialogue, case entry and the chapter-2 map.
// Run: python3 -m http.server 8804 then ego-browser nodejs < qa/overworld-smoke.ego.mjs
const ROOT = '/Volumes/ External Drive 256G/Dev2/opencode/sentence-detectives';
const fs = await import('node:fs/promises');
const task = await taskSpace('sentence detectives overworld smoke');
const page = task.page('p1');
await page.cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await page.cdp('Network.enable');
await page.cdp('Network.setCacheDisabled', { cacheDisabled: true });
const errors = [];
page.events?.('pageerror', (event) => errors.push(String(event)));

async function waitForPhase(expected, timeout = 12000) {
  const started = Date.now();
  let last = '';
  while (Date.now() - started < timeout) {
    last = await page.evaluate(() => window.__GA__.phase());
    if (last === expected) return last;
    await page.waitForTimeout(100);
  }
  throw new Error(`phase did not become ${expected}; last ${last}`);
}
try {
  // Clear on the landing page (same origin) before the game loads, so the
  // game's save-on-unload cannot write the previous run back into storage.
  await page.goto('http://127.0.0.1:8804/');
  await page.evaluate(async () => {
    localStorage.clear();
    const regs = await navigator.serviceWorker.getRegistrations();
    for (const reg of regs) await reg.unregister();
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    }
  });
  await page.goto('http://127.0.0.1:8804/game/index.html?lang=ko-KR');
  await page.waitForFunction(() => Boolean(window.__GA__), undefined, { timeout: 20000 });
  const fresh = await page.evaluate(() => ({ save: localStorage.getItem('sentence-detectives:save:v2'), start: document.getElementById('start-btn').textContent }));
  if (fresh.save) throw new Error('fresh run still had a save: ' + fresh.start);
  await page.click('#start-btn');
  await page.evaluate(() => {
    window.__SD_SOLVE__ = function solveCurrent() {
      const G = window.__GA__, R = window.GAME_RULES;
      const S = G.state(); const c = R.cases[S.caseIndex];
      if (S.phase === 'intro') G.step('start-case');
      for (const clue of c.clues) if (!G.state().case.clues.includes(clue.id)) G.step('inspect-' + clue.id);
      for (const slot of c.slots) {
        if (G.state().case.slots[slot.id]) continue;
        G.step('select-' + slot.id);
        const final = c.nouns[slot.noun].final;
        const card = c.cards.find((id) => {
          const def = R.cards[id];
          return slot.truth.includes(def.fn) && (!final || def.allomorph === 'any' || def.allomorph === final);
        });
        G.step('place-' + slot.id + '-' + card);
      }
      G.step('replay'); G.step('open-verdict'); G.step('verdict-' + c.truth.verdict);
    };
    const G = window.__GA__;
    if (G.phase() === 'case-01-fish' && G.state().phase === 'sign') G.step('sign-ga');
    window.__SD_SOLVE__();
    G.step('to-map');
  });
  console.log('stage: town wait');
  await page.waitForSelector('#town-layer:not([hidden])', { timeout: 10000 });
  await page.waitForTimeout(400);
  const before = await page.evaluate(() => window.SDOverworld.debug());
  if (!before.open || before.chapter !== 1) throw new Error('town did not open in chapter 1: ' + JSON.stringify(before));
  const firstShot = await page.screenshot();
  await fs.copyFile(firstShot, ROOT + '/qa/ui/town-chapter1.png');

  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(650);
  await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(100);
  const moved = await page.evaluate(() => window.SDOverworld.debug());
  if (moved.player.x === before.player.x && moved.player.y === before.player.y) throw new Error('player did not move');

  await page.keyboard.press('e');
  await page.waitForSelector('#town-dialogue:not([hidden])', { timeout: 5000 });
  await page.waitForFunction(() => (document.getElementById('town-dialogue-text')?.textContent || '').length > 0, undefined, { timeout: 5000 });
  const dialogue = await page.evaluate(() => document.getElementById('town-dialogue-text').textContent);
  const dialogueShot = await page.screenshot();
  await fs.copyFile(dialogueShot, ROOT + '/qa/ui/town-dialogue.png');
  await page.click('#town-dialogue-close');

  console.log('stage: case button');
  await page.click('#town-case-btn');
  console.log('stage: wait case2');
  await waitForPhase('case-02-umbrella');
  const entered = await page.evaluate(() => ({ phase: window.__GA__.phase(), town: window.SDOverworld.debug() }));
  if (entered.town.open) throw new Error('town stayed open after case entry');

  // Fast-forward through case 2-4. The library is shared by case 4 and 5;
  // the active case 5 NPC/door must win the proximity tie.
  await page.evaluate(() => {
    const G = window.__GA__;
    window.__SD_SOLVE__();                 // case 2 intro
    G.step('to-map'); G.step('enter-case'); // case 3
    window.__SD_SOLVE__();
    G.step('to-map'); G.step('enter-case'); // case 4
    window.__SD_SOLVE__();
    G.step('to-map');                       // case 5 town
  });
  await page.waitForFunction(() => {
    const d = window.SDOverworld.debug();
    return d.open && d.activeId === 'case-05-library';
  }, undefined, { timeout: 10000 });
  await page.waitForTimeout(400);
  const case5Nearest = await page.evaluate(() => window.SDOverworld.debug());
  if (case5Nearest.nearest?.caseId !== 'case-05-library') {
    throw new Error('active case 5 did not win the library proximity tie: ' + JSON.stringify(case5Nearest.nearest));
  }
  if (!case5Nearest.lessonGate) throw new Error('case 5 should still be behind the notebook lesson');
  const gateLabel = await page.evaluate(() => document.getElementById('town-case-btn').textContent);
  if (!gateLabel.includes('수첩 수업')) throw new Error('town case button did not offer the lesson: ' + gateLabel);
  await page.click('#town-case-btn');
  await waitForPhase('teach-k6');
  await page.evaluate(() => {
    const G = window.__GA__;
    G.step('lesson-select-cat'); G.step('lesson-place-cat-neun');
    G.step('lesson-select-magpie'); G.step('lesson-place-magpie-ga');
    G.step('finish-lesson');
  });
  await page.waitForFunction(() => {
    const d = window.SDOverworld.debug();
    return d.open && d.lessonGate === false && d.activeId === 'case-05-library';
  }, undefined, { timeout: 10000 });
  await page.waitForTimeout(300);
  await page.click('#town-case-btn');
  await waitForPhase('case-05-library');
  await page.evaluate(() => {
    window.__SD_SOLVE__();
    window.__GA__.step('to-map');           // chapter 2 town
  });
  console.log('stage: wait chapter2 town');
  await page.waitForFunction(() => {
    const d = window.SDOverworld.debug();
    return d.open && d.chapter === 2;
  }, undefined, { timeout: 10000 });
  await page.waitForTimeout(400);
  const chapter2 = await page.evaluate(() => window.SDOverworld.debug());
  const chapter2Shot = await page.screenshot();
  await fs.copyFile(chapter2Shot, ROOT + '/qa/ui/town-chapter2.png');
  // Active NPC dialogue should offer the case action.
  await page.keyboard.press('e');
  await page.waitForSelector('#town-dialogue:not([hidden])', { timeout: 5000 });
  await page.waitForFunction(() => {
    const action = document.getElementById('town-dialogue-action');
    return Boolean(action && !action.hidden);
  }, undefined, { timeout: 8000 });
  const activeDialogue = await page.evaluate(() => ({
    text: document.getElementById('town-dialogue-text').textContent,
    action: !document.getElementById('town-dialogue-action').hidden,
    actionLabel: document.getElementById('town-dialogue-action').textContent
  }));
  if (!activeDialogue.action) throw new Error('active NPC dialogue has no case action');
  const activeShot = await page.screenshot();
  await fs.copyFile(activeShot, ROOT + '/qa/ui/town-active-dialogue.png');
  await page.click('#town-dialogue-action');
  await waitForPhase('case-06-newspaper');

  // English town: finish case 6, return to the chapter-2 map, switch language.
  await page.evaluate(() => {
    window.__SD_SOLVE__();
    window.__GA__.step('to-map');
  });
  await page.waitForFunction(() => {
    const d = window.SDOverworld.debug();
    return d.open && d.chapter === 2;
  }, undefined, { timeout: 10000 });
  await page.waitForTimeout(300);
  await page.click('#lang-btn');
  await page.waitForFunction(() => document.documentElement.lang === 'en' && window.SDOverworld.debug().open, undefined, { timeout: 15000 });
  await page.waitForFunction(() => (document.getElementById('town-chapter')?.textContent || '').includes('Chapter 2'), undefined, { timeout: 12000 });
  await page.waitForTimeout(200);
  const englishTown = await page.evaluate(() => ({
    chapter: document.getElementById('town-chapter').textContent,
    hint: document.getElementById('town-hint').textContent,
    caseBtn: document.getElementById('town-case-btn').textContent,
    dpad: Array.from(document.querySelectorAll('[data-town-dir]')).map((button) => button.getAttribute('aria-label')),
    canvas: document.getElementById('town-canvas').getAttribute('aria-label')
  }));
  if (!englishTown.chapter.includes('Chapter 2')) throw new Error('English chapter label missing: ' + englishTown.chapter);
  if (!englishTown.hint.includes('Walk with arrows')) throw new Error('English hint missing: ' + englishTown.hint);
  if (!englishTown.dpad.includes('Up') || !englishTown.dpad.includes('Left')) throw new Error('English D-pad labels missing: ' + englishTown.dpad.join(','));
  const englishShot = await page.screenshot();
  await fs.copyFile(englishShot, ROOT + '/qa/ui/town-chapter2-en.png');

  if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  const result = { pass: true, fresh, before, moved, dialogue, entered, case5Nearest, gateLabel, chapter2, activeDialogue, englishTown };
  console.log(JSON.stringify(result, null, 2));
  await fs.writeFile(ROOT + '/qa/overworld-smoke.json', JSON.stringify(result, null, 2) + '\n');
} finally {
  try { await task.finish({ keep: [] }); } catch { /* closed */ }
}
