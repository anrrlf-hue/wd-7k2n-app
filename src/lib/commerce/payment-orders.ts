import {commerceServer} from './admin';
import {kakaoPayTest} from './kakaopay-test';
import {completedJobProduct,unlockJob,revokeJob} from '@/lib/r37/live-job';
import {products,type ProductId} from '@/lib/r37/catalog';
import {proposedPrices} from './prices';
type Order={id:string;owner_id:string;job_id:string;product:ProductId;amount:number;refunded_amount:number;provider_tid:string|null;state:string;provider_busy:boolean;last_error:string|null;redirect_url:string|null;mode:string};
const payment=(o:Order)=>({id:o.id,ownerId:o.owner_id,tid:o.provider_tid!,amount:o.amount});
async function get(id:string,owner:string){const r=await commerceServer().from('undon_orders').select('*').eq('id',id).eq('owner_id',owner.slice(8)).eq('mode','kakaopay-test').single();if(r.error)throw Error('ORDER_ACCESS_DENIED');return r.data as Order;}
async function lock(o:Order){const r=await commerceServer().from('undon_orders').update({provider_busy:true,updated_at:new Date().toISOString()}).eq('id',o.id).eq('provider_busy',false).select('id').maybeSingle();if(r.error||!r.data)throw Error('PAYMENT_OPERATION_IN_PROGRESS');}
async function save(id:string,patch:Record<string,unknown>){const r=await commerceServer().from('undon_orders').update({...patch,updated_at:new Date().toISOString()}).eq('id',id);if(r.error)throw Error('ORDER_SAVE_FAILED');}
export function safePaymentRedirect(value:string){const u=new URL(value);if(u.protocol!=='https:'||!['kakaopay.com','kakao.com'].some(h=>u.hostname===h||u.hostname.endsWith('.'+h)))throw Error('INVALID_PAYMENT_REDIRECT');return u.href;}
export async function readyTestPayment(owner:string,jobId:string,origin:string){
 const provider=kakaoPayTest(); // Fail closed before any order mutation when unconfigured.
 const product=await completedJobProduct(owner,jobId) as ProductId;if(!product||!proposedPrices[product])throw Error('PRODUCT_NOT_PAYABLE');
 const db=commerceServer();const deleting=await db.from('undon_deletion_requests').select('owner_id').eq('owner_id',owner.slice(8)).maybeSingle();if(deleting.error||deleting.data)throw Error('ACCOUNT_UNAVAILABLE');
 // Draft prices never override the owner's approved single selling price.
 const amount=proposedPrices[product];if(!Number.isInteger(amount)||amount<=0)throw Error('INVALID_PRICE');
 const ins=await db.from('undon_orders').upsert({owner_id:owner.slice(8),job_id:jobId,product,amount,mode:'kakaopay-test',state:'created'},{onConflict:'owner_id,job_id,mode',ignoreDuplicates:true});if(ins.error)throw Error('ORDER_SAVE_FAILED');
 const r=await db.from('undon_orders').select('*').eq('owner_id',owner.slice(8)).eq('job_id',jobId).eq('mode','kakaopay-test').single();if(r.error)throw Error('ORDER_ACCESS_DENIED');const o=r.data as Order;
 if(o.state==='approved'){await unlockJob(owner,jobId);return {id:o.id,state:o.state};}
 if(o.provider_busy||o.last_error)throw Error('PAYMENT_RECONCILIATION_REQUIRED');
 if(o.provider_tid&&o.state==='pending'&&o.redirect_url)return {id:o.id,state:o.state,url:safePaymentRedirect(o.redirect_url)};
 if(o.state!=='created'||o.provider_tid)throw Error('ORDER_ALREADY_CLOSED');await lock(o);
 try{const cb=new URL('/api/payments/kakao-test/callback',origin);cb.searchParams.set('order',o.id);
  const url=(result:string)=>{const u=new URL(cb);u.searchParams.set('result',result);return u.href;};
  const x=await provider.ready({partner_order_id:o.id,partner_user_id:o.owner_id,item_name:products[product].name,total_amount:o.amount,tax_free_amount:0,approval_url:url('approve'),cancel_url:url('cancel'),fail_url:url('fail')});
  if(typeof x.tid!=='string'||!x.tid)throw Error('INVALID_PROVIDER_RESPONSE');
  const redirect=safePaymentRedirect(x.next_redirect_pc_url);await save(o.id,{provider_tid:x.tid,redirect_url:redirect,state:'pending',provider_busy:false});return {id:o.id,state:'pending',url:redirect};
 }catch{await save(o.id,{last_error:'READY_OUTCOME_UNCERTAIN',provider_busy:false});throw Error('PAYMENT_RECONCILIATION_REQUIRED');}
}
export async function reconcileTestPayment(owner:string,id:string){
 const provider=kakaoPayTest(),o=await get(id,owner);if(!o.provider_tid)throw Error('PROVIDER_TID_UNAVAILABLE');if(o.provider_busy)throw Error('PAYMENT_OPERATION_IN_PROGRESS');await lock(o);
 try{
 const result=await provider.reconcile(payment(o));
 await save(id,{state:result.state,refunded_amount:result.refundedAmount,provider_busy:false,last_error:null});
 if(result.state==='approved')await unlockJob(owner,o.job_id);
 if(result.state==='refunded')await revokeJob(owner,o.job_id);
 return {...result,jobId:o.job_id,mode:'kakaopay-test',chargedLive:false};
 }catch{await save(id,{provider_busy:false,last_error:'RECONCILIATION_FAILED'});throw Error('PAYMENT_RECONCILIATION_REQUIRED');}
}
export async function approveTestPayment(owner:string,id:string,token:string){
 const provider=kakaoPayTest(),o=await get(id,owner);
 if(o.state==='approved'){await unlockJob(owner,o.job_id);return {state:o.state,jobId:o.job_id};}
 if(!o.provider_tid||o.state!=='pending'||o.last_error)throw Error('PAYMENT_RECONCILIATION_REQUIRED');await lock(o);
 try{await provider.approve(payment(o),token);await save(id,{state:'approved',provider_busy:false,last_error:null});await unlockJob(owner,o.job_id);return {state:'approved',jobId:o.job_id};}
 catch{await save(id,{last_error:'APPROVAL_OUTCOME_UNCERTAIN',provider_busy:false});throw Error('PAYMENT_RECONCILIATION_REQUIRED');}
}
export async function cancelTestPayment(owner:string,id:string,amount:number){
 const provider=kakaoPayTest(),o=await get(id,owner);
 if(!o.provider_tid||!['approved','partially_refunded'].includes(o.state)||o.last_error)throw Error('ORDER_NOT_REFUNDABLE');
 if(!Number.isInteger(amount)||amount<=0||amount>o.amount-o.refunded_amount)throw Error('INVALID_REFUND_AMOUNT');await lock(o);
 try{const result=await provider.cancel(payment(o),amount,0);await save(id,{state:result.state,refunded_amount:result.refundedAmount,provider_busy:false,last_error:null});if(result.state==='refunded')await revokeJob(owner,o.job_id);return {...result,mode:'kakaopay-test',chargedLive:false};}
 catch{await save(id,{last_error:'REFUND_OUTCOME_UNCERTAIN',provider_busy:false});throw Error('PAYMENT_RECONCILIATION_REQUIRED');}
}
