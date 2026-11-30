// One-time developer integration: actual existing provider and private storage.
// Never runs in production or on a customer record. A deterministic private
// fixture owner and request keep re-builds idempotent (startJob coalesces).
import assert from 'node:assert/strict';
import {createHmac,createHash} from 'node:crypto';
import {startJob,jobSnapshot,unlockJob} from '../src/lib/r37/live-job.ts';
import {requestSchema} from '../src/lib/r37/request.ts';
import {POST as receiptAccess} from '../src/app/api/shop/reading/access/route.ts';
import {GET as liveGet,POST as livePost} from '../src/app/api/shop/live/route.ts';
if(process.env.VERCEL_ENV!=='preview')throw Error('QA_PREVIEW_ONLY');
if(!process.env.OPENAI_API_KEY||!process.env.SUPABASE_SERVICE_ROLE_KEY||!process.env.NEXT_PUBLIC_SUPABASE_URL)throw Error('QA_ENV_NOT_CONFIGURED');
const raw=createHmac('sha256',process.env.OPENAI_API_KEY).update('undon-private-guest-qa-20261127-v1').digest('hex').slice(0,32);
const owner=[raw.slice(0,8),raw.slice(8,12),raw.slice(12,16),raw.slice(16,20),raw.slice(20)].join('-');
const origin='https://'+process.env.VERCEL_URL;
assert.ok(origin.endsWith('.vercel.app'));
const headers={origin,cookie:'undon_r37_guest='+owner,'content-type':'application/json'};
const input=requestSchema.parse({product:'life',birth:{date:'1980-07-10',calendar:'solar',gender:'남',hour:6,minute:0,timePrecision:'two-hour'},question:'가상 검수 표본: 내 기질과 반복되는 선택, 삶의 전환이 궁금합니다.'});
const at=Date.now();
const job=await startJob(owner,input,[],at);await job.work;
const first=await jobSnapshot(owner,job.id);
assert.equal(first.state,'complete',first.error);
assert.ok(first.receipt?.access?.sealed);assert.ok(first.text.length>100);assert.equal(first.unlocked,false);
const get=await liveGet(new Request(origin+'/api/shop/live?id='+job.id,{headers}));
assert.equal(get.status,200);assert.equal((await get.json()).text,first.text);
const post=(action,grant)=>receiptAccess(new Request(origin+'/api/shop/reading/access',{method:'POST',headers,body:JSON.stringify({action,sealed:first.receipt.access.sealed,...(grant?{grant}:{})})}));
const opened=await post('test-unlock');assert.equal(opened.status,200);const full=await opened.json();assert.ok(full.grant);
const again=await post('read',full.grant);assert.equal(again.status,200);const saved=await again.json();assert.deepEqual(saved.report.manuscript,full.report.manuscript);
assert.equal(full.report.id,first.receipt.report.id);assert.ok(full.report.rawManuscript.length>=first.text.length);
const wrong=await receiptAccess(new Request(origin+'/api/shop/reading/access',{method:'POST',headers:{...headers,cookie:'undon_r37_guest=00000000-0000-4000-8000-000000000009'},body:JSON.stringify({action:'test-unlock',sealed:first.receipt.access.sealed})}));assert.equal(wrong.status,403);
const unlocked=await livePost(new Request(origin+'/api/shop/live',{method:'POST',headers,body:JSON.stringify({action:'test-unlock',id:job.id})}));assert.equal(unlocked.status,200);const s=await unlocked.json();assert.equal(s.unlocked,true);assert.equal(s.text,full.report.rawManuscript);
const reused=await startJob(owner,input,[],Date.now());assert.equal(reused.id,job.id);assert.equal(reused.coalesced,true);await reused.work;
const last=await jobSnapshot(owner,job.id);assert.equal(last.text,s.text);
console.log('UNDON_REVIEW_ACTUAL_PASS '+JSON.stringify({product:full.report.product,model:full.report.model,usage:full.report.usage,reportId:full.report.id,fullChars:full.report.rawManuscript.length,previewChars:first.text.length,manuscriptSHA256:createHash('sha256').update(full.report.rawManuscript).digest('hex'),sameManuscript:true,duplicateCoalesced:true,crossOwnerDenied:true,elapsedMs:Date.now()-at,actualProviderCalled:!job.coalesced}));
