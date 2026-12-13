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


## 최신 작업 기준 — 2026-12-14 대표 지시: 첫 4개 수정 원복 (/strict)

**이 항목이 아래의 실험·후속 수정 기록보다 우선한다.**

- 대표 지시: 처음 수정한 4개 파일의 변경은 이미 실패하여 사용하지 말라고 한 방식의 반복이므로 원복한다.
- 연구 코드 기준을 최초 corefix 이전 원본으로 복귀: `D:/UndonResearch/undon-recovery49-joint-research-20261214`, 보존 배포 `dpl_HTkR8dDHt6PFUQAMqjTRqpfHwugP`. 해당 원본은 최초 수정 전 생성한 source-manifest.json의 SHA256 275/275 일치, 불일치 0건을 이번에 직접 확인했다.
- 원복 대상 4개는 app/api/products/ 아래 engine.mjs, research-evidence.mjs, research-wire.mjs, strict-writing-review.mjs. 이 네 파일 모두 원본 해시와 일치한다. 기존 원본을 그대로 사용하며 새 복사본·새 배포를 만들지 않는다.
- 첫 corefix 및 이를 기반으로 한 parallel-corefix, recovered-corefix, numberfix, numberfix-replay 후보와 그 변경을 더 이상 개발 기준으로 사용하지 않는다. 시험 증거만 보존하며 승인 없이 다시 이관하거나 재적용하지 않는다. 별도 후속 후보의 검증 통과 여부도 채택 근거로 사용하지 않는다.
- 실제 소스는 처음부터 분리된 시험 폴더/Preview에 변경되었으므로 기존 원본과 운영본에는 덮어쓰기된 코드가 없었다. GitHub develop의 후속 변경은 CURRENT.md 기록뿐임을 비교 확인. 고정 검수 별칭은 `dpl_Bb5ARJSMxRPnjDWehnmo6fezk7U7` 그대로임을 확인했다. main·Production·기존 운영 및 원본 미변경, 새 API 호출 0회.
- 원복은 최초 수정 전 연구 기준으로 돌아가는 조치이며 그 원본의 기존 시간·비용·상품 품질 문제까지 해결되었다는 의미가 아니다. 승인된 기존 명리 기술·상품 구성·필수 해답·Luna Low·20~30초 목표 유지. 아래 이력은 감사용이며 작업 재개 지시로 읽지 않는다.

## 2026-12-14 작업공간 복귀 (/strict)

- 이 문서가 지정한 기존 `develop`과 기존 Vercel `saju-app`, 고정 검수 주소를 단일 작업·통합 기준으로 복구한다. Production과 main은 변경하지 않는다.
- 12월 12~14일 연구 후보는 아직 이 브랜치의 실행 코드에 통합된 것이 아니다. 현재 고정 검수 주소 배포 `dpl_Bb5ARJSMxRPnjDWehnmo6fezk7U7`는 그대로 보존한다.
- 최근 연구의 보존 원본: 출력 상한 해제·중복 전송 개선 후보 `dpl_HQLpPgkHftx3PPgswzsDqSxJyRi3`(READY), 신년 무료 통합 연구 실험 `dpl_HTkR8dDHt6PFUQAMqjTRqpfHwugP`(READY, 분량 미달·속도 목표 미달로 미채택). 진단 전용 별도 배포 `dpl_3obRtXQEh8kcRxTsxQ9wLpjjJCd4`는 단일 작업 기준에서 제외한다. 모든 보존 원본은 검수 증거이며 기존 웹을 대신할 통합 소스가 아니다.
- 신년 무료 V11 실측 18.196초(서버), 입력 15,396토큰, 추정 USD 0.004657475, 통합 연구 실험 54.998초(서버), 입력 137,278토큰, 추정 USD 0.02075010. 실청구 미확인. 승인된 목표 무료 20~30초 및 상업 품질·필수 해답·목차·정상 기능을 유지한다. 최신 시험은 성능 합격이 아니므로 운영·고정 검수 주소에 임의 반영하지 않는다.
- 이후 변경은 기존 통합 기준의 실제 소스에서 시작하며, 연구 후보의 승인된 변경만 명시적으로 대조·이관한다. 소스 완전 이전·통합 검증 전에는 완료라고 판정하지 않는다. 이번 기록 변경은 작업 기준 정정이며 엔진 실행 코드 변경이나 배포가 아니다.


## 2026-12-14 연구 전달량 축소 실험 (/strict) — 미채택

