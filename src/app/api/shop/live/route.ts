import {isLaunchProduct} from '@/lib/r37/launch-policy';
import {after} from 'next/server';
import {readingOwner,sameOrigin,accountSession} from '@/lib/commerce/session';
import {reviewMode,reviewGuest,guestOwner} from '@/lib/commerce/preview-review';
import {testOrder} from '@/lib/commerce/test-order';
import {adoptTarot} from '@/lib/commerce/tarot-owner';
import {createHash,timingSafeEqual} from 'node:crypto';
import {readBody} from '@/lib/r37/request-body';
import {requestSchema} from '@/lib/r37/request';
import {conversationHistory} from '@/lib/r37/brain/conversation';
import {startJob,jobSnapshot,liveDiagnostics,unlockJob} from '@/lib/r37/live-job';
import {liveStream} from '@/lib/r37/live-stream';
export const runtime='nodejs';export const maxDuration=300;
const enabled=()=>process.env.VERCEL_ENV==='preview'||process.env.NODE_ENV==='development';
const ownerOf=guestOwner;
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
export async function GET(req:Request){
 const query=new URL(req.url).searchParams;
 if(query.has('diagnostics')){
  const hash=process.env.LUNA_ADMIN_HASH??'',actual=createHash('sha256').update(req.headers.get('x-undon-admin')??'').digest('hex'),expiry=Date.parse(process.env.LUNA_ADMIN_EXPIRES??'');
  if(process.env.VERCEL_ENV!=='preview'||!Number.isFinite(expiry)||Date.now()>expiry||hash.length!==actual.length||!timingSafeEqual(Buffer.from(hash),Buffer.from(actual)))return new Response(null,{status:404});
  const source=query.get('source')??process.env.SAJU_SOURCE_SET_SHA??'';if(!/^[a-f0-9]{64}$/.test(source))return json({error:'INVALID_SOURCE'},400);
  try{return json(await liveDiagnostics(source));}catch(e){return json({error:(e as Error).message},503);}
 }
 if(!enabled())return new Response(null,{status:404});const owner=await readingOwner(req);if(!owner)return json({error:'READING_ACCESS_DENIED'},403);
 const id=new URL(req.url).searchParams.get('id')??'';
 try{return json(await jobSnapshot(owner,id));}catch{
  const guest=ownerOf(req);if(guest&&guest!==owner)try{return json(await jobSnapshot(guest,id));}catch{}
  return json({error:'READING_ACCESS_DENIED'},403);
 }
}
export async function POST(req:Request){
 const receivedAt=Date.now();if(!enabled())return new Response(null,{status:404});
 try{sameOrigin(req);}catch{return new Response(null,{status:403});}
 const session=await accountSession().catch(()=>null);
 const guest=session?undefined:reviewGuest(req);
 const owner=session?.owner??guest;
 if(!owner)return json({error:'LOGIN_REQUIRED'},401);
 try{
  const x=JSON.parse(await readBody(req,4_000_000));
  if(x.action==='test-unlock'){
   if(session)return json(await testOrder(owner,x.id));
   if(!reviewMode(req)||guest!==owner)throw Error('READING_ACCESS_DENIED');
   // A review guest can unlock only the exact job under its own encrypted
   // storage prefix. No account order, payment, or account entitlement is made.
   await unlockJob(owner,x.id);return json(await jobSnapshot(owner,x.id));
  }
  if(session){
   const deleting=await session.db.from('undon_deletion_requests').select('owner_id').eq('owner_id',session.user.id).maybeSingle();
   if(deleting.error)return json({error:'ACCOUNT_STORAGE_NOT_READY'},503);
   if(deleting.data)return json({error:'ACCOUNT_DELETION_PENDING'},409);
   const consent=await session.db.from('undon_consents').select('owner_id').eq('owner_id',session.user.id).maybeSingle();
   if(consent.error)return json({error:'ACCOUNT_STORAGE_NOT_READY'},503);
   if(!consent.data)return json({error:'CONSENT_REQUIRED'},409);
  }
  const envelope=x.context;delete x.context;const r=adoptTarot(requestSchema.parse(x),owner,ownerOf(req));
  if(session){
   const slot=await session.db.rpc('undon_take_request_slot');
   if(slot.error)return json({error:'ACCOUNT_STORAGE_NOT_READY'},503);
   if(slot.data!==true)return json({error:'REQUEST_RATE_LIMIT'},429);
  }
  if(!isLaunchProduct(r.product))return json({error:'PRODUCT_NOT_IN_LAUNCH'},409);
  const history=conversationHistory(envelope,owner,r.product,r);
  const channel=req.headers.get('accept')?.includes('text/event-stream')?liveStream():undefined;
  const job=await startJob(owner,r,history,receivedAt,channel?d=>channel.send('snapshot',d):undefined);
  after(async()=>{await job.work.catch(e=>console.error('[live-job-failed]',(e as Error).message));});
  if(channel){
   channel.send('accepted',{id:job.id,serverReceivedAt:receivedAt,acceptedMs:Date.now()-receivedAt,coalesced:job.coalesced});
   const heartbeat=setInterval(()=>channel.send('heartbeat',{id:job.id}),10000);
   void job.work.then(async()=>channel.send('snapshot',await jobSnapshot(owner,job.id))).catch(()=>channel.send('recover',{id:job.id})).finally(()=>{clearInterval(heartbeat);channel.close();});
   return new Response(channel.stream,{headers:{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'private, no-store, no-transform','X-Accel-Buffering':'no'}});
  }
  return json({id:job.id,serverReceivedAt:receivedAt,acceptedMs:Date.now()-receivedAt,coalesced:job.coalesced},202);
 }catch(e){return json({error:(e as Error).message},503);}
}
