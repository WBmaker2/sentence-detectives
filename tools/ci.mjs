// One local gate for CI. Run: node tools/ci.mjs
// Human review gates are printed as pending, never as a pass.
import { spawnSync } from 'node:child_process';

const steps = [
  ['node', ['tools/build-cases.mjs', '--check']],
  ['node', ['qa/rule-checks.mjs']],
  ['node', ['qa/korean-checks.mjs']],
  ['node', ['qa/save-checks.mjs']],
  ['node', ['qa/hint-checks.mjs']],
  ['node', ['qa/agent-checks.mjs']],
  ['ga', ['spec-check', '.', '--lint']],
  ['ga', ['validate', '.']],
  ['ga', ['verify', '.', '--only', 'i18n']],
  ['ga', ['verify', '.', '--only', 'env']],
  ['ga', ['arena', '.', '--policies', 'agents/informed.mjs', '--n', '3', '--split', 'heldout']]
];

let failed = 0;
for (const [command, args] of steps) {
  const label = [command, ...args].join(' ');
  console.log(`\n=== ${label}`);
  const result = spawnSync(command, args, { stdio: 'inherit', shell: process.platform === 'win32' });
  if (result.error) {
    console.error(`SKIP/FAIL  ${label}: ${result.error.message}`);
    failed += 1;
    continue;
  }
  if (result.status !== 0) {
    console.error(`FAIL  ${label} (exit ${result.status})`);
    failed += 1;
  }
}

console.log('\n=== Human review gates');
console.log('PENDING  qa/teacher-review.md · child playtest · independent art review · requirements review');
console.log('PENDING  qa/ground-truth.json (owner play, ablation and transfer evidence)');
console.log(failed ? `\n${failed} automated step(s) failed.` : '\nAll automated steps passed. Human review is still pending.');
if (failed) process.exit(1);