- 승인 범위: 명리 계산 결과·해석에 필요한 원전 조건을 보존하고 중복 계산자료/출력을 줄이며, 창작은 확정 연구 의미를 사용. 기존 질문 6개, GPT 해석 선정권, Luna Low, 기존 집필/상품 계약 유지.
- develop 실험 모듈: scripts/undon-research/research-delivery.mjs, 커밋 85e7d9c1bc22426b282c2e2721911bb8bb20d8bc. 웹 전체 연구 엔진 이관 완료 아님. 기존 프로젝트의 독립 검증용 배포에서만 연결했으며 고정 검수/운영 배포·별칭은 유지.
- 비교 기준: V11 무료 서버 18.196초/$0.004657475(추정); 통합 연구 원본 dpl_HTkR8dDHt6PFUQAMqjTRqpfHwugP 서버 54.998초/$0.02075010(추정), 1,559자 분량 미달.
- 1차 dpl_3JP3bjpxtcJDfAfYUVbzD5XBGdcM: 연구 입력 339,642→290,081B(-14.6%). 실생성 HTTP502, 45.138초, 서버42.920초, 연구41.515초, 입력190,968/출력6,717토큰, 추정$0.02722935, 원고 없음. F03.differentLife의 partial 판정에 필수 limits가 비어 원본 검증 실패; 보정 호출도 같은 문제. 원본 검증을 완화하지 않고 성립 상태별 필수 조건을 출력 스키마에 연결.
- 직접 원천 카드 실험 dpl_2n3R8BGgWyZmKA86kKbtV9mpxHLd: 자료보존 검사 통과하나 320,195B로 1차보다 증가하여 채택하지 않음, 실제 모델 호출 0회.
- 최종 실험 dpl_9wGqy9L7MBoyk6wvM1M7xNpp5Jce: GET /api/research-delivery-audit HTTP200, 71개 자료/150개 원천 참조/6개 질문, 70개 문헌 원본, 17개 신살 결과 보존 검사 통과. 실제 명식 관련 표 행 선택, 조회 행24개·계산용 중복필드66개 제외, 공유참조30개, 6개 basis 재작성 제거. 입력339,642→278,218B(-18.1%), 스키마34,401B. 출력 계약 성립조건 스키마 검사 통과는 실제 원고 검증과 별개.
- 최종 실생성 HTTP502, HTTP132.978초/서버131.185초, 연구130.117초. F02 TRANSPORT 약130.043초에서 종료. 모델 응답/사용량 없음, 비용 미확인(무료 또는 $0으로 단정 금지), 원고 없음. 두 실생성의 확인 가능한 비용 추정 합계 최소 $0.02722935, 실청구 미확인. 응답 원본 SHA256 cad3298eee126797135856790cd288c517a6088e22ef0f6c43f577ff5626c725.
- 판정: 전달량 축소는 입증, 속도·실제 창작·원고 품질 개선 미입증, 실생성 FAIL. 최신 후보 미채택. 출력 스키마 확대로 인한 지연 가능성은 가설이며 TRANSPORT의 근본원인 미확정. 추가 유료 재시험 없음. 고정 검수 주소와 운영본 변경하지 않음. 원래 품질·20~30초 목표 유지.


## 2026-12-14 기존 provider 전달 코드 직접 수정 시험 — 미채택

- 원본 `dpl_HTkR8dDHt6PFUQAMqjTRqpfHwugP`의 기존 `app/api/products/provider-payload.mjs`에서 연구 전달량/창작 전달량만 축소. 기존 engine, research-evidence, 연구 출력 스키마, 검증 규칙, 상품 계약 및 집필 소스는 변경하지 않음. 보호된 동일 Vercel 프로젝트 Preview `dpl_B6jszzdWQgE9EB32caZ8QmEky4u1` READY, 원본 272개 파일 중 270개 동일 참조; provider-payload 수정과 기존 route.js의 검수용 GET 경로만 다름. RDC 사용 0. 전체 develop 실행 코드 이관이 아니며 고정 검수/운영 별칭 미변경.
- 실제 동일 신년 무료 fixture: HTTP502, 서버48.529초, 준비1.644초/연구46.885초, 원고 없음. 최초 연구35.747초, 입력94,112/출력5,778토큰; 기존 실패 문항 보완11.070초, 입력92,829/출력2,025토큰. 전체186,941 입력/7,803 출력, 기존 추정 요율 적용 약 $0.02727(실청구 미확인). 첫 연구 전달량339,642→283,959B(-16.4%), 첫 연구 입력110,264→94,112토큰(-14.6%). 스키마16,082B, 기존 규격 유지.
- 최종 실패 위치 F01.yearChange QUESTION_ORIGINAL_MEANING/QUESTION_FORMATION, F01.openingGift QUESTION_FORMATION, 두 질문 RESEARCH_EVIDENCE, F01.BODY LIFE_DECISIONS_MISSING. 원응답 전체 미회수, 세부 형성 오류의 원인 확정 불가. 창작/집필 미진입. 연구 출력량은 오히려 증가했고 재호출 포함 비용 절감 실패. 실제 원고 생성 및 20~30초 목표 미달로 후보 미채택; 추가 유료 재시험 없음. 기존 소스/서비스 보존.


