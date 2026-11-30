import {reviewGuest,reviewOrigin} from '@/lib/commerce/preview-review';
import {launchEvidence,supplementLaunchEvidence,finalizeLaunchEvidence} from '@/lib/r37/live-job';
import {createHash} from 'node:crypto';
export const maxDuration=300;
export async function POST(req:Request){const owner=reviewGuest(req);if(!owner||!reviewOrigin(req))return new Response(null,{status:404});try{const x=await req.json();if(x.action!==undefined&&x.action!=='finalize')throw Error('INVALID_ACTION');return Response.json(await(x.action==='finalize'?finalizeLaunchEvidence(owner,x.id,x.reviewQuestion):supplementLaunchEvidence(owner,x.id,x.reviewQuestion)),{headers:{'Cache-Control':'private, no-store'}});}catch(e){return Response.json({error:(e as Error).message},{status:409});}}
export async function GET(req:Request){
 const owner=reviewGuest(req);if(!owner)return new Response(null,{status:404});
 try{const params=new URL(req.url).searchParams,evidence=await launchEvidence(owner,params.get('id')??'');
  if(params.has('offset')){const offset=Number(params.get('offset'));const text=JSON.stringify(evidence);if(!Number.isSafeInteger(offset)||offset<0||offset>text.length)throw Error('INVALID_OFFSET');const chunk=text.slice(offset,offset+250000);return Response.json({chunk,offset,nextOffset:offset+chunk.length<text.length?offset+chunk.length:null,totalCharacters:text.length,sha256:createHash('sha256').update(text).digest('hex')},{headers:{'Cache-Control':'private, no-store'}});}
  return Response.json(evidence,{headers:{'Cache-Control':'private, no-store'}});}
 catch{return new Response(null,{status:404});}
}

