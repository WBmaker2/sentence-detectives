// Save v2 migration checks. Run: node qa/save-checks.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game/save.js', import.meta.url), 'utf8');

function makeStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => { data[key] = String(value); },
    removeItem: (key) => { delete data[key]; },
    key: (i) => Object.keys(data)[i] ?? null,
    get length() { return Object.keys(data).length; },
    _data: data
  };
}

function loadSave(storage) {
  const context = vm.createContext({ window: {}, localStorage: storage, console });
  vm.runInContext(source, context);
  return context.window.SDSave;
}

const CASES = [
  { id: 'case-01-fish', number: 1, cards: ['ga', 'reul'], clues: [{ id: 'paw' }], suspects: [{ id: 'cat' }] },
  { id: 'case-02-umbrella', number: 2, cards: ['ga'], clues: [{ id: 'memo' }], suspects: [{ id: 'minjun' }] },
  { id: 'case-03-picnic', number: 3, cards: ['jiman'], clues: [{ id: 'diary' }], suspects: [{ id: 'contrast' }] }
];

function snapshot(overrides = {}) {
  return {
    caseIndex: 0,
    phase: 'investigate',
    solved: [],
    notebook: [],
    notebookExamples: {},
    retractions: 0,
    noteViews: 0,
    finished: false,
    failed: false,
    case: { id: 'case-01-fish', clues: [], askUsed: false, slots: {}, selectedSlot: null, verdictOpen: false, attempts: 3, replays: 0, lastReplay: null, wrongVerdicts: 0, order: ['ga', 'reul'], clueOrder: ['paw'], suspectOrder: ['cat'] },
    ...overrides
  };
}

const results = [];
function check(id, fn) {
  try {
    fn();
    results.push({ id, ok: true });
  } catch (error) {
    results.push({ id, ok: false, error });
  }
}

check('v1 migrates to v2', () => {
  const storage = makeStorage({
    'sentence-detectives:save:v1': JSON.stringify({
      version: 1,
      build: '2026-12-11.1',
      savedAt: 1,
      snapshot: snapshot({ solved: ['case-01-fish'], notebook: ['K1', 'K2'] })
    })
  });
  const save = loadSave(storage);
  const loaded = save.load({ build: '2026-12-12.1', cases: CASES });
  assert.equal(loaded.ok, true);
  assert.equal(loaded.migrated, true);
  assert.equal(loaded.record.schemaVersion, 2);
  assert.deepEqual(JSON.parse(JSON.stringify(loaded.record.snapshot.solved)), ['case-01-fish']);
  assert.ok(loaded.notes.some((note) => note.kind === 'migrated-v1'));
  assert.ok(!('sentence-detectives:save:v1' in storage._data), 'v1 key removed after migration');
});

check('v2 survives a build change', () => {
  const storage = makeStorage({
    'sentence-detectives:save:v2': JSON.stringify({
      schemaVersion: 2,
      build: 'old-build',
      snapshot: snapshot({ solved: ['case-01-fish', 'case-02-umbrella'] })
    })
  });
  const save = loadSave(storage);
  const loaded = save.load({ build: 'new-build', cases: CASES });
  assert.equal(loaded.ok, true);
  assert.equal(loaded.record.snapshot.solved.length, 2);
  assert.ok(loaded.notes.some((note) => note.kind === 'build-changed'));
});

check('future schema is preserved', () => {
  const raw = JSON.stringify({ schemaVersion: 9, snapshot: snapshot() });
  const storage = makeStorage({ 'sentence-detectives:save:v2': raw });
  const save = loadSave(storage);
  const loaded = save.load({ build: 'b', cases: CASES });
  assert.equal(loaded.ok, false);
  assert.equal(loaded.reason, 'future');
  assert.equal(storage._data['sentence-detectives:save:v2'], raw, 'future save untouched');
});

check('corrupt save is backed up and removed', () => {
  const storage = makeStorage({ 'sentence-detectives:save:v2': '{not json' });
  const save = loadSave(storage);
  const loaded = save.load({ build: 'b', cases: CASES });
  assert.equal(loaded.ok, false);
  assert.equal(loaded.reason, 'corrupt');
  assert.equal(storage._data['sentence-detectives:save:v2'], undefined);
  assert.ok(Object.keys(storage._data).some((key) => key.startsWith('sentence-detectives:save:backup:')), 'backup written');
});

