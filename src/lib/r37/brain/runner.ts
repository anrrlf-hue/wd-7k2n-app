import {createHash} from 'node:crypto';
import type {BrainContext,BrainResult,Item,Turn} from './types';

const failure=(code:string,usage?:unknown)=>Object.assign(new Error(code),{code,usage});
/** Actual wire bodies are retained in owner-encrypted reports, with pixels and opaque reasoning removed. */
export function auditCopy(value:unknown):unknown {
 if(Array.isArray(value))return value.map(auditCopy);
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,k==='encrypted_content'?'[opaque reasoning retained only for continuation]':k==='image_url'&&typeof v==='string'?{sha256:createHash('sha256').update(v).digest('hex'),pixelsRetained:false}:auditCopy(v)]));
 return value;
}
export async function readResponse(response:Response,onProgress?:BrainContext['onProgress'],turn=1):Promise<Item>{
 if(!response.body)throw failure('OPENAI_EMPTY_RESPONSE');
 const reader=response.body.getReader(),decoder=new TextDecoder();let buffer='',completed:Item|undefined;
 const messages=new Map<string,{text:string;phase?:string}>();
 for(;;){const {done,value}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});
  let boundary:number;while((boundary=buffer.indexOf('\n\n'))>=0){const block=buffer.slice(0,boundary);buffer=buffer.slice(boundary+2);const data=block.split('\n').filter(l=>l.startsWith('data:')).map(l=>l.slice(5).trim()).join('\n');if(!data||data==='[DONE]')continue;
   const event=JSON.parse(data);if(event.type==='response.completed'||event.type==='response.incomplete'||event.type==='response.failed')completed=event.response;
   if(event.type==='error')throw failure('OPENAI_STREAM_ERROR');
   if(event.type==='response.output_item.added'&&event.item?.type==='message')messages.set(event.item.id,{text:'',phase:event.item.phase});
   if(event.type==='response.output_text.delta'){
    onProgress?.({type:'writing',turn});const m=messages.get(event.item_id);
    if(m&&m.phase!=='commentary'){m.text+=event.delta;onProgress?.({type:'text',turn,text:[...messages.values()].filter(v=>v.phase!=='commentary').map(v=>v.text).join('\n')});}
   }
   if(/(?:web_search_call|file_search_call|code_interpreter_call|mcp_call).*in_progress/.test(event.type??''))onProgress?.({type:'tool',tool:String(event.type).split('.')[1],turn});
  }
 }
 if(!completed)throw failure('OPENAI_STREAM_INTERRUPTED');return completed;
}

