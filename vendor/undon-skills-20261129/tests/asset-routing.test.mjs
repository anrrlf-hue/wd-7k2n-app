import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {produce,loadSkills} from '../runtime.mjs';
const inputDir=new URL('../../inputs/',import.meta.url);
const names=(await fs.readdir(inputDir)).filter(x=>x.endsWith('.json')).sort();
const fixture=[{idea:'TEST_ONLY_A',basis:'TEST_ONLY_FACT_A',development:'TEST_ONLY_DEVELOP_A',probability:0.03},{idea:'TEST_ONLY_B',basis:'TEST_ONLY_FACT_B',development:'TEST_ONLY_DEVELOP_B',probability:0.08}];
test('all 14 sample inputs route through skill discovery and drafting without including sample prose',async()=>{
 assert.equal(names.length,14);
 const trace=[];
 for(const name of names){
  const data=JSON.parse(await fs.readFile(new URL(name,inputDir),'utf8'));
  const seen=[];
  const res=await produce({data:{...data,manuscript:'OLD_MANUSCRIPT_DO_NOT_INJECT',example:'OLD_SAMPLE_DO_NOT_INJECT'},maxCalls:2,caller:async(messages,stage)=>{
   seen.push({stage,messages});
   return {text:stage==='discovery'?JSON.stringify(fixture):'MOCK_OUTPUT_ONLY',id:`mock-${stage}`};
  }});
  assert.deepEqual(seen.map(x=>x.stage),['discovery','write']);
  const discovery=seen[0].messages[1].content;
  const write=seen[1].messages[1].content;
  assert.match(discovery,/Function Extraction/);
  assert.match(discovery,/The Eight-Step Process/);
  assert.match(discovery,/Emotional experience first/);
  assert.match(discovery,/probability/);
  assert.match(write,/TEST_ONLY_DEVELOP_A/);
  assert.doesNotMatch(write,/"probability"/);
  assert.doesNotMatch(JSON.stringify(seen),/OLD_(MANUSCRIPT|SAMPLE)_DO_NOT_INJECT/);
  assert.equal(discovery.includes('"검증된신살참고"'),!!data.검증된신살참고);
  assert.equal(write.includes('"검증된신살참고"'),!!data.검증된신살참고);
  if(data.선택카드){assert.match(write,/연인/);assert.match(write,/태양/);assert.match(write,/탑/);assert.doesNotMatch(write,/"검증된신살참고"/);}
  trace.push({input:name,stages:seen.map(x=>x.stage),referenceSkills:['Brainstorming excerpt','Story Idea Generator core','Cliche Transcendence eight steps','Creative Writing VS section','VS Quickstart'],sinsalPassed:!!data.검증된신살참고,actualApi:false,mock:true,output:res.manuscript});
 }
 await fs.writeFile(new URL('../../evidence/mock-routing.json',import.meta.url),JSON.stringify(trace,null,2));
});
test('long path preserves the customer-specific plan and prior draft without inserting reference readings',async()=>{
 const data=JSON.parse(await fs.readFile(new URL('01_평생심층사주.json',inputDir),'utf8'));
 const seen=[];
 const plan=[{focus:'MOCK_CUSTOMER_TOPIC_ONE',targetChars:15000},{focus:'MOCK_CUSTOMER_TOPIC_TWO',targetChars:15000}];
 const res=await produce({data,longForm:true,maxCalls:4,caller:async(messages,stage)=>{seen.push({stage,messages});return {text:stage==='discovery'?JSON.stringify(fixture):stage==='plan'?JSON.stringify(plan):stage==='write:1'?'MOCK_PART_ONE':'MOCK_PART_TWO'};}});
 assert.deepEqual(seen.map(x=>x.stage),['discovery','plan','write:1','write:2']);
 assert.match(seen[2].messages[1].content,/MOCK_CUSTOMER_TOPIC_ONE/);
 assert.match(seen[3].messages[1].content,/MOCK_PART_ONE/);
 assert.match(seen[3].messages[1].content,/"검증된신살참고"/);
 assert.equal(res.manuscript,'MOCK_PART_ONE\n\nMOCK_PART_TWO');
 await fs.writeFile(new URL('../../evidence/mock-longform.json',import.meta.url),JSON.stringify({input:'01_평생심층사주.json',stages:seen.map(x=>x.stage),plan:res.plan,output:res.manuscript,actualApi:false,mock:true},null,2));
});
