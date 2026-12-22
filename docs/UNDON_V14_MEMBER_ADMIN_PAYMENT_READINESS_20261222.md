# 운·돈 회원·관리자 실제 검수 및 결제 준비 (2026-12-22 KST)

## 배포 / 롤백
- 운영 및 검수 별칭: undonsaju.com / saju-product-preview-anrrlf-6100.vercel.app
- 최종 통합 배포: dpl_DjgfPEjQKZN3uaW53U5HucN4Q5KA (READY), saju-fmyv2wcea-anrrlf-6100.vercel.app
- 통합 릴리스: 0f6750e991d13efa42c2efd2598dc3bd55ac0844, scripts/undon-clock-member-v14-release.cjs
- V14 회원/후기 패치: 7e13892820696b4feba67d08d38948615779d2d7; V14 composer a218e86dfba8e6918abd681ff7b912cce0f4ad3e.
- 동시 작업의 12시간대·자시·오행 0 처리 스크립트 652c41e484509eb6b7528e9fbc124f6ffab16186의 변경을 보존해 base composer와 해시만 최신 V14로 갱신했다. 양쪽 단위 시험과 Next build 통과.
- 복구 가능한 이전 배포: dpl_5STfUnyUyqaNDrosbZgtkFd5HTDz (시각/만세력 + 이전 V14); dpl_H7DzXAUpoXTMPLvsWFHE7nnTMGvH (최신 V14만); dpl_CnZxG6FQzaCe25xXrr5VgfXKA8gn (V14 초기). 실제 회원 데이터와 원고는 삭제/이관/덮어쓰기 하지 않았다.
- 현재 API /api/shop/prices의 paymentMode=preview-test, chargeAmount=0. 11개 유료 상품의 기존 가격 및 오늘/내일 무료 유지. 28개 제공 후기, 26개 승인 창작 지침, 운명책 이미지 유지.

## 실제 계정 브라우저 검수
PASS:
- 회원정보 편집: 8자리 날짜, 묘시 05:30~07:29, 정확한 시각 입력 시 임의 값 삽입 방지. 기존 프로필을 변경하지 않음.
- 저장한 2027 신년운세: 원래 무료 첫 이야기 선택 시 미완료 본편으로 자동 변경되던 문제를 명시적 part=free/paid 체크포인트와 권한으로 분리. 무료 3/3장 복귀 및 새로고침 확인. 본편은 저장된 1장만 별도로 읽고 중단 상태 안내. 잃어버린/생성 안 된 장을 재생성하지 않음.
- 실제 신규 오늘의 운세 1건 생성 → 저장 → 동일 원고再열람. 3장 완결. 검수용 원고는 대표 계정에 보존. 완료된 오늘·신년 입력 초안만 보관함 표시에서 제거, 실제 미완료 취업 초안 유지. 원인은 서버 createdAt이 숫자 epoch인데 Date.parse 문자열 방식으로 비교한 것. 저장된 초안은 삭제하지 않고 정확한 시각 비교로 표시만 수정.
- 실제 고객 문의: 대표 계정에서 명시된 내부 QA 문의 1건 접수, 관리자 답변 등록, 회원의 내 문의에서 답변 재조회 성공. QA 기록 보존.
- 실제 후기: 오늘의 운세 완성 원고 후기를 입력 가능하게 연결. 내부 QA 문구로 별점/소감 접수 → 관리자 검토대기 확인 → 해당 QA만 숨김; DB 재검증 hidden=1, published=0, coupon=0. 기존 실제 신년 후기 미변경. 실제 사이트와 제공 리뷰 통합 출력 구조 유지.
- 관리자 overview 보고/누적 방문/고객 방문 구분, 상품·UTM별 통계, 후기/문의/환불 화면 접근. 기존 middleware가 overview 외 관리 화면 차단하던 문제 수정. 별도 admin allowlist 없을 때 검증된 단일 overview 관리 계정만 fallback. 익명 접근과 소유자 격리 확인.
- 회계와 격리된 환불 QA: 평생사주 가상 29,900원 승인 주문 생성, 본편 fixture 열람, 전액 가상 환불 신청, 관리자 승인, 고객 상태 확인, 본편 열람권 회수 및 원고 보존 응답. 실제 청구/환불 0원. 실제 고객 주문에는 영향 없음.
- 7개 무료/유료/완료/실패/환불 체크포인트 회귀, timestamp 숫자/문자열과 미완료 초안 보존, 12시진 경계 48개 및 무료/본편 24회 만세력 시험, 26개 승인 창작 지침 해시 보존.

미검증/출시 전 조건:
- 실제 새 신규 Google/Kakao 가입 절차 전체, 실제 휴대폰, 계정 탈퇴(데이터 파괴 미실행), 실 PG 결제/승인/환불/실매출 집계. 관리자 후기 실제 공개 승인은 시험 후기를 공개하지 않기 위해 미실행. 기존 신년 본편 생성 실패로 빠진 원고는 그대로 미완료.
- legacy /admin/commerce 카카오페이 sandbox·가격검토 화면은 현재 공개 베타 middleware 정책상 비노출. 현재 운영 overview/refunds/reviews/support가 사용되는 메뉴. 기존 카카오페이 sandbox를 실 PayApp 관리자 기능으로 착각하지 말 것.

## 결제 연결 사전 준비 / 출시 차단 조건
1. 현재 공개 주소가 Vercel Preview이고 실제 회원 및 보관 원고는 saju-preview-test (xuqrvexzoykusyswdroj). Production의 공개 Supabase URL은 다른 프로젝트 saju-finance (qwdgjfxxbkfgqmpnejkf). 두 프로젝트 메타데이터는 ACTIVE_HEALTHY, production DB의 read-only SQL 두 번 연결 timeout으로 데이터 대조 미완료. Production 그대로 승격 금지. 실제 회원 DB를 기준으로 인증/소유자/암호화 키/스토리지/원고와 결제 테이블 연결을 검증하고 승인된 DB 선택 및 백업 계획 필요. 원본 이동·삭제 금지.
2. 네 PayApp env 이름(PAYAPP_USER_ID, PAYAPP_LINK_KEY, PAYAPP_LINK_VALUE, PAYAPP_REQUEST_KEY)은 Production에만 등록 상태. 값 확인·복사·변경·실연결하지 않았다. 기존 composer 및 commerce session에 preview-only gate 있으므로 production 실행 방식을 별도로 안전하게 검증해야 함.
3. 프론트에는 payapp 분기, 휴대전화 형식 검증, 서버측 쿠폰 금액 일치 검증, /api/payments/payapp ready 및 /payment/result 연결이 있음. 실제 배포 라우트에 /api/payments/payapp/feedback도 존재. PG 완료 요청은 미수행; 실제 PG 승인, 콜백 진위 확인 및 금액·주문 소유권, 승인 중복/순서, 승인 후 원고 생성/재열람 및 결제 중단/복구, 전액/부분 환불·취소와 거래 집계 검수 필요.
4. 현재 /admin/refunds는 가상 검수용이며 실 PG 환불 인터페이스가 아니다. 실제 결제 고객의 결제내역/환불 신청/관리자 처리·PG 취소 결과/접근권·통계 동기화 검증 후 실판매 개방.
5. 최종 연결은 사용자의 별도 승인과 PG 테스트 모드 검증을 거쳐 실제 청구 활성화. 0원 검수 상태 유지. 운영 데이터와 승인된 가격/엔진 보존.

이 문서는 실검수와 코드 시험, 미검증 상태를 구분하며 PG 비밀이나 개인 원고/계정 ID를 포함하지 않는다.
