import {runBrain} from '../../brain/runner';
import {produceReading} from '../../skills/production';
import type {BrainContext,BrainResult} from '../../brain/types';
export interface FreeWriter {
 identity:{name:string;model:string;revision:string;local:boolean;license:string;bodyFormat?:'plain_text'};
 complete(input:{stage:'composition';system:string;prompt:string;images?:Array<{side:'left'|'right';dataUrl:string}>;signal?:AbortSignal;context?:BrainContext}):Promise<{
  brain?:BrainResult;text:string;responseId?:string;reasoningTokens?:number|null;providerModel?:string;
  cachedInputTokens?:number|null;elapsedMs?:number;inputTokens?:number;outputTokens?:number;finishReason?:string;
 }>;
}
export const LUNA_MODEL='gpt-6-luna';
export const LUNA_REVISION='luna-brain-2026-11-25-v17-live';
export function responseInput(request:{prompt:string;images?:Array<{side:'left'|'right';dataUrl:string}>}){
 return request.images?.length?[{role:'user' as const,content:[{type:'input_text' as const,text:request.prompt},...request.images.flatMap(image=>[{type:'input_text' as const,text:image.side==='left'?'왼손 사진':'오른손 사진'},{type:'input_image' as const,image_url:image.dataUrl,detail:'high' as const}])]}]:request.prompt;
}
export class LunaError extends Error {constructor(public code:string,public status=503){super(code);this.name='LunaError';}}
export function palmRetakeDetails(value:unknown){
 try{
  const parsed=typeof value==='string'?JSON.parse(value):value;
  if(!parsed||!Array.isArray(parsed.sides)||typeof parsed.reason!=='string')return undefined;
  const sides=[...new Set(parsed.sides.filter((side:unknown)=>side==='left'||side==='right'))] as ('left'|'right')[];
  const reason=parsed.reason.replace(/[\u0000-\u001f]/g,' ').trim().slice(0,2000);
  return sides.length&&reason?{sides,reason}:undefined;
 }catch{return undefined;}
}
export function openAIWriter(options:{fetcher?:typeof fetch;apiKey?:string}={}):FreeWriter&{close():Promise<void>} {
 return {
  identity:{name:'OpenAI Responses API',model:LUNA_MODEL,revision:LUNA_REVISION,local:false,license:'OpenAI API',bodyFormat:'plain_text'},
  close:async()=>{},
  async complete(request){
   if(typeof window!=='undefined')throw new LunaError('SERVER_ONLY');
   if(request.stage!=='composition')throw new LunaError('UNSUPPORTED_WRITING_STAGE');
   const key=options.apiKey??process.env.OPENAI_API_KEY;
   if(!key)throw new LunaError('OPENAI_NOT_CONFIGURED');
   const input=responseInput(request);
   if(!request.images?.length){
    let data:Record<string,unknown>|undefined;
    try{data=JSON.parse(request.prompt);}catch{}
    if(data?.상품&&data?.상품방향){
     const brain=await produceReading({data,system:request.system,context:request.context??{tools:[],execute:async()=>{throw Error('TOOL_NOT_ALLOWED');}},signal:request.signal,key,fetcher:options.fetcher});
     return {...brain,brain};
    }
   }
   const items=typeof input==='string'?[{role:'user',content:input}]:input;
   const brain=await runBrain({system:request.system,input:items,context:request.context??{tools:[],execute:async()=>{throw Error('TOOL_NOT_ALLOWED');}},signal:request.signal,key,fetcher:options.fetcher});
   return {...brain,brain};
  }
 };
}
