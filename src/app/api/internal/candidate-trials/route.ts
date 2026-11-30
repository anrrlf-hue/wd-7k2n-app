import {createHash,timingSafeEqual} from 'node:crypto';
import {after} from 'next/server';
import {reviewGuest,reviewOrigin} from '@/lib/commerce/preview-review';
import {experimentRecord} from '@/lib/r37/live-job';
import {experimentIds,type ExperimentId} from '@/lib/r37/experiment/candidates';
export const runtime='nodejs';export const maxDuration=300;
function matches(value:string,expected:string|undefined){return !!expected&&/^[a-f0-9]{64}$/.test(expected)&&timingSafeEqual(createHash('sha256').update(value).digest(),Buffer.from(expected,'hex'));}
export async function POST(req:Request){
 const owner=reviewGuest(req);
 if(!owner||!reviewOrigin(req)||!matches(owner,process.env.UNDON_EVAL_OWNER_HASH)||!matches(req.headers.get('x-undon-eval')??'',process.env.UNDON_EVAL_TOKEN_HASH))return new Response(null,{status:404});
 try{
  const x=await req.json();
  if(!experimentIds.includes(x.id as ExperimentId)||!['start','read'].includes(x.action))return new Response(null,{status:400});
  const r=await experimentRecord(owner,x.id,x.action);if(r.work)after(r.work);
  return Response.json(r.value,{headers:{'Cache-Control':'private, no-store'}});
 }catch(e){return Response.json({error:(e as Error).message},{status:409});}
}

