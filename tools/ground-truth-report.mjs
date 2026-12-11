// Validate and write qa/ground-truth.json from a real human session.
// Usage: node tools/ground-truth-report.mjs qa/ground-truth-input.json
// It refuses to write when any required human evidence is missing.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const inputPath = process.argv[2];
if (!inputPath) {
  console.error('Usage: node tools/ground-truth-report.mjs qa/ground-truth-input.json');
  process.exit(2);
}
const file = inputPath.startsWith('/') ? inputPath : ROOT + '/' + inputPath;
if (!existsSync(file)) {
  console.error('NOT_RUN: input file not found: ' + inputPath);
  process.exit(2);
}
const input = JSON.parse(readFileSync(file, 'utf8'));
const missing = [];
const need = (condition, label) => { if (!condition) missing.push(label); };

need(input.domainReviewer && input.domainReviewer.name, 'domainReviewer.name');
need(input.domainReviewer && input.domainReviewer.role, 'domainReviewer.role');
need(input.player && input.player.anonymousId, 'player.anonymousId');
need(input.player && input.player.consent === true, 'player.consent');
for (const run of ['run1', 'run5']) {
  need(input[run] && Number.isFinite(input[run].seconds) && input[run].seconds > 0, run + '.seconds');
  need(input[run] && input[run].score !== null && input[run].score !== undefined, run + '.score');
  need(input[run] && Array.isArray(input[run].mistakes), run + '.mistakes');
  need(input[run] && typeof input[run].evidence === 'string' && input[run].evidence.length > 0, run + '.evidence');
}
need(input.transfer && input.transfer.task, 'transfer.task');
need(input.transfer && Number.isFinite(input.transfer.correct), 'transfer.correct');
need(input.transfer && Number.isFinite(input.transfer.total) && input.transfer.total > 0, 'transfer.total');
need(input.ablation && typeof input.ablation.evidence === 'string' && input.ablation.evidence.length > 0, 'ablation.evidence');

if (missing.length) {
  console.error('NOT_RUN: missing human evidence: ' + missing.join(', '));
  console.error('No qa/ground-truth.json was written. Do not fill this from imagination.');
  process.exit(2);
}

const timeGain = (input.run1.seconds - input.run5.seconds) / input.run1.seconds;
const mistakeGain = input.run1.mistakes.length
  ? (input.run1.mistakes.length - input.run5.mistakes.length) / input.run1.mistakes.length
  : 0;
const transferRate = input.transfer.correct / input.transfer.total;
const output = {
  status: 'MEASURED',
  measuredAt: new Date().toISOString(),
  domainReviewer: input.domainReviewer,
  player: input.player,
  run1: input.run1,
  run5: input.run5,
  ablation: input.ablation,
  transfer: {
    ...input.transfer,
    rate: transferRate
  },
  computed: {
    timeGain,
    mistakeGain,
    transferRate,
    accepted: {
      time: timeGain >= 0.2,
      mistakes: mistakeGain >= 0.3,
      transfer: transferRate >= 0.6,
      ablation: Boolean(input.ablation.evidence)
    }
  },
  note: 'Written only from a real session. This file is not a substitute for a teacher or independent reviewer.'
};
const outPath = ROOT + '/qa/ground-truth.json';
writeFileSync(outPath, JSON.stringify(output, null, 2) + '\n');
console.log('Wrote qa/ground-truth.json');
console.log(`time gain ${(timeGain * 100).toFixed(1)}%, mistake reduction ${(mistakeGain * 100).toFixed(1)}%, transfer ${(transferRate * 100).toFixed(1)}%`);
console.log(`accepted: time=${output.computed.accepted.time} mistakes=${output.computed.accepted.mistakes} transfer=${output.computed.accepted.transfer}`);
