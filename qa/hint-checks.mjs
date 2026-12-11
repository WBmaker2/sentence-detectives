// Hint ladder checks: no current-case answer card or noun leaks through hints.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game/rules.js', import.meta.url), 'utf8');
const context = vm.createContext({ window: {}, console });
vm.runInContext(source, context);
const R = context.window.GAME_RULES;
const CASES = R.cases;

let seed = 7;
const tools = {
  rand() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; },
  int(lo, hi) { return lo + Math.floor(tools.rand() * (hi - lo + 1)); },
  pick(list) { return list[0]; },
  chance() { return false; },
  log() {}
};
const results = [];
const check = (id, fn) => {
  try { fn(); results.push({ id, ok: true }); }
  catch (error) { results.push({ id, ok: false, error }); }
};

for (const c of CASES) {
  check(`hint nouns stay outside ${c.id}`, () => {
    const S = R.init(7, tools);
    S.caseIndex = CASES.indexOf(c);
    S.phase = 'investigate';
    S.case = { ...S.case, id: c.id, clues: [], askUsed: true, slots: {}, selectedSlot: null, verdictOpen: false, attempts: 3, replays: 0, lastReplay: null, wrongVerdicts: 0, order: c.cards.slice(), clueOrder: c.clues.map((x) => x.id), suspectOrder: c.suspects.map((x) => x.id) };
    for (const level of [1, 2, 3]) {
      S.hintLevel = level;
      const hint = R.hint(S);
      const nouns = Object.values(c.nouns).map((noun) => noun.ko);
      if (level >= 2) {
        for (const noun of nouns) assert.ok(!hint.example.includes(noun), `${c.id} hint example must not reuse current noun ${noun}: ${hint.example}`);
      }
      assert.ok(hint.roleKey.startsWith('hint.role.'), 'role hint uses a translation key');
      if (level >= 3) assert.ok(!hint.clueId || c.clues.some((clue) => clue.id === hint.clueId), 'conflict clue belongs to the case');
    }
  });
}

check('hint level caps at three', () => {
  const S = R.init(7, tools);
  S.phase = 'investigate';
  for (let i = 0; i < 6; i += 1) {
    const action = R.actions(S).find((a) => a.id === 'hint');
    if (action) { R.apply(S, action, tools); S.turn += 1; }
  }
  assert.equal(S.hintLevel, 3);
});

console.log('\nHint checks');
for (const row of results) {
  console.log(`${row.ok ? 'PASS' : 'FAIL'}  ${row.id}`);
  if (!row.ok) console.error(row.error);
}
const passed = results.filter((row) => row.ok).length;
console.log(`\n${passed}/${results.length} checks passed.`);
if (passed !== results.length) process.exit(1);
