import assert from 'node:assert/strict';
import {startJob,jobSnapshot,unlockJob,launchEvidence} from '../src/lib/r37/live-job.ts';
import {requestSchema} from '../src/lib/r37/request.ts';
import {gzipSync} from 'node:zlib';
import {createHash,randomUUID} from 'node:crypto';
import samples from '../src/lib/r37/skills/reference-examples.json' with {type:'json'};
import {CONTINUE_MARK,AUTHOR_TRANSPORT} from '../src/lib/r37/skills/production.ts';
if(process.env.VERCEL_ENV!=='preview')throw Error('PREVIEW_ONLY');
process.env.SAJU_SOURCE_SET_SHA="e935b949bf973c5295a015b0c6066c8bbdeb00d3";
process.env.SAJU_PREVIEW_GENERATION_LIMIT='2';
const owner=randomUUID();process.env.LAUNCH_EVIDENCE_OWNER=owner;
const A={date:'1980-07-10',calendar:'solar',leap:false,gender:'남',hour:6,minute:0,timePrecision:'two-hour'};
const B={date:'1978-12-22',calendar:'solar',leap:false,gender:'남',hour:2,minute:0,timePrecision:'two-hour'};
const cases=[['love-solo-A',{product:'love',birth:A,question:'현재 솔로입니다. 2027년에 어떤 사람을 언제 어디에서 만날 수 있을지 궁금합니다.',targetDate:'2026-11-29',year:2027}],['wealth-B',{product:'wealth',birth:B,question:'내가 타고난 돈복과 앞으로 돈이 들어오는 시기, 재물의 기회가 궁금합니다.',targetDate:'2026-11-29',year:2026}]];
const hash=x=>createHash('sha256').update(x).digest('hex');
const results=await Promise.allSettled(cases.map(async([label,value])=>{
 const request=requestSchema.parse(value),started=Date.now(),j=await startJob(owner,request,[],started);await j.work;
 const before=await jobSnapshot(owner,j.id),proof=await launchEvidence(owner,j.id);
 if(before.state!=='complete'||!proof.report)throw Error(before.error??'GENERATION_NOT_COMPLETE');
 const report=proof.report,full=report.rawManuscript,preview=before.text;
 assert.equal(before.unlocked,false);assert.ok(full.startsWith(preview));assert.ok(preview.length<full.length);assert.ok(!full.includes(CONTINUE_MARK));
 await unlockJob(owner,j.id);
 const after=await jobSnapshot(owner,j.id),repeat=await jobSnapshot(owner,j.id);
 assert.equal(after.unlocked,true);assert.equal(after.text,full);assert.equal(repeat.text,full);
 const trace=report.brain.trace,wire=trace[0].request,input=JSON.parse(wire.input[1].content);
 assert.equal(input.참고작품.text,samples[request.product]);assert.equal(input.질문,request.question);assert.ok(wire.input[0].content.endsWith(AUTHOR_TRANSPORT));
 assert.ok(wire.input[0].content.includes('[운·돈의 역술 엔터테인먼트 — 고객이 돈을 내고 읽는 이유]'));assert.equal(wire.model,'gpt-6-luna');assert.equal(wire.tool_choice,'auto');
 for(const name of ['calculate_saju','calculate_periods','list_undon_resources','read_undon_skill','search_undon_knowledge','read_undon_knowledge'])assert.ok(wire.tools.some(x=>x.name===name),name);
 const toolChecks=trace.flatMap((t,i)=>t.tools.map(x=>({name:x.name,args:x.arguments,success:!(x.result&&typeof x.result==='object'&&'error' in x.result),resultReturned:trace.slice(i+1).some(n=>n.request.input.some(item=>item.type==='function_call_output'&&item.output===JSON.stringify(x.result)))})));
 assert.ok(toolChecks.every(x=>x.resultReturned));
 const p=report.brain.production;assert.equal(p.authorCompleted,true);assert.equal(p.stages.length,p.stages.filter(x=>x.authorRequestedContinuation).length+1);
 const doc={sourceSetSHA:process.env.SAJU_SOURCE_SET_SHA,sourceDeployment:'dpl_5wGeWbBTfXm45DKB7Ja2H5jKp5yF',label,request,reportId:report.id,edition:report.edition,evidence:report.evidence,system:wire.input[0].content,input,model:report.model,trace,production:p,usage:report.usage,manuscript:full,previewText:preview,paidRemainder:full.slice(preview.length),sha256:hash(full),elapsedMs:Date.now()-started,verification:{referenceExact:true,resourceToolDefinitions:true,toolChecks,authorCompletion:true,previewPrefix:true,fullReadSame:true,rereadSame:true,paidTransactionCount:0}};
 const raw=JSON.stringify(doc),parts=gzipSync(raw).toString('base64').match(/.{1,800}/g);
 console.log('UNDON_ENV_META '+JSON.stringify({label,chars:p.characters,target:p.target,targetMet:p.targetMet,minimumMet:p.minimumMet,usage:doc.usage,elapsedMs:doc.elapsedMs,production:p,toolChecks,reportId:doc.reportId,previewChars:preview.length,paidChars:doc.paidRemainder.length,sha256:doc.sha256,chunks:parts.length,documentSHA256:hash(raw)}));
 for(let i=0;i<parts.length;i++){console.log('UNDON_ENV_DATA '+label+' '+i+'/'+parts.length+' '+parts[i]);if(i%4===3)await new Promise(r=>setTimeout(r,28));}
 return label;
}));
for(let i=0;i<results.length;i++)if(results[i].status==='rejected'){const e=results[i].reason;console.error('UNDON_ENV_FAIL '+JSON.stringify({label:cases[i][0],error:String(e.message).slice(0,1000),usage:e.usage??null}));}
console.log('UNDON_ENV_COUNT '+JSON.stringify({success:results.filter(r=>r.status==='fulfilled').length,failed:results.filter(r=>r.status==='rejected').length}));assert.ok(results.every(r=>r.status==='fulfilled'));
