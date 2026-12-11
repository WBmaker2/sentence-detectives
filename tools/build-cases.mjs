// Build game/rules.js CASES from design/cases/*.json.
// Usage: node tools/build-cases.mjs [--check]
// The generated block is committed. The runtime never fetches case JSON.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CASES_DIR = join(ROOT, 'design/cases');
const RULES_PATH = join(ROOT, 'game/rules.js');
const START = '  /* GENERATED CASES:START */';
const END = '  /* GENERATED CASES:END */';

const REQUIRED = [
  'id', 'number', 'chapter', 'kind', 'rules', 'cards', 'slots', 'frames', 'clues',
  'witness', 'suspects', 'truth', 'conflicts', 'notebook', 'nouns', 'introKeys',
  'goalKey', 'headlineKey', 'wrongHeadlineKey', 'resultKey', 'titleKey', 'placeKey',
  'mapKey', 'scene'
];
const KINDS = new Set(['roles', 'relation', 'tense', 'contrast', 'statement', 'letter']);
const KNOWN_RULES = new Set(['K1', 'K2', 'K3', 'K4', 'K5', 'K6']);
const EXTRA_EVIDENCE = new Set(['noGift', 'picnic', 'now', 'defended']);
const ALLOMORPHS = new Set(['consonant', 'vowel', 'any']);

function fail(message) {
  console.error('CASE ERROR: ' + message);
  process.exitCode = 1;
  throw new Error(message);
}

function loadCards() {
  const source = readFileSync(RULES_PATH, 'utf8');
  const context = vm.createContext({ window: {}, console: { log() {}, warn() {}, error() {} } });
  vm.runInContext(source, context);
  return context.window.GAME_RULES.cards;
}

function readCases() {
  const files = readdirSync(CASES_DIR).filter((name) => name.endsWith('.json') && name !== 'case.schema.json').sort();
  return files.map((name) => {
    let parsed;
    try {
      parsed = JSON.parse(readFileSync(join(CASES_DIR, name), 'utf8'));
    } catch (error) {
      return fail(`${name}: invalid JSON (${error.message})`);
    }
    return { name, data: parsed };
  });
}