## 2026-12-14 새창 인계 — V11 대비 연구 시간·비용 개선

### 대표의 목적과 현재 승인
대표는 V11과 비교해 실제로 무엇이 시간과 비용을 늘렸는지 찾아 기존 코드에서 불필요한 작업을 줄이고 신년 무료 실제 원고를 시험하라고 지시했다. 연구의 깊이, 구매 가치, 고정 목차·필수 답, 고객별 개인화, 기존 정상 기능을 약화시키는 것을 승인하지 않았다. 해석 비교·선정은 GPT가 수행한다(§68 프로그램 선정 방식으로 회귀하지 않는다). 모델은 gpt-6-luna Low, 무료 목표 20~30초. 이미 원인과 수정 위치를 찾아 놓고 다른 파일만 고치거나 원인을 다시 찾는 작업을 반복하는 데 대표가 강하게 문제를 제기했다. 마지막 지시: “실수하지 말고 새창 이어서 하게 준비해줘”. 상시 지침과 /strict 적용. RDC는 꼭 필요한 경우에만 사용. 로컬 개발 환경 및 Sandbox로 다시 옮기지 않는다.

### 실제 기준과 보존된 증거
- 단일 개발·통합 기준은 위 CURRENT의 기존 develop, saju-app, 고정 검수 별칭이다. GitHub develop에는 최신 엔진 전체가 아직 이관되지 않았다. 기존 웹 소스를 덮어쓰거나 연구 Preview를 운영/통합본이라고 부르지 않는다. 승인된 변경만 기존 소스에 대조하여 연결한다.
- §49 원본: D:/UndonResearch/undon-newyear-source-roles-20261212. V11 비교 원본: D:/UndonResearch/undon-all-products-v11-20261210/runs/newyear/free.json.
- 이번 분석 및 수정 전 연구 소스: D:/UndonResearch/undon-recovery49-joint-research-20261214, Vercel dpl_HTkR8dDHt6PFUQAMqjTRqpfHwugP. 원본 실제 응답 evidence-joint/live-newyear-A/free.response.json. 272개 소스 보존. 이 원본에서 1,559자 생성했으나 형식/최소 분량 미달이므로 출시 합격본 아님. 앞선 dpl_HQLpPgkHftx3PPgswzsDqSxJyRi3는 1,809자/형식 통과, 서버58.579초, HTTP60.350초, 내용증거 false. 실패 이후 생성된 신규 후보는 기준으로 삼지 않는다. 서로 다른 원본을 임의로 섞지 않는다.
- 동일 신년 무료 비교 요청: {fixture:"wisdom-v1-no-extra",product:"newyear",action:"free"}, 기존 보호 Preview의 fixture. V11 서버18.196초, 연구 병렬 임계경로8.858초/창작5.406초/집필 병렬3.796초, 연구 입력7,086/출력3,290토큰, 전체 입력15,396/출력5,467토큰, 추정 $0.004657475. 통합 연구 원본 서버54.998초, 준비1.616/연구37.418/창작11.372/집필4.590초, 최초 연구110,264/5,519토큰, 전체137,278/8,535토큰, 추정 $0.02075010. 전체 시간 증가36.802초 중 연구 증가28.560초. 실청구 미확인.

