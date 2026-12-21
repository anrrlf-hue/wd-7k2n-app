# 운·돈 구매 전환 디자인 v2 — 2026-12-21

- 최종 검수 deployment: dpl_9jXHW4eJSHUpprqU6PnS5usUttFQ (READY)
- 검수 별칭: https://saju-product-preview-anrrlf-6100.vercel.app
- 운영 undonsaju.com은 dpl_5H3J7uVsud2MLfMKeErgfcvXmm4W 유지.
- 실제 배포 소스: 기존 708 파일 합성 + C36 승인 원고/재열람 패치 + 이 브랜치 scripts/purchase-v2-final.cjs (commit 057ee8227bf931693f01b12d967f3ec237002c2e).
- 이전 합성의 입력 SHA 검증 후 UI 2파일만 수정. 빌드 성공, TypeScript 성공.
- 결제 API preview-test, chargeAmount=0, 가격표 불변. 검수 visitor accountAuthenticated=false, previewReview=true.
- Playwright Chromium 로컬 최종 배포 동일 소스, 14개 화면 시나리오: 각 상품 CTA, 필수 결제 조건 체크 거부·체크 후 검수 예시 본편 진입, 320/390/768/1365px 가로 넘침 점검.
- 실제 모델 호출/거래/회원가입 없음. 로컬 후기 API 503은 실DB 미연결 (후기 기능 변경 없음). 실제 유료 원고 생성은 이 디자인 시험에서 미실행.

```json
[
  {
    "id": "year",
    "width": 320,
    "title": "2027년, 무엇이 당신의 인생을 뒤집을까요?",
    "button": 78,
    "consent": 24,
    "paidDemo": true
  },
  {
    "id": "life",
    "width": 390,
    "title": "지금까지의 인생은 시작에 불과했습니다.",
    "button": 78,
    "consent": 24,
    "paidDemo": true
  },
  {
    "id": "year",
    "width": 390,
    "title": "2027년, 무엇이 당신의 인생을 뒤집을까요?",
    "button": 78,
    "consent": 24,
    "paidDemo": true
  },
  {
    "id": "wealth",
    "width": 390,
    "title": "당신은 어디까지 부자가 될 수 있을까요?",
    "button": 78,
    "consent": 24,
    "paidDemo": true
  },
  {
    "id": "love",
    "width": 390,
    "title": "평생 잊지 못할 사랑.",
    "button": 78,
    "consent": 24,
    "paidDemo": true
  },
  {
    "id": "reunion",
    "width": 390,
    "title": "다시 돌아올 사람인가, 평생 그리워할 사람인가.",
    "button": 78,
    "consent": 24,
    "paidDemo": true
  },
  {
    "id": "marriage",
    "width": 390,
    "title": "당신의 마지막 사랑은 어떤 얼굴을 하고 있을까요?",
    "button": 78,
    "consent": 24,
    "paidDemo": true
  },
  {
    "id": "compatibility",
    "width": 390,
    "title": "이 사람과 평생을 함께할 운명일까요?",
    "button": 78,
    "consent": 24,
    "paidDemo": true
  },
  {
    "id": "spouse",
    "width": 390,
    "title": "두 사람이 부부가 된 것은 우연이었을까요?",
    "button": 78,
    "consent": 24,
    "paidDemo": true
  },
  {
    "id": "job",
    "width": 390,
    "title": "지금의 자리가 당신의 한계는 아닙니다.",
    "button": 78,
    "consent": 24,
    "paidDemo": true
  },
  {
    "id": "business",
    "width": 390,
    "title": "당신은 얼마나 큰 사업을 일으킬 수 있을까요?",
    "button": 78,
    "consent": 24,
    "paidDemo": true
  },
  {
    "id": "tarot",
    "width": 390,
    "title": "그토록 알고 싶었던 답.",
    "button": 78,
    "consent": 24,
    "paidDemo": true
  },
  {
    "id": "year",
    "width": 768,
    "title": "2027년, 무엇이 당신의 인생을 뒤집을까요?",
    "button": 81.984375,
    "consent": 24,
    "paidDemo": true
  },
  {
    "id": "year",
    "width": 1365,
    "title": "2027년, 무엇이 당신의 인생을 뒤집을까요?",
    "button": 81.984375,
    "consent": 24,
    "paidDemo": true
  }
]
```
