# UNDON 구매 전환 디자인 V3 — 2026-12-21 KST
## 범위
기존 구성 삭제 금지. 11개 유료 상품별 문구, 이미지, 결제 전 구매 동기 강화. 무료 풀이와 연결, 책 가치, 할인·후기, 공유·다른 상품, 모바일 CTA 유지. 실제 로그인/결제 연결 금지, 검수용 본편 접근 유지.
## 빌드 및 배포
최신 운영 기준 C36 무료 집필 개선본 dpl_Pub7BvDUcoRfU2eMBeX8NaY9yc2w를 보호된 빌드 조합 방식으로 사용. V2 해시 검증 후 V3 적용. V3 스크립트 scripts/purchase-v3-final.cjs, commit 4227287e5e47dd77ebe80c3e3b9ac7156270d49e. Vercel preview dpl_4awWkw7KcAQfwZfJdzMzkEQPhs41 READY. https://saju-product-preview-anrrlf-6100.vercel.app/explore/offer?item=wealth&web_review=1 (검수용 별칭), 운영 도메인 별칭 미변경.
## 변경
public/undon-v2/app.js, app.css, src/app/api/shop/social/route.ts. 기존 승인 이미지 재활용, CSS 상품별 강조색과 움직임, 11종 질문·소개, 기존 실제 풀이 teaser 재사용(추가 AI 호출 없음), 이름/목차 구성/권장 분량/삽화/재열람, 실제 후기 및 쿠폰, 모바일 하단 고정 CTA, 구매 노출 이벤트. 고객 방문 집계는 기존 customer_visit=true만 표시, 봇/검사 방문 총수는 미표시. 기존 가격 유지.
## 확인
- build/TypeScript PASS
- 11개 상품, 320/390/768/1365 폭 총 14개 Playwright 경로 PASS: 가로 넘침 없음, 동의 체크 24px, 검수용 본편 접근.
- 최종 추가 테스트 PASS: 대비 색상, 실제 고객 집계 필드 UI 반영(테스트 데이터 27), 2000원 쿠폰, 모바일 고정 구매 버튼, 데모 본편 전환, 오류 없음.
- 배포 실제 API: visitor previewReview=true, accountAuthenticated=false; 가격 테스트 chargeAmount=0/paymentMode=preview-test. social API 고객 방문 223, 검사 포함 총 방문 852, 후기 없음(검증 당시).
- 실제 새 AI 원고 생성 및 실제 결제/로그인, 실매출 전환 효과, A/B 실험 미실행. 기존 이미지·CSS 활용, GSAP/React Bits 신규 설치 없음.
## 최종 해시
JS 2f3d89667ba9da3db835b83262eb06133c9c536dee9f3cbe638eb7bb11305dc6
CSS 1e8b86a68d555ae354b69f8aa770f6dd38ad7944fa837bf653233478c75e9d2e
social 28878fab80fb58fbf108f9876ecee3b90aad8874126e740364f26985f553fc04