### 확인된 기존 코드 위치 (위 통합 연구 원본 기준, app/api/products/)
- research-evidence.mjs 12행 R.newyear: F01에 10개, F02에 8개 연구 분야 지정. 32~47행 researchRoles/scopedProfile: 선택 분야 표시는 있지만 traits, trait_signals, evidence_view, candidateMeanings의 실제 후보 전체를 보존해 전달. 103~132행 compactFoundationFinding/routeResearchFacts: 47개 내부 계산 결과의 nativeFinding 전체를 전달하며 원전 역할 필터도 광범위하다. 직접 관계된 계산값·긍정/반대 조건·실제 경쟁 후보·고유 해답은 보존하되 불필요하게 전달되는 자료와 중복을 구분하는 부분이다.
- 257~290행 prepareQuestionResearch: 150개 참조, 장별 groupRefs, 질문별 focusRefs/primaryRefs, 원전 문맥을 만든다. 직접 참조의 합집합74개였지만 focusRefs 외 원천의 의미도 실제로 쓰일 수 있으므로 숫자만 보고 나머지를 삭제하면 안 된다. 298~322행 questionReviewFields: original의 원문별 reading/support/limits와 comparison/personalMeaning/giftDecision/lifeExpression/action 등. engine.mjs 151~155행 researchSchema의 specifics/basis/customerReason/evidenceIds와 함께 반복 작성 지점 분석 완료. 필수 답과 실제 근거를 제거하거나 검증 조건을 약화하지 않는다. 중복 출력 축소를 복잡한 스키마 확대/추가 검수로 대체하지 않는다.
- engine.mjs 455~472행: 신년 무료 F02→F01→F03를 단일 연구 호출로 합친 부분. V11은 연구 세 장 병렬→창작→집필 병렬이었다. 현재 단일 호출의 출력 생성이 오래 걸린다. 실제 선행 결정이 필요한 관계(F02의 선정 복, F01과 구별, F03의 적용)는 보존하고 독립적으로 가능한 작업의 병렬화를 검토해 기존 코드에서 해결한다. 전체 구조를 단순히 V11로 복귀하는 지시가 아니다.
- strict-writing-review.mjs 89~98행 researchDelivery/authorDecisions, engine.mjs 319/326~334행 publicGroup/plan: 연구에서 확정한 의미 외에 meaningAnchors 원문과 sourceContext까지 창작에 전달. 실제 F02.yearTreasure 한 질문 meaningAnchors 14,839바이트. 이미 평가한 뜻·성립/반대 조건·해답·인물/결실을 유지하면서 중복 원전 전문 재연구를 제거할 위치.
- provider-payload.mjs 59~113,119~167,173~199행: 기존 modelInput/leanResearchInput/leanCreativeInput 전송 변환. 이미 단순 압축 여러 번 수행했고 근본 해결 실패. lifetime/engine.mjs 114~120행 provider: 실제 fetch 타임아웃 AbortSignal.timeout(130000), 기존 명시적 연구 max_output_tokens 제거 상태. 130초 실패는 완료 시간 아님.
- original source UID: research-evidence b97bc70309ce3cadeb5e8807ad86eefa84a3c394, engine 3f7415732b064803c80f9df89389cfa64c680750, strict-writing-review ae72e0ce921f220fbde0d2a0a4edb79fe14f0d01, provider-payload aff4a0b152bf72d05a991637c02cec8e70c3d859. Vercel get_deployment_file_contents는 긴 파일 응답을 2000 base64자에서 자르는 것이 확인됐다. 잘린 소스를 전체라고 간주하거나 기억만으로 원본 파일을 재작성하지 않는다. 정확한 원본 확보가 필요할 때만 기존 기록·도구·필요 최소 RDC를 활용한다.

### 이 창의 실패와 다음 실행
- 위 기록의 별도 research-delivery 실험(42.920초 연구 실패, 131.185초 통신 종료) 및 기존 provider-payload만 수정한 시험(48.529초, F01 연구 실패)은 모두 미채택. provider 시험은 전달량14.6% 감소에도 최초 연구35.747초, 재호출 포함 전체 비용 약$0.02727로 악화. 마지막에 대표가 “아니 네가 아까 코드를 수정한다며?”라고 지적한 것은 정확하다. 실제 변경은 provider-payload와 검수용 route.js였으며 research-evidence/engine/strict-writing-review의 확인된 위치는 수정하지 않았다. 새창에서 이 사실을 성공으로 오인하지 않는다.
- 남은 작업은 기존 확인 결과를 사용해 해당 실제 코드의 불필요한 연구 범위·중복 판단/출력·실행 순서·창작 전달을 승인 범위 안에서 고치고 실제 원고를 만드는 것이다. 새창에서 독립적으로 원본과 기존 결과를 대조해 적절한 기술적 구현을 판단할 수 있다. 이 기록은 새로운 작업 순서나 별도 통제 절차를 강제하는 지시가 아니다. 기존 검증을 느슨하게 하거나 추가 복잡성을 도입하여 속도 개선을 대체하지 않는다. 이미 확인한 원인을 처음부터 반복 조사하지 않고, 실제 수정과 실행에 집중한다.
- 원고를 실제 열람 가능하게 제공하고 전체 HTTP/서버시간·연구/창작/집필 시간·호출 수·토큰·추정 비용·필수 답 및 구매 가치·분량을 비교한다. 호출 성공과 고객 가치 구별. 실패·미검증은 구별하고 이유와 실제 수정 파일을 기록한다. 운영 및 고정 검수 주소에는 임의 배포하지 않는다. 기존 사업 CURRENT https://chatgpt.com/space/page_8524b1476ef8819187dac57e3ca7e216 와 공통 기술 관리 문서도 사용한다.


