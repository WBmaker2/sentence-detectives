# playtest 결과 — difficulty·dominance

실행일: 2026-12-11
명령:

```sh
ga playtest . --json --only difficulty --policy-concurrency 4
ga playtest . --json --only dominance --policy-concurrency 4
```

## difficulty

상태: **FAIL**

```text
measured difficulty does not follow the plan (ρ = -0.66 < 0.66 for 6 beats);
"case-03-picnic" is planned 2+ bands harder than "case-01-fish" but measures easier;
"case-04-promise" is planned 2+ bands harder than "case-01-fish" but measures easier;
"case-05-library" is planned 2+ bands harder than "case-01-fish" but measures easier
```

| 사건 | kind | intended | entered | measured (사망률) |
|---|---|---:|---:|---:|
| case-01-fish | teach | 1 | 18 | 0.11 |
| case-02-umbrella | practise | 2 | 13 | 0 |
| case-03-picnic | practise | 3 | 10 | 0 |
| case-04-promise | practise | 4 | 20 | 0 |
| teach-k6 | teach | 2 | 10 | 0 |
| case-05-library | test | 5 | 10 | 0 |
| case-06-newspaper | practise | 3 | 7 | 0.14 |
| case-07-call | practise | 4 | 5 | 0 |
| case-08-letter | test | 5 | 5 | 0 |

- rho = −0.66, 필요 0.66
- 첫 beat 생존율은 89%로 기준 85%를 넘었습니다.
- 그러나 2장 사건이 1장보다 더 쉽게 측정되는 등, 계획한 난이도 순서와 실제 careless 사망률이 맞지 않습니다.

### 해석

이것은 규칙 오류가 아니라 **careless 정책의 사망 지점이 의도한 난이도 곡선과 다르다**는 측정 결과입니다. 이 게임은 “문장을 맞히면 끝”이 아니라 단서·카드·판결이 얽힌 서사 퍼즐이라, 단순 사망률을 난이도 순서로 쓰기 어렵습니다.

다음 후보:

1. `design/levels.json`의 intendedDifficulty를 실제 측정에 맞게 다시 매긴다. (단, 교사 검수와 함께)
2. careless 정책이 아니라 “단서를 다 본 뒤 실수하는” 별도 cohort를 쓴다. (`ga.json` difficulty cohorts)
3. 2장 사건의 난이도를 낮추거나 1장 사건의 단서 수를 늘린다.

이번 단계에서는 intendedDifficulty를 임의로 바꾸지 않았습니다. 교사 검수 없이 난이도 표를 사후 조정하면 학습 순서를 훼손할 수 있기 때문입니다.

## dominance

상태: **NOT_RUN (partial)**

- `ga playtest . --json --only dominance --policy-concurrency 4`를 실행했습니다.
- 약 24분 동안 `mono:select-relation` 3/40 episodes만 완료되어 중단했습니다.
- 중단 시점의 실제 요약:

```text
mono:select-relation: 3/40 episodes completed
(seed 3003: page.evaluate: Target page, context or browser has been closed)
```

- 마지막 오류는 게임 규칙 오류가 아니라 **측정 중단을 위해 브라우저를 닫은 결과**입니다.
- 완료된 sweep이 아니므로 “dominant strategy 없음”이라고 주장하지 않습니다.
- partial JSON은 `qa/playtest-dominance.json`에 남겼습니다.

## 해석 금지

- 이 수치를 학습 효과로 해석하지 않습니다.
- 표본이 0인 2장 사건을 “검증되었다”고 쓰지 않습니다.
