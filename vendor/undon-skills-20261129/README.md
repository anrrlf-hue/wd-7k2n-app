# 운·돈 스킬 실행 모듈

기존 독립 Node.js 모듈을 보존하고 `검증된신살참고` 입력을 추가로 허용했다. 그 값은 기존 명식 및 지정 조견표를 대조한 표본 참고자료이며 새로운 만세력 또는 신살 엔진이 아니다. 실운영에서는 기존 서버가 신뢰할 수 있는 자료만 전달한다. 본 패키지의 `readings/`와 `evidence/`는 런타임이 자동으로 읽거나 집필 입력에 삽입하지 않는다.

- `runtime.mjs`: 실제 Responses API를 호출하는 어댑터 및 고객별 discovery→write, 선택적 장문 plan→write 흐름. Brainstorming 발췌, Story Idea Generator·Cliché Transcendence·Creative Writing·VS 발췌를 사용한다. VS 전체 라이브러리의 샘플러를 설치하거나 실행한 것은 아니다. AgentWrite 원문 plan/write 방식을 한국어 분량에 맞게 적응했다.
- `sources/`: 이전 확보 원본 및 라이선스, 일부 발췌. jwynia 개별 스킬 메타데이터는 MIT를 표시하나 저장소 루트 LICENSE 파일은 이번 조회에서 404였으므로 상업 재배포 전 원본 고지/라이선스 재확인. 완전한 스킬 패키지 설치 또는 공식 Skills 등록을 주장하지 않는다.
- `tests/`: 실제 런타임 요청 구성·모의 HTTP·합성 응답 테스트. 네트워크 또는 모델 호출 없이 8개 통과. `../evidence/`에 실행 증거가 있다.

```
node --test tests/*.test.mjs
```

기존 서버의 승인된 호출 클라이언트를 `caller(input,stage)`로 주입할 수 있다. 기존 Luna 인증키가 있는 승인 환경에서만 다음 명령을 실행한다(실제 과금, 호출 한도는 비용 상한과 별개).

```
node cli.mjs --live --input ../inputs/03_연애운.json --output result.json --max-calls 2
node cli.mjs --live --input ../inputs/01_평생심층사주.json --output result-long.json --max-calls 6 --long
```

기존 서비스 API를 자동 변경하지 않는다. 현재 `OPENAI_API_KEY` 미설정으로 실호출 미실행. 외부 모델로 전환하지 않는다. 런타임이 반환하는 manuscript만 기존 저장·미리보기·본편 경로로 넘기는 연결은 개발창의 기존 코드에 적용해야 한다. 실제 서비스의 호출 한도/비용 상한/타임아웃/개인정보 접근 권한을 유지한다. 표본, 로그, 발굴 자료를 공개하지 않는다.