/** A model-directed tool loop, not a multi-stage manuscript pipeline. No retries or model fallback. */
export async function runBrain(args:{system:string;input:Item[];context:BrainContext;signal?:AbortSignal;key:string;fetcher?:typeof fetch}):Promise<BrainResult>{
 const started=Date.now(),trace:Turn[]=[],history:Item[]=[...(args.context.history??[]),...args.input];
 const total={inputTokens:0,outputTokens:0,cachedInputTokens:0,reasoningTokens:0,cacheWriteTokens:0,cacheWrite12hTokens:0,calls:0,usageComplete:true,toolCounts:{} as Record<string,number>,tokenCostUSD:0,toolCostUSD:0 as number|null};
 const signal=args.signal??AbortSignal.timeout(270000);
 // Operational circuit breaker only; no output-length or manuscript-structure restriction.
 for(let turn=1;turn<=12;turn++){
  if(signal.aborted)throw failure('OPENAI_REQUEST_TIMEOUT',total);
  args.context.beforeCall?.();
  const settings=args.context.requestSettings;const verbosity=settings?.verbosity??(process.env.VERCEL_ENV==='preview'&&process.env.LUNA_TEXT_VERBOSITY==='high'?'high':undefined);const textSettings={...verbosity?{verbosity}:{},...args.context.outputFormat?{format:args.context.outputFormat}:{}};
  const request:Item={model:'gpt-6-luna',reasoning:{effort:settings?.effort??'high',...settings?.summary?{summary:settings.summary}:{}},...Object.keys(textSettings).length?{text:textSettings}:{},store:false,stream:true,input:[{role:'developer',content:args.system},...history],tools:args.context.tools,tool_choice:'auto',include:['reasoning.encrypted_content','web_search_call.action.sources','file_search_call.results','code_interpreter_call.outputs']};
  args.context.onProgress?.({type:'started',turn});let response:Response;
  const requestStartedMs=Date.now()-started;total.calls++;total.usageComplete=false;
  try{response=await(args.fetcher??fetch)('https://api.openai.com/v1/responses',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+args.key},body:JSON.stringify(request),signal});}catch{throw failure('OPENAI_REQUEST_UNAVAILABLE',total);}
  if(!response.ok){const rejected=await response.json().catch(()=>({}));throw Object.assign(failure(response.status===429?'OPENAI_RATE_LIMITED':response.status===401||response.status===403?'OPENAI_AUTHORIZATION_FAILED':'OPENAI_REQUEST_FAILED',total),{provider:{status:response.status,code:rejected.error?.code??null,param:rejected.error?.param??null,message:rejected.error?.message?.slice(0,1000)},trace:[...trace,{request:auditCopy(request),response:{status:response.status,error:rejected.error},elapsedMs:Date.now()-started,tools:[]}]});}
  const headersMs=Date.now()-started;
  const payload=await readResponse(response,e=>args.context.onProgress?.({...e,elapsedMs:Date.now()-started}),turn);
  if(payload.model!=='gpt-6-luna')throw failure('OPENAI_MODEL_MISMATCH',total);
  const u=payload.usage as {input_tokens?:number;output_tokens?:number;input_tokens_details?:{cached_tokens?:number;cache_write_tokens?:number;cache_write_tokens_details?:{ttl_12h_tokens?:number}};output_tokens_details?:{reasoning_tokens?:number}}|undefined;
  if(!u||typeof u.input_tokens!=='number'||typeof u.output_tokens!=='number')throw failure('OPENAI_USAGE_MISSING',total);
  total.usageComplete=true;
  const cached=u.input_tokens_details?.cached_tokens??0,write=u.input_tokens_details?.cache_write_tokens??0,w12=u.input_tokens_details?.cache_write_tokens_details?.ttl_12h_tokens??0;
  total.inputTokens+=u.input_tokens;total.outputTokens+=u.output_tokens;total.cachedInputTokens+=cached;total.cacheWriteTokens+=write;total.cacheWrite12hTokens+=w12;total.reasoningTokens+=u.output_tokens_details?.reasoning_tokens??0;
  // Standard tier, below 272K. Reasoning is already included in output tokens.
  const long=u.input_tokens>272000;
  total.tokenCostUSD+=(((u.input_tokens-cached-write)*.10+cached*.01+(write-w12)*.125+w12*.25)*(long?2:1)+u.output_tokens*.50*(long?1.5:1))/1e6;
  const output=(payload.output??[]) as Item[];
  args.context.onProviderUsage?.({tokenCostUSD:(((u.input_tokens-cached-write)*.10+cached*.01+(write-w12)*.125+w12*.25)*(long?2:1)+u.output_tokens*.50*(long?1.5:1))/1e6,toolCostUSD:output.some(item=>item.type==='code_interpreter_call')?null:output.filter(item=>item.type==='web_search_call').length*.01+output.filter(item=>item.type==='file_search_call').length*.0025});
  for(const item of output){const type=String(item.type);if(type.endsWith('_call'))total.toolCounts[type]=(total.toolCounts[type]??0)+1;}
  const record:Turn={requestStartedMs,headersMs,request:auditCopy(request) as Item,response:auditCopy(payload) as Item,elapsedMs:Date.now()-started,tools:[]};trace.push(record);
  if(payload.status!=='completed')throw Object.assign(failure('OPENAI_INCOMPLETE_RESPONSE',total),{trace});
  history.push(...output);const calls=output.filter(x=>x.type==='function_call');
  if(calls.length){
   for(const call of calls){let parsed:unknown;try{parsed=JSON.parse(String(call.arguments));}catch{throw failure('INVALID_TOOL_ARGUMENTS',total);}
    args.context.onProgress?.({type:'tool',tool:String(call.name),turn});
    const toolStarted=Date.now();let result:unknown;try{result=await args.context.execute(String(call.name),parsed);}catch(e){if((e as Error).message==='PALM_PHOTO_RETAKE_REQUIRED')throw Object.assign(e as Error,{usage:total,trace,provider:{model:payload.model,responseId:payload.id,status:payload.status}});result={error:(e as Error).message};}
    record.tools.push({name:String(call.name),arguments:parsed,result,durationMs:Date.now()-toolStarted});history.push({type:'function_call_output',call_id:call.call_id,output:JSON.stringify(result)});
   }continue;
  }
  if(output.some(x=>x.type==='mcp_approval_request'))throw Object.assign(failure('EXTERNAL_TOOL_APPROVAL_REQUIRED',total),{trace});
  const messages=output.filter(x=>x.type==='message'&&x.phase!=='commentary');
  const text=messages.flatMap(x=>(x.content??[]) as Item[]).filter(x=>x.type==='output_text').map(x=>String(x.text)).join('\n');
  if(!text.trim())throw Object.assign(failure('OPENAI_EMPTY_RESPONSE',total),{trace});
  // Native tool costs are estimates, not invoices. Container reuse cannot be inferred from call count.
  total.toolCostUSD=total.toolCounts.code_interpreter_call?null:(total.toolCounts.web_search_call??0)*.01+(total.toolCounts.file_search_call??0)*.0025;
  return {text,responseId:String(payload.id),providerModel:String(payload.model),finishReason:String(payload.status),elapsedMs:Date.now()-started,...total,trace,history};
 }
 throw Object.assign(failure('TOOL_LOOP_LIMIT',total),{trace});
}
