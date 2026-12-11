// Rule checks for the five cases. Run: node qa/rule-checks.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import vm from 'node:vm';

const source = readFileSync(new URL('../game/rules.js', import.meta.url), 'utf8');
const context = vm.createContext({ window: {}, console });
vm.runInContext(source, context);
const R = context.window.GAME_RULES;
const CARDS = R.cards;

// The authored case JSON and the generated runtime block must agree.
const casesDir = fileURLToPath(new URL('../design/cases/', import.meta.url));
const authored = readdirSync(casesDir)
  .filter((name) => name.endsWith('.json') && name !== 'case.schema.json')
  .sort()
  .map((name) => ({ name, data: JSON.parse(readFileSync(join(casesDir, name), 'utf8')) }));
assert.equal(authored.length, R.cases.length, `authored case count ${authored.length} matches runtime ${R.cases.length}`);
for (const entry of authored) {
  const runtime = R.cases.find((c) => c.id === entry.data.id);
  assert.ok(runtime, `runtime case ${entry.data.id} exists`);
  assert.deepEqual(JSON.parse(JSON.stringify(runtime)), entry.data, `runtime case ${entry.data.id} matches ${entry.name}`);
}

let rngState = 31;
const tools = {
  rand() { rngState = (rngState * 1664525 + 1013904223) >>> 0; return rngState / 4294967296; },
  int(lo, hi) { return lo + Math.floor(tools.rand() * (hi - lo + 1)); },
  pick(list) { return list[0]; },
  chance() { return false; },
  log() {}
};

const S = R.init(31, tools);
const results = [];
const step = (id) => {
  const action = R.actions(S).find((a) => a.id === id);
  assert.ok(action, `action ${id} is legal (phase ${S.phase}, case ${R.cases[S.caseIndex].id})`);
  R.apply(S, action, tools);
  return action;
};
const currentCase = () => R.cases[S.caseIndex];
const finalOf = (slot) => currentCase().nouns[slot.noun]?.final || null;
const correctCard = (slot) => {
  const c = currentCase();
  return c.cards.find((id) => {
    const card = CARDS[id];
    return slot.accept.includes(card.fn) && slot.truth.includes(card.fn) &&
      (!finalOf(slot) || !card.allomorph || card.allomorph === 'any' || card.allomorph === finalOf(slot));
  });
};
const cardWith = (slot, fn) => {
  const c = currentCase();
  return c.cards.find((id) => {
    const card = CARDS[id];
    return card.fn === fn && slot.accept.includes(card.fn) &&
      (!finalOf(slot) || !card.allomorph || card.allomorph === 'any' || card.allomorph === finalOf(slot));
  });
};
const place = (slotId, cardId) => {
  const slot = currentCase().slots.find((s) => s.id === slotId);
  if (!slot) throw new Error(`unknown slot ${slotId}`);
  if (S.case.slots[slotId]) step('remove-' + slotId);
  step('select-' + slotId);
  step('place-' + slotId + '-' + cardId);
  return slot;
};
const fillCorrect = () => {
  for (const slot of currentCase().slots) {
    if (S.case.slots[slot.id]) continue;
    const card = correctCard(slot);
    assert.ok(card, `a correct card exists for ${slot.id}`);
    place(slot.id, card);
  }
};
const inspectAll = () => {
  for (const clue of currentCase().clues) {
    if (!S.case.clues.includes(clue.id)) step('inspect-' + clue.id);
  }
};
const replay = () => { step('replay'); return S.case.lastReplay; };
const restoreCorrect = () => {
  for (const slot of currentCase().slots) if (S.case.slots[slot.id]) step('remove-' + slot.id);
  fillCorrect();
};
const verdict = (target) => {
  step('open-verdict');
  step('verdict-' + target);
};
const record = (id, detail, ok) => {
  results.push({ id, detail, ok });
  assert.ok(ok, `${id}: ${detail}`);
};

// Opening sign.
step('sign-ga');

