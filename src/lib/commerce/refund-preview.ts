import {accountSession,previewOnly,sameOrigin} from './session';
import {commerceServer,requireAdmin} from './admin';
import {reviewMode} from './preview-review';
import {launchProducts} from '@/lib/r37/launch-policy';
import {randomUUID} from 'node:crypto';
type Mode='qa'|'account'|'admin';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const headers={'Cache-Control':'private, no-store'};
const reply=(body:unknown,status=200,cookie?:string)=>Response.json(body,{status,headers:{...headers,...(cookie?{'Set-Cookie':cookie}:{})}});
const isId=(v:unknown)=>typeof v==='string'&&uuid.test(v);
export async function refundPreview(req:Request,mode:Mode){
 try{
  previewOnly();
  if(new URL(process.env.NEXT_PUBLIC_SUPABASE_URL??'https://invalid.invalid').hostname!=='xuqrvexzoykusyswdroj.supabase.co')return reply({error:'PREVIEW_DATABASE_REQUIRED'},503);
  if(req.method==='POST')sameOrigin(req);
  let actor:string,role:string,cookie:string|undefined;
  let input:Record<string,unknown>={};
  if(req.method==='POST'){const raw=await req.text();if(raw.length>8192)return reply({error:'INVALID_REQUEST'},400);input=JSON.parse(raw);if(!input||typeof input!=='object'||Array.isArray(input))return reply({error:'INVALID_REQUEST'},400);}
  if(mode==='qa'){
   if(!reviewMode(req))return reply({error:'PREVIEW_ONLY'},403);
   const old=req.headers.get('cookie')?.match(/(?:^|;\s*)undon_refund_qa=([0-9a-f-]{36})(?:;|$)/i)?.[1];
   if(!isId(old)&&req.method!=='GET')return reply({error:'QA_SESSION_REQUIRED'},403);
   actor=isId(old)?old!:randomUUID();
   if(!isId(old))cookie='undon_refund_qa='+actor+'; Path=/; HttpOnly; SameSite=Strict; Secure; Max-Age=86400';
   // This role switch exists only in an isolated fixture scope, never in actual account/admin sessions.
   role=input.role==='admin'?'fixture_admin':'fixture_customer';
  }else{
   const session=mode==='admin'?await requireAdmin():await accountSession();
   actor=session.user.id;role=mode==='admin'?'account_admin':'account_customer';
  }
  const db=commerceServer(),action=req.method==='GET'?'list':String(input.action??'');
  if(!['list','create','request','decide','read'].includes(action))return reply({error:'INVALID_ACTION'},400);
  const payload:Record<string,unknown>={};
  if(action==='create'&&mode==='account'){
   if(!isId(input.order_id))return reply({error:'INVALID_ORDER'},400);
   const {data,error}=await db.from('undon_orders').select('id,product,mode,state').eq('id',input.order_id).eq('owner_id',actor).eq('mode','preview-test').eq('state','approved').single();
   if(error||!data)return reply({error:'ORDER_ACCESS_DENIED'},403);
   const p=launchProducts[data.product as keyof typeof launchProducts];
   if(!p||!Number.isInteger(p.price)||p.price<=0)return reply({error:'PRODUCT_NOT_PAYABLE'},400);
   Object.assign(payload,{order_id:data.id,product:data.product,amount:p.price});
  }else if(['request','decide','read'].includes(action)){
   if(!isId(input.case_id))return reply({error:'INVALID_CASE'},400);
   payload.case_id=input.case_id;
   if(action==='request'){
    if(!Number.isSafeInteger(input.amount)||Number(input.amount)<=0||typeof input.reason!=='string'||!input.reason.trim()||input.reason.length>1000)return reply({error:'INVALID_REQUEST'},400);
    Object.assign(payload,{amount:input.amount,reason:input.reason});
   }
   if(action==='decide'){
    if(!isId(input.request_id)||!['approve','reject'].includes(String(input.decision))||typeof input.note!=='string'||!input.note.trim()||input.note.length>1000||input.decision==='approve'&&(!Number.isSafeInteger(input.amount)||Number(input.amount)<=0))return reply({error:'INVALID_DECISION'},400);
    Object.assign(payload,{request_id:input.request_id,decision:input.decision,amount:input.decision==='approve'?input.amount:0,note:input.note});
   }
  }
  const {data,error}=await db.rpc('undon_refund_preview_action',{p_actor:actor,p_role:role,p_action:action,p_payload:payload});
  if(error){const known=['ROLE_DENIED','CASE_ACCESS_DENIED','ORDER_ACCESS_DENIED','INVALID_REFUND_AMOUNT','PENDING_REQUEST_EXISTS','REQUEST_NOT_PENDING','ALREADY_REFUNDED','FIXTURE_LIMIT','REQUEST_LIMIT','INVALID_REASON','INVALID_DECISION'];const code=known.find(k=>error.message===k)||'REFUND_STORAGE_ERROR';return reply({error:code},code.endsWith('DENIED')?403:code==='REFUND_STORAGE_ERROR'?503:409,cookie);}
  if(action==='list'&&mode!=='qa'){
   const cases=Array.isArray(data?.cases)?data.cases:[];
   const ids=cases.map((c:{source_order_id?:string})=>c.source_order_id).filter((v:unknown)=>typeof v==='string');
   const cols='id,job_id,product,amount,mode,state,created_at,approved_at,supplied_at';
   let query=db.from('undon_orders').select(cols).eq('mode','preview-test');
   if(mode==='account')query=query.eq('owner_id',actor).eq('state','approved');
   else if(!ids.length)return reply({...data,orders:[]},200,cookie);
   else query=query.in('id',ids);
   const {data:orders,error:e}=await query.order('created_at',{ascending:false}).limit(100);
   if(e)return reply({error:'ORDER_STORAGE_ERROR'},503);
   const index=new Map((orders??[]).map(o=>[o.id,o]));
   return reply({...data,cases:cases.map((c:{source_order_id:string})=>({...c,order:index.get(c.source_order_id)??null})),orders:mode==='account'?orders:[]},200,cookie);
  }
  return reply(data,200,cookie);
 }catch{return reply({error:'REFUND_ACCESS_OR_REQUEST_DENIED'},403);}
}
