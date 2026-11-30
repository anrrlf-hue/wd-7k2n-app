# Luna 풀이 연결 규격 — 2026-11-24

기준 배포 dpl_AKDJKsXk3UcB2K4Rux3PhtUSzcQE. 디자인·레이아웃·캐릭터는 변경하지 않았다. 원고의 문단/제목/분량은 Luna가 결정한다. 생성 요청은 Preview의 기존 `/api/shop/reading`이다.

## 사주

기존 `ReadingRequest` 유지. birth/partner의 date, solar/lunar, leap, gender, hour/minute, timePrecision을 계산값과 함께 전달한다. 상품 ID가 담당 풀이인을 결정한다. 여성: love/compatibility/reunion/tarot, 나머지 남성. 새 인물의 성격은 간결한 태도 설명이며 고정 문장·예시·목차가 아니다.

## 타로

1. `POST /api/shop/tarot` body `{spread:1|3|5|10,question:string}`. 동일 출처 쿠키를 유지한다.
2. 응답 `version:2, drawId, spread, positions, backs:[0..21], drawToken`. 실제 카드와 방향은 암호화되어 고객 선택 전 노출되지 않는다.
3. 화면은 backs의 서로 다른 위치를 고객이 선택한 순서대로 수집한다. 선택 개수는 spread와 같아야 한다. 화면 구현은 별도 웹 작업창 대상이다.
4. `POST /api/shop/reading` body `{product:'tarot',question,tarot:{version:2,spread,drawToken,selections:[...]}}`.
5. 서버가 선택한 위치의 ID·이름·정역방향·배열 의미를 확정하여 원고와 함께 저장한다. 질문·소유자·배열을 바꾸면 거절한다. 뽑기는 24시간 유효하며 저장 원고 재조회에는 이 제한이 없다.

기존 빈 body로 받는 3후보/1선택 호출은 기존 화면 호환용으로 유지한다. 다중 선택 화면이 이미 완성됐다는 뜻이 아니다. `intakeRequest`의 추가 `lunaTarotSelection`로 연결 가능하다. 배열 추천을 위한 별도 AI 호출은 추가하지 않았다. 1/3/5/10 선택은 고객이 결정한다.

## 양손/종합

기존 요청에 `palm:{left:'data:image/jpeg;base64,...',right:'data:image/jpeg;base64,...',dominantHand:'left'|'right'|'both',consent:{version:'palm-openai-2026-11-24',agreed:true}}`를 추가한다. PNG/WebP도 가능하다. fusion은 birth 필수, palm은 생년월일 불필요. `intakeRequest`의 `palmPayload`로 연결한다.

동의 UI에서 밝혀야 할 실제 처리: 양손 사진은 OpenAI API에 판독 목적으로 전송한다. 서비스는 원본 사진을 저장하거나 로그로 남기지 않는다. `store:false`는 제공사 응답 저장을 끄는 설정이며 제공사의 모든 보관이 없다는 보증은 아니다. 원고·사진 해시/크기·동의 판본은 소유자 전용 암호화 결과에 남는다. 동의는 사전 체크하지 않는다.

각 파일 디코딩 후 1.4MB 이하, 짧은 변 256px 이상, 1200만 픽셀 이하, 정지 JPEG/PNG/WebP. JSON 요청 전체 4MB 이하. EXIF와 파일명은 전달하지 않는다. 빈 사진·암흑 사진·동일 사진 양손 제출·외부 URL·동의 누락은 API 호출 전에 거절한다. 이 검사는 손이 보인다는 증명이 아니다. 실제 손 관측과 어려운 선의 판독은 Luna와 독립 사진 대조에서 검증해야 한다.

Luna에는 텍스트와 '왼손 사진'/이미지/'오른손 사진'/이미지를 한 Responses 요청으로 전달한다. 저장 결과에는 이미지 바이트를 포함하지 않는다. 서버 자동 대체 모델·기존 고정 손금 원고·추가 검수 AI 호출은 없다.

## 저장·접근·비용

전체 원고를 한 번 생성해 암호화한다. 기존 미리보기/테스트 본편/재열람 API와 브라우저 저장을 사용한다. 타 브라우저 소유자 쿠키에는 접근을 거절한다. Production과 결제는 꺼져 있다. 기본 인스턴스 생성 상한 8회 및 IP 분당 6회는 유지한다. 사용자가 추가 11회 시험을 명시 승인했고 그중 손금 1회가 실행되어, 후속 시험 Preview에 한해 남은 10회를 `SAJU_PREVIEW_GENERATION_LIMIT=10`으로 명시한다. 10을 넘는 설정과 Production 설정은 기본 8회로 돌아간다. 이것은 프로젝트 전체의 영구 비용 상한은 아니며 상용 서버 다중 인스턴스의 비용 한도는 별도 검증 대상이다.

판독 실패 응답은 HTTP 422, `error:PALM_PHOTO_RETAKE_REQUIRED`, `retake:{sides:['left'|'right'],reason:string}`를 제공한다. 확인된 provider 모델·응답 ID와 사용량도 남긴다. 실패 원고를 판매 가능한 결과로 저장하지 않는다. UI는 reason을 일반 텍스트로 표시하고 해당 손의 재촬영으로 안내할 수 있다. 실제 첫 손금 시험에서 실패 사유가 유실되는 문제가 확인되어 전달 경로를 보완했다. 이전 실패 요청은 재호출하지 않았다.

## 판정

기능시험과 원고 품질 판정은 별도다. 이미지 입력 지원은 공식 모델 문서에서 확인했지만 실제 양손 사례를 시험하기 전 손금·종합의 판독 성공 또는 판매 가능을 선언하지 않는다. 기존 손금 검출 자산은 수정/삭제하지 않았다.