// Case 1: K1/K2 normal, swapped, allomorph, tags.
step('start-case');
inspectAll();
fillCorrect();
let r = replay();
record('K1/K2 normal', `case 1 replay ${r.kind}`, r.kind === 'correct' && r.matches && r.contradictions.length === 0);
// Tags: wrong allomorph is a violation, correct allomorph is a follow.
step('remove-object');
step('select-object');
const objectSlot = currentCase().slots.find((s) => s.id === 'object');
let tagAction = R.actions(S).find((a) => a.id === 'place-object-' + correctCard(objectSlot));
record('K2 follow tag', `object card -> ${R.tags(S, tagAction).join(',')}`, R.tags(S, tagAction).includes('K2:follow'));
step('place-object-' + correctCard(objectSlot));
step('remove-subject');
step('select-subject');
const subjectSlot = currentCase().slots.find((s) => s.id === 'subject');
const wrongAllo = currentCase().cards.find((id) => CARDS[id].fn === 'subject' && CARDS[id].allomorph !== finalOf(subjectSlot));
tagAction = R.actions(S).find((a) => a.id === 'place-subject-' + wrongAllo);
record('K1 allomorph tag', `place-subject-${wrongAllo} -> ${R.tags(S, tagAction).join(',')}`, R.tags(S, tagAction).includes('K1:violate'));
step('place-subject-' + wrongAllo);
r = replay();
record('allomorph invalid', `wrong allomorph replay ${r.kind}`, r.kind === 'invalid');
// Swapped: cat gets 를, fish gets 가.
step('remove-subject');
step('remove-object');
place('subject', cardWith(subjectSlot, 'object'));
place('object', cardWith(currentCase().slots.find((s) => s.id === 'object'), 'subject'));
r = replay();
record('K1/K2 swapped', `swapped replay ${r.kind}, contradictions ${r.contradictions.join(',')}`, r.kind === 'swapped' && r.contradictions.length > 0);
// Restore correct and solve.
restoreCorrect();
r = replay();
assert.equal(r.kind, 'correct');
verdict('cat');
record('case 1 solved', `progress ${R.progress(S).toFixed(2)}`, S.solved.includes('case-01-fish') && Math.abs(R.progress(S) - 0.125) < 1e-9);
step('to-map');
step('enter-case');

// Case 2: K3 normal and wrong recipient.
step('start-case');
inspectAll();
fillCorrect();
r = replay();
record('K3 normal', `case 2 replay ${r.kind}`, r.kind === 'correct');
step('remove-subject');
step('remove-recipient');
place('subject', cardWith(currentCase().slots.find((s) => s.id === 'subject'), 'recipient'));
place('recipient', cardWith(currentCase().slots.find((s) => s.id === 'recipient'), 'subject'));
r = replay();
record('K3 wrong recipient', `case 2 replay ${r.kind}, contradictions ${r.contradictions.join(',')}`, r.kind === 'wrong-recipient' && r.contradictions.length > 0);
restoreCorrect();
assert.equal(replay().kind, 'correct');
verdict('minjun');
record('case 2 solved', `notebook ${S.notebook.join(',')}`, S.solved.includes('case-02-umbrella') && S.notebook.includes('K3'));
step('to-map');
step('enter-case');

// Case 3: K5 normal and wrong cause.
step('start-case');
inspectAll();
fillCorrect();
record('K5 normal', 'case 3 contrast replay', replay().kind === 'correct');
place('relation', cardWith(currentCase().slots.find((s) => s.id === 'relation'), 'cause'));
r = replay();
record('K5 cause', `case 3 replay ${r.kind}`, r.kind === 'wrong-cause' && r.contradictions.length > 0);
restoreCorrect();
assert.equal(replay().kind, 'correct');
verdict('contrast');
record('case 3 solved', 'K5 unlocked', S.notebook.includes('K5'));
step('to-map');
step('enter-case');

// Case 4: K4 normal and present.
step('start-case');
inspectAll();
fillCorrect();
record('K4 normal', 'case 4 past replay', replay().kind === 'correct');
place('tense', cardWith(currentCase().slots.find((s) => s.id === 'tense'), 'present'));
r = replay();
record('K4 present', `case 4 replay ${r.kind}`, r.kind === 'wrong-tense' && r.contradictions.length > 0);
restoreCorrect();
assert.equal(replay().kind, 'correct');
verdict('past');
record('case 4 solved', 'K4 unlocked', S.notebook.includes('K4'));
step('to-map');

