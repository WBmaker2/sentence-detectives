// Agent contract checks: tasks, termination, rewards and level order.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game/rules.js', import.meta.url), 'utf8');
const context = vm.createContext({ window: {}, console });
vm.runInContext(source, context);
const R = context.window.GAME_RULES;

let rngState = 11;
const tools = {
  rand() { rngState = (rngState * 1664525 + 1013904223) >>> 0; return rngState / 4294967296; },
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
const current = (S) => R.cases[S.caseIndex];
const correctCard = (c, slot) => {
  const final = c.nouns[slot.noun] && c.nouns[slot.noun].final;
  return c.cards.find((id) => {
    const card = R.cards[id];
    return slot.truth.includes(card.fn) && (!final || card.allomorph === 'any' || card.allomorph === final);
  });
};
const act = (S, id) => {
  const action = R.actions(S).find((a) => a.id === id);
  assert.ok(action, `action ${id} is legal in ${R.phase(S)}`);
  R.apply(S, action, tools);
  S.turn += 1;
};
const solveCase = (S) => {
  const c = current(S);
  act(S, 'start-case');
  for (const clue of c.clues) act(S, 'inspect-' + clue.id);
  for (const slot of c.slots) {
    act(S, 'select-' + slot.id);
    act(S, 'place-' + slot.id + '-' + correctCard(c, slot));
  }
  act(S, 'replay');
  const verdict = c.truth.verdict;
  act(S, 'open-verdict');
  act(S, 'verdict-' + verdict);
};

function taskState(scenario, difficulty) {
  const S = R.init(4242, tools);
  S.seed = 4242;
  const spec = R.env.task({ difficulty, scenario });
  R.env.setup(S, { spec });
  return S;
}

check('task specs expose case and full-chapter tasks', () => {
  const one = R.env.task({ difficulty: 1, scenario: 'case-01-fish' });
  assert.equal(one.scenario, 'case-01-fish');
  assert.equal(one.startCase, 0);
  assert.equal(one.endCase, 0);
  assert.equal(one.maxSteps, 160);
  const full = R.env.task({ difficulty: 3, scenario: 'full-chapter' });
  assert.equal(full.scenario, 'full-chapter');
  assert.equal(full.startCase, 0);
  assert.equal(full.endCase, R.cases.length - 1);
  assert.equal(full.maxSteps, 400);
});

check('case task terminates on the target verdict', () => {
  const S = taskState('case-01-fish', 1);
  solveCase(S);
  assert.equal(R.status(S), 'won');
  const verified = R.env.verify(S);
  assert.equal(verified.success, true);
  assert.equal(verified.outcome, 'won');
  assert.equal(verified.scenario, 'case-01-fish');
  assert.ok(S.solved.includes('case-01-fish'));
});

check('reward ledger matches the published events', () => {
  const S = taskState('case-01-fish', 2);
  // Reset the reward tracker by asking once before the first graded action.
  R.env.reward(S);
  const c = current(S);
  act(S, 'start-case');
  for (const clue of c.clues) act(S, 'inspect-' + clue.id);
  for (const slot of c.slots) {
    act(S, 'select-' + slot.id);
    act(S, 'place-' + slot.id + '-' + correctCard(c, slot));
  }
  act(S, 'replay');
  act(S, 'open-verdict');
  act(S, 'verdict-' + c.truth.verdict);
  const total = (S.reward || 0);
  assert.ok(Math.abs(total - 1.2) < 1e-9, `perfect case reward ${total}`);
  const clueRewards = S.rewards.filter((key) => key.startsWith('clue:'));
  assert.equal(clueRewards.length, c.clues.length);
  assert.ok(S.rewards.includes('solve:' + c.id));
});

check('wrong verdict is a negative event', () => {
  const S = taskState('case-01-fish', 1);
  R.env.reward(S);
  const c = current(S);
  act(S, 'start-case');
  for (const clue of c.clues) act(S, 'inspect-' + clue.id);
  for (const slot of c.slots) {
    act(S, 'select-' + slot.id);
    act(S, 'place-' + slot.id + '-' + correctCard(c, slot));
  }
  act(S, 'replay');
  const before = S.reward || 0;
  act(S, 'open-verdict');
  act(S, 'verdict-fish');
  assert.ok((S.reward || 0) < before, 'wrong verdict lowers the reward');
});

check('lesson is the first K6 beat and case 5 is a test', () => {
  const levels = JSON.parse(readFileSync(new URL('../design/levels.json', import.meta.url), 'utf8'));
  const k6 = levels.beats.filter((beat) => (beat.newConcepts || []).some((item) => item.includes('은/는')) || beat.id === 'teach-k6');
  assert.ok(k6.length, 'a K6 teach beat exists');
  assert.equal(k6[0].kind, 'teach');
  const case5 = levels.beats.find((beat) => beat.id === 'case-05-library');
  assert.equal(case5.kind, 'test');
  assert.equal(case5.newConcepts.length, 0);
});

console.log('\nAgent checks');
for (const row of results) {
  console.log(`${row.ok ? 'PASS' : 'FAIL'}  ${row.id}`);
  if (!row.ok) console.error(row.error);
}
const passed = results.filter((row) => row.ok).length;
console.log(`\n${passed}/${results.length} checks passed.`);
if (passed !== results.length) process.exit(1);