## 2026-12-14 — 실제 핵심 코드 수정 및 신년 무료 실생성 (corefix, 미채택)
- /strict, 사업 CURRENT 및 공통 기술 관리 문서 확인. 기존 통합 연구 원본 dpl_HTkR8dDHt6PFUQAMqjTRqpfHwugP와 D:/UndonResearch/undon-recovery49-joint-research-20261214에서 작업. GitHub develop에는 해당 엔진 전체 미이관 상태이므로 원본 확보와 수정·기존 Vercel CLI 시험 실행에 필요한 RDC만 사용. 기존 원본 소스 보존.
- 실제 수정 파일 app/api/products/ 아래 4개: research-evidence.mjs(sourceRoleInstruction: 그룹/레코드 구조 구분, 상태별 support/limits 명시; compactNewyearResearchInput: 검증된 기존 자료 투영 방식 재사용, 중복 계산·추적 자료 모델 전달 축소); research-wire.mjs(신년 무료 범위 자료 투영, F01.openingGift.specifics.livedJoy 및 F02.yearTreasure.specifics.reward를 해당 giftDecision.changedLife에서 복원); strict-writing-review.mjs(creativeDecisions: 이미 선정한 의미·해석·조건·관계 보존, 창작 단계 중복 원전 전문 제거); engine.mjs(신년 무료 creativeDecisions 연결, 연구 중복 설명 축소). provider-payload, 상품 계약, 기존 검증 조건, Luna Low 유지. F02→F01→F03 단일 연구 호출 순서는 유지했으며 병렬화는 미실시. 독립적 원천 보존·명리 정확성 전체 재검증 미실시.
- 실제 배포 기존 saju-app 보호 Preview dpl_7J5PfLuXzkXKo9nrnh6vPthX6gj8 (https://saju-nhwj0zu1a-anrrlf-6100.vercel.app), READY, target:null. 운영/main/고정 검수 별칭 미변경. 4개 수정 파일 node --check 통과. 275개 스테이징 파일 기록, source manifest SHA256 cdaa644c32cb85385df4ae423fb0d86684a60f86383ef6037557423b5735d98a. 후보 소스 D:/UndonResearch/undon-recovery49-corefix-preview-20261214; 실행 스크립트 원본 폴더 run-live-newyear-free-corefix.py.
- 동일 fixture wisdom-v1-no-extra, 기준일 2026-12-11, 신년 무료 실제 HTTP200, HTTP52.448733초/서버51.133초(준비2.087/연구32.545/창작10.846/집필5.652). 호출 5회 모두 완료, 재호출 0. 연구 입력92,889/출력5,537, 창작8,184/1,468, 집필4,268/362 +4,682/789 +4,272/467. 전체 입력114,295/출력8,623. 기존 요율(백만 토큰당 cache write $0.125, uncached $0.1, cached $0.01, output $0.5) 적용 추정 $0.018598, 실청구 미확인. 수정 전 서버54.998→51.133초(-7.0%), 추정 $0.02075010→$0.018598(-10.4%). 연구 전달339,642→279,063B(-17.8%), 창작41,034→24,110B(-41.2%); 연구 출력량은5,519→5,537로 감소하지 않음. V11 대비 전체 시간2.81배, 비용3.99배. 20~30초 목표 FAIL.
- 실제 원고 1,754자, 허용1,568~2,310자 통과. 필수 연구 답 6개 생성, 원고 증거 5/6, F03.differentLife QUOTE_MISMATCH. structureEligible=false, formatEligible=false, contentEvidenceEligible=false. F01 관계의 변화와 F02 귀인의 보호·전화위복 소재 구분은 개선됐으나 F02의 구체 난관·지원 부족, F03와 F02 선정 복 연결 약함, F01 표현 반복. 원국 천을귀인이 2027년에 가장 특별한 복이 되는 근거 충분성 독립 미검증. 구매 가치 합격 아님.
- 실제 응답 원본/원고/측정/manifest/배포 기록: 원본 작업 폴더 evidence-corefix/live-newyear-A/free.response.json, free.md, free.measurement.json, source-manifest.json, deployment.json. 응답 SHA256 eb69d18f1a6e39e069507de1021ca3a15243d5528e8b5bfd03df8d0c0d71c905.
- 판정: 실생성 완료, 제한적 시간/비용 개선, 목표·상품 형식/내용 FAIL. 채택·운영 통합하지 않음. 다음 핵심은 원천·필수 결정값 보존 전제에서 중복 연구 출력의 실제 축소 및 선행 의존 관계만 유지하는 병렬 실행(이번 변경 미포함), F03 원고 증거/복 연결 해결. 추가 유료 시험 미실시. 최신 후보의 코드가 develop에 통합된 것은 아니며 이번 커밋은 기록만 갱신.


### 수정 대상과 실제 변경 파일의 구분
- 이전 창이 발견한 6개 주요 문제 위치는 research-evidence.mjs 4곳, engine.mjs 1곳, strict-writing-review.mjs 1곳이다. provider-payload.mjs 및 별도 research-delivery 실험은 실패 이력이지 그 수정본을 재사용하라는 승인이 아니다.
- 후속 corefix가 실제 변경한 4개 파일은 research-evidence.mjs, research-wire.mjs, strict-writing-review.mjs, engine.mjs이다. 네 번째 파일 research-wire.mjs는 후속 담당자의 결정값 복원 구현이며, 이전 창의 provider-payload.mjs 실패 수정과 동일하지 않다. 기존 실패 모듈 재사용 여부 및 실제 변경의 타당성은 소스 대조로 확인할 사항이다. 파일 수만으로 승인 범위 준수 또는 위반을 확정하지 않는다.
- corefix에서 단일 연구 호출 순서는 그대로이고 병렬화는 미실시, 연구 출력량도 감소하지 않았다. 기존 6개 문제의 해결 완료가 아니다. 실제 원고는 생성됐으나 서버51.133초, 형식/내용 FAIL이므로 미채택 상태 유지. 이 정정은 기록만 보완하며 기존 코드의 원복·삭제·추가 수정은 하지 않는다.


## 2026-12-14 — 6개 문제 위치 후속 병렬 수정 및 실생성 실패 (/strict, 미채택)
- 대표 재지시: 발견된 6곳 및 병렬 처리까지 모두 수정하고 실제 신년 무료 원고를 시험. RDC는 다른 수단이 없을 때만 사용한다는 지시 재확인. 이번 기록 이후 RDC 추가 호출 없음.
- 직전 corefix 후보를 보존한 별도 보호 Preview dpl_9UzCAKThwzTXgiK98iBZVmLN44tQ (saju-plsx3e8rc-anrrlf-6100.vercel.app), READY, target:null. 실제 변경 6개 파일: research-evidence.mjs, professional-research.mjs, research-wire.mjs, provider-payload.mjs, strict-writing-review.mjs, engine.mjs. 나머지 269개 파일 해시 동일, 삭제 0. 상품 계약·모델 Luna Low·기존 검증 규칙 유지. 원전 전체 및 전문 명리 정확성 독립 검증 미실시.
- 연구 순서 변경: F01.yearChange와 F02 두 질문 병렬 → 그 결과를 사용한 F01.openingGift와 F03 두 질문 병렬 → 전체 창작 → 3장 병렬 집필. 실제 첫 두 요청 시작 0/137ms, 두 번째 병렬 요청 시작 22,680/22,859ms. 실제로 병렬 연구가 수행되었으나 연구 범위 분리에도 각 요청에 대량의 공통 계산·원전 자료가 반복 전달됨. GPT 선정권 유지. 고정 상품 해답 6개 유지.
- 동일 fixture wisdom-v1-no-extra 실제 HTTP502, HTTP36.687423초/서버34.490초(준비2.047/연구32.443), 창작·집필 미진입. 최초 연구 4회 및 F01 보완 1회, 총 5회. F01 최초 QUESTION_FORMATION/RESEARCH_EVIDENCE/LIFE_DECISIONS_MISSING 후 보완 성공, F02 및 F01.openingGift 성공, F03 응답은 JSON 자체는 정상이나 F03.differentLife no-supported-answer/빈 답변으로 basis 복원에서 PARSE 처리. 입력380,363/출력7,022토큰, 동일 추정 요율 $0.051056(실청구 미확인). 원고 없음. 연구 전달량 각각218,819/256,877/246,477/221,708B, 전체 요청 합산 반복 문제 미해결. 이전 corefix 비용보다 악화. 34.490초는 실패 종료 시간이지 생성 성공 시간이 아니다.
- 복구 후보 dpl_96xey7v7W4QwVxVquhSo9od2si2y (saju-ltrl1eglb-anrrlf-6100.vercel.app), READY, target:null. 기존 성공한 세 연구 단계 원응답(4개 질문)을 재사용한 fixture 전용 복구 시험. F03.differentLife 탐색 범위를 내면/성격/변화와 실제 적용 원천으로 수정하고 빈 basis는 기존 검증으로 넘김. 보호 Preview에서만 복구 fixture를 연결했으므로 이 배포를 일반 신규 생성·출시 후보로 사용하지 않는다. 실제 추가 호출은 F03 2회뿐, 전체 HTTP502, HTTP23.156814초/서버21.417초(준비1.822/연구19.595); 원고 없음. F03.differentLife 해답은 작성되었으나 F03.blindSpot의 QUESTION_FORMATION/RESEARCH_EVIDENCE/LIFE_DECISIONS_MISSING이 보완 후에도 남음. 직접 원인: 모델이 support.refNumbers에 177을 출력, 해당 호출의 referenceOrder는 172개뿐. 신규 입력145,450/출력2,804토큰, 추정 $0.0195831. 이미 실행된 호출 중복 집계 제외 두 시험 합계 $0.0706391, 입력525,813/출력9,826. 실청구 미확인.
- 확인된 다음 수정 대상: refNumbers와 sourceNumbers의 각각 실제 허용 목록을 schema enum으로 제한하되 기존 출처/의미/성립 검증을 완화하지 않음. 이것만으로 비용 문제가 해결되지는 않는다. 공통 원전 전문·계산 패킷의 병렬 호출별 중복 전달을 실질적으로 줄여야 하며, 반복 유료 재시험으로 해결을 대신하지 않는다. 실제 근거에 맞춘 자료 선택과 원본 보존이 필요하다. 범위 제한 후보의 코드 작성 완료 여부 및 실동작은 미확인, 추가 유료 호출 없음.
- 증거 원본 D:/UndonResearch/undon-recovery49-joint-research-20261214/evidence-parallel-corefix/live-newyear-A 및 evidence-recovered-corefix/live-newyear-A. 응답 SHA256 각각 48304c8e6de0dce9b6a05f5f81994da3265719148501c3272e525a720e1a8a3a, 902498a2824b3d80ae6d2b2d473236c2ed485119bd63ce95fc6d84591245657f. 실행 소스 D:/UndonResearch/undon-recovery49-parallel-corefix-preview-20261214 및 undon-recovery49-recovered-corefix-preview-20261214. 기존 운영/main/고정 검수 별칭 미변경, develop 엔진 이관 미완료. 이번 커밋은 기록만 변경. 병렬 동작 확인 외 시간·비용·실제 상품 원고 개선 FAIL. 기존 운영 기준 변경하지 않는다.


## 2026-12-14 — 근거 번호 오류 실제 수정 및 저장 연구 원고 복구 (/strict)
- 대표 지시: 실패 보고로 끝내지 말고 원인을 찾아 실제 수정·검증한다. 기존 비용/시간 및 상품성 목표 유지.
- 직접 원인: questionReviewFields의 sourceNumber/sourceNumbers와 support/limits/comparison.refNumbers가 범위 없는 integer이고 호출마다 다른 번호 공간을 사용. 실제 실패 F03 support.refNumbers의 177은 해당 호출 referenceOrder 172개에 존재하지 않는다. 기존 basis 복원은 해답이 비면 PARSE로 종료해 정상 JSON의 의미 오류를 가렸다.
- 깨끗한 수정 후보 D:/UndonResearch/undon-recovery49-numberfix-preview-20261214. 기존 engine, research-evidence, research-wire, strict-research-semantics, provider-payload 수정. 신년 무료 분할 연구의 실제 원천 목록과 근거 목록별 enum 범위 지정, 세 번호 체계 구별, F03 태도 질문 실제 성격/병약/격국 원천 탐색, 빈 basis 기존 검증 전달, 중복 계산 객체의 정확한 공유 참조. 기존 근거/상품/모델 검증을 완화하지 않음. 5개 파일 node --check 통과. NUMBERFIX-AUDIT.json: 범위 및 원본 일치 등 46개 검사 통과. 실제 172개 범위에서 177 배제. 기존 첫 병렬 F03.blindSpot 원응답과 후속 F03.differentLife 원응답의 자료·referenceOrder·선행 복 결정 일치 확인 후 원래 문장 보존, checkQuestionReviews issues=[]/signals=[]. 새 해석을 프로그램에서 만들지 않음.
- 실제 복구 시험: 기존 성공 연구 3단계(4문항) + 원응답 재검증으로 복원한 F03 2문항, 전부 기존 실제 연구 결과. 보호 Preview dpl_3BhY56hDSMPc4oi6LwDBQbGWQkcz, https://saju-8daqxytnh-anrrlf-6100.vercel.app, READY, target:null. F03 기존 전체 verifyResearch 재검증 후 새 창작·집필 호출 4회, 실제 HTTP200, HTTP21.634833초/서버20.038초(준비1.708/저장 연구 재사용0.023/창작12.565/집필5.740). 신규 전체 연구·생성 시간 아님. 실제 원고 1,765자, 허용1,568~2,310, 필수 원문 인용6/6, formatEligible=true, structureEligible=true, contentEvidenceEligible=false. 연구 참조 오류 복구와 원고 생성/형식 검증은 입증, 상업 품질은 여전히 미입증. 업무 소재/상담 표현 및 구체적 귀인 사건, F01 비교 근거/F02 경쟁 후보/F03 결실 등 내용 증거 부족.
- 실제 원고 열람 https://chatgpt.com/space/page_2873c6c6c2888191aa78517fe160dbf5. 원본 D:/UndonResearch/undon-recovery49-joint-research-20261214/evidence-numberfix-replay/live-newyear-A/free.response.json 및 free.md, SHA256 65f1db8319f71da1c48fa22e783782c45065dcac9d0186df6ffdbb10d7b49b8c. 복구 전용 소스 undon-recovery49-numberfix-replay-preview-20261214; clean candidate와 구분. 실제 신규 입력24,484/출력3,261토큰, 기존 추정 요율 $0.0046907. 직전 두 실패까지 포함 이번 후속 병렬/복구 시험 추정 합계 $0.0753298, 실청구 미확인(기존 corefix 비용 별도). 재사용 연구 비용 중복 합산 금지.
- 성능 근본 문제: 네 연구 요청의 대량 공통 자료 중복. 이번 정확한 중복 객체 참조 압축만으로 실질적 비용 감소 입증하지 못함. F01 연운 비교/F02 복 선정 병렬 유지, F01.openingGift 및 F03 후속 연구의 공통 자료를 한 요청으로 전달하는 후보 코드 작업은 도구 안전 검사 차단으로 실제 반영·검증하지 못함. 해당 차단을 우회하지 않음. 신규 전체 생성 시간·비용 목표 미검증, 추가 유료 재시험 없음.
- 원본 및 기존 운영/main/고정 검수 별칭 보존. develop 전체 엔진 이관 미완료. RDC는 GitHub/Vercel에서 완전한 원본 및 저장 응답에 직접 접근할 수 없어 필요한 원본 코드 수정·저장 응답 검증·기존 CLI 배포에 사용. 이 커밋은 기록 변경이며 운영 채택이 아님.


## 2026-12-14 — 화법·이야기 전개 복원 시험 (미채택)
- 대표 지시: §49의 전문 연구 기술 및 승인된 상품 규격은 유지하고 V11은 이야기 전개 방식만 참고한다. 간결·구체·단호한 풀이, 강한 직접 해법, 설명·상담형·업무 중심 반복을 줄인다. 비용 및 시간도 반드시 함께 평가하며 무료 20~30초 목표 유지.
- 첫 4개 실패 수정 및 그 후속 후보를 재적용하지 않음. 원복 원본 D:/UndonResearch/undon-recovery49-joint-research-20261214의 기존 275개 해시 일치 확인 후 별도 시험. engine.mjs, research-evidence.mjs, professional-research.mjs, creative-material.mjs, strict-writing-review.mjs의 기존 지침 문구 11개 교체(중복 위치 포함), 문법 검사 통과. 기존 연구 규격·자료·검증·상품·모델·실행 순서 및 나머지 270개 파일 동일. 첫 실행은 문구 출현 횟수 예상 오류로 배포 전에 차단, 실제 API 호출 없이 바로잡음. 실제 시험 소스 D:/UndonResearch/undon-recovery49-voice-flow-preview-20261214-b, manifest SHA256 12b2a961f2cc9b3370f3c7ee19a7428113f87a43c57355a7b14938f5ef5fa261.
- 기존 보호 Preview dpl_99AY3UpmHeHVYVhgCuxV9QxBhar9, https://saju-lcr1cj96t-anrrlf-6100.vercel.app, target:null. 동일 fixture 신년 무료 HTTP200, HTTP68.974310초/서버67.663초(준비1.557/연구50.069/창작11.098/집필4.937), 1839자, 형식·구조 true, 필수 인용6/6, 내용증거 false. 실제 원고는 회의 소재가 사라지고 일부 해법의 명령조가 강해졌으나 여전히 역할분담/부담 완화 및 추상적 선택지, 설명·유보 반복. 소재·구매 가치 개선 미입증.
- 원응답 최초 연구36.303초 후 F02.yearTreasure, F02.giftDoor, F03.blindSpot의 원천 의미/성립 검증 오류로 13.703초 보완 호출. 기존 한도 안의 1회 보완이며 별도 전체 요청 재시험 없음. 연구 입력 110339+110380, 출력6307+2297; 총 6회 입력247639/출력11905토큰. 기존 추정 요율(백만 토큰당 cache write $0.125, uncached $0.1, cached $0.01, output $0.5) 적용 추정 $0.036906925, 실청구 미확인. 원복 비교 기준54.998초/$0.02075010 대비 시간·비용 모두 악화. 기존 연구 원전/성립 검증을 완화하거나 또 다른 전체 호출을 추가하지 않는다. 지침 교체만으로 품질·성능을 해결했다는 결론 금지.
- 원본 응답 및 측정/원고 D:/UndonResearch/undon-recovery49-joint-research-20261214/evidence-voice-flow/live-newyear-A, 응답 SHA256 63fcbaa7850e4a000516ae357cfaebd0544599e23073af2ced2ccd99aeb48e91. 원복 기준 유지. 해당 시험 소스 미채택. 운영/main/고정 검수 별칭 변경 없음, GitHub는 기록만 갱신.
