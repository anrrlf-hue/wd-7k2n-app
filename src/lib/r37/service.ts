import {conversationSubject} from './brain/conversation';
import {randomUUID} from 'node:crypto';
import {openAIWriter,LUNA_MODEL} from './calculation/openai-writing/writer';
import type {FreeWriter} from './calculation/openai-writing/writer';
import {buildEvidence,digest} from './evidence';
import {EDITION,products,type ProductReport,type Manuscript} from './catalog';
import {koreaDate,type ReadingRequest} from './request';
import {brainInput} from './brain/input';
import {readingTools} from './brain/tools';
import type {Item,Progress} from './brain/types';
import {preparePalm} from './palm-input';
function displayManuscript(text:string,title:string):Manuscript{
 if(!text.trim())throw Error('INVALID_MANUSCRIPT');
 const paragraphs=text.trim().split(/\n\s*\n/).filter(x=>x.trim());
 const nextSection=paragraphs.findIndex((p,i)=>i>1&&/^#{1,6}\s+/.test(p));
 return {title,paragraphs,headings:[],previewEnd:nextSection>0?nextSection:Math.max(1,Math.ceil(paragraphs.length/4))};
}
export function validateManuscript(x:unknown):Manuscript{
 const m=x as Manuscript;if(!m||typeof m.title!=='string'||!m.title.trim()||!Array.isArray(m.paragraphs)||!m.paragraphs.length||m.paragraphs.some(p=>typeof p!=='string'||!p.trim())||!Array.isArray(m.headings))throw Error('INVALID_MANUSCRIPT');
 let previous=-1;for(const h of m.headings){if(!Number.isInteger(h.beforeParagraph)||h.beforeParagraph<0||h.beforeParagraph>=m.paragraphs.length||h.beforeParagraph<=previous||typeof h.title!=='string'||!h.title.trim())throw Error('INVALID_HEADING_ANCHOR');previous=h.beforeParagraph;}
 if(!Number.isInteger(m.previewEnd)||m.previewEnd<1||m.previewEnd>m.paragraphs.length)throw Error('INVALID_PREVIEW_BOUNDARY');return m;
}
export function inputKey(r:ReadingRequest,now=new Date()){return digest({edition:EDITION,model:LUNA_MODEL,...(process.env.VERCEL_ENV==='preview'&&process.env.LUNA_TEXT_VERBOSITY==='high'?{textVerbosity:'high'}:{}),request:{...r,targetDate:r.targetDate??koreaDate(r.product==='tomorrow'?1:0,now)}});}
function usageOf(a:{inputTokens?:number|null;outputTokens?:number|null;cachedInputTokens?:number|null;reasoningTokens?:number|null;elapsedMs?:number}){
 const inputTokens=a.inputTokens??null,outputTokens=a.outputTokens??null,cachedInputTokens=a.cachedInputTokens??null;
 return {inputTokens,outputTokens,cachedInputTokens,reasoningTokens:a.reasoningTokens??null,elapsedMs:a.elapsedMs??0,calls:1,retries:0,costUSD:inputTokens!==null&&outputTokens!==null&&cachedInputTokens!==null?((inputTokens-cachedInputTokens)*.10+cachedInputTokens*.01+outputTokens*.50)/1e6:null};
}
export async function generate(r:ReadingRequest,writer:FreeWriter=openAIWriter(),now=new Date(),owner='',history:Item[]=[],onProgress?:(event:Progress)=>void):Promise<ProductReport>{
 const preparationStart=Date.now();
 const palm=['palm','fusion'].includes(r.product)?await preparePalm(r.palm):undefined;
 const evidence=buildEvidence(r,now,owner,palm?.evidence),input=brainInput(evidence),started=Date.now();
 const system=input.system;
 const prompt=input.prompt;
 const preparationMs=Date.now()-preparationStart;
 const context={...readingTools(evidence),history,onProgress};
 let usage:(ReturnType<typeof usageOf> & {tokenCostUSD?:number;toolCostUSD?:number|null;cacheWriteTokens?:number;toolCounts?:Record<string,number>})|undefined;
 try{
  const a=await writer.complete({stage:'composition',system,prompt,context,images:palm?.images,signal:AbortSignal.timeout(285000)});
  usage=a.brain?{...usageOf(a),calls:a.brain.calls,costUSD:a.brain.toolCostUSD===null?null:a.brain.tokenCostUSD+a.brain.toolCostUSD,tokenCostUSD:a.brain.tokenCostUSD,toolCostUSD:a.brain.toolCostUSD,cacheWriteTokens:a.brain.cacheWriteTokens,toolCounts:a.brain.toolCounts}:usageOf(a);const manuscript=validateManuscript(displayManuscript(a.text,products[r.product].name));
  if(['today','tomorrow'].includes(r.product))manuscript.previewEnd=manuscript.paragraphs.length;
  const report:ProductReport={performance:{preparationMs},conversationSubject:conversationSubject(r),...a.brain?{brain:{trace:a.brain.trace,production:a.brain.production}}:{},conversation:[...history,{role:'user',content:prompt},{role:'assistant',content:a.text}],id:randomUUID(),edition:EDITION,product:r.product,createdAt:now.toISOString(),inputKey:inputKey(r,now),evidence,manuscript,rawManuscript:a.text,format:'markdown',generation:{request:a.brain?.trace[0]?.request??{model:LUNA_MODEL,input:prompt,store:false,...palm?{images:palm.evidence.images,imageContentRetained:false as const}:{}},responseId:(a as {responseId?:string}).responseId??null},model:(a as {providerModel?:string}).providerModel??LUNA_MODEL,usage,sourceSHA:process.env.SAJU_SOURCE_SET_SHA??null,quality:'INDEPENDENT_REVIEW_REQUIRED'};
  console.info('[r37-provider-usage]',JSON.stringify({product:r.product,model:report.model,...usage}));
  return report;
 }catch(e){Object.assign(e as Error,{usage:usage??(e as {usage?:unknown}).usage??usageOf({elapsedMs:Date.now()-started})});throw e;}
}
/** Owner-scoped instance cache, persisted browser envelope; no writer retry/fallback. */
export class ReadingService{
 private cache=new Map<string,ProductReport>();private pending=new Map<string,Promise<ProductReport>>();private attempts=0;
 constructor(private writer:FreeWriter=openAIWriter(),private limit=8){}
 async read(owner:string,r:ReadingRequest,history:Item[]=[],onProgress?:(event:Progress)=>void){const key=digest(history)+':'+owner+':'+inputKey(r);const found=this.cache.get(key);if(found)return{report:found,cache:'hit'};const pending=this.pending.get(key);if(pending)return{report:await pending,cache:'coalesced'};
 if(this.attempts>=this.limit)throw Error('PREVIEW_GENERATION_LIMIT');this.attempts++;
 const work=generate(r,this.writer,new Date(),owner,history,onProgress).then(report=>{this.cache.set(key,report);return report;}).catch(e=>{console.warn('[r37-error]',JSON.stringify({product:r.product,model:LUNA_MODEL,code:e.code??e.message,usage:e.usage??null,retries:0}));throw e;}).finally(()=>this.pending.delete(key));this.pending.set(key,work);return{report:await work,cache:'miss'};
 }
}
/** Explicit Preview test allowance; invalid values keep the existing eight-attempt default. */
export function previewAttemptLimit(raw=process.env.SAJU_PREVIEW_GENERATION_LIMIT,environment=process.env.VERCEL_ENV){
 if(process.env.VERCEL_ENV==='preview' && process.env.SAJU_PREVIEW_GENERATION_LIMIT==='unlimited') return Number.POSITIVE_INFINITY;

 const value=Number(raw);return environment==='preview'&&Number.isInteger(value)&&value>=1&&value<=40?value:8;
}
export const readingService=new ReadingService(openAIWriter(),previewAttemptLimit());
