# 운·돈 구매 전환 디자인 최종 검수

- 최종 Preview: dpl_BgAUEWKeNipcudX8hjc62SD1pRHJ READY, https://saju-product-preview-anrrlf-6100.vercel.app 연결 확인.
- 실제 운영 도메인 undonsaju.com 변경하지 않음 (dpl_5H3J7uVsud2MLfMKeErgfcvXmm4W).
- 최종 합성 스크립트: scripts/purchase-v2-contrast.cjs (commit 36478d6e255065cd9933ed4c02d24273bf87abbe); 이전 C36 원본 합성과 엔진 검증을 재사용.
- 최종 변경: 무료 본문 안 황금 버튼의 가격 텍스트 명암을 진한 색으로 수정. 이전 14개 Playwright 경로 테스트 후 최종 동일 JS 및 CSS 색상만 재검수.
- 최종 로컬 Playwright: 무료 CTA 가격 rgb(43,32,25), 헤드라인 rgb(255,242,215), 입력 개인정보 동의 24px/미체크/밝은 배경 rgb(255,248,233). 검수 세션 API accountAuthenticated=false, previewReview=true. 결제 API preview-test, chargeAmount=0, 13상품 가격 불변.
- 실제 모델 호출/결제 없음. 실제 유료 원고 생성 품질은 별도 검수.
- 이전 QA: docs/UNDON_PURCHASE_DESIGN_V2_QA_20261221.md. 기존 GitHub Actions는 웹 QA 경로이며 이번은 로컬 Playwright와 Vercel API로 검수/배포.
