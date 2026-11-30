import './register-test-typescript.mjs';
import assert from 'node:assert/strict';
import {requestSchema} from '../src/lib/r37/request.ts';
import {buildEvidence} from '../src/lib/r37/evidence.ts';
import {readingTools} from '../src/lib/r37/brain/tools.ts';
import {brainInput} from '../src/lib/r37/brain/input.ts';
import {products,isPair} from '../src/lib/r37/catalog.ts';
import {drawTarotSpread,selectedTarot} from '../src/lib/r37/tarot.ts';
import {runBrain} from '../src/lib/r37/brain/runner.ts';
import {ReadingService} from '../src/lib/r37/service.ts';
import {conversationHistory} from '../src/lib/r37/brain/conversation.ts';
import {sealReport} from '../src/lib/r37/report-access.ts';
process.env.OPENAI_API_KEY='mock';process.env.VERCEL_ENV='preview';
const a={date:'1980-07-10',calendar:'solar',gender:'남',hour:6,minute:0,timePrecision:'two-hour'},b={...a,date:'1978-12-22',hour:2};let productsChecked=0;
for(const product of Object.keys(products).filter(p=>!['palm','fusion','tarot','sajuTarot'].includes(p))){const r=requestSchema.parse({product,birth:a,...isPair(product)?{partner:b}:{},year:2027});const e=buildEvidence(r),ctx=readingTools(e);const facts=await ctx.execute('calculate_saju',{subject:'A'});assert.deepEqual(facts.pillars.map(x=>x.ganzhi),['庚申','癸未','甲申','丁卯']);assert.ok(brainInput(e).prompt.includes(products[product].name));if(isPair(product))assert.notDeepEqual(await ctx.execute('calculate_saju',{subject:'B'}),facts);productsChecked++;}
for(const spread of [1,3,5,10]){const d=drawTarotSpread('owner',spread,'질문'),r={version:2,spread,drawToken:d.drawToken,selections:Array.from({length:spread},(_,i)=>i)};const card=selectedTarot(r,'owner','질문');assert.equal(card.cards.length,spread);assert.equal(new Set(card.cards.map(x=>x.id)).size,spread);assert.throws(()=>selectedTarot(r,'other','질문'));const e=buildEvidence(requestSchema.parse({product:'tarot',question:'질문',tarot:r}),new Date(),'owner');assert.deepEqual(await readingTools(e).execute('get_selected_cards',{}),card);}
const palmEvidence={product:'palm',productName:'손금',customerQuestion:'질문',referenceDate:'2026-11-25',palm:{dominantHand:'right'}};
const ctx=readingTools(palmEvidence);let calls=0;
const response={id:'resp_test',model:'gpt-6-luna',status:'completed',usage:{input_tokens:40,output_tokens:20},output:[{type:'function_call',name:'request_palm_retake',call_id:'c',arguments:'{"sides":["right"],"reason":"흐린 사진"}'}]};
await assert.rejects(runBrain({system:'test',input:[],context:ctx,key:'mock',fetcher:async()=>{calls++;return new Response('data: '+JSON.stringify({type:'response.completed',response})+'\n\n');}}),e=>e.code==='PALM_PHOTO_RETAKE_REQUIRED'&&e.retake.sides[0]==='right'&&e.usage.inputTokens===40);assert.equal(calls,1);
let generated=0;const fake={identity:{model:'mock'},complete:async()=>{generated++;return{text:'원고\n\n후반 원고',elapsedMs:1,inputTokens:2,outputTokens:2,cachedInputTokens:0};}};
const service=new ReadingService(fake,2),r=requestSchema.parse({product:'life',birth:a});const values=await Promise.all([service.read('owner',r),service.read('owner',r)]);assert.equal(generated,1);assert.equal(values[0].report.id,values[1].report.id);assert.equal((await service.read('owner',r)).cache,'hit');
const sealed=sealReport(values[0].report,'owner');assert.throws(()=>conversationHistory(sealed,'owner','life',requestSchema.parse({product:'life',birth:b})),/SUBJECT_MISMATCH/);assert.ok(conversationHistory(sealed,'owner','life',r).length);
const route=await import('../src/app/api/shop/reading/route.ts');process.env.VERCEL_ENV='production';assert.equal((await route.POST(new Request('https://test.example/api/shop/reading',{method:'POST',body:'{}'}))).status,404);process.env.VERCEL_ENV='preview';assert.equal((await route.POST(new Request('https://test.example/api/shop/reading',{method:'POST',headers:{origin:'https://evil.example'},body:'{}'}))).status,403);
console.log(JSON.stringify({status:'PASS',productsChecked,tarotSpreads:4,palmRetake:true,ownerSubjectBinding:true,cacheCoalescing:true,productionAndOriginProtection:true,realAPICalls:0}));
