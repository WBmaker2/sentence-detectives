# PWA·오프라인 검사

실행일: 2026-12-11
환경: 로컬 정적 서버 + ego-browser

## 결과

- 로컬·배포 URL 모두 `navigator.serviceWorker.ready` — active worker 확인
- 네트워크 오프라인 전환 후 새로고침 — 제목 `문장 탐정단`, `window.__GA__.status()` `playing`
- 배포 URL: https://wbmaker2.github.io/sentence-detectives/game/?lang=ko-KR
- 앱 셸: `game/index.html`, `style.css`, `ga-kernel.js`, `rules.js`, `save.js`, `stage-view.js`, `art.js`, `audio.js`, `i18n.js`, `main.js`, 로케일 JSON, 아이콘
- 캐시 버전: `sd-v4`

## 남은 기기 확인

- [ ] iPad 홈 화면 추가
- [ ] Android 홈 화면 추가
- [ ] 실제 배포 URL에서 오프라인 재접속
