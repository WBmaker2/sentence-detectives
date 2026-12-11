# 다음 단계 구현 계획 — 검증·배포·접근성·아트

| 항목 | 내용 |
|---|---|
| 기준 빌드 | `1.1.0` (2026-12-11) |
| 문서 상태 | 구현 진행 기록 |
| 범위 | 이전 추천안 1~7 전체 |
| 원칙 | 사람 검증 결과를 지어내지 않음, 자동화 가능한 것은 실제로 실행, 실패는 NOT_RUN/FAIL로 기록 |
| 작성일 | 2026-12-11 |

---

## 0. 이번 단계의 목표

자동 게이트는 이미 green이다. 이번 단계는 **출시·검증 단계**로 넘어간다.

1. 교사·아이·독립 리뷰를 실제로 실행할 수 있는 **검증 패킷**을 만든다.
2. 독립 요구사항·아트 리뷰를 위한 **증거 묶음**과 실행 명령을 준비한다.
3. `ga playtest` difficulty·dominance를 실제로 실행하고 결과를 기록한다.
4. 1회차 vs 5회차 학습 증거를 담을 **ground-truth 수집 도구**를 만든다. (실제 아동 기록은 사람이 한다.)
5. GitHub Pages에 **실제 배포**하고 URL을 문서에 기록한다.
6. axe-core 자동 감사 + VoiceOver/TalkBack 수동 절차를 실행·기록한다.
7. 아트·오디오를 다듬고, `main.js`의 stage view를 분리한다.

### 하지 않는 것

- 교사·아이·리뷰어의 이름·발언·판정을 AI가 채우지 않는다.
- 학습 효과 수치를 실제 측정 없이 `qa/ground-truth.json`에 넣지 않는다.
- 배포 URL을 만들지 않고 “배포 완료”라고 보고하지 않는다.
- 코드 분리를 위해 green 게이트를 깨뜨리지 않는다.

---

## 1. 작업 영역

| 영역 | 산출물 | 우선순위 | 상태 |
|---|---|---|---|
| A. 검증 패킷 | `qa/verification-kit/*` | P0 | 완료 |
| B. playtest 실행 | `qa/playtest-report.md` | P0 | difficulty FAIL, dominance NOT_RUN (3/40, 24분 중단) |
| C. 학습 증거 수집 도구 | `qa/ground-truth.template.json`, `qa/ground-truth-ablation.md` | P1 | 도구·절제 완료, 사람 기록 대기 |
| D. 배포 | GitHub Pages URL, `.nojekyll`, root redirect | P1 | 완료 — https://wbmaker2.github.io/sentence-detectives/ |
| E. 접근성 | `qa/a11y-axe.json`, `qa/a11y.md` 갱신 | P1 | axe 0 violations, 수동 대기 |
| F. 아트·오디오 | 새 캐릭터·SFX 변주 | P2 | 완료 |
| G. 코드 분리 | `game/stage-view.js` | P2 | 완료 (293줄 분리) |
| H. 문서·기록 | UPDATELOG, CHANGELOG, README, RUN | P0 | 갱신 중 |

---

## 2. A — 검증 패킷

### A1. 교사 패킷
- `tools/prepare-verification.mjs`가 `design/cases/*.json`과 `design/knowledge.json`을 읽어 생성한다.
- 포함: 사건별 문장·단서·정답·오답 이유, K1~K6 연결, 이형태 체크, 서명란.
- 실제 검수 결과는 `qa/teacher-review.md`에 사람이 기록한다.

### A2. 아이 플레이 패킷
- 동의 문구, 5분 진행 스크립트, 관찰 항목, 기록 JSON, 실패 시 수정 우선순위.
- 결과는 `qa/playtest/YYYY-MM-DD.md`에 사람이 기록한다.

### A3. 독립 리뷰 패킷
- `requirements.json` R1~R14와 실제 화면·증거 경로.
- `ga session review . --host manual`, `ga session art-review . --host manual` 실행 순서.
- verdict는 리뷰어가 기록한다.

### A4. 스타일 체크포인트 패킷
- `production/evidence/target-set.json`의 4장과 `design/art-bible.md` 비교표.
- `ga checkpoint . style` 실행 명령과 대표 발언 기록란.

### A5. 접근성 패킷
- VoiceOver(Safari/macOS/iPad), TalkBack(Android), NVDA(Windows) 절차.
- 200% 확대, 고대비, 소리 끔 체크리스트.

### A6. 배포 패킷
- GitHub Pages/Netlify 절차, QR, 배포 후 확인 명령.

---

## 3. B — playtest 실행

```sh
ga playtest . --json --only difficulty --policy-concurrency 4
ga playtest . --json --only dominance --policy-concurrency 4
```

