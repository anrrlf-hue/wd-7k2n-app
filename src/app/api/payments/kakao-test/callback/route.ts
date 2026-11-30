import {z} from 'zod';
import {accountSession,previewOnly} from '@/lib/commerce/session';
import {approveTestPayment,reconcileTestPayment} from '@/lib/commerce/payment-orders';
export async function GET(request:Request){try{
 previewOnly();const {owner}=await accountSession(),q=new URL(request.url).searchParams;
 const id=z.string().uuid().parse(q.get('order')),result=z.enum(['approve','cancel','fail']).parse(q.get('result'));
 // Provider identity/amount and server-owned order are verified; callback text never grants access.
 if(result==='approve')await approveTestPayment(owner,id,z.string().min(1).max(512).parse(q.get('pg_token')));
 else await reconcileTestPayment(owner,id);
 return Response.redirect(new URL('/account',request.url),303);
}catch{return Response.json({error:'PAYMENT_TEST_NOT_COMPLETED',next:'/account',message:'계정 보관함에서 확인해 주세요. 승인 요청은 자동 반복하지 않습니다.'},{status:409,headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});}}
