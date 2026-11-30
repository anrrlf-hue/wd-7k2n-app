import {z} from 'zod';
import {requireAdmin,commerceServer} from '@/lib/commerce/admin';
import {sameOrigin} from '@/lib/commerce/session';
import {products} from '@/lib/r37/catalog';
import {testOrder} from '@/lib/commerce/test-order';
import {cancelTestPayment,reconcileTestPayment} from '@/lib/commerce/payment-orders';
const response=(x:unknown,status=200)=>Response.json(x,{status,headers:{'Cache-Control':'private, no-store'}});
export async function GET(){try{await requireAdmin();const db=commerceServer();const [prices,orders,support,users,usage,events]=await Promise.all([db.from('undon_price_drafts').select('*'),db.from('undon_orders').select('id,product,amount,mode,state,refunded_amount,created_at').order('created_at',{ascending:false}).limit(200),db.from('undon_support').select('id,subject,message,state,created_at').order('created_at',{ascending:false}).limit(100),db.from('undon_consents').select('owner_id',{count:'exact',head:true}),db.from('undon_usage').select('*').order('created_at',{ascending:false}).limit(1000),db.from('undon_events').select('event,product,channel,created_at').order('created_at',{ascending:false}).limit(1000)]);if([prices,orders,support,users,usage,events].some(x=>x.error))throw Error('ADMIN_STORAGE_ERROR');return response({prices:prices.data,orders:orders.data,support:support.data,consentedAccounts:users.count,usage:usage.data,events:events.data,measurementScope:"latest 1000 Preview records; test traffic, not commercial sales",livePayments:false});}catch{return response({error:'ADMIN_ACCESS_DENIED'},403);}}
export async function POST(request:Request){try{
 sameOrigin(request);await requireAdmin();const input=await request.json(),db=commerceServer();
 if(input.action==='sandbox-refund'||input.action==='sandbox-reconcile'){
  const x=z.object({action:z.enum(['sandbox-refund','sandbox-reconcile']),id:z.string().uuid(),amount:z.number().int().positive().optional()}).strict().parse(input);
  const r=await db.from('undon_orders').select('owner_id,mode').eq('id',x.id).single();if(r.error||r.data.mode!=='kakaopay-test')throw Error('ORDER_NOT_ELIGIBLE');
  if(x.action==='sandbox-refund'&&!x.amount)throw Error('AMOUNT_REQUIRED');
  return response(x.action==='sandbox-refund'?await cancelTestPayment('account:'+r.data.owner_id,x.id,x.amount!):await reconcileTestPayment('account:'+r.data.owner_id,x.id));
 }
 if(input.action==='support-state'){
  const x=z.object({action:z.literal('support-state'),id:z.string().uuid(),state:z.enum(['open','resolved'])}).strict().parse(input);
  const r=await db.from('undon_support').update({state:x.state}).eq('id',x.id).select('id').single();if(r.error)throw Error();return response({saved:true});
 }
 if(input.action==='restore-test-access'){
  const x=z.object({action:z.literal('restore-test-access'),id:z.string().uuid()}).strict().parse(input);
  const r=await db.from('undon_orders').select('owner_id,job_id,mode,state').eq('id',x.id).single();
  if(r.error||r.data.mode!=='preview-test'||r.data.state!=='approved')throw Error('ORDER_NOT_ELIGIBLE');
  await testOrder('account:'+r.data.owner_id,r.data.job_id);return response({restored:true,modelCalled:false,charged:false});
 }
 const x=z.object({product:z.enum(Object.keys(products) as [string,...string[]]),proposedAmount:z.number().int().min(0).max(1000000),discounts:z.array(z.object({kind:z.enum(['first','repeat','bundle','upgrade']),percent:z.number().min(0).max(100)}).strict()).max(4)}).strict().parse(input);
 if(['today','tomorrow'].includes(x.product)&&x.proposedAmount!==0)throw Error('DAILY_REMAINS_FREE');
 const r=await db.from('undon_price_drafts').upsert({product:x.product,proposed_amount:x.proposedAmount,discounts:x.discounts,approved:false,updated_at:new Date().toISOString()});if(r.error)throw Error();return response({saved:true,approved:false,livePayments:false});
}catch{return response({error:'ADMIN_CHANGE_DENIED'},403);}}
