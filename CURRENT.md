# 운·돈 단일 개발 기준 — 2026-11-30

- 저장소: https://github.com/anrrlf-hue/wd-7k2n-app
- 개발 기준 브랜치: `develop` (저장소 루트가 Next.js 앱)
- 고정 검수 주소: https://saju-product-preview-anrrlf-6100.vercel.app
- 기존 Vercel 프로젝트: `saju-app` / `prj_FuqYCB9yIuFbPrZziGHjDw3bDBtB`
- 기준 소스: `dpl_4oAtEDRWn2dntxzCBrKMCmERfvPQ`, 347개 소스. 전문자료/저장 수정과 승인 집필 입력 2개 파일 변경을 포함한다.

모든 작업창은 develop 최신 커밋을 기준으로 변경하고 이 브랜치로 통합한다. 예전 날짜별 복사본을 기준으로 배포하거나 다른 Preview 주소를 최신 기준으로 전달하지 않는다. Production 브랜치와 Production 별칭은 변경하지 않는다.

배포는 `node scripts/deploy-review.mjs`를 사용한다. 깨끗한 develop 커밋만 기존 프로젝트 Preview로 배포하고 성공한 뒤 위 고정 별칭을 갱신한다. GitHub에 push한 동일 커밋을 배포한다. .vercel 프로젝트 연결은 기존 saju-app만 사용한다. 인증/환경변수/보호 설정은 기존 것을 유지한다.

각 배포의 불변 주소는 이력이며 고객 검수에는 고정 주소를 사용한다. 주소가 고정돼도 기기·브라우저·로그인 세션에 따른 기존 인증은 필요할 수 있다. 저장 원고는 재생성하지 않는다. 과거 게스트 브라우저 저장은 출처별로 분리되므로 기존 소유 세션 없이 다른 주소에서 자동 복원된다고 보장하지 않는다.

유료 11종·무료 2종, 보류 7종 자산, 기존 만세력, Luna high, 9개 도구, 6개 스킬, 전문자료, 동일 원고 저장/미리보기/열람, 이미지/영상 및 기존 보안을 보존한다. 작품의 독립 품질 합격·카카오/실결제 준비 완료와 코드 통합 완료는 별개다.

과거 GitHub에만 남아 있던 비활성 이미지/음원은 보존한다. 이미 최신 실행 소스에서 제거된 구형 템플릿·해석 엔진은 되살리지 않으며 Git 이력에서 보존한다.