- 결과를 `qa/playtest-report.md`에 실제 출력 요약으로 기록한다.
- 실패하면 실패 이유와 다음 수정을 적는다.
- `measured difficulty`가 표본 부족이면 `qa/README.md`에 NOT_RUN으로 남긴다.

---

## 4. C — 학습 증거

- `qa/ground-truth.template.json` 유지.
- `tools/ground-truth-report.mjs`로 1회차·5회차 기록을 검증하고 `qa/ground-truth.json`을 만들 수 있게 한다.
- 실제 아동 기록이 없으면 실행하지 않는다.
- 내부 절제(informed vs misconception)는 가능한 범위에서 `qa/ground-truth-ablation.md`에 실제 수치로 기록한다.

---

## 5. D — 배포

- `.gitignore`, `.nojekyll`, root `index.html` redirect.
- `git init` → GitHub repo 생성/연결 → push.
- GitHub Pages 활성화.
- 실제 URL 확인 후 README·RUN·UPDATELOG·CHANGELOG에 기록.
- 모바일/태블릿 실제 기기 확인은 사람이 한다.

---

## 6. E — 접근성

- axe-core를 dev dependency로 추가.
- ego-browser로 타이틀·조사·수첩·수업·극장·지도·엔딩 화면을 감사.
- 결과 `qa/a11y-axe.json`.
- critical/serious 위반은 코드에서 수정하고 재실행.
- VoiceOver/TalkBack은 수동 절차만 준비하고 결과는 사람이 기록.

---

## 7. F — 아트·오디오

- 편집장·목격자·우체국장을 장면별 실루엣으로 분리.
- 표정/동작 포즈 1~2개 추가.
- 카드 놓기·종이 넘김·나무 딱·도장·작은 종 SFX 변주.
- 모든 소리에 시각적 대응 유지.

---

## 8. G — 코드 분리

- `game/stage-view.js`로 SVG stage/문장 보드/수업/결과 연출을 분리한다.
- `index.html` script 순서 유지, `rules.js`·`ga-kernel.js`는 그대로.
- 분리 후 `ga validate` 8/8, `i18n` PASS, `rule-checks` 33/33, `ui-smoke` PASS를 재확인한다.
- 실패하면 커밋 전 상태로 되돌린다.

---

## 9. 완료 기준

- [x] 검증 패킷 9종 생성
- [x] playtest 실행 결과 기록 (FAIL/NOT_RUN 사유 포함)
- [x] ground-truth 수집 도구 + 절제 결과
- [x] 실제 배포 URL 확인 — https://wbmaker2.github.io/sentence-detectives/
- [x] axe 결과 + critical/serious 수정 — 0 violations
- [x] 아트·오디오 개선
- [x] stage-view 분리 후 모든 green 게이트 유지
- [x] UPDATELOG·CHANGELOG 갱신

사람 검증(교사·아이·독립 리뷰)은 이 문서의 완료 기준이 아니라, **패킷이 준비되고 실제 기록이 들어오면** 완료된다.

---

## 10. 구현 기록 (2026-12-11)

- 검증 패킷: `qa/verification-kit/` 9개 문서. 교사·아이·독립 리뷰·아트·스타일·접근성·배포·playtest 런북을 포함합니다.
- 사건 데이터 검사: `qa/korean-checks.mjs` 추가. 사건 8의 ‘편지’ 받침 오류를 발견해 `편의`가 아니라 `편지를`로 바로잡았습니다.
- 접근성: axe-core 4.14.1, 8개 화면, WCAG 2.0/2.1 A·AA 위반 0 (`qa/a11y-axe.json`). 언어 버튼의 접근성 이름도 보이는 글자를 포함하도록 수정했습니다.
- 배포: GitHub Pages https://wbmaker2.github.io/sentence-detectives/ (루트 리다이렉트 + `game/`).
- 아트: 편집장·목격자·우체국장 실루엣, 카드·종이·나무·도장·종 SFX 변주.
- 코드 분리: `game/stage-view.js` (293줄)로 SVG stage·문장 보드·수업·결과 연출을 분리. `main.js`는 상태·이벤트·조립을 담당합니다.
- 학습 증거: `tools/ground-truth-report.mjs`는 실제 사람 증거가 없으면 `qa/ground-truth.json`을 쓰지 않습니다. 내부 절제는 `qa/ground-truth-ablation.md`에 실제 수치로 기록했습니다.
- playtest: difficulty는 FAIL, dominance는 실행 결과를 `qa/playtest-report.md`에 기록합니다.
- 실제 참가자용 블라인드 팩과 세션 패킷을 만들었습니다. 전문가 휴리스틱 첫 플레이에서 간판 문구·압축 모드 버튼·상단 표시를 수정했습니다.
- 남은 사람 검증: 교사 검수, 아이 블라인드 플레이, 독립 요구사항·아트 리뷰, VoiceOver/TalkBack, 실제 기기 확인.
