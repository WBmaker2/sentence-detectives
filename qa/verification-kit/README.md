# 검증 패킷 — 문장 탐정단

생성일: 2026-12-11

이 폴더는 **사람이 실제 검증을 실행할 수 있게** 만든 준비물입니다. 검증 결과는 포함하지 않습니다.

현재 배포: https://wbmaker2.github.io/sentence-detectives/

실제 결과: qa/README.md, qa/playtest-report.md, qa/a11y-axe.json.

준비된 독립 세션:
- 요구사항 리뷰: `qa/sessions/review-2026-12-11T05-42-14-762Z-4BPUuA/session.json`
- 아트 리뷰: `qa/sessions/art-review-2026-12-11T05-42-20-642Z-WeKbNG/session.json`

## 순서

1. `teacher-packet.md` — 현직 국어 교사가 8개 사건을 검수하고 `qa/teacher-review.md`에 서명합니다.
2. `child-session.md` — 보호자 동의 후 아이 3~5명을 관찰하고 `qa/playtest/YYYY-MM-DD.md`에 기록합니다.
3. `independent-review.md` — 빌더와 분리된 세션에서 `requirements.json` R1~R14를 판정합니다.
4. `art-review-packet.md` — 별도 아트 리뷰어가 `design/art-bible.md`와 화면을 비교합니다.
5. `checkpoint-request.md` — 대표가 스타일 체크포인트에서 승인/수정을 결정합니다.
6. `a11y-session.md` — VoiceOver/TalkBack 200% 확대를 사람이 확인합니다.
7. `deploy-checklist.md` — 실제 URL과 기기를 확인합니다.

## 원칙

- 리뷰어 이름·날짜·발언 없이 “완료”라고 쓰지 않습니다.
- 실패·NOT_RUN을 그대로 남깁니다.
- 게임 안에는 교사용 정답표를 넣지 않습니다.
