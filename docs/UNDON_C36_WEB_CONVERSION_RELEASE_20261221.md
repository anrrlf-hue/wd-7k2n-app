# 운·돈 C36 최종 엔진 유지 — 웹 판매전환·결제 화면 수정 배포 기록 (2026-12-21)

## 실제 운영 결과
- 실제 사이트: https://undonsaju.com/explore/home
- 승인된 최신 운영 배포: `dpl_5ms1CfR2qfJ7ppxSvDEYdgJBgU78`, READY
- 수정 직전 기준 운영 배포: `dpl_9ZNsg4z8uxyMXTo4w8Rrk3tMf29j`
- 2026-12-21 실제 `get_alias(undonsaju.com)` 결과 새 배포 ID 직접 확인.
- Vercel C36 승인 엔진 원본 오버레이 해시: `64770358662bca7c4537cc16fadbfd37093589c972705580b67e848b8cf3cb0d`, 빌드 마커 `C36_APPROVED_ENGINE_OVERLAY_READY stories=26` 보존.
- 수정 파일은 정확히 `public/undon-v2/app.js`, `public/undon-v2/app.css` 두 개뿐. GPT/명리 계산/집필 엔진, 기존 원고 26편, 가격, 로그인, 인증, 결제 API, 저장/재열람, 한지 92장, 입장 영상 수정하지 않음.

## 반영된 고객 판매 UX 변경
1. 모바일 390px 결제 화면 유료 11상품 공통 10px 수평 넘침 해결. 320/390/768/1365 주요 기기 테스트. 실제 가로 넘침 0px.
2. 환불/약관 링크·동의 기능과 법정 문구를 그대로 두고 색/크기를 과도하게 강조하지 않음. 정책/안내는 사용자의 지시대로 작은 보조 정보이며 가격·결제 버튼 중심.
3. 무료 첫 이야기 마지막 3장에서 `readingSentences(report)` + 기존 `groundedTeaser(id,report)`를 통해 **현재 고객이 실제 읽은 무료 원고의 문장**과 다음 장의 유료 궁금증을 연결. 결과가 없거나 검수용 데모라면 기존 고정 본편 예고로 자동 대체. 유료 본문 공개/추가 GPT 호출 없음.
4. **무료 마지막 버튼 → 기존 결제 화면 직행**을 그대로 보존. 새 유료 판매 중간 단계 추가하지 않음.
5. 2027년 신년운세 입력에서 2025~2030년 선택 제거. 2027년 고정 및 기존 저장 임시 입력의 이전 연도 자동 2027 보정; 리뷰 단계에서도 2027년만 검증.
6. 출생시간: 정확한 시간/시간대/모름을 먼저 선택하게 하여 처음에 12지 시간대를 숨김. 시간대를 고르면 12개 선택지를 공개, 기본 12지 자동 선탭 방지. 이미 합의된 국내 30분 보정 안내 경계(묘시 05:30~07:29, 진시 07:30~09:29 등)로 표기. 명리 계산 및 전달 데이터 로직은 수정하지 않음.
7. 유료 전환 이벤트는 서버가 지원하는 기존 이벤트 `offer`(무료 마지막 장 노출)와 `checkout`(구매 CTA를 통한 결제 진입)을 재사용. 새 미지원 이벤트 이름으로 POST 400을 만들던 베타 시도 폐기. 방문자 개인정보/원고 비전송. 이벤트 통계 수집 자체의 실계정 E2E는 미검증.

## 코드/배포 재현 원본
- 웹 수정 스크립트: `anrrlf-hue/wd-7k2n-app`, 브랜치 `fix/undon-c36-conversion-ux-20261221`, `scripts/undon-c36-conversion-web-only-20261221.cjs`, commit `d7296c6cb2ab0e9353988f5249946886a88f058d`.
- 최종 Vercel 배포는 원본 `deploymentId`의 708-file source를 **`files` 없이 재사용**. 기존 2027 웹 합성본을 적용하고 승인된 C36 오버레이 파일 `i.cjs`를 다시 적용한 후 이 웹 수정 스크립트를 실행하고 `pnpm build`.
- C36 오버레이 소스 `i.cjs`는 보호된 Preview에 있었고, 기존 Vercel 임시 공유 링크가 만료된 적 있음. 새 배포 시 Vercel의 인증된 `get_access_to_vercel_url`에서 **새 접근 링크를 발급받아 사용**. 토큰 자체는 기록·공개하지 않음.
- 웹 패치 임시 퍼블릭 전달 별칭 `u21-anrrlf-6100.vercel.app/p.cjs`는 웹 전용 스크립트만 포함하며 C36 원고나 비밀 정보는 포함하지 않음. 이 별칭은 영구 의존 요소로 간주하지 말고 위 고정 GitHub 코드를 가져오는 방식을 우선 고려.
- 새 배포 `dpl_5ms1CfR2qfJ7ppxSvDEYdgJBgU78`의 빌드 로그: `C36_APPROVED_ENGINE_OVERLAY_READY`, `UNDON_C36_CONVERSION_WEB_PATCH_PASS`, Next.js Compiler PASS, TypeScript PASS, Static pages PASS.

## 실제 브라우저 검수 증거
- 최종 격리 프리뷰 Chromium 검수: https://github.com/anrrlf-hue/undon-web-test/actions/runs/50698570406 — **41/41 PASS**
- 운영 별칭 반영 후 Chromium 검수: https://github.com/anrrlf-hue/undon-web-test/actions/runs/50698825783 — **41/41 PASS**
- 검사: 320/390/768/1365 홈 원본 배너·카드·스크롤; 유료 11종 모바일 결제 화면 너비; 상품별 금액/동의 체크박스 실제 선택·해제; 신년운세 2027년 선택지 고정·출생시간 토글/30분 표시; year/life/wealth/tarot 무료 3장→결제 화면 이동; 본편 year/life/wealth/love 8장 및 tarot 6장 목차 이동; 기존 입장 영상; JS page error 0.
- 2026-12-21 사후 Vercel `get_alias`로 새 운영 ID 확인, 홈/상품/결제 GET 200, 정적 JS/CSS 수정 마커 확인, 최근 1시간 runtime errors 0.
- 자동 QA는 `web_review=1`의 예시 원고를 이용했으며 **실제 GPT 고객 원고 26편 재생성, 신규 회원계정 저장, PayApp 실결제 승인, 본편 유료 생성/고객 전달 E2E는 수행하지 않음**.

## 기존 기능 보호 원칙
- 운영 웹이 Next.js React 홈과 `undon-v2/app.js` 원고 화면 두 부분으로 나뉜다. 본 건에서는 원고·판매 UX만 수정했으며 React 홈 원본/영상은 그대로.
- Vercel `create_deployment`에서 `deploymentId`를 기준으로 전체 원본을 재사용할 때 **`files`를 함께 보내지 않는다**. 일부 파일만 보내면 배포가 깨질 수 있다.
- 최신 C36 엔진과 기존 26편은 무조건 보존한다. 결제와 원고 공급은 검수용 성공 화면으로 실결제 성공을 주장하지 않는다.
