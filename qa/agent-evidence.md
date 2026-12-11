# 에이전트 환경 증거 — 문장 탐정단

이 문서는 실제 명령 출력만 적습니다. 사람 학습 증거는 `qa/ground-truth.json`이 생기기 전까지 NOT_RUN입니다.

## 1. 환경 게이트

```sh
ga verify . --only env
```

결과: **PASS**

```text
RL environment: trains evidence-to-particle; 96 tasks verified across difficulty 1–3,
difficulty window passed, no leaks, headless = browser over 40 steps
```

- 시나리오: 사건 1~8 (사건 단위 task, 8 × 2 split × 3 difficulty × 2 seeds = 96)
- 난이도 1~3
- 관측 누출 검사: 통과
- 브라우저/헤드리스 상태 일치: 통과

`full-chapter`는 `ga.json`의 `env.tasks.showcaseScenarios`로 분리했습니다. 훈련 창은 사건 단위 task로 측정하고, 전체 장은 `ga arena .`(시나리오 생략)으로 재현합니다.

## 2. 기준 정책 비교

```sh
ga arena . --policies agents/informed.mjs --n 3 --split heldout
```

결과: informed **3/3** (전체 장, seed 400xxx 대역)

## 3. 사건 단위 확인

```sh
ga arena . --policies agents/informed.mjs --n 1 --split heldout --scenario case-06-newspaper
ga arena . --policies agents/informed.mjs --n 1 --split heldout --scenario case-07-call
ga arena . --policies agents/informed.mjs --n 1 --split heldout --scenario case-08-letter
```

결과: 각 1/1 성공.

## 4. Run card

`ga runcard .` 결과를 `qa/run-card.json`에 복사했습니다.

| 정책 | 성공 | 비율 | 95% 구간 |
|---|---|---|---|
| random | 22/32 | 0.6875 | 0.514–0.820 |
| informed | 32/32 | 1.000 | 0.893–1.000 |

- paired delta: 0.3125, 구간 −0.168–0.793 (0을 포함)
- 따라서 “informed가 통계적으로 유의하게 낫다”고 주장하지 않습니다. 표본을 늘려 다시 측정해야 합니다.
- 난이도 창·지식 절제·사람 사다리는 run card에서 `not-measured`입니다.

## 5. 보상 계약

`node qa/agent-checks.mjs` — **5/5 PASS**

- 사건 task가 목표 판결에서 종료
- 완벽한 사건 보상 = 단서 3×0.1 + 정답 연출 0.3 + 판결 0.6 = 1.2
- 틀린 판결은 음수 이벤트
- K6 첫 등장 beat는 `teach`, 사건 5는 `test`

## 6. 아직 아닌 것

- 사람 학습 효과(1회차 vs 5회차), 전이, 절제 실험은 NOT_RUN
- `ga playtest`의 measured difficulty·dominance는 이 서사 퍼즐 구조에서 아직 green이 아님
- 위 수치를 학습 효과로 해석하지 않습니다.
