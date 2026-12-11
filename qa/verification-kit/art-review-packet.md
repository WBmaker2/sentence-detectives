# 독립 아트 리뷰 패킷

리뷰어: ______________________  날짜: __________

## 비교 자료

- `design/art-bible.md`
- `design/palette.json`
- `production/evidence/target-set.json`

## 캡처

- `qa/ui/ending.png`
- `qa/ui/gallery.png`
- `qa/ui/lesson.png`
- `qa/ui/map-chapter2.png`
- `qa/ui/notebook-hint.png`
- `qa/ui/view-1024x768.png`
- `qa/ui/view-1920x1080.png`
- `qa/ui/view-640x400-zoom.png`
- `qa/ui/view-768x1024.png`
- `qa/art/r07/s1001-t000-desktop.jpg` — title, rainy town and shop sign
- `qa/art/r07/s1001-t010-desktop.jpg` — case 1 stage and case file
- `qa/art/r07/s1001-t030-desktop.jpg` — case 2 sentence board and clue drawer
- `qa/art/r07/s1001-t327-desktop.jpg` — chapter 2 ending from the same run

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

```sh
ga session art-review . --host manual
```

준비된 세션 티켓: `qa/sessions/art-review-2026-12-11T05-48-22-966Z-BNTsiY/session.json`

리뷰어가 verdict를 쓴 뒤:

```sh
ga session art-review . --finish qa/sessions/art-review-2026-12-11T05-48-22-966Z-BNTsiY/session.json
```

C 이하가 하나라도 있으면 출시 전 수정합니다. 결과는 `qa/art-review.json`에 저장합니다.