check('corrupt save is kept when the backup cannot be written', () => {
  const data = { 'sentence-detectives:save:v2': '{bad json' };
  const storage = {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => { if (key.includes(':backup:')) throw new Error('quota'); data[key] = value; },
    removeItem: (key) => { delete data[key]; }
  };
  const save = loadSave(storage);
  const loaded = save.load({ build: 'b', cases: CASES });
  assert.equal(loaded.ok, false);
  assert.equal(loaded.reason, 'corrupt');
  assert.equal(data['sentence-detectives:save:v2'], '{bad json', 'original kept when backup fails');
});

check('removed case maps to the nearest surviving case', () => {
  const storage = makeStorage({
    'sentence-detectives:save:v2': JSON.stringify({
      schemaVersion: 2,
      build: 'b',
      snapshot: snapshot({
        caseIndex: 8,
        solved: ['case-01-fish', 'case-99-gone'],
        notebook: ['K1', 'K9'],
        case: { ...snapshot().case, id: 'case-99-gone', clues: [], slots: {} }
      })
    })
  });
  const save = loadSave(storage);
  const loaded = save.load({ build: 'b', cases: CASES });
  assert.equal(loaded.ok, true);
  assert.equal(loaded.record.snapshot.caseIndex, 2);
  assert.equal(loaded.record.snapshot.case.id, 'case-03-picnic');
  assert.deepEqual(JSON.parse(JSON.stringify(loaded.record.snapshot.solved)), ['case-01-fish']);
  assert.deepEqual(JSON.parse(JSON.stringify(loaded.record.snapshot.notebook)), ['K1']);
  assert.ok(loaded.notes.some((note) => note.kind === 'case-remapped'));
});

check('gallery is deduped and bounded', () => {
  const gallery = [];
  for (let i = 0; i < 40; i += 1) gallery.push({ caseId: 'case-01-fish', kind: 'swapped', sentence: '물고기가 고양이를 쫓아갔다.' });
  gallery.push({ caseId: 'case-02-umbrella', kind: 'wrong-recipient', sentence: '우산이 다른 곳으로 날아갔다.' });
  gallery.push({ caseId: 'case-nope', kind: 'wrong', sentence: 'x' });
  const storage = makeStorage({
    'sentence-detectives:save:v2': JSON.stringify({ schemaVersion: 2, build: 'b', snapshot: snapshot({ gallery }) })
  });
  const save = loadSave(storage);
  const loaded = save.load({ build: 'b', cases: CASES });
  assert.equal(loaded.record.snapshot.gallery.length, 2);
  assert.equal(loaded.record.snapshot.gallery[0].sentence, '물고기가 고양이를 쫓아갔다.');
});

check('hint level is reset on restore', () => {
  const storage = makeStorage({
    'sentence-detectives:save:v2': JSON.stringify({ schemaVersion: 2, build: 'b', snapshot: snapshot({ hintLevel: 3 }) })
  });
  const save = loadSave(storage);
  const loaded = save.load({ build: 'b', cases: CASES });
  assert.equal(loaded.record.snapshot.hintLevel, 0);
});

check('save writes v2 and clears legacy', () => {
  const storage = makeStorage({ 'sentence-detectives:save:v1': '{}' });
  const save = loadSave(storage);
  const result = save.save({ build: 'b2', snapshot: snapshot(), settings: { sound: false } });
  assert.equal(result.ok, true);
  const written = JSON.parse(storage._data['sentence-detectives:save:v2']);
  assert.equal(written.schemaVersion, 2);
  assert.equal(written.build, 'b2');
  assert.equal(written.settings.sound, false);
  assert.ok(!('sentence-detectives:save:v1' in storage._data));
});

check('clear keeps a quarantine copy on request', () => {
  const storage = makeStorage({ 'sentence-detectives:save:v2': '{"schemaVersion":9}' });
  const save = loadSave(storage);
  save.clear({ quarantineFirst: true });
  assert.equal(storage._data['sentence-detectives:save:v2'], undefined);
  assert.ok(Object.keys(storage._data).some((key) => key.startsWith('sentence-detectives:save:backup:')));
});

check('storage failure is reported, not thrown', () => {
  const broken = {
    getItem() { throw new Error('blocked'); },
    setItem() { throw new Error('blocked'); },
    removeItem() { throw new Error('blocked'); }
  };
  const save = loadSave(broken);
  assert.equal(save.available(), false);
  const loaded = save.load({ build: 'b', cases: CASES });
  assert.equal(loaded.ok, false);
  assert.equal(loaded.reason, 'unavailable');
});

console.log('\nSave checks');
for (const row of results) {
  console.log(`${row.ok ? 'PASS' : 'FAIL'}  ${row.id}`);
  if (!row.ok) console.error(row.error);
}
const passed = results.filter((row) => row.ok).length;
console.log(`\n${passed}/${results.length} checks passed.`);
if (passed !== results.length) process.exit(1);