// K6 teach interlude: first meeting is a lesson, not a test.
record('K6 teach gate', 'library locked until lesson', !R.actions(S).some((a) => a.id === 'enter-case') && R.actions(S).some((a) => a.id === 'enter-lesson'));
step('enter-lesson');
step('lesson-select-cat');
step('lesson-place-cat-neun');
step('lesson-select-magpie');
step('lesson-place-magpie-ga');
record('K6 teach solved', 'night library unlocks', S.lesson.done === true && !S.solved.includes('case-05-library'));
step('finish-lesson');
record('K6 notebook', 'K6 page opens after lesson', S.lessonDone === true && S.notebook.includes('K6') && S.phase === 'map');
step('enter-case');

// Case 5: K6 normal and cat-accused.
step('start-case');
inspectAll();
fillCorrect();
record('K6 normal', 'case 5 contrast replay', replay().kind === 'correct');
step('remove-cat-topic');
step('remove-magpie-subject');
place('cat-topic', cardWith(currentCase().slots.find((s) => s.id === 'cat-topic'), 'subject'));
place('magpie-subject', cardWith(currentCase().slots.find((s) => s.id === 'magpie-subject'), 'topic'));
r = replay();
record('K6 cat accused', `case 5 replay ${r.kind}`, r.kind === 'cat-accused' && r.contradictions.length > 0);
restoreCorrect();
assert.equal(replay().kind, 'correct');
verdict('magpie');
record('case 5 solved', 'K6 unlocked', S.notebook.includes('K6'));
step('to-map');
record('chapter 2 map', 'map switches to chapter 2', S.mapChapter === 2 && R.phase(S) === 'case-05-library');
step('enter-case');

// Case 6: newspaper correction reuses K6/K2.
step('start-case');
inspectAll();
fillCorrect();
record('K6 newspaper normal', 'case 6 contrast replay', replay().kind === 'correct');
step('remove-cat-topic');
step('remove-magpie-subject');
place('cat-topic', cardWith(currentCase().slots.find((s) => s.id === 'cat-topic'), 'subject'));
place('magpie-subject', cardWith(currentCase().slots.find((s) => s.id === 'magpie-subject'), 'topic'));
r = replay();
record('K6 newspaper wrong', `case 6 replay ${r.kind}`, r.kind === 'cat-accused' && r.contradictions.length > 0);
restoreCorrect();
assert.equal(replay().kind, 'correct');
verdict('magpie');
record('case 6 solved', 'newspaper corrected', S.solved.includes('case-06-newspaper'));
step('to-map');
step('enter-case');

// Case 7: two grammatical sentences, evidence decides.
step('start-case');
inspectAll();
fillCorrect();
record('K1/K2 call normal', 'case 7 roles replay', replay().kind === 'correct');
step('remove-subject');
step('remove-object');
place('subject', cardWith(currentCase().slots.find((s) => s.id === 'subject'), 'object'));
place('object', cardWith(currentCase().slots.find((s) => s.id === 'object'), 'subject'));
r = replay();
record('K1/K2 call loop', `case 7 replay ${r.kind}`, r.kind === 'call-loop' && r.contradictions.length > 0);
restoreCorrect();
assert.equal(replay().kind, 'correct');
verdict('minjun');
record('case 7 solved', 'ambiguity resolved', S.solved.includes('case-07-call'));
step('to-map');
step('enter-case');

// Case 8: comprehensive letter with five slots.
step('start-case');
inspectAll();
fillCorrect();
record('letter normal', 'case 8 five-slot replay', replay().kind === 'correct');
place('relation', cardWith(currentCase().slots.find((s) => s.id === 'relation'), 'cause'));
r = replay();
record('letter wrong cause', `case 8 replay ${r.kind}`, r.kind === 'wrong-cause' && r.contradictions.length > 0);
restoreCorrect();
assert.equal(replay().kind, 'correct');
verdict('magpie');
record('case 8 solved', 'letter delivered', S.solved.includes('case-08-letter'));
record('chapter progress', `progress ${R.progress(S).toFixed(2)}`, Math.abs(R.progress(S) - 1) < 1e-9);
step('finish');
record('chapter won', `status ${R.status(S)}`, R.status(S) === 'won' && S.solved.length === 8);

console.log('\nRule checks');
for (const row of results) console.log(`${row.ok ? 'PASS' : 'FAIL'}  ${row.id.padEnd(22)} ${row.detail}`);
console.log(`\n${results.filter((r) => r.ok).length}/${results.length} checks passed.`);
if (results.some((r) => !r.ok)) process.exit(1);
