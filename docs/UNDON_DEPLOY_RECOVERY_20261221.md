# 운·돈 기존 배포 방식 완전 복원 — 2026-12-21

## 1. 목적과 변경 범위
실제 운영 홈페이지 https://undonsaju.com/explore/home 에 기존 운·돈 웹을 유지하며, 승인된 2027년 원본 배너 이미지, 무료 첫 이야기 CTA, 평생사주 첫 질문, 4개 질문/추천상품 문구만 변경한다.
풀이·계산·유료 원고·가격·회원/로그인·쿠폰·PayApp·저장·92장 장별 삽화·원본 입장 영상 등은 수정하지 않는다. RDC 0회.

## 2. 실제 원본과 작업 도구 (2026-12-16~19 배포 방식의 재현)
- Vercel 팀: team_NlCeJYTob5yXYsvRyRWYPlic
- 프로젝트: saju-app / prj_FuqYCB9yIuFbPrZziGHjDw3bDBtB
- 2026-12-19 운영 기준 deploymentId: dpl_DKwXVuRQ3dUAFeXhTGmeQdiq9Rcr (원본 708개 파일 빌드 시 다운로드, Vercel list_deployment_files 파일 트리 907 항목)
- 과거 Google Docs HANDOFF_ONLY: https://docs.google.com/document/d/16Si_IS9ZdBcKtF0ISyCcYbQogcyRe1Px8dC45BB7krw/edit
- **기본 소스 재배포 호출**: Vercel create_deployment({teamId, requestBody:{name:"saju-app",project:projectId,deploymentId:baseId,projectSettings:{buildCommand:"..."} }}). 별도 files 속성을 보내지 않는다. target 속성도 생략한다(Preview 환경).
- 빌드 명령은 GitHub에 SHA로 고정한 합성 스크립트를 curl로 다운로드하고 Node로 실행한 뒤 pnpm build.
- 핀으로 고정한 2026-12-19 기존 웹 최종 스크립트: c2a8b7e787b75c073396501afda0b3d32782f83e / scripts/undon-web-five-nav-final-compose-20261219.cjs (그 내부에서 2026-12-16/17/18/19의 기존 승인된 한지, 13종/92이미지, 만세력, 마케팅 문구, 가격, 모바일 5개 메뉴, PC 3개 메뉴, 기존 영상 관련 스크립트를 순서대로 호출한다).
- 본건 새로운 **UI 전용** 스크립트: bcc7a0ee232e2b37b2533185ea44574459356c2b / scripts/undon-2027-live-hero-final-20261221.cjs
- 이 두 스크립트를 순서대로 실행하는 최종 합성 스크립트: 534d0f316042cf9c82b7f834a7049045f0d8f98f / scripts/undon-2027-compose-20261221.cjs

## 3. 본건에 실제 성공한 Preview 빌드 명령
```bash
curl -fsSL https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/534d0f316042cf9c82b7f834a7049045f0d8f98f/scripts/undon-2027-compose-20261221.cjs -o /tmp/u.cjs && node /tmp/u.cjs && pnpm build
```
Vercel preview ID: dpl_4XcMX5HfsfeczdSfvFgKYJNPhuED (READY, saju-85vuiok4n-anrrlf-6100.vercel.app).
실제 빌드 로그: UNDON_WEB_FIVE_NAV_INTEGRATION_READY; UNDON_2027_FULL_SOURCE_PATCH_PASS; UNDON_2027_APPROVED_COMPOSE_PASS; Next.js Compile SUCCESS; TypeScript SUCCESS; 정적 페이지 생성 SUCCESS. 기존 코드 베이스는 바꾸지 않고 승인된 UI 코드를 빌드 중 적용함.
GitHub 작업 브랜치: https://github.com/anrrlf-hue/wd-7k2n-app/tree/deploy/undon-2027-live-20261221

