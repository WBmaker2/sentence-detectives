# 문장 탐정단 / Sentence Detectives

조사가 사라진 말랑 마을을 직접 걸어 다니며, 장면의 단서를 읽고 올바른 조사·어미 카드를 놓아 문장을 복원하는 2D RPG 종이 인형극 추리 게임입니다. 대상은 초등 3~4학년, 한 판은 10~14분입니다.

## 플레이

- 한국어: https://wbmaker2.github.io/sentence-detectives/game/?lang=ko-KR
- English: https://wbmaker2.github.io/sentence-detectives/game/?lang=en
- 시작 페이지: https://wbmaker2.github.io/sentence-detectives/
- QR: `qa/deploy-qr.png`

## 실행

```sh
ga serve .
# 또는
python3 -m http.server 8765
# http://127.0.0.1:8765/game/index.html
```

`file://`로 열지 마세요. 로케일 표와 service worker를 HTTP로 불러옵니다.

## 문서

- 설계: `docs/DESIGN.md`
- 구현 계획: `docs/IMPLEMENTATION_PLAN.md`
- 발전·개선 구현 계획: `docs/IMPROVEMENT_PLAN.md`
- 다음 단계 실행 기록: `docs/NEXT_STEPS_IMPLEMENTATION.md`
- 교사·보호자 가이드: `docs/TEACHER_GUIDE.md`
- 배포: `docs/DEPLOY.md`
- 실행·조작: `RUN.md`
- 2D 마을 구현 계획·결과: `docs/RPG_OVERWORLD_PLAN.md`
- 업데이트 내역: `docs/UPDATELOG.md` · `CHANGELOG.md`
- QA: `qa/README.md`, `qa/rule-checks.md`, `qa/save-checks.md`, `qa/a11y.md`, `qa/playtest-report.md`
- 검증 패킷: `qa/verification-kit/`
- 에이전트 환경: `env-card.md`, `qa/agent-evidence.md`

## 이번 빌드에 들어간 것

- 1장 사건 1~5: 물고기 도둑, 우산의 주인, 비 오는 소풍, 어제의 약속, 도서관의 낙서
- 사건 4와 5 사이 **K6(은/는) 수첩 수업** — 사건 5는 테스트로 유지
- 2장 사건 6~8: 신문의 거짓말, 두 가지 진실, 까치의 편지
- 장면 조사, 목격자에게 묻기, 문장 틀, 조사 카드 트레이, 드래그/탭
- 정답·오답 종이 인형극 연출, 판결, 오보 신문, 사건 재조사
- **정답을 알려 주지 않는 3단계 힌트**와 **오답 연출 극장**(사건별 최대 3장면)
- **걸어 다니는 2D 마을**: 해나가 방향키·WASD·화면 D-pad로 이동하고, 상점·학교·도서관·신문사·우체국 이웃과 대화해 사건을 엽니다
- 다음 사건 장소 `!`·화면 밖 화살표, 해결한 장소 `✓`, 밤 도서관·비·고양이·까치 연출
- 문장 수첩, 조사 카드 안내, 마을 지도와 8개 구역 색 복원, 최종 엔딩
- `ko-KR` 기본 + `en` UI, 영어 프레임 뜻, 로컬 저장 v2·마이그레이션, 업데이트 내역 창
- 읽어 주기(SpeechSynthesis + 자막), 키보드·스크린리더·reduced motion·48px 터치 타깃
- PWA 매니페스트·오프라인 앱 셸
- Game-Anything `window.__GA__`, 사건 단위 헤드리스 task, 보상, informed 기준 정책

## 검증

```sh
node tools/build-cases.mjs --check
node qa/rule-checks.mjs
node qa/save-checks.mjs
node qa/hint-checks.mjs
node qa/agent-checks.mjs
ga validate .
ga verify . --only i18n
ga verify . --only env
ga arena . --policies agents/informed.mjs --n 3 --split heldout
```

현재 자동 결과: `ga validate` 8/8, 규칙 33/33, 한글 10/10, 저장 11/11, 힌트 9/9, 에이전트 5/5, axe 10개 화면 위반 0, PWA 오프라인 PASS, `i18n` PASS, `env` PASS(96 tasks), informed 3/3, 오버월드 스모크 PASS. 사람 검증(교사·아이·아트·요구사항)과 `groundTruth`는 아직 NOT_RUN이며 `qa/README.md`에 그대로 적었습니다.

## 라이선스와 자산

- 모든 화면 그림은 코드로 그린 SVG입니다.
- 효과음은 WebAudio로 합성했습니다.
- 외부 이미지·음원·폰트 파일을 포함하지 않았습니다. 한국어는 시스템 폰트 스택(Noto Sans KR, Apple SD Gothic Neo, Malgun Gothic)을 사용합니다.
- Game-Anything 커널은 하네스에서 가져왔으며 `game/ga-kernel.js`에 그대로 둡니다.
