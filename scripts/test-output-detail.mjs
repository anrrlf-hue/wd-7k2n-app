import assert from 'node:assert/strict';
import {runBrain} from '../src/lib/r37/brain/runner.ts';
import {inputKey} from '../src/lib/r37/service.ts';
const original={env:process.env.VERCEL_ENV,detail:process.env.LUNA_TEXT_VERBOSITY};
try{
 const keys=[];
 for(const [environment,setting,expected] of [['preview','high','high'],['preview','',undefined],['production','high',undefined]]){
  process.env.VERCEL_ENV=environment;process.env.LUNA_TEXT_VERBOSITY=setting;
  keys.push(inputKey({product:'life',birth:{date:'1980-07-10',calendar:'solar',gender:'남',hour:6,minute:0},question:'',targetDate:'2026-11-28'}));
  let request;
  const result=await runBrain({system:'test',input:[{role:'user',content:'test'}],context:{tools:[],execute:async()=>{}},key:'mock',fetcher:async(_,init)=>{
   request=JSON.parse(init.body);
   return new Response('data: '+JSON.stringify({type:'response.completed',response:{id:'mock',model:'gpt-6-luna',status:'completed',output:[{type:'message',phase:'final_answer',content:[{type:'output_text',text:'unchanged mock text'}]}],usage:{input_tokens:1,output_tokens:1}}})+'\n\n');
  }});
  assert.equal(request.text?.verbosity,expected);assert.equal(request.reasoning.effort,'high');assert.equal(request.tool_choice,'auto');assert.equal(request.max_output_tokens,undefined);assert.equal(result.text,'unchanged mock text');
 }
 assert.notEqual(keys[0],keys[1]);assert.equal(keys[1],keys[2]);
}finally{for(const [k,v] of [['VERCEL_ENV',original.env],['LUNA_TEXT_VERBOSITY',original.detail]])if(v===undefined)delete process.env[k];else process.env[k]=v;}
console.log('PASS Preview-only optional output detail, high reasoning/tools unchanged, no output rewrite; mocked transport only');
