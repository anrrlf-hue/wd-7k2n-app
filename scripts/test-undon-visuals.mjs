import './register-test-typescript.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {requestSchema} from '../src/lib/r37/request.ts';
import {buildEvidence} from '../src/lib/r37/evidence.ts';
import {reportVisuals} from '../src/lib/r37/visual-data.ts';
import {sealReport,testGrant} from '../src/lib/r37/report-access.ts';
import {POST} from '../src/app/api/shop/reading/visuals/route.ts';
import {drawTarotSpread} from '../src/lib/r37/tarot.ts';
process.env.OPENAI_API_KEY='local-test-fixture-not-a-real-key';
process.env.VERCEL_ENV='preview';
const A={date:'1980-07-10',gender:'남',calendar:'solar',hour:6,minute:0,timePrecision:'exact'},B={date:'1978-12-22',gender:'남',calendar:'solar',hour:2,minute:0,timePrecision:'exact'};
const now=new Date('2026-11-25T00:00:00Z'),owner='11111111-1111-4111-8111-111111111111';
const run=(product,birth=A,partner=undefined,extra={})=>{const req=requestSchema.parse({product,birth,partner,question:'',...extra});const evidence=buildEvidence(req,now,owner);return {id:'test-'+product,edition:'fixture',product,manuscript:{title:'fixture',paragraphs:['preview','locked text'],headings:[],previewEnd:1},evidence}};
const pair=['compatibility','spouse','friend','partner','coworker','family'];
for(const product of pair){const r=run(product,A,B),p=reportVisuals(r,false),f=reportVisuals(r,true),reverse=reportVisuals(run(product,B,A),true);assert.equal(f.scores.length,7);assert.equal(p.scores.length,2);assert.deepEqual(p.scores,f.scores.slice(0,2));assert.equal(f.summary,reverse.summary);assert.equal(f.summary,p.summary);assert.equal(f.elements[0].values.reduce((s,x)=>s+x.value,0),8);assert.equal(reportVisuals(run(product,A,{...B,hour:null,minute:null,timePrecision:'unknown'}),true).scores.length,6);}
for(const product of ['life','year','wealth','love','marriage','reunion','job','business','today','tomorrow']){const r=run(product,A,undefined,product==='year'?{year:2027}:{}),p=reportVisuals(r,false),f=reportVisuals(r,true);assert.ok(f.timeline?.length>0,product);assert.deepEqual(p.timeline,f.timeline.slice(0,3));assert.ok(f.timeline.every(x=>x.ganzhi&&x.stemTenGod&&x.branchTenGod),product);}
const q='이직 고민',draw=drawTarotSpread(owner,3,q),tarotReq=requestSchema.parse({product:'tarot',question:q,tarot:{version:2,spread:3,drawToken:draw.drawToken,selections:[0,2,4]}});
const cardEvidence=buildEvidence(tarotReq,now,owner);const t={...run('life'),product:'tarot',evidence:cardEvidence};assert.equal(reportVisuals(t,false).cards.length,3);assert.deepEqual(reportVisuals(t,false).cards,reportVisuals(t,true).cards);
const r=run('compatibility',A,B),sealed=sealReport(r,owner),grant=testGrant(r,owner);
const call=(body,o=owner,origin='https://preview.example')=>POST(new Request('https://preview.example/api/shop/reading/visuals',{method:'POST',headers:{'content-type':'application/json',cookie:'undon_r37_guest='+o,origin},body:JSON.stringify(body)}));
const p=await call({id:r.id,sealed});assert.equal(p.status,200);const pJson=await p.json();assert.equal(pJson.visuals.scores.length,2);assert.ok(!JSON.stringify(pJson).includes('locked text'));
const f=await call({id:r.id,sealed,grant});assert.equal(f.status,200);assert.equal((await f.json()).visuals.scores.length,7);
assert.equal((await call({id:r.id,sealed,grant:'bad'})).status,403);assert.equal((await call({id:r.id,sealed},'22222222-2222-4222-8222-222222222222')).status,403);assert.equal((await call({id:r.id,sealed},owner,'https://other.example')).status,403);assert.equal((await call({id:'other',sealed})).status,403);
const src=readFileSync('public/undon-v2/app.js','utf8');assert.ok(src.includes('/api/shop/reading/visuals'));assert.ok(src.includes('undonPalmInspect'));assert.ok(!readFileSync('src/app/layout.tsx','utf8').includes('AmbientBgm'));
console.log('UNDON_VISUALS_PASS real calculator: 6 pair types symmetric, unknown hour omitted; 10 period products; signed 3-card deck; preview/full scope, owner/grant/origin/id protections; no OpenAI call.');
