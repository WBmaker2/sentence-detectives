# playtest 실행 런북

```sh
ga playtest . --json --only difficulty --policy-concurrency 4
ga playtest . --json --only dominance --policy-concurrency 4
```

## 기록할 것

- 실행 시각
- 명령
- 종료 상태
- episode 수
- difficulty 표/measured 여부
- dominance 상위 정책
- 실패 시 마지막 phase와 step

결과는 `qa/playtest-report.md`에 실제 출력으로 적습니다.

## 이번 실행 결과

- difficulty: FAIL, qa/playtest-report.md
- dominance: qa/playtest-report.md의 실제 결과/중단 사유
- 표본이 부족하거나 mono 스윕이 끝나지 않으면 NOT_RUN으로 남깁니다.

## 해석 금지

- 표본이 부족한데 “난이도가 검증되었다”고 쓰지 않습니다.
- 서사 퍼즐 구조와 맞지 않는 게이트는 FAIL 이유를 그대로 남깁니다.