## 4. 배포 및 경로 복구
1. 위 Preview 빌드 READY + 실제 HTML에 무료 첫 이야기 CTA/원본 이미지/4상품 표시됨을 확인.
2. 기존 프로젝트 Vercel 프로젝트 라우팅에 남아 있던 임시 UI 우회 규칙 3개 확인. 이 규칙이 React 홈페이지를 가리고 이전 Preview CSS/HTML/JS로 프록시함. 서로를 가리키는 미리보기 이미지 규칙이 502/508 순환을 유발했던 이력도 있음.
3. route version 9416ef41-7407-4cc9-9dac-773593a5db71 를 `overwrite:true,routes:[]`로 미리 스테이징.
4. Vercel assign_alias({id:newDeploymentId, alias:"undonsaju.com"}) 실행. 기존 dpl_DKwXVuRQ3dUAFeXhTGmeQdiq9Rcr에서 새 dpl_4XcMX5HfsfeczdSfvFgKYJNPhuED로 변경 완료.
5. stage route version 프로모션으로 임시 우회 규칙 3개 제거. 현재 해당 프로젝트 라우팅 규칙 0개.
6. get_alias로 운영 도메인이 정확히 새 배포 ID를 가리키는지 검증; https://undonsaju.com/explore/home GET 200 및 배너, CTA, 4상품 문구 확인.

## 5. 검수 (실제 사이트)
GitHub Actions 최종 https://github.com/anrrlf-hue/undon-web-test/actions/runs/50660618309 **SUCCESS**.
- Chromium 320/390/768/1365px 홈 화면: 이미지 natural 1672×941 로드, 원본 비율 유지/잘림 없음, 4개 추천 상품 이미지 로드, 가로 넘침 0, 모바일 5개 메뉴, JS pageerror 없음, 중복 모바일 안내 없음.
- 무료 첫 이야기 버튼 href=/explore/input?item=year; 생년월일 등 입력 UI 실제 렌더.
- /explore/detail?item=year/life/wealth/love, /prices, / 모두 HTTP 200.
- 루트 `/`는 사용자 지시로 보존된 입장 영상 화면이며 텍스트가 19자라 일반 페이지의 최소 본문 길이 규칙을 적용하지 않는다. video 요소 존재를 검증.
- 실제 결제 승인/실제 GPT 생성·유료 원고 공급 및 실계정 재열람 E2E는 이번 디자인 수정 범위 밖이므로 실행 완료로 보고하지 않는다.

## 6. 실패 원인과 다시 반복하지 말 것
- `deploymentId`를 넣더라도 `files:[한 파일]`을 함께 보내면 배포가 **그 한 파일로 축소**되어 NEXT_NO_VERSION 등 빌드 오류. 이미 시험으로 확인. **files 필드를 넣지 않는다.**
- 저장된 원본 708개 파일은 빌드에서 마케팅/한지/네비 등을 다시 적용하기 전의 베이스다. 새 UI 패치만 단독으로 돌리면 `UNDON_2027_GUARD_MARKETING_BASE_MISSING`. **12월 19일 최종 합성 스크립트를 먼저 실행한다.**
- GitHub의 develop/main 원본은 Vercel 운영본보다 오래됐으므로, 최신 엔진·고객 기능을 덮어쓸 위험이 있다. 직접 체크아웃해 배포하지 않는다.
- 과거 라우팅 프록시로 만든 CSS 502/508 순환을 재도입하지 않는다. 신규 변경은 전체 소스 기반 일회성 Next.js 배포로 해결한다.
- Vercel 원본 Preview는 보호 로그인이 걸린 경우가 있으므로 일반 GitHub Actions 브라우저에서 인증 페이지를 정상 페이지로 오인하면 안 된다. Vercel 인증된 조회를 사용하고, 운영 별칭 전환 뒤 public QA 실행한다.
- 실제 웹 메인 렌더러는 `src/components/undon-world.tsx`, 스타일 `src/components/undon-home-fix.css`; `public/undon-v2/app.js`만 수정해서는 새 React 메인 화면이 바뀌지 않는다.
- GitHub Actions는 배포를 대신하는 도구가 아니라 웹 브라우저 회귀검수로 사용됐다. Vercel API가 실제 배포·운영 alias 전환 수행, GitHub에는 고정된 빌드 스크립트/QA 소스가 저장된다.

## 7. 최종 상태
- 운영: https://undonsaju.com/explore/home
- 운영 배포: dpl_4XcMX5HfsfeczdSfvFgKYJNPhuED, READY
- 배포 후 임시 라우팅 0개, 운영 alias 직접 검증 완료
- 본 배포 복원 절차가 다시 필요하면 이 문서의 **고정된 pinned SHA와 deploymentId 기반, files 생략 방식**을 그대로 재사용하고 QA 후 운영 alias를 옮긴다.
