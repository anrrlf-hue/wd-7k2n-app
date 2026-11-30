import assert from 'node:assert/strict';
import {generate} from '../src/lib/r37/service.ts';
import {CREATIVE_SYSTEM} from '../src/lib/r37/brain/input.ts';
process.env.VERCEL_ENV='preview';process.env.LAUNCH_EVIDENCE_OWNER='synthetic-reference-owner';
const request={product:'life',birth:{date:'1980-07-10',calendar:'solar',leap:false,gender:'남',hour:6,minute:0,timePrecision:'two-hour'},question:'내 기질과 반복되는 삶의 선택, 삶의 전환이 궁금합니다.',targetDate:'2026-11-28'};
const captured=[];const writer={async complete(args){captured.push(args);return{text:'합성 기능시험 응답. 실제 Luna 원고가 아닙니다.',inputTokens:0,outputTokens:0,cachedInputTokens:0,elapsedMs:0};}};
await generate(request,writer,new Date('2026-11-28T09:00:00Z'),'synthetic-reference-owner');
await generate(request,writer,new Date('2026-11-28T09:00:00Z'),'another-owner');
await generate({...request,birth:{...request.birth,date:'1978-12-22',hour:2}},writer,new Date('2026-11-28T09:00:00Z'),'synthetic-reference-owner');
const a=JSON.parse(captured[0].prompt);
assert.equal(captured[0].system,CREATIVE_SYSTEM);
// Historical source packets remain archived, but are no longer implicitly
// attached to one review identity in the fresh entertainment generation path.
assert.equal(a.전문참고자료,undefined);
assert.equal(a.연도간지확인자료,undefined);
assert.equal(a.상품방향.recommendedCharacters,'30,000~45,000자');
assert.equal(JSON.stringify(a).includes('minimumCharacters'),false);
for(const x of captured.slice(1))assert.equal(JSON.parse(x.prompt).전문참고자료,undefined);
console.log('PASS no review-identity-specific historical injection; chart/range remain; no real API calls');
