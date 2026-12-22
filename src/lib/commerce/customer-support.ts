import {z} from 'zod';
import {accountSession,previewOnly,sameOrigin} from './session';
import {commerceServer} from './admin';
import {readBody} from '@/lib/r37/request-body';

export async function requireSupportAdmin(){
 const session=await accountSession();
 const allowed=(process.env.UNDON_OVERVIEW_ADMIN_IDS??'').split(',').map(s=>s.trim()).filter(Boolean);
 if(!allowed.includes(session.user.id))throw Error('ADMIN_REQUIRED');
 return session;
}
const category=z.enum(['reading','profile','payment','other']);
const ticketSchema=z.object({category,subject:z.string().trim().min(1).max(120),message:z.string().trim().min(1).max(4000)}).strict();
const replySchema=z.object({ticketId:z.string().uuid(),reply:z.string().trim().min(1).max(4000)}).strict();
const response=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
export async function customerSupport(req:Request,admin=false){
 try{
  previewOnly();
  if(req.method==='POST')sameOrigin(req);
  const session=admin?await requireSupportAdmin():await accountSession();
  const db=admin?commerceServer():session.db;
  if(req.method==='GET'){
   let query=db.from('undon_support').select('id,category,subject,message,state,created_at');
   if(!admin)query=query.eq('owner_id',session.user.id);
   const {data,error}=await query.order('created_at',{ascending:false}).limit(100);
   if(error)throw Error('SUPPORT_STORAGE_ERROR');
   const tickets=data??[];
   const replies=tickets.length?await db.from('undon_support_replies').select('id,ticket_id,reply,created_at').in('ticket_id',tickets.map(t=>t.id)).order('created_at',{ascending:true}):{data:[],error:null};
   if(replies.error)throw Error('SUPPORT_STORAGE_ERROR');
   return response({tickets:tickets.map(t=>({...t,replies:(replies.data??[]).filter(r=>r.ticket_id===t.id)}))});
  }
  const body=JSON.parse(await readBody(req,24000));
  if(admin){
   const x=replySchema.parse(body),r=await db.rpc('undon_submit_support_reply',{p_ticket:x.ticketId,p_author:session.user.id,p_reply:x.reply});
   if(r.error)throw Error('SUPPORT_REPLY_FAILED');
   return response({ok:true,id:r.data});
  }
  const x=ticketSchema.parse(body);
  const r=await db.from('undon_support').insert({owner_id:session.user.id,...x}).select('id,category,subject,message,state,created_at').single();
  if(r.error||!r.data)throw Error('SUPPORT_SUBMIT_FAILED');
  return response({ok:true,ticket:{...r.data,replies:[]}},201);
 }catch(e){
  const code=e instanceof z.ZodError?'INVALID_REQUEST':(e as Error).message;
  if(code==='LOGIN_REQUIRED')return response({error:code},401);
  if(['ADMIN_REQUIRED','ORIGIN_DENIED','PREVIEW_ONLY'].includes(code))return response({error:'ACCESS_DENIED'},403);
  return response({error:code==='INVALID_REQUEST'?'INVALID_REQUEST':'SUPPORT_UNAVAILABLE'},code==='INVALID_REQUEST'?400:503);
 }
}
