# 콘텐츠 추가 도구

- `check_mid.js` — 중단원 파일(필기·문제·모의고사) 형식 검사: `node tools/check_mid.js m11.js m12.js ...`
- `note_pdf.js` — 필기를 A4 PDF로 출력(앱 필기 디자인 그대로): `node tools/note_pdf.js ../pdf-out 정치`
- `pdf_pack.js` — 만든 PDF를 암호화해 앱의 '필기 PDF 받기'에 넣기: `node tools/pdf_pack.js ../pdf-out` (처음 한 번은 `key`로 열쇠 저장)

과목 추가 기준: 중단원마다 필기 + 기본 10 + 실전 10, 모의고사는 학평 스타일 문제로 5회 × 25문항 내외 · 50분 · 100점.
