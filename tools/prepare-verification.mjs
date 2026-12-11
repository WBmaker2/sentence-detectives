// Generate the human verification packets from the actual case data.
// Usage: node tools/prepare-verification.mjs
// It writes questions, evidence paths and forms. It never writes a reviewer verdict.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(ROOT, 'qa/verification-kit');
mkdirSync(OUT, { recursive: true });

const cards = {};
const rulesSource = readFileSync(join(ROOT, 'game/rules.js'), 'utf8');
const cardBlock = rulesSource.slice(rulesSource.indexOf('  const CARDS = {'), rulesSource.indexOf('  const CASES = ['));
for (const match of cardBlock.matchAll(/(\w+):\s*\{\s*id:\s*'([^']+)'[\s\S]*?text:\s*'([^']+)'[\s\S]*?fn:\s*'([^']+)'[\s\S]*?allomorph:\s*'([^']+)'/g)) {
  cards[match[2]] = { text: match[3], fn: match[4], allomorph: match[5] };
}

const ko = JSON.parse(readFileSync(join(ROOT, 'game/i18n/ko-KR.json'), 'utf8'));
const en = JSON.parse(readFileSync(join(ROOT, 'game/i18n/en.json'), 'utf8'));
const t = (key) => ko[key] || en[key] || key;
const cases = readdirSync(join(ROOT, 'design/cases'))
  .filter((name) => name.endsWith('.json') && name !== 'case.schema.json')
  .sort()
  .map((name) => JSON.parse(readFileSync(join(ROOT, 'design/cases', name), 'utf8')))
  .sort((a, b) => a.number - b.number);
const requirements = JSON.parse(readFileSync(join(ROOT, 'requirements.json'), 'utf8'));
const knowledge = JSON.parse(readFileSync(join(ROOT, 'design/knowledge.json'), 'utf8'));
const targetSet = JSON.parse(readFileSync(join(ROOT, 'production/evidence/target-set.json'), 'utf8'));
const levels = JSON.parse(readFileSync(join(ROOT, 'design/levels.json'), 'utf8'));

function correctCard(c, slot) {
  const final = c.nouns[slot.noun] && c.nouns[slot.noun].final;
  return c.cards.find((id) => {
    const card = cards[id];
    return card && slot.truth.includes(card.fn) && (!final || card.allomorph === 'any' || card.allomorph === final);
  });
}
function sentence(c) {
  return c.frames.map((frame) => frame.tokens.map((token) => {
    if (token.type === 'noun') return (token.gap || '') + c.nouns[token.noun].ko;
    if (token.type === 'text') return token.text;
    if (token.type === 'slot') {
      const slot = c.slots.find((entry) => entry.id === token.slot);
      const id = correctCard(c, slot);
      return id ? cards[id].text : '[?]';
    }
    return '';
  }).join('')).join(' ');
}
function clueEvidence(c, clue) {
  return Object.entries(clue.evidence || {}).map(([role, value]) => {
    const label = c.nouns[value] ? c.nouns[value].ko : t('suspect.' + value) !== 'suspect.' + value ? t('suspect.' + value) : value;
    return `${role}=${label}`;
  }).join(', ');
}
function verdictName(c) {
  const suspect = c.suspects.find((entry) => entry.id === c.truth.verdict);
  return suspect ? t(suspect.key) : c.truth.verdict;
}
function caseRows() {
  return cases.map((c) => `| ${c.number} | ${t(c.titleKey)} | ${sentence(c)} | ${verdictName(c)} | ${c.clues.map((clue) => t(clue.key)).join(' · ')} |`).join('\n');
}
function requirementsRows() {
  return requirements.requirements.map((r) => `| ${r.id} | ${r.check.kind} | ${r.text.replace(/\|/g, '\\|')} |`).join('\n');
}
function shots() {
  const out = [];
  if (existsSync(join(ROOT, 'qa/ui'))) {
    for (const name of readdirSync(join(ROOT, 'qa/ui')).filter((n) => n.endsWith('.png')).sort()) {
      out.push(`- \`qa/ui/${name}\``);
    }
  }
  for (const shot of targetSet.shots || []) out.push(`- \`${shot.file}\` — ${shot.shows}`);
  return out.join('\n');
}
const MISCONCEPTION_KO = {
  K1: '문장의 첫 명사가 항상 주어라고 생각한다.',
  K2: '‘을/를’을 주제 표시처럼 아무 명사에 붙여도 된다고 생각한다.',
  K3: '‘에게’와 ‘을/를’을 받는 사람 뒤에 아무거나 써도 된다고 생각한다.',
  K4: '문맥만 맞으면 현재형으로도 지난 일을 말할 수 있다고 생각한다.',
  K5: '연결어미는 아무거나 써도 뜻이 같다고 생각한다.',
  K6: '‘은/는’과 ‘이/가’를 바꿔 써도 같은 문장이라고 생각한다.'
};
function knowledgeRows() {
  return knowledge.rules.map((rule) => `| ${rule.id} · ${t('rule.' + rule.id + '.name')} (${t('rule.' + rule.id + '.short')}) | ${t('rule.' + rule.id + '.tip')} | ${rule.section} | ${MISCONCEPTION_KO[rule.id] || rule.misconception} |`).join('\n');
}

const generatedAt = new Date().toISOString().slice(0, 10);
const sessionRoot = join(ROOT, 'qa/sessions');
const sessions = existsSync(sessionRoot) ? readdirSync(sessionRoot).sort() : [];
const reviewSession = sessions.filter((name) => name.startsWith('review-')).at(-1) || '';
const artSession = sessions.filter((name) => name.startsWith('art-review-')).at(-1) || '';
const reviewTicket = reviewSession ? `qa/sessions/${reviewSession}/session.json` : '';
const artTicket = artSession ? `qa/sessions/${artSession}/session.json` : '';

writeFileSync(join(OUT, 'README.md'), `# 검증 패킷 — 문장 탐정단

생성일: ${generatedAt}

이 폴더는 **사람이 실제 검증을 실행할 수 있게** 만든 준비물입니다. 검증 결과는 포함하지 않습니다.

현재 배포: https://wbmaker2.github.io/sentence-detectives/

실제 결과: qa/README.md, qa/playtest-report.md, qa/a11y-axe.json.

준비된 독립 세션:
- 요구사항 리뷰: \`${reviewTicket || '없음'}\`
- 아트 리뷰: \`${artTicket || '없음'}\`

## 순서

1. \`teacher-packet.md\` — 현직 국어 교사가 8개 사건을 검수하고 \`qa/teacher-review.md\`에 서명합니다.
2. \`child-session.md\` — 보호자 동의 후 아이 3~5명을 관찰하고 \`qa/playtest/YYYY-MM-DD.md\`에 기록합니다.
3. \`independent-review.md\` — 빌더와 분리된 세션에서 \`requirements.json\` R1~R14를 판정합니다.
4. \`art-review-packet.md\` — 별도 아트 리뷰어가 \`design/art-bible.md\`와 화면을 비교합니다.
5. \`checkpoint-request.md\` — 대표가 스타일 체크포인트에서 승인/수정을 결정합니다.
6. \`a11y-session.md\` — VoiceOver/TalkBack 200% 확대를 사람이 확인합니다.
7. \`deploy-checklist.md\` — 실제 URL과 기기를 확인합니다.

## 원칙

- 리뷰어 이름·날짜·발언 없이 “완료”라고 쓰지 않습니다.
- 실패·NOT_RUN을 그대로 남깁니다.
- 게임 안에는 교사용 정답표를 넣지 않습니다.
`);

writeFileSync(join(OUT, 'teacher-packet.md'), `# 교사 검수 패킷

검토자: ______________________  소속: ______________________  날짜: __________

## 1. 사건별 문장·단서·판결

| 사건 | 제목 | 완성 문장 | 판결 | 단서 |
|---|---|---|---|---|
${caseRows()}

## 2. 규칙 연결

| 규칙 | 수업 포인트 | 성취기준 | 가정된 오개념 |
|---|---|---|---|
${knowledgeRows()}

## 3. 확인 질문

- [ ] 이형태(이/가, 을/를, 은/는)가 명사 받침에 맞는가?
- [ ] 각 사건의 단서 3개가 정답 문장을 유일하게 지지하는가?
- [ ] 오답 문장이 “문법적으로 가능하지만 단서와 모순”인가?
- [ ] 중의성·지역 차이·세대 차이로 정답이 갈릴 예문이 없는가?
- [ ] K6 수첩 수업이 사건 5의 정답을 미리 노출하지 않는가?
- [ ] 3~4학년 범위를 넘는 문법이 없는가?

## 4. 판정

| 사건 | 수정 없이 사용 | 수정 후 사용 | 사용 불가 | 메모 |
|---|---|---|---|---|
${cases.map((c) => `| ${c.number}. ${t(c.titleKey)} | ☐ | ☐ | ☐ | |`).join('\n')}
| K6 수첩 수업 | ☐ | ☐ | ☐ | |

## 5. 수정 요청과 서명

- 수정 요청:
- 검토자 서명: ______________________
- 최종 판정: ☐ 승인 ☐ 수정 후 승인 ☐ 보류

> 실제 결과는 \`qa/teacher-review.md\`에 옮겨 적습니다.
`);

writeFileSync(join(OUT, 'child-session.md'), `# 아이 블라인드 플레이 세션

## 준비

- 보호자·교사 동의: ☐
- 코칭 없이 5분
- 화면만 보여 주고, 먼저 말을 걸지 않습니다.
- 관찰자는 뒤에서 기록합니다.

## 진행 스크립트

1. “여기 문장 탐정단이라는 게임이 있어. 어떻게 하는지 한번 보여 줄래?”
2. 아이가 첫 행동을 할 때까지 기다립니다. (최대 60초)
3. 막히면 “화면에서 무엇이 보여?”까지만 말합니다.
4. 사건 1을 해결하면 “방금 어떤 장면이었어?”라고 묻습니다.
5. 5분이 지나면 멈추고 “다음 사건도 해 보고 싶어?”라고 묻습니다.

## 기록

- 시작 시각:
- 첫 행동:
- 첫 행동까지 걸린 시간:
- 사건 1 해결 여부/시간:
- 오답 연출 반응(웃음/놀람/말):
- “조사가 누가 했는지 정한다”를 자기 말로 설명:
- 다음 사건을 하고 싶어 하는가:
- 막힌 화면:
- 읽지 못한 단서:
- 잘못 누른 조작:

## 파일

\`qa/playtest/TEMPLATE.json\`을 복사해 \`qa/playtest/YYYY-MM-DD.json\`으로 저장하고, 같은 날짜의 \`.md\`에 관찰 메모를 씁니다.
`);

writeFileSync(join(OUT, 'independent-review.md'), `# 독립 요구사항 리뷰 패킷

리뷰어는 빌더와 다른 사람이어야 합니다. 빌더 세션에서 이 파일을 작성하지 않습니다.

## 계약

${requirementsRows()}

## 실행

\`\`\`sh
ga session review . --host manual
\`\`\`

## 판정 형식

각 요구사항에 대해:

- status: built / missing / broken
- evidence: 실제 화면 경로 또는 상태 스크립트 결과
- note: 리뷰어 발언

준비된 세션 티켓: \`${reviewTicket || '없음'}\`

리뷰어가 verdict를 쓴 뒤:

\`\`\`sh
ga session review . --finish ${reviewTicket || 'qa/sessions/<review>/session.json'}
\`\`\`

결과는 \`qa/review.json\`에 저장됩니다. 리뷰어 이름과 buildDigest가 없으면 통과로 보지 않습니다.

## 현재 자동 기준선

- 상태 요구사항 6개 built
- 시각·플레이 8개 not assessed
- \`ga verify --only spec\`는 리뷰어 verdict 전까지 FAIL입니다.
`);

writeFileSync(join(OUT, 'art-review-packet.md'), `# 독립 아트 리뷰 패킷

리뷰어: ______________________  날짜: __________

## 비교 자료

- \`design/art-bible.md\`
- \`design/palette.json\`
- \`production/evidence/target-set.json\`

## 캡처

${shots()}

## 판정

| 화면 | A | B | C | D | 근거 |
|---|---|---|---|---|---|
| 타이틀 | ☐ | ☐ | ☐ | ☐ | |
| 마을 지도 | ☐ | ☐ | ☐ | ☐ | |
| 사건 장면 | ☐ | ☐ | ☐ | ☐ | |
| 정답 연출 | ☐ | ☐ | ☐ | ☐ | |
| 오답 연출 | ☐ | ☐ | ☐ | ☐ | |
| 2장 장면 | ☐ | ☐ | ☐ | ☐ | |
| 결과·엔딩 | ☐ | ☐ | ☐ | ☐ | |

## 실행

\`\`\`sh
ga session art-review . --host manual
\`\`\`

준비된 세션 티켓: \`${artTicket || '없음'}\`

리뷰어가 verdict를 쓴 뒤:

\`\`\`sh
ga session art-review . --finish ${artTicket || 'qa/sessions/<art-review>/session.json'}
\`\`\`

C 이하가 하나라도 있으면 출시 전 수정합니다. 결과는 \`qa/art-review.json\`에 저장합니다.
`);

writeFileSync(join(OUT, 'a11y-session.md'), `# 접근성 수동 세션

## 자동

- axe 결과: \`qa/a11y-axe.json\` (8개 화면, 위반 0)
- 실행: 정적 서버를 띄운 뒤 \`ego-browser nodejs < tools/a11y-audit.ego.mjs\`
- 준비: \`npm install\` (axe-core)

## VoiceOver (Safari/macOS/iPad)

1. VoiceOver 켜기: Cmd+F5
2. 타이틀 → 시작 → 사건 1 인트로 → 조사 → 카드 놓기 → 연출 → 판결
3. 확인:
   - [ ] 사건 제목과 목표를 읽는다
   - [ ] 단서 카드와 빈칸 이름을 읽는다
   - [ ] 판결 후보를 읽고 선택할 수 있다
   - [ ] 수첩 힌트 1~3단계를 읽는다
   - [ ] 극장 3컷과 캡션을 읽는다
   - [ ] 모달을 닫으면 원래 버튼으로 돌아온다

## TalkBack (Android)

- [ ] 핵심 흐름을 터치로 완주
- [ ] 48px 터치 타깃
- [ ] 소리 끔 상태에서 모든 정보 전달

## 200% 확대

- [ ] 텍스트 넘침 없음
- [ ] 판결 버튼 접근 가능
- [ ] 사건 파일 단서 읽기 가능
- [ ] 가로/세로 전환

## 고대비·소리

- [ ] \`prefers-contrast: more\`에서 테두리·텍스트 강화
- [ ] 색만으로 정보를 전달하지 않음
- [ ] 모든 효과음에 시각적 대응
`);

writeFileSync(join(OUT, 'deploy-checklist.md'), `# 배포 체크리스트

## 배포 전

- [ ] \`node tools/ci.mjs\` 통과
- [ ] \`ga validate .\` 8/8
- [ ] \`ga verify . --only i18n\` PASS
- [ ] \`node qa/ui-smoke.cjs\` PASS
- [ ] \`docs/UPDATELOG.md\`, \`CHANGELOG.md\` 갱신

## 배포

- 저장소: https://github.com/WBmaker2/sentence-detectives
- Pages URL: https://wbmaker2.github.io/sentence-detectives/
- 한국어 URL: https://wbmaker2.github.io/sentence-detectives/game/?lang=ko-KR
- 영어 URL: https://wbmaker2.github.io/sentence-detectives/game/?lang=en
- QR: \`qa/deploy-qr.png\`

## 배포 후

- [ ] 실제 URL에서 첫 화면 로딩
- [ ] iPad/Android 가로·세로
- [ ] 200% 확대
- [ ] 오프라인 재접속
- [ ] 저장·이어하기
- [ ] README·RUN·UPDATELOG에 URL 기록

## 기기 기록

| 기기 | 브라우저 | 결과 | 메모 |
|---|---|---|---|
| | | | |
`);

writeFileSync(join(OUT, 'playtest-runbook.md'), `# playtest 실행 런북

\`\`\`sh
ga playtest . --json --only difficulty --policy-concurrency 4
ga playtest . --json --only dominance --policy-concurrency 4
\`\`\`

## 기록할 것

- 실행 시각
- 명령
- 종료 상태
- episode 수
- difficulty 표/measured 여부
- dominance 상위 정책
- 실패 시 마지막 phase와 step

결과는 \`qa/playtest-report.md\`에 실제 출력으로 적습니다.

## 이번 실행 결과

- difficulty: FAIL, qa/playtest-report.md
- dominance: qa/playtest-report.md의 실제 결과/중단 사유
- 표본이 부족하거나 mono 스윕이 끝나지 않으면 NOT_RUN으로 남깁니다.

## 해석 금지

- 표본이 부족한데 “난이도가 검증되었다”고 쓰지 않습니다.
- 서사 퍼즐 구조와 맞지 않는 게이트는 FAIL 이유를 그대로 남깁니다.
`);

writeFileSync(join(OUT, 'status.json'), JSON.stringify({
  generatedAt,
  teacherReview: 'NOT_RUN',
  childPlaytest: 'NOT_RUN',
  independentReview: 'NOT_RUN',
  artReview: 'NOT_RUN',
  a11yManual: 'NOT_RUN',
  groundTruth: 'NOT_RUN',
  playtest: 'FAIL (difficulty) / NOT_RUN (dominance 3/40, stopped) — see qa/playtest-report.md',
  deployment: 'DEPLOYED',
  deploymentUrl: 'https://wbmaker2.github.io/sentence-detectives/',
  note: 'Generated packets only. No human verdict is included.'
}, null, 2) + '\n');

console.log(`Verification kit written to qa/verification-kit/ (${cases.length} cases, ${requirements.requirements.length} requirements).`);
