# PWA·오프라인 검사

실행일: 2026-12-11
환경: 로컬 정적 서버 + ego-browser

## 결과

- 로컬·배포 URL 모두 `navigator.serviceWorker.ready` — active worker 확인
- 네트워크 오프라인 전환 후 새로고침 — 제목 `문장 탐정단`, `window.__GA__.status()` `playing`
- 배포 URL: https://wbmaker2.github.io/sentence-detectives/game/?lang=ko-KR
- 1.2.0 로컬 재검사: `sd-v7` 캐시에 `overworld.js` 포함, 오프라인 새로고침에서 `문장 탐정단`·`playing`·`SDOverworld` 확인
- 1.2.0 배포 재검사(https://wbmaker2.github.io/sentence-detectives/game/?lang=ko-KR): `sd-v7` 활성, `overworld.js` 캐시 포함, 오프라인 새로고침에서 `문장 탐정단`·`playing`·`SDOverworld` 확인
- 앱 셸: `game/index.html`, `style.css`, `ga-kernel.js`, `rules.js`, `save.js`, `stage-view.js`, `overworld.js`, `art.js`, `audio.js`, `i18n.js`, `main.js`, 로케일 JSON, 아이콘
- 캐시 버전: `sd-v7`

## 남은 기기 확인

- [ ] iPad 홈 화면 추가
- [ ] Android 홈 화면 추가
- [ ] 실제 배포 URL에서 오프라인 재접속
