# QA — 문장 탐정단

기준 빌드: `1.2.0` (2026-12-11)

배포: https://wbmaker2.github.io/sentence-detectives/

검증 패킷: `qa/verification-kit/README.md`

## 자동 검사 결과

| 검사 | 명령 | 결과 |
|---|---|---|
| 사건 JSON ↔ 런타임 | `node tools/build-cases.mjs --check` | ✓ 8개 사건 일치 |
| 규칙 K1–K6·이형태·1·2장 | `node qa/rule-checks.mjs` | ✓ 33/33 |
| 한글 받침·이형태 데이터 | `node qa/korean-checks.mjs` | ✓ 10/10 |
| save v2·마이그레이션 | `node qa/save-checks.mjs` | ✓ 11/11 |
| 접근성 axe | `ego-browser nodejs < tools/a11y-audit.ego.mjs` | ✓ 10개 화면(마을·업데이트 포함), 위반 0 |
| 힌트 정답 누출 | `node qa/hint-checks.mjs` | ✓ 9/9 |
| 에이전트 task·보상 | `node qa/agent-checks.mjs` | ✓ 5/5 |
| 계약 lint | `ga spec-check . --lint` | ✓ well formed |
| 출시·렌더·입력·결정성·재시작·가독성·온보딩·월드 | `ga validate .` | ✓ 8/8 PASS |
| 로케일 | `ga verify . --only i18n` | ✓ ko-KR·en PASS |
| RL 환경 | `ga verify . --only env` | ✓ 96 tasks, window PASS, leak PASS, headless = browser |
| 기준 정책 | `ga arena . --policies agents/informed.mjs --n 3 --split heldout` | ✓ informed 3/3 |
| 스타일 팩 | `ga art-check . --only style` | ✓ PASS (프로젝트 아트) |
| 시각 캡처 | `ga art-shots . --round 7` | ✓ `qa/art/r07/`, 텍스트 겹침 0 |
| 전체 CI | `node tools/ci.mjs` | ✓ 모든 자동 단계 통과 |
| PWA 오프라인 | `ego-browser` 오프라인 재로딩 | ✓ 로컬·배포 1.2.0 (`sd-v7`, `qa/pwa-checks.md`) |
| UI 스모크 (1.1.0 기준) | `node qa/ui-smoke.cjs` | ✓ 힌트·극장·저장·수업·2장·엔딩 (`qa/ui/`) — 1.2.0은 오버월드 스모크로 재확인 |
| 오버월드 스모크 | `ego-browser nodejs < qa/overworld-smoke.ego.mjs` | ✓ 이동·대화·수첩 수업 관문·사건 입장·2장 마을·영어 (`qa/overworld-smoke.json`) |

`ga validate`의 최종 출력:

```text
✓ launch       PASS
✓ render       PASS
✓ input        PASS
✓ determinism  PASS  5 games (750 actions)
✓ restart      PASS
✓ readability  PASS  35 text elements
✓ onboarding   PASS  first beat teaches
✓ world        PASS  world 65% of screen
```

## 아직 green이 아닌 하네스 게이트

숨기지 않고 그대로 적습니다.

| 게이트 | 결과 | 이유 |
|---|---|---|
| `ga verify --only spec` | 6 built, 8 not assessed | 상태 요구사항 6개는 built. 시각·플레이 8개는 빌더와 분리된 리뷰어 verdict가 없습니다. |
| `ga verify --only groundTruth` | NOT_RUN | 소유자 5회차 플레이·전이 증거가 없습니다. 내부 절제는 informed 0.9, misconception 0으로 `qa/ground-truth-ablation.md`에 기록했습니다. |
| `ga playtest` difficulty | **FAIL** | rho −0.66 < 0.66, 6 beats 측정. 2장이 1장보다 쉽게 측정됨. 첫 beat 생존율은 89%로 기준 통과. 실제 출력은 `qa/playtest-report.md`. |
| `ga playtest` dominance | **NOT_RUN (partial)** | 약 24분 동안 `mono:select-relation` 3/40 episodes만 완료되어 중단. partial JSON은 `qa/playtest-dominance.json`. |

## 사람 검증 (실제로 해야 함)

| 항목 | 파일 | 상태 |
|---|---|---|
| 교사 검수 | `qa/teacher-review.md` | NOT_RUN |
| 아이 블라인드 플레이 | `qa/playtest/session-2026-12-11/`, `qa/playtest/blind-pack/` | 실행 패킷 READY, 실제 참가자 NOT_RUN |
| 전문가 휴리스틱 첫 플레이 | `qa/playtest/expert-review/notes.md` | 완료 — **사람 데이터 아님** |
| 독립 아트 리뷰 | `qa/art-review.md` | 세션 준비 `qa/sessions/art-review-...`, NOT_RUN |
| 요구사항 리뷰 | `qa/review.json` | 세션 준비 `qa/sessions/review-...`, verdict 없음 |
| 스타일 체크포인트 | `production/checkpoints.json` | PENDING |
| 학습 증거 | `qa/ground-truth.template.json` | 없음 (실제 기록 전 템플릿만) |

## 저장·접근성·배포

- 저장: `qa/save-checks.md` — 자동 11/11, 실제 단계별 새로고침은 수동 체크리스트.
- 접근성: `qa/a11y.md` — axe 8개 화면 위반 0, 포커스 트랩·inert·200%·고대비 구현. VoiceOver/TalkBack은 수동 NOT_RUN.
- 학습 증거: `qa/ground-truth.template.json` → 실제 세션 뒤 `node tools/ground-truth-report.mjs`. 사람 증거 없으면 도구가 거부합니다.
- 내부 절제: `qa/ground-truth-ablation.md`.
- 에이전트: `qa/agent-evidence.md`, `qa/run-card.json`.
- 배포: `docs/DEPLOY.md`.
- PWA 오프라인: `qa/pwa-checks.md` — 로컬 오프라인 재로딩 PASS.
- 교사: `docs/TEACHER_GUIDE.md`.

## 증거 정책

- 위 자동 결과는 이 빌드에서 실제로 실행한 출력입니다.
- 사람 검증은 실제 사람이 한 뒤 이름·날짜·발언과 함께 적습니다.
- 검증 전에는 학습 효과를 주장하지 않습니다.
- 실패·NOT_RUN은 `qa/README.md`에 남깁니다.
