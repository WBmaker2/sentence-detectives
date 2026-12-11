# 내부 절제 증거 — informed vs misconception

이 문서는 **자동 내부 절제** 결과입니다. 사람 학습 효과나 게임 밖 전이를 대신하지 않습니다.

실행:

```sh
ga verify . --only groundTruth
```

현재 결과: **NOT_RUN** (사람 증거 없음), 내부 규칙 절제는 아래와 같이 통과.

| 규칙 | misconception 승리 | 제안된 episode | 선택된 위반 행동 | 판정 |
|---|---|---|---|---|
| K1 | 0 | 1 | 1053 | ok |
| K2 | 0 | 1 | 1021 | ok |
| K3 | 0 | 1 | 678 | ok |
| K4 | 0 | 1 | 244 | ok |
| K5 | 0 | 1 | 139 | ok |
| K6 | 0 | 1 | 643 | ok |

- informed 기준 정책 승리: 0.9 (10회 중 9회)
- misconception 정책은 6개 규칙 모두에서 승리하지 못했습니다.
- 이는 “오개념을 따르는 정책이 게임을 이기지 못한다”는 내부 신호이며, 아이가 배웠다는 증거가 아닙니다.

## 아직 필요한 사람 증거

- 같은 아이 1회차 vs 5회차 해결 시간·실수
- 게임 밖 전이 과제
- 교사 검수
- `qa/ground-truth.json`

`qa/ground-truth.template.json`을 실제 세션 뒤 `qa/ground-truth-input.json`으로 채우고:

```sh
node tools/ground-truth-report.mjs qa/ground-truth-input.json
```

를 실행하면 `qa/ground-truth.json`이 생성됩니다. 필수 사람 증거가 없으면 도구가 거부합니다.
