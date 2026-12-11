// Korean orthography checks for case data. Run: node qa/korean-checks.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const casesDir = fileURLToPath(new URL('../design/cases/', import.meta.url));
const cases = readdirSync(casesDir)
  .filter((name) => name.endsWith('.json') && name !== 'case.schema.json')
  .map((name) => JSON.parse(readFileSync(join(casesDir, name), 'utf8')));

function finalOf(word) {
  const last = [...word].at(-1);
  const code = last.codePointAt(0);
  if (code < 0xac00 || code > 0xd7a3) return null;
  return (code - 0xac00) % 28 === 0 ? 'vowel' : 'consonant';
}

const results = [];
const check = (id, fn) => {
  try { fn(); results.push({ id, ok: true }); }
  catch (error) { results.push({ id, ok: false, error }); }
};

for (const c of cases) {
  check(`noun finals in ${c.id}`, () => {
    for (const [id, noun] of Object.entries(c.nouns)) {
      if (noun.final === null) continue;
      assert.equal(noun.final, finalOf(noun.ko), `${c.id}.${id} "${noun.ko}" should be ${finalOf(noun.ko)}`);
    }
  });
}

const CARD_FINAL = {
  i: 'consonant', eun: 'consonant', eul: 'consonant',
  ga: 'vowel', neun: 'vowel', reul: 'vowel'
};
check('card allomorph labels', () => {
  const source = readFileSync(new URL('../game/rules.js', import.meta.url), 'utf8');
  for (const [id, expected] of Object.entries(CARD_FINAL)) {
    const pattern = new RegExp(`\\b${id}:\\s*\\{[^}]*allomorph:\\s*'([^']+)'`);
    const match = source.match(pattern);
    assert.ok(match, `card ${id} exists`);
    assert.equal(match[1], expected, `card ${id} allomorph`);
  }
});

check('every case has a grammatically matching answer card', () => {
  for (const c of cases) {
    for (const slot of c.slots) {
      const noun = c.nouns[slot.noun];
      const final = noun.final;
      const answers = c.cards.filter((id) => {
        const source = readFileSync(new URL('../game/rules.js', import.meta.url), 'utf8');
        const pattern = new RegExp(`\\b${id}:\\s*\\{[^}]*fn:\\s*'([^']+)'[^}]*allomorph:\\s*'([^']+)'`);
        const match = source.match(pattern);
        if (!match) return false;
        const fn = match[1];
        const allomorph = match[2];
        return slot.truth.includes(fn) && (!final || allomorph === 'any' || allomorph === final);
      });
      assert.ok(answers.length, `${c.id}.${slot.id} has a matching answer`);
    }
  }
});

console.log('\nKorean checks');
for (const row of results) {
  console.log(`${row.ok ? 'PASS' : 'FAIL'}  ${row.id}`);
  if (!row.ok) console.error(row.error);
}
const passed = results.filter((row) => row.ok).length;
console.log(`\n${passed}/${results.length} checks passed.`);
if (passed !== results.length) process.exit(1);
