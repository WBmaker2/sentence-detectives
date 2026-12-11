# 배포하기 — 문장 탐정단

빌드 도구 없이 `game/` 폴더를 정적 호스팅하면 됩니다. `file://`로 열지 마세요. 로케일 JSON을 HTTP로 불러옵니다.

## 현재 배포

- GitHub Pages: https://wbmaker2.github.io/sentence-detectives/
- 한국어: https://wbmaker2.github.io/sentence-detectives/game/?lang=ko-KR
- English: https://wbmaker2.github.io/sentence-detectives/game/?lang=en
- 저장소: https://github.com/WBmaker2/sentence-detectives

루트 `index.html`이 `game/`으로 안내합니다. GitHub Pages는 `main` 브랜치 루트를 배포합니다.

## 1. GitHub Pages

```sh
# 저장소 루트에서
git init
git add .
git commit -m "문장 탐정단 1.1.0"
git branch -M main
git remote add origin https://github.com/<user>/<repo>.git
git push -u origin main
```

저장소 Settings → Pages에서 `Deploy from a branch`, branch `main`, folder `/ (root)`를 고릅니다.

- 게임: `https://<user>.github.io/<repo>/game/`
- 한국어: `https://<user>.github.io/<repo>/game/?lang=ko-KR`
- 영어: `https://<user>.github.io/<repo>/game/?lang=en`

`?seed=1000`처럼 시드를 고정할 수 있습니다.

## 2. Netlify

- Build command: 없음
- Publish directory: `game`
- 배포 후 `game/index.html`이 첫 화면이 됩니다.

## 3. PWA·오프라인

- `game/manifest.webmanifest`, `game/sw.js`, `game/icon.svg`가 포함되어 있습니다.
- HTTPS에서 한 번 열면 앱 셸이 캐시됩니다.
- 앱 셸 캐시를 바꿀 때는 `game/sw.js`의 `CACHE_VERSION`을 올립니다.
- 아이콘은 SVG 한 장입니다. 스토어용 PNG가 필요하면 `game/icon.svg`를 192×192, 512×512로 내보내 매니페스트에 추가하세요.

## 4. QR 코드

배포 URL이 정해진 뒤:

```sh
npx --yes qrcode "https://<user>.github.io/<repo>/game/?lang=ko-KR" -o qa/deploy-qr.png
```

인쇄물에는 QR과 함께 “개인정보를 수집하지 않습니다”를 적습니다.

## 5. 배포 후 확인

```sh
ga validate .
ga verify . --only i18n
node qa/rule-checks.mjs
```

실제 iPad·Android 태블릿에서 다음을 확인합니다.

- 첫 화면에서 30초 안에 시작
- 가로·세로 전환
- 200% 확대
- 소리 끔 상태에서 모든 정보 전달
- 오프라인 재접속
- 저장·이어하기

## 6. 업데이트 내역

배포할 때마다 `docs/UPDATELOG.md`와 `CHANGELOG.md`를 함께 갱신합니다. 게임 안의 “업데이트 내역” 버튼은 같은 내용을 보여 줍니다.

## 7. 공개하면 안 되는 것

- 교사용 정답표를 게임 화면에 넣지 않습니다.
- 실제 아이 이름·사진·음성은 동의 없이 올리지 않습니다.
- 검증되지 않은 학습 효과 문구를 넣지 않습니다.
