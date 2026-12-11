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
only 2 beats were reached often enough to measure (≥ 10 entries each);
the first beat loses 44% of careless games (survival must be ≥ 85%)
```

| 사건 | kind | intended | entered | measured |
|---|---|---:|---:|---:|
| case-01-fish | teach | 1 | 18 | 0.44 |
| case-02-umbrella | practise | 2 | 10 | 0.80 |
| case-03-picnic | practise | 3 | 2 | 0 |
| case-04-promise | practise | 4 | 3 | 0.33 |
| teach-k6 | teach | 2 | 1 | 0 |
| case-05-library | test | 5 | 1 | 1 |
| case-06-newspaper | practise | 3 | 0 | — |
| case-07-call | practise | 4 | 0 | — |
| case-08-letter | test | 5 | 0 | — |

- rho = 0, 필요 0.9
- 첫 beat 생존율이 56%로, 하네스 기준 85%에 못 미칩니다.
- 2장 사건은 표본이 0이라 측정되지 않았습니다.

### 해석

이 결과는 규칙 오류가 아니라 **엄격 평가 모드의 첫 사건이 careless 정책에 너무 가혹하다**는 신호입니다. 일반 플레이어 모드는 게임 오버가 없지만, 하네스의 strict task는 3회 실패로 끝납니다.

다음 조정 후보:

1. env 난이도별 판결 기회를 D1 8회, D2 5회, D3 2회로 늘린다.
2. 첫 사건의 카드 수/단서 수를 줄이는 대신, 정답 연출 보상을 유지한다.
3. careless 정책의 첫 beat 생존율이 85%를 넘는지 다시 측정한다.

이번 단계에서는 1번을 적용하지 않았습니다. D1 판결 기회를 늘리면 `ga verify --only env`의 random 20~80% window가 깨질 수 있기 때문입니다. 난이도 조정은 env window와 함께 재측정해야 합니다.

## dominance

상태: **실행 중**

- 완료되면 이 절에 실제 JSON 요약을 붙입니다.
- 완료되지 않으면 NOT_RUN과 마지막 phase/step을 적습니다.

## 해석 금지

- 이 수치를 학습 효과로 해석하지 않습니다.
- 표본이 0인 2장 사건을 “검증되었다”고 쓰지 않습니다.
