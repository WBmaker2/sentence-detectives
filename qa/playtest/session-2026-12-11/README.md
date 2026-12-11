# 실사용자 테스트 세션 — 2026-12-11

| 항목 | 내용 |
|---|---|
| 상태 | **READY — 실제 참가자 세션은 아직 진행하지 않음** |
| 대상 | 초등 3~4학년 3~5명, 가능하면 보호자 1~2명 |
| 시간 | 아동 1인당 10분 (놀이 5분 + 질문 5분) |
| 빌드 | `1.1.0` |
| 블라인드 팩 | `qa/playtest/blind-pack/` |
| 배포 URL | https://wbmaker2.github.io/sentence-detectives/game/?lang=ko-KR |

## 이 폴더의 파일

- `consent-form.md` — 보호자 동의서
- `facilitator-script.md` — 진행자 스크립트
- `observation-sheet.md` — 관찰 기록지
- `observation-sheet.json` — 구조화 기록 틀
- `recruitment-message.md` — 보호자·교사에게 보낼 안내문
- `device-matrix.md` — 기기·브라우저 확인표
- `issue-log.md` — 발견 사항 기록
- `analysis-template.md` — 세션 후 분석 틀
- `expert-review/` — **사람 데이터가 아닌** 전문가 휴리스틱 점검

## 진행 순서

1. 보호자에게 `recruitment-message.md`와 `consent-form.md`를 보냅니다.
2. 동의를 받은 뒤 `blind-pack/`을 새 브라우저 프로필로 엽니다.
3. `facilitator-script.md`를 읽고 코칭 없이 5분 관찰합니다.
4. `observation-sheet.md`에 그대로 적습니다.
5. 참가자가 쓴 `blind-pack/playtest.json`을 받습니다.
6. 아래 명령으로 가져옵니다.

```sh
ga blind-import qa/playtest/blind-pack .
```

7. `analysis-template.md`로 분석하고, 실제 발언·영상·스크린샷만 인용합니다.

## 절대 하지 않는 것

- 참가하지 않은 아이의 이름·발언·점수를 만들지 않습니다.
- “아이가 좋아했다”를 근거 없이 쓰지 않습니다.
- 정답을 먼저 알려 주지 않습니다.
- 녹화·사진은 별도 동의 없이 하지 않습니다.

## 통과 기준 (계획)

- 5명 중 4명 이상이 30초 안에 첫 행동
- 70% 이상이 3분 안에 사건 1 해결
- 70% 이상이 오답 연출에 웃거나 반응
- 60% 이상이 “조사가 누가 했는지 정한다”를 자기 말로 설명
- 5명 중 4명 이상이 다음 사건을 하고 싶어 함