function validate({ name, data }, cards) {
  for (const key of REQUIRED) {
    if (!(key in data)) fail(`${name}: missing required field "${key}"`);
  }
  if (!/^case-[0-9]{2}-[a-z0-9-]+$/.test(data.id)) fail(`${name}: id must look like case-01-fish`);
  if (!name.startsWith(data.id)) fail(`${name}: file name must match id "${data.id}"`);
  if (!Number.isInteger(data.number) || data.number < 1) fail(`${name}: number must be a positive integer`);
  if (![1, 2].includes(data.chapter)) fail(`${name}: chapter must be 1 or 2`);
  if (!KINDS.has(data.kind)) fail(`${name}: unknown kind "${data.kind}"`);
  if (!Array.isArray(data.rules) || !data.rules.length) fail(`${name}: rules must be a non-empty array`);
  for (const rule of data.rules) if (!KNOWN_RULES.has(rule)) fail(`${name}: unknown rule "${rule}"`);
  if (!Array.isArray(data.cards) || !data.cards.length) fail(`${name}: cards must be a non-empty array`);
  for (const id of data.cards) {
    if (!cards[id]) fail(`${name}: card "${id}" does not exist in rules.js`);
  }
  if (!data.nouns || typeof data.nouns !== 'object') fail(`${name}: nouns object missing`);
  for (const [nounId, noun] of Object.entries(data.nouns)) {
    if (!noun.ko) fail(`${name}: noun "${nounId}" needs ko text`);
    if (noun.final !== null && !['vowel', 'consonant'].includes(noun.final)) {
      fail(`${name}: noun "${nounId}" final must be vowel, consonant or null`);
    }
  }

  const slotIds = new Set();
  for (const slot of data.slots || []) {
    if (!slot.id || slotIds.has(slot.id)) fail(`${name}: duplicate or empty slot id "${slot.id}"`);
    slotIds.add(slot.id);
    if (!data.nouns[slot.noun]) fail(`${name}: slot "${slot.id}" uses unknown noun "${slot.noun}"`);
    if (!Array.isArray(slot.accept) || !slot.accept.length) fail(`${name}: slot "${slot.id}" needs accept`);
    if (!Array.isArray(slot.truth) || !slot.truth.length) fail(`${name}: slot "${slot.id}" needs truth`);
    for (const fn of [...slot.accept, ...slot.truth]) {
      if (!Object.values(cards).some((card) => card.fn === fn)) fail(`${name}: slot "${slot.id}" uses unknown function "${fn}"`);
    }
    for (const fn of slot.truth) {
      if (!slot.accept.includes(fn)) fail(`${name}: slot "${slot.id}" truth "${fn}" must be accepted`);
    }
  }

  const framed = new Set();
  for (const frame of data.frames || []) {
    for (const token of frame.tokens || []) {
      if (token.type === 'slot') {
        if (!slotIds.has(token.slot)) fail(`${name}: frame references unknown slot "${token.slot}"`);
        framed.add(token.slot);
      } else if (token.type === 'noun') {
        if (!data.nouns[token.noun]) fail(`${name}: frame references unknown noun "${token.noun}"`);
      } else if (token.type !== 'text') {
        fail(`${name}: unknown frame token type "${token.type}"`);
      }
    }
  }
  for (const slotId of slotIds) if (!framed.has(slotId)) fail(`${name}: slot "${slotId}" never appears in a frame`);

  // Every slot must have at least one legal answer card among the offered cards.
  for (const slot of data.slots) {
    const final = data.nouns[slot.noun].final;
    const answers = data.cards.filter((id) => {
      const card = cards[id];
      if (!slot.truth.includes(card.fn)) return false;
      if (final && card.allomorph && card.allomorph !== 'any' && card.allomorph !== final) return false;
      return true;
    });
    if (!answers.length) fail(`${name}: slot "${slot.id}" has no legal answer card`);
  }

  const clueIds = new Set();
  for (const clue of data.clues || []) {
    if (!clue.id || clueIds.has(clue.id)) fail(`${name}: duplicate or empty clue id "${clue.id}"`);
    clueIds.add(clue.id);
    if (!clue.key) fail(`${name}: clue "${clue.id}" needs a key`);
    for (const [role, value] of Object.entries(clue.evidence || {})) {
      if (role in data.truth) {
        if (data.truth[role] !== value) fail(`${name}: clue "${clue.id}" evidence ${role}=${value} contradicts truth ${data.truth[role]}`);
      } else if (!EXTRA_EVIDENCE.has(role)) {
        fail(`${name}: clue "${clue.id}" has unknown evidence tag "${role}"`);
      }
    }
  }

  const suspectIds = new Set((data.suspects || []).map((entry) => entry.id));
  if (!suspectIds.size) fail(`${name}: suspects must not be empty`);
  if (!data.truth || !data.truth.verdict) fail(`${name}: truth.verdict missing`);
  if (!suspectIds.has(data.truth.verdict)) fail(`${name}: truth.verdict "${data.truth.verdict}" is not a suspect`);

  for (const conflict of data.conflicts || []) {
    if (!(conflict.role in data.truth)) fail(`${name}: conflict role "${conflict.role}" is not in truth`);
    for (const clueId of conflict.clues || []) {
      if (!clueIds.has(clueId)) fail(`${name}: conflict references unknown clue "${clueId}"`);
    }
  }
  for (const rule of data.notebook || []) {
    if (!KNOWN_RULES.has(rule)) fail(`${name}: notebook rule "${rule}" is unknown`);
  }
  if (!Array.isArray(data.introKeys) || !data.introKeys.length) fail(`${name}: introKeys must not be empty`);
}

function generatedBlock(cases) {
  const body = JSON.stringify(cases, null, 2).split('\n').map((line) => '  ' + line).join('\n');
  return `${START}\n  const CASES = ${body.trimStart().replace(/^  /, '')};\n${END}`;
}

function extractBlock(source) {
  const start = source.indexOf(START);
  if (start < 0) fail('game/rules.js is missing the GENERATED CASES:START marker');
  const end = source.indexOf(END, start);
  if (end < 0) fail('game/rules.js is missing the GENERATED CASES:END marker');
  return { start, end: end + END.length, text: source.slice(start, end + END.length) };
}

const check = process.argv.includes('--check');
const cards = loadCards();
const entries = readCases();
const seen = new Set();
const numbers = new Set();
const cases = entries.map((entry) => {
  validate(entry, cards);
  if (seen.has(entry.data.id)) fail(`duplicate case id "${entry.data.id}"`);
  if (numbers.has(entry.data.number)) fail(`duplicate case number ${entry.data.number}`);
  seen.add(entry.data.id);
  numbers.add(entry.data.number);
  return entry.data;
});
const ordered = cases.slice().sort((a, b) => a.number - b.number);
const gaps = ordered.map((entry, i) => i === 0 ? entry.number === 1 : entry.number === ordered[i - 1].number + 1);
if (!gaps.every(Boolean)) fail('case numbers must be contiguous from 1 across chapters');

const source = readFileSync(RULES_PATH, 'utf8');
const current = extractBlock(source);
const next = generatedBlock(cases);

if (check) {
  if (current.text !== next) {
    console.error('CASE ERROR: game/rules.js is stale. Run: node tools/build-cases.mjs');
    process.exitCode = 1;
  } else {
    console.log(`PASS  ${cases.length} case files match game/rules.js`);
  }
} else {
  const updated = source.slice(0, current.start) + next + source.slice(current.end);
  writeFileSync(RULES_PATH, updated);
  console.log(`Wrote ${cases.length} cases into game/rules.js`);
}
