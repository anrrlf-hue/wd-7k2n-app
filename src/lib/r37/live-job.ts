import {createClient} from '@supabase/supabase-js';
import {digest} from './evidence';
import {inputKey,readingService,previewAttemptLimit} from './service';
import {openArtifact,ownerJobKey,sealArtifact,previewReceipt,testGrant,openReport,validGrant,customerReport} from './report-access';
import type {Envelope} from './report-access';
import type {ReadingRequest} from './request';
import type {Item,Progress} from './brain/types';
import type {ProductReport} from './catalog';
import {livePreview,previewLimit} from './live-preview';
import {recordUsage,recordGenerationFailure} from '@/lib/commerce/measurement';
import {brainInput} from './brain/input';
import {readingTools} from './brain/tools';
import {openAIWriter} from './calculation/openai-writing/writer';

// Separate private Preview namespace. No customer tables or production objects.
const BUCKET='undon-preview-live-v17';
type Job={id:string;createdAt:number;updatedAt:number;state:'running'|'complete'|'failed';product:ReadingRequest['product'];text:string;report?:ProductReport;diagnostic?:unknown;error?:string;metrics:Record<string,number>;events:Array<Omit<Progress,'text'>>};
function storage(){
 if(process.env.VERCEL_ENV!=='preview'&&process.env.NODE_ENV!=='development')throw Error('PREVIEW_ONLY');
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!key)throw Error('LIVE_STORAGE_NOT_CONFIGURED');
 return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(url,init)=>fetch(url,{...init,cache:'no-store'})}}).storage;
}
let ready:Promise<ReturnType<ReturnType<typeof storage>['from']>>|undefined;
async function bucket(){return ready??(ready=prepareBucket().catch(e=>{ready=undefined;throw e;}));}
async function prepareBucket(){const s=storage();const found=await s.getBucket(BUCKET);
 if(found.error){const made=await s.createBucket(BUCKET,{public:false,allowedMimeTypes:['application/json'],fileSizeLimit:4_000_000});if(made.error){const check=await s.getBucket(BUCKET);if(check.error||check.data.public)throw Error('LIVE_STORAGE_UNAVAILABLE');}}
 else if(found.data.public)throw Error('LIVE_STORAGE_NOT_PRIVATE');return s.from(BUCKET);
}
function validId(id:string){if(!/^[A-Za-z0-9_-]{43}$/.test(id))throw Error('READING_ACCESS_DENIED');}
export async function importLegacyReading(owner:string,guest:string,sealed:Envelope,grant?:string){
 if(!owner.startsWith('account:')||!/^[a-f0-9-]{36}$/.test(guest))throw Error('READING_ACCESS_DENIED');
 const report=openReport(sealed,guest);
 const prior=Array.isArray(report.conversation)?report.conversation.slice(0,-2):[];
 const id=ownerJobKey(owner,report.inputKey?report.inputKey+':'+digest(prior):'legacy:'+report.id);
 const j:Job={id,createdAt:Date.parse(report.createdAt),updatedAt:Date.now(),state:'complete',product:report.product,text:report.rawManuscript??report.manuscript.paragraphs.join('\n\n'),report,metrics:{},events:[]};
 const error=await save(owner,j,true);if(error)await load(owner,id);
 if(grant&&validGrant(grant,report,guest))await unlockJob(owner,id);
 return{id,product:report.product};
}
export async function listAccountJobs(owner:string){
 if(!owner.startsWith('account:'))throw Error('LOGIN_REQUIRED');
 const b=await bucket(),prefix=ownerJobKey(owner,'path');
 const data:Array<{name:string}>=[];
 for(let offset=0;;offset+=100){const page=await b.list(prefix,{limit:100,offset,sortBy:{column:'name',order:'asc'}});if(page.error)throw Error('LIVE_STORAGE_UNAVAILABLE');data.push(...page.data);if(page.data.length<100)break;}
 const items=[];
 for(const item of data){if(!/^[A-Za-z0-9_-]{43}\.json$/.test(item.name))continue;
  const id=item.name.slice(0,-5),j=await load(owner,id);
  items.push({id,reportId:j.report?.id,product:j.product,state:j.state,createdAt:j.createdAt,unlocked:await unlocked(owner,id)});
 }return items.sort((a,b)=>b.createdAt-a.createdAt);
}
export async function deleteAccountJobs(owner:string){
 if(!owner.startsWith('account:'))throw Error('LOGIN_REQUIRED');
 const b=await bucket(),prefix=ownerJobKey(owner,'path');
 // Reject while a worker can still save a new checkpoint.
 const jobs=await listAccountJobs(owner);
 if(jobs.some(j=>j.state==='running'&&Date.now()-j.createdAt<330000))throw Error('ACCOUNT_GENERATION_ACTIVE');
 for(;;){const listed=await b.list(prefix,{limit:1000});if(listed.error)throw Error('LIVE_STORAGE_UNAVAILABLE');if(!listed.data.length)break;
  const removed=await b.remove(listed.data.map(f=>prefix+'/'+f.name));if(removed.error)throw Error('LIVE_STORAGE_UNAVAILABLE');
 }
}
const objectPath=(owner:string,id:string)=>ownerJobKey(owner,'path')+'/'+id+'.json';
export async function liveDiagnostics(sourceSHA:string){
 const b=await bucket(),r=await b.list('limits/'+digest(sourceSHA));if(r.error)throw Error('LIVE_STORAGE_UNAVAILABLE');
 return{privateBucket:BUCKET,reservedGenerations:r.data.filter(x=>x.name.endsWith('.json')).length,sourceSHA};
}
async function load(owner:string,id:string){validId(id);const b=await bucket(),r=await b.download(objectPath(owner,id));if(r.error)throw Error('LIVE_JOB_NOT_FOUND');return openArtifact<Job>(JSON.parse(await r.data.text()),owner);}
export async function jobProduct(owner:string,id:string){return (await load(owner,id)).product;}
export async function completedJobProduct(owner:string,id:string){const j=await load(owner,id);if(j.state!=='complete'||!j.report)throw Error('READING_NOT_COMPLETE');return j.product;}
/** Synthetic Preview evidence only, under the same exact guest ownership. */
export async function launchEvidence(owner:string,id:string){
 if(process.env.VERCEL_ENV!=='preview'||owner.startsWith('account:'))throw Error('PREVIEW_ONLY');
 const j=await load(owner,id);
 const evidence=j.report?.evidence as {customerQuestion?:string}|undefined;
 if(!evidence?.customerQuestion?.startsWith('가상 검수:')&&owner!==process.env.LAUNCH_EVIDENCE_OWNER)throw Error('SYNTHETIC_EVIDENCE_ONLY');
 return {state:j.state,metrics:j.metrics,report:j.report,diagnostic:j.diagnostic};
}
/** Explicit single-use review continuation after a human reads the original. Never automatic or customer-facing. */
export async function finalizeLaunchEvidence(owner:string,id:string,reviewQuestion:unknown){
 if(process.env.VERCEL_ENV!=='preview'||owner!==process.env.LAUNCH_EVIDENCE_OWNER||owner.startsWith('account:'))throw Error('PREVIEW_ONLY');
 if(typeof reviewQuestion!=='string'||!reviewQuestion.trim()||reviewQuestion.length>4000)throw Error('INVALID_REVIEW_QUESTION');
 const j=await load(owner,id);if(j.state!=='complete'||!j.report||j.product!=='life')throw Error('READING_NOT_COMPLETE');
 const b=await bucket(),path=objectPath(owner,id)+'.final-synthesis',prior=await b.download(path);
 if(!prior.error)return openArtifact(JSON.parse(await prior.data.text()),owner);
 const saved=await b.download(objectPath(owner,id)+'.supplement');if(saved.error)throw Error('SUPPLEMENT_REQUIRED');
 const supplement=openArtifact<{state:string;brain?:{history?:Item[]}}>(JSON.parse(await saved.data.text()),owner);
 if(supplement.state!=='complete'||!supplement.brain?.history?.length)throw Error('SUPPLEMENT_HISTORY_REQUIRED');
 const claimed=await b.upload(path,JSON.stringify(sealArtifact({state:'running'},owner)),{contentType:'application/json',upsert:false});if(claimed.error)throw Error('FINALIZATION_ALREADY_STARTED');
 try{
 const evidence=j.report.evidence as Parameters<typeof brainInput>[0],input=brainInput(evidence);
 const a=await openAIWriter().complete({stage:'composition',system:input.system,prompt:reviewQuestion,context:{...readingTools(evidence),history:supplement.brain.history},signal:AbortSignal.timeout(270000)});
 const result={state:'complete',sourceJob:id,sourceArtifact:'supplement',prompt:reviewQuestion,manuscript:a.text,brain:a.brain,model:a.providerModel,elapsedMs:a.elapsedMs,inputTokens:a.inputTokens,outputTokens:a.outputTokens,cachedInputTokens:a.cachedInputTokens,reasoningTokens:a.reasoningTokens};
 const stored=await b.upload(path,JSON.stringify(sealArtifact(result,owner)),{contentType:'application/json',upsert:true});if(stored.error)throw Error('FINALIZATION_SAVE_FAILED');return result;
 }catch(e){await b.upload(path,JSON.stringify(sealArtifact({state:'failed',error:(e as Error).message},owner)),{contentType:'application/json',upsert:true});throw e;}
}
export async function supplementLaunchEvidence(owner:string,id:string,reviewQuestion?:unknown){
 if(process.env.VERCEL_ENV!=='preview'||owner!==process.env.LAUNCH_EVIDENCE_OWNER||owner.startsWith('account:'))throw Error('PREVIEW_ONLY');
 if(reviewQuestion!==undefined&&(typeof reviewQuestion!=='string'||!reviewQuestion.trim()||reviewQuestion.length>4000))throw Error('INVALID_REVIEW_QUESTION');
 const j=await load(owner,id);if(j.state!=='complete'||!j.report||j.product!=='life')throw Error('READING_NOT_COMPLETE');
 const b=await bucket(),path=objectPath(owner,id)+'.supplement',prior=await b.download(path);
 if(!prior.error)return openArtifact(JSON.parse(await prior.data.text()),owner);
 const claimed=await b.upload(path,JSON.stringify(sealArtifact({state:'running'},owner)),{contentType:'application/json',upsert:false});if(claimed.error)throw Error('SUPPLEMENT_ALREADY_STARTED');
 const prompt=typeof reviewQuestion==='string'?reviewQuestion:'앞서 작성한 평생 심층사주에서 아직 충분히 풀지 않은 복과 재능, 가족·인간관계와 인연, 인생의 굴곡과 중년·말년의 운을 같은 명식에 이어 풀이해주세요.';
 try{
 const evidence=j.report.evidence as Parameters<typeof brainInput>[0],input=brainInput(evidence);
 const a=await openAIWriter().complete({stage:'composition',system:input.system,prompt,context:{...readingTools(evidence),history:j.report.conversation as Item[]},signal:AbortSignal.timeout(270000)});
 const result={state:'complete',sourceJob:id,prompt,manuscript:a.text,brain:a.brain,model:a.providerModel,elapsedMs:a.elapsedMs,inputTokens:a.inputTokens,outputTokens:a.outputTokens,cachedInputTokens:a.cachedInputTokens,reasoningTokens:a.reasoningTokens};
 await b.upload(path,JSON.stringify(sealArtifact(result,owner)),{contentType:'application/json',upsert:true});return result;
 }catch(e){await b.upload(path,JSON.stringify(sealArtifact({state:'failed',error:(e as Error).message},owner)),{contentType:'application/json',upsert:true});throw e;}
}
async function save(owner:string,j:Job,create=false){j.updatedAt=Date.now();const b=await bucket(),body=JSON.stringify(sealArtifact(j,owner));const r=await b.upload(objectPath(owner,j.id),body,{contentType:'application/json',cacheControl:'0',upsert:!create});return r.error;}
async function unlocked(owner:string,id:string){const b=await bucket(),r=await b.download(objectPath(owner,id)+'.grant');if(r.error)return false;try{return openArtifact<{id:string}>(JSON.parse(await r.data.text()),owner).id===id;}catch{return false;}}
export async function unlockJob(owner:string,id:string){await completedJobProduct(owner,id);const b=await bucket(),r=await b.upload(objectPath(owner,id)+'.grant',JSON.stringify(sealArtifact({id},owner)),{contentType:'application/json',cacheControl:'0',upsert:true});if(r.error)throw Error('LIVE_STORAGE_UNAVAILABLE');}
export async function revokeJob(owner:string,id:string){await load(owner,id);const b=await bucket(),r=await b.remove([objectPath(owner,id)+'.grant']);if(r.error)throw Error('LIVE_STORAGE_UNAVAILABLE');}
export async function jobSnapshot(owner:string,id:string){
 validId(id);const [j,allowed]=await Promise.all([load(owner,id),unlocked(owner,id)]),free=['today','tomorrow'].includes(j.product);
 // Only encrypted bodies persist. Never return the private Job or provider trace.
 const text=allowed||free?j.text:livePreview(j.text,false,j.product);
 const stale=j.state==='running'&&Date.now()-j.createdAt>330000;
 let receipt:unknown;
 if(j.report){const p=previewReceipt(j.report,owner);receipt=allowed?{...p,report:customerReport(j.report),access:{...p.access,grant:testGrant(j.report,owner)},unlocked:true}:p;}
 return {id:j.id,state:stale?'failed':j.state,text,previewComplete:!free&&(j.text.length>=previewLimit(j.product)||j.state==='complete'),unlocked:allowed,metrics:j.metrics,error:stale?'GENERATION_INTERRUPTED':j.error,receipt};
}
export async function startJob(owner:string,r:ReadingRequest,history:Item[],receivedAt:number,onPreview?:(snapshot:{id:string;state:string;text:string;previewComplete?:boolean;unlocked:boolean;metrics:Record<string,number>})=>void){
 const id=ownerJobKey(owner,inputKey(r)+':'+digest(history));
 const j:Job={id,createdAt:receivedAt,updatedAt:receivedAt,state:'running',product:r.product,text:'',metrics:{serverReceivedAt:receivedAt},events:[]};
 const error=await save(owner,j,true);
 if(error){await load(owner,id);return{id,work:Promise.resolve(),coalesced:true};}
 // The atomic create above is the cross-instance generation lock. Never restart
 // a stale/failed job automatically: doing so could incur duplicate provider cost.
 const work=(async()=>{
  let queue=Promise.resolve(),lastSave=0,lastSent=0,lastText='',lastPreviewComplete=false,writeError:unknown;
  const persist=()=>{const snapshot=structuredClone(j);queue=queue.then(async()=>{if(await save(owner,snapshot))throw Error('LIVE_SAVE_FAILED');}).catch(e=>{writeError=e;});};
  const progress=(e:Progress)=>{
   const ms=Date.now()-receivedAt;
   if(e.type==='text'){
    j.text=e.text??'';
    if(j.metrics.firstTextMs===undefined)j.metrics.firstTextMs=ms;
    if(j.metrics.firstSentenceMs===undefined&&/[.!?。！？](?:["”’]?)(?=\s|$)/.test(j.text))j.metrics.firstSentenceMs=ms;
    if(j.metrics.previewReadyMs===undefined&&livePreview(j.text,false,j.product).length>=400)j.metrics.previewReadyMs=ms;
   }else{const {text:ignored,...event}=e;void ignored;const last=j.events.at(-1);if(e.type!=='writing'||last?.type!=='writing'||last.turn!==e.turn)j.events.push({...event,elapsedMs:ms});}
   // Direct stream is always capped to the free boundary. Permission-bearing
   // snapshots still come from jobSnapshot; no paid text enters this callback.
   const text=livePreview(j.text,['today','tomorrow'].includes(j.product),j.product);
   const previewComplete=!['today','tomorrow'].includes(j.product)&&j.text.length>=previewLimit(j.product); if((text!==lastText&&Date.now()-lastSent>=100)||(previewComplete&&!lastPreviewComplete)){lastText=text;lastPreviewComplete=previewComplete;lastSent=Date.now();onPreview?.({id,state:'running',text,previewComplete,unlocked:false,metrics:{...j.metrics,streamEmittedMs:Date.now()-receivedAt}});}
   if(Date.now()-lastSave>=1000){lastSave=Date.now();persist();}
  };
  try{
   const b=await bucket();let reserved=false;
   for(let slot=0;slot<previewAttemptLimit();slot++){
    const name='limits/'+digest(process.env.SAJU_SOURCE_SET_SHA??'local')+'/'+slot+'.json';
    const take=await b.upload(name,JSON.stringify({job:id,at:receivedAt}),{contentType:'application/json',upsert:false});
    if(!take.error){reserved=true;break;}
    // Fail closed on storage outages; only an existing slot permits trying next.
    const exists=await b.download(name);if(exists.error)throw Error('LIVE_STORAGE_UNAVAILABLE');
   }
   if(!reserved)throw Error('PREVIEW_GENERATION_LIMIT');
   const value=await readingService.read(owner,r,history,progress);
   j.metrics.fullGeneratedMs=Date.now()-receivedAt;j.text=value.report.rawManuscript??'';
   j.report=value.report;j.state='complete';
   j.metrics.preparationMs=Number(value.report.performance?.preparationMs??0);
   j.report.performance={...j.metrics,events:j.events};
  }catch(e){j.state='failed';j.error=(e as Error).message;const failed=e as {usage?:unknown;trace?:unknown;production?:unknown};j.diagnostic={usage:failed.usage,trace:failed.trace,production:failed.production};}
  await queue;
  j.metrics.beforeFinalSaveMs=Date.now()-receivedAt;
  if(j.report)j.report.performance={...j.metrics,events:j.events};
  const finalError=await save(owner,j).catch(e=>({message:(e as Error).message}));
  if(finalError){
   const failed:Job={...j,state:'failed',error:'LIVE_FINAL_SAVE_FAILED',report:undefined,diagnostic:{usage:j.report?.usage,storageMessage:finalError.message},events:[]};
   await save(owner,failed).catch(()=>undefined);
   console.error('[live-final-save]',JSON.stringify({bytes:Buffer.byteLength(JSON.stringify(j)),message:finalError.message}));
   throw Error('LIVE_FINAL_SAVE_FAILED');
  }
  if(j.report)try{await recordUsage(j.id,j.report);}catch{console.warn('[usage-record-pending]');}
  else try{await recordGenerationFailure(j.id,j.product,Date.now()-receivedAt);}catch{console.warn('[usage-record-pending]');}
  if(writeError)console.warn('[live-checkpoint-recovered]');
 })();
 return{id,work,coalesced:false};
}

/** Fixed synthetic candidate trials; no caller-supplied prompt or product. Never enabled in Production. */
export async function experimentRecord(owner:string,id:import('./experiment/candidates').ExperimentId,action:'read'|'start'){
 if(process.env.VERCEL_ENV!=='preview'||owner.startsWith('account:'))throw Error('PREVIEW_ONLY');
 const {experimentIds,designCandidate,compareCandidate}=await import('./experiment/candidates');
 const {isCId,previousCIds,runCStage}=await import('./experiment/c-research');
 if(!experimentIds.includes(id))throw Error('UNKNOWN_EXPERIMENT');
 const b=await bucket(),path=objectPath(owner,ownerJobKey(owner,'undon-candidates-20261130:'+id));
 const read=async()=>{const r=await b.download(path);return r.error?null:openArtifact<Record<string,unknown>>(JSON.parse(await r.data.text()),owner);};
 const existing=await read();if(existing)return{value:existing};
 if(action==='read')return{value:{state:'not-started'}};
 if(id!=='design'&&!isCId(id)){
  const designPath=objectPath(owner,ownerJobKey(owner,'undon-candidates-20261130:design'));
  const d=await b.download(designPath);
  if(d.error)throw Error('DESIGN_REQUIRED');
  const design=openArtifact<{state:string;result?:{candidate:string}}>(JSON.parse(await d.data.text()),owner);
  if(design.state!=='complete'||!design.result?.candidate)throw Error('DESIGN_REQUIRED');
 }
 const prior:Parameters<typeof runCStage>[1]=[];
 if(isCId(id))for(const previous of previousCIds(id)){
  const d=await b.download(objectPath(owner,ownerJobKey(owner,'undon-candidates-20261130:'+previous)));
  if(d.error)throw Error('PREVIOUS_STAGE_REQUIRED');
  const record=openArtifact<{state:string;result:Parameters<typeof runCStage>[1][number]}>(JSON.parse(await d.data.text()),owner);
  if(record.state!=='complete'||!record.result)throw Error('PREVIOUS_STAGE_REQUIRED');prior.push(record.result);
 }
 const claimed=await b.upload(path,JSON.stringify(sealArtifact({state:'running',id,startedAt:Date.now()},owner)),{contentType:'application/json',upsert:false});
 if(claimed.error){const record=await read();if(record)return{value:record};throw Error('EXPERIMENT_STORAGE_UNAVAILABLE');}
 const work=async()=>{
  let value:Record<string,unknown>;
  try{
   const key=process.env.OPENAI_API_KEY;if(!key)throw Error('OPENAI_NOT_CONFIGURED');
   let result:unknown;
   if(isCId(id))result=await runCStage(id,prior,key);
   else if(id==='design'){
    const sourceId='YrPuLwAPJYxmOIGu6OjB9gzY56ZqKv5AC-Ru0oMzkKo';
    const p=await launchEvidence(owner,sourceId),report=p.report;if(!report||report.id!=='ade69de7-36f1-44b3-988b-12e52579c195'||!report.brain?.trace?.length)throw Error('FIXTURE_NOT_AVAILABLE');
    const t=report.brain.trace[0].request as {input:Array<{role:string;content:string}>};
    const interviewRecord=await b.download(objectPath(owner,sourceId)+'.developer-diagnostic-20261130-v1');
    const interview=interviewRecord.error?null:openArtifact<{answer?:string}>(JSON.parse(await interviewRecord.data.text()),owner).answer??null;
    result=await designCandidate({original:t.input.find(x=>x.role==='developer')!.content,input:t.input.find(x=>x.role==='user')!.content,manuscript:report.rawManuscript??'',priorUsage:report.usage,production:report.brain.production,interview},key);
   }else{
    const designPath=objectPath(owner,ownerJobKey(owner,'undon-candidates-20261130:design'));
    const d=await b.download(designPath);if(d.error)throw Error('DESIGN_REQUIRED');
    const design=openArtifact<{state:string;result:{candidate:string}}>(JSON.parse(await d.data.text()),owner);
    result=await compareCandidate(id,design.result.candidate,key);
   }
   value={state:'complete',id,completedAt:Date.now(),result};
  }catch(e){const error=e as Error&{trace?:unknown;usage?:unknown;production?:unknown;provider?:unknown};value={state:'failed',id,error:error.message,trace:error.trace,usage:error.usage,production:error.production,provider:error.provider,completedAt:Date.now()};}
  const saved=await b.upload(path,JSON.stringify(sealArtifact(value,owner)),{contentType:'application/json',upsert:true});
  if(saved.error)throw Error('EXPERIMENT_RESULT_SAVE_FAILED');
 };
 return{value:{state:'running',id},work};
}
