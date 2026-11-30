import {runBrain} from '../brain/runner';
import type {BrainContext,BrainResult,Item} from '../brain/types';
import {withResources} from '../brain/resources';
import {launchProducts} from '../launch-policy';
import {products} from '../catalog';

export const CONTINUE_MARK='[[이어쓰기]]';
const CONTINUE_MARKS=[CONTINUE_MARK,'〔이어쓰기〕'];
const continuationMark=(text:string)=>CONTINUE_MARKS.find(mark=>text.trimEnd().endsWith(mark));
// Compatibility exports: no additional authoring instruction.
export const ENTERTAINMENT_DIRECTION='';
export const AUTHOR_TRANSPORT='';
const count=(text:string)=>[...text.replace(/^\s*#{1,6}\s+/gm,'').replace(/\*\*|__|\x60/g,'').replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g,'$1')].length;
const partialMarker=(text:string)=>{for(const mark of CONTINUE_MARKS)for(let i=mark.length;i>0;i--)if(text.endsWith(mark.slice(0,i)))return text.slice(0,-i).trimEnd();return text;};
export async function produceReading(args:{data:Record<string,unknown>;system:string;context:BrainContext;signal?:AbortSignal;key:string;fetcher?:typeof fetch}):Promise<BrainResult>{
 const started=Date.now(),results:BrainResult[]=[],stages:unknown[]=[];
 const id=(Object.keys(launchProducts) as Array<keyof typeof launchProducts>).find(id=>products[id].name===args.data.상품);
 const minimum=id?launchProducts[id].minimumCharacters:0;
 const range=String((args.data.상품방향 as {recommendedCharacters?:string})?.recommendedCharacters??'');
 const target=Number(range.split('~')[0].replace(/\D/g,''))||minimum;
 const requestedBudget=Number(process.env.LUNA_PRODUCTION_COST_LIMIT_USD??'.25');
 if(!Number.isFinite(requestedBudget)||requestedBudget<=0||requestedBudget>1)throw Error('INVALID_PRODUCTION_BUDGET');
 let actualCalls=0,knownCost=0,unknownToolCost=false,manuscript='';
 const beforeCall=()=>{args.context.beforeCall?.();if(actualCalls>=18)throw Error('PRODUCTION_CALL_LIMIT');if(knownCost>=requestedBudget)throw Error('PRODUCTION_COST_LIMIT');actualCalls++;};
 const context=withResources(args.context);
 const system=args.system;
 let input:Item[]=[{role:'user',content:JSON.stringify(args.data)}],history:Item[]|undefined=args.context.history;
 try{
  for(;;){
   const prefix=manuscript;
   const result=await runBrain({system:prefix?(context.continuationSystem??system):system,input,context:{...context,history,beforeCall,outputFormat:undefined,onProgress:e=>{
    if(e.type==='text'){const t=partialMarker(e.text??'');args.context.onProgress?.({...e,text:prefix+(prefix&&t?'\n\n':'')+t});}
    else args.context.onProgress?.(e);
   }},key:args.key,fetcher:args.fetcher,signal:args.signal});
   results.push(result);knownCost+=result.tokenCostUSD+(result.toolCostUSD??0);unknownToolCost ||= result.toolCostUSD===null;
   const marker=continuationMark(result.text),more=!!marker;
   const text=marker?result.text.trimEnd().slice(0,-marker.length).trimEnd():result.text;
   if(!text.trim())throw Error('AUTHOR_EMPTY_SEGMENT');
   manuscript+=(prefix?'\n\n':'')+text;
   stages.push({stage:prefix?'continue':'write',call:results.length,id:result.responseId,model:result.providerModel,chars:count(text),authorRequestedContinuation:more,usage:{inputTokens:result.inputTokens,outputTokens:result.outputTokens,cachedInputTokens:result.cachedInputTokens,reasoningTokens:result.reasoningTokens,calls:result.calls,elapsedMs:result.elapsedMs,tokenCostUSD:result.tokenCostUSD,toolCostUSD:result.toolCostUSD}});
   if(!more)break; // Word counts are external measurement, never the continuation trigger.
   history=result.history;
   input=[{role:'user',content:context.continuationPrompt??'요청하신 대로 같은 작품을 이어서 집필해 주세요.'}];
  }
 }catch(e){throw Object.assign(e as Error,{production:{stages,completed:false,characters:count(manuscript),minimum,minimumMet:count(manuscript)>=minimum,target,targetMet:count(manuscript)>=target},trace:results.flatMap(r=>r.trace).concat((e as {trace?:BrainResult['trace']}).trace??[]),usage:{calls:actualCalls,elapsedMs:Date.now()-started,tokenCostUSD:results.reduce((s,r)=>s+r.tokenCostUSD,0),partial:true}});}
 const last=results.at(-1)!;
 const sum=(k:'inputTokens'|'outputTokens'|'cachedInputTokens'|'reasoningTokens'|'cacheWriteTokens'|'cacheWrite12hTokens'|'tokenCostUSD')=>results.reduce((s,r)=>s+r[k],0);
 return {...last,text:manuscript,elapsedMs:Date.now()-started,calls:actualCalls,inputTokens:sum('inputTokens'),outputTokens:sum('outputTokens'),cachedInputTokens:sum('cachedInputTokens'),reasoningTokens:sum('reasoningTokens'),cacheWriteTokens:sum('cacheWriteTokens'),cacheWrite12hTokens:sum('cacheWrite12hTokens'),tokenCostUSD:sum('tokenCostUSD'),toolCostUSD:unknownToolCost?null:results.reduce((s,r)=>s+(r.toolCostUSD??0),0),toolCounts:results.reduce((out,r)=>{for(const [k,v]of Object.entries(r.toolCounts))out[k]=(out[k]??0)+v;return out;},{} as Record<string,number>),trace:results.flatMap(r=>r.trace),production:{stages,completed:true,authorCompleted:true,termination:'author-completed',characters:count(manuscript),minimum,minimumMet:count(manuscript)>=minimum,target,targetMet:count(manuscript)>=target,quality:'INDEPENDENT_REVIEW_REQUIRED',maxProviderCalls:18,costStopBeforeNextCallUSD:requestedBudget,unknownToolCost}};
}
