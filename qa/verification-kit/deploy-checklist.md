# 배포 체크리스트

## 배포 전

- [ ] `node tools/ci.mjs` 통과
- [ ] `ga validate .` 8/8
- [ ] `ga verify . --only i18n` PASS
- [ ] `node qa/ui-smoke.cjs` PASS
- [ ] `docs/UPDATELOG.md`, `CHANGELOG.md` 갱신

## 배포

- 저장소:
- Pages URL:
- 한국어 URL: `?lang=ko-KR`
- 영어 URL: `?lang=en`
- QR: `qa/deploy-qr.png`

## 배포 후

- [ ] 실제 URL에서 첫 화면 로딩
- [ ] iPad/Android 가로·세로
- [ ] 200% 확대
- [ ] 오프라인 재접속
- [ ] 저장·이어하기
- [ ] README·RUN·UPDATELOG에 URL 기록

## 기기 기록

| 기기 | 브라우저 | 결과 | 메모 |
|---|---|---|---|
| | | | |
