import assert from 'node:assert/strict';
import fs from 'node:fs';
import {openAIWriter} from '../src/lib/r37/calculation/openai-writing/writer.ts';
import {brainInput} from '../src/lib/r37/brain/input.ts';
import {buildEvidence} from '../src/lib/r37/evidence.ts';
import {readingTools} from '../src/lib/r37/brain/tools.ts';
import {withResources} from '../src/lib/r37/brain/resources.ts';
import {AUTHOR_TRANSPORT,CONTINUE_MARK} from '../src/lib/r37/skills/production.ts';
const birth={date:'1980-07-10',calendar:'solar',leap:false,gender:'남',hour:6,minute:0,timePrecision:'two-hour'};
const e=buildEvidence({product:'love',birth,year:2027,targetDate:'2026-11-29',question:'가상 작업 환경 검증'},new Date('2026-11-29T03:00:00Z'));
const prep=brainInput(e),base=readingTools(e),resources=withResources(base);
const list=await resources.execute('list_undon_resources',{});
assert.equal(list.skills.length,6);assert.ok(list.knowledge.length>0);
for(const s of list.skills){
 let offset=0,whole='';for(;;){const x=await resources.execute('read_undon_skill',{id:s.id,offset});assert.equal(x.offset,offset);whole+=x.text;if(x.nextOffset===null){assert.equal(whole.length,x.totalCharacters);break;}offset=x.nextOffset;}
 assert.ok(whole.length>100);
}
const original=fs.readFileSync('vendor/undon-skills-20261129/sources/jwynia/cliche-transcendence/SKILL.md','utf8');
assert.equal((await resources.execute('read_undon_skill',{id:'cliche-transcendence',offset:0})).text,original.slice(0,16000));
const hits=await resources.execute('search_undon_knowledge',{query:'甲木'});assert.ok(hits.matches.length>0);assert.ok(hits.matches.every(x=>x.text.includes('甲木')));
const hit=hits.matches[0],page=await resources.execute('read_undon_knowledge',{id:hit.id,offset:hit.offset});assert.ok(page.text.startsWith(hit.text));
await assert.rejects(()=>resources.execute('read_undon_skill',{id:'../../.env',offset:0}));
await assert.rejects(()=>resources.execute('read_undon_knowledge',{id:'unknown',offset:0}));
async function mock(outputs,history=[]){
 const requests=[],progress=[];
 const fetcher=async(_,opts)=>{
  const request=JSON.parse(opts.body);requests.push(request);
  const out=outputs[requests.length-1];assert.ok(out,'Unexpected provider call');
  assert.equal(request.model,'gpt-6-luna');assert.equal(request.reasoning.effort,'high');
  assert.equal(request.input[0].content,prep.system+AUTHOR_TRANSPORT);
  assert.ok(!request.text?.format);
  for(const name of ['calculate_saju','calculate_periods','list_undon_resources','read_undon_skill','search_undon_knowledge','read_undon_knowledge'])assert.ok(request.tools.some(t=>t.name===name),name);
  const item=typeof out==='string'?{id:'m'+requests.length,type:'message',phase:'final_answer',content:[{type:'output_text',text:out}]}:out;
  const response={id:'mock-'+requests.length,model:'gpt-6-luna',status:'completed',output:[item],usage:{input_tokens:100,output_tokens:100,input_tokens_details:{cached_tokens:0},output_tokens_details:{reasoning_tokens:20}}};
  return new Response([{type:'response.output_item.added',item},...(typeof out==='string'?[{type:'response.output_text.delta',item_id:item.id,delta:out}]:[]),{type:'response.completed',response}].map(e=>'data: '+JSON.stringify(e)+'\n\n').join(''));
 };
 const result=await openAIWriter({apiKey:'mock',fetcher}).complete({stage:'composition',system:prep.system,prompt:prep.prompt,context:{...base,history,onProgress:e=>{if(e.type==='text')progress.push(e.text)}}});
 assert.deepEqual(JSON.parse(requests[0].input.at(-1).content),JSON.parse(prep.prompt));
 return {result,requests,progress};
}
const short='완결된 모의 원고입니다.';
const alternate=await mock(['실제 장애 재현.〔이어쓰기〕','이어진 결말.']);
assert.equal(alternate.result.brain.calls,2);
assert.equal(alternate.result.text,'실제 장애 재현.\n\n이어진 결말.');
assert.ok(alternate.progress.every(x=>!x.includes('〔이어쓰기〕')));
const done=await mock([short]);assert.equal(done.result.brain.calls,1);assert.equal(done.result.brain.production.minimumMet,false);assert.equal(done.result.brain.production.authorCompleted,true);
const long='모의 원고 내용. '.repeat(2000),extra='필요한 후속 내용입니다.';
const continued=await mock([long+'\n'+CONTINUE_MARK,extra]);assert.equal(continued.result.brain.calls,2);assert.equal(continued.result.text,long.trimEnd()+'\n\n'+extra);assert.ok(continued.progress.every(x=>!x.includes(CONTINUE_MARK)));assert.equal(continued.result.brain.production.stages[0].authorRequestedContinuation,true);assert.ok(continued.requests[1].input.some(v=>v.type==='message'&&v.content?.[0]?.text.includes(CONTINUE_MARK)));
const hist=await mock([short],[{role:'user',content:'이전의 소유자 확인된 맥락'},{role:'assistant',content:'이전 답변'}]);assert.equal(hist.requests[0].input[1].content,'이전의 소유자 확인된 맥락');
const skill={type:'function_call',name:'read_undon_skill',call_id:'skill-1',arguments:JSON.stringify({id:'cliche-transcendence',offset:0})};
const k={type:'function_call',name:'search_undon_knowledge',call_id:'knowledge-1',arguments:JSON.stringify({query:'甲木'})};
const tools=await mock([skill,k,short]);assert.equal(tools.result.brain.calls,3);
for(const [i,name]of [[1,'skill-1'],[2,'knowledge-1']])assert.ok(tools.requests[i].input.some(x=>x.type==='function_call_output'&&x.call_id===name));
const raw=JSON.parse(tools.requests[1].input.find(x=>x.call_id==='skill-1'&&x.type==='function_call_output').output);assert.equal(raw.text,original.slice(0,16000));
assert.equal(tools.result.brain.trace[0].tools[0].name,'read_undon_skill');assert.ok(tools.result.brain.trace[1].tools[0].result.matches.length);
console.log('UNDON_AUTHOR_ENV_MOCK_PASS six existing skill sources full page reads, classical original search/read, allowlist, actual wire tool return, owner-history, model-selected continuation above target and short completion, 0 paid calls');
