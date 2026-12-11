# 2D RPG 마을 탐험 구현 계획

| 항목 | 내용 |
|---|---|
| 기준 빌드 | `1.2.0` (2026-12-11) |
| 목표 | 사건 사이를 클래식 2D RPG처럼 걸어 다니는 마을로 만든다 |
| 원칙 | 기존 사건 퍼즐·규칙·에이전트 환경은 유지. 마을은 뷰 레이어 |
| 작성일 | 2026-12-11 |

## 1. 플레이 흐름

```
타이틀 → 간판 → 사건 1 인트로/조사/판결/결과
      → 마을(탐험) → 사건 2 장소로 이동 → NPC 대화 → 사건 열기
      → 사건 2 … → 마을 → … → 사건 8 → 엔딩
```

- `phase === 'map'`일 때 종이 지도 대신 **탐험 가능한 마을**을 보여 준다.
- 주인공 해나가 방향키/WASD로 마을을 걷고, NPC/건물 가까이 가서 Enter/E로 상호작용한다.
- 활성 사건 장소에는 `!`, 해결한 장소에는 `✓` 표시가 있다.
- NPC 대화에서 사건을 열거나, HUD의 “사건 열기” 버튼으로 바로 열 수 있다.
- 사건 결과 → 마을로 돌아오면 방금 해결한 장소 앞에서 시작한다.

## 2. 마을

### 1장
- 생선 가게 (사건 1)
- 문구점 (사건 2)
- 학교 운동장 (사건 3)
- 도서관 (사건 4)
- 도서관(밤) (사건 5) — 같은 도서관 건물, 밤 연출

### 2장
- 신문사 (사건 6)
- 문구점 앞 (사건 7)
- 우체국 (사건 8)

### 조작
- 이동: 방향키/WASD, 화면 D-pad
- 상호작용: Enter/Space/E, 화면 “말 걸기” 버튼
- 사건 열기: 활성 장소의 NPC 대화 또는 HUD “사건 열기”
- 일시정지: Esc
- 대화 닫기: Esc 또는 “닫기”

## 3. 기술 구조

- 새 파일 `game/overworld.js` — 캔버스 기반 top-down 마을, 이동·충돌·카메라·NPC·대화·마커.
- `game/main.js` — `phase === 'map'`일 때 마을 open/close, HUD 콜백, 사건 열기 연결.
- `game/index.html` — `#town-layer`, 캔버스, D-pad, 대화 상자.
- `game/style.css` — `.town-mode` 레이아웃, HUD, 48px 터치 타깃.
- `game/i18n/*.json` — 마을·NPC·조작 문자열.
- 규칙(`game/rules.js`)과 에이전트 환경은 **변경하지 않는다**. 마을은 뷰 전용이다.

## 4. 접근성

- 캔버스 `role="img"` + 현재 위치/가까운 장소 `aria-live` 안내.
- D-pad·상호작용·사건 열기 버튼은 48px 이상.
- 키보드만으로 이동·대화·사건 열기 가능.
- `prefers-reduced-motion`: 걷기 애니메이션·비·카메라 흔들림 최소화.
- HUD “사건 열기” 버튼에 `data-ga-action="enter-case"`를 두어 하네스·스크린리더 보조 경로 유지.

## 5. 테스트

- `ga validate` 8/8 유지
- `ga verify --only i18n` PASS
- `ga verify --only env` PASS
- `node qa/rule-checks.mjs` 33/33
- 새 `qa/overworld-smoke.ego.mjs`
  - 마을 표시
  - 방향키 이동으로 좌표 변화
  - NPC 대화 열기/닫기
  - HUD 사건 열기로 다음 사건 진입
  - 사건 5 앞 수첩 수업 관문(`수첩 수업 열기`) → 수업 → 사건 5 진입
  - 2장 마을 전환
  - 영어 전환 후 마을 HUD·D-pad 문구 확인
- 시각 캡처: `qa/ui/town-chapter1.png`, `town-chapter2.png`, `town-dialogue.png`, `town-active-dialogue.png`, `town-chapter2-en.png`, `town-portrait.png`, `town-mobile.png`, `updates-1.2.0.png`
- 접근성: `SD_AUDIT_URL=http://127.0.0.1:8804/game/ ego-browser nodejs < tools/a11y-audit.ego.mjs` — 10개 화면 위반 0

## 6. 하지 않는 것

- 마을 이동을 규칙 상태에 넣어 에이전트 환경을 깨뜨리지 않는다.
- 전투·HP·적·아이템 인벤토리는 이번 범위가 아니다.
- 외부 이미지·타일셋을 쓰지 않는다. 캔버스 코드로 그린다.
- 사람 검증 결과를 대신 채우지 않는다.

## 7. 구현 결과 (2026-12-11)

| 항목 | 결과 |
|---|---|
| 마을 표시 | ✓ `phase === 'map'`에서 캔버스 마을 표시 |
| 이동·충돌·카메라 | ✓ 방향키·WASD·D-pad, 건물·나무·물 충돌, 카메라 추적 |
| NPC 대화 | ✓ 장소별 이웃 대화, 사건 열기 버튼 |
| 사건 입장 | ✓ 대화 창과 HUD “사건 열기” 모두 동작 |
| 1장·2장 전환 | ✓ 사건 5 이후 2장 마을로 교체 |
| 기존 규칙·저장 | ✓ `game/rules.js` 무변경, 저장 v2 유지 |
| 자동 검증 | ✓ `ga validate` 8/8, 규칙 33/33, 저장 11/11, 힌트 9/9, 에이전트 5/5, i18n·env PASS |
| 접근성 | ✓ axe 10개 화면 위반 0, 키보드·스크린리더·reduced motion |
| 오버월드 스모크 | ✓ `qa/overworld-smoke.ego.mjs` 통과, 캡처 `qa/ui/town-*.png` |
| 사람 검증 | NOT_RUN — 실제 아동·교사 세션 없음 |
