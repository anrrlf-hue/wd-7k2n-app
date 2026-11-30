import {commerceServer} from './admin';
import type {ProductReport} from '@/lib/r37/catalog';
export async function recordUsage(jobId:string,report:ProductReport){
 const u=report.usage;const r=await commerceServer().from('undon_usage').upsert({job_id:jobId,product:report.product,model:report.model,input_tokens:u.inputTokens,output_tokens:u.outputTokens,cached_tokens:u.cachedInputTokens,reasoning_tokens:u.reasoningTokens??null,calls:u.calls,retries:u.retries,elapsed_ms:u.elapsedMs,cost_usd:u.costUSD,state:'complete'});
 if(r.error)throw Error('USAGE_SAVE_FAILED');
}
export async function recordGenerationFailure(jobId:string,product:string,elapsedMs:number){
 // Provider usage is unknown on an interrupted response: null, never a fabricated zero.
 const r=await commerceServer().from('undon_usage').upsert({job_id:jobId,product,model:'gpt-6-luna',state:'failed',elapsed_ms:elapsedMs});
 if(r.error)throw Error('USAGE_SAVE_FAILED');
}
