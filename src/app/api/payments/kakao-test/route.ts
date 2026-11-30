import {z} from 'zod';
import {accountSession,previewOnly,sameOrigin} from '@/lib/commerce/session';
import {readyTestPayment,reconcileTestPayment} from '@/lib/commerce/payment-orders';
import {readBody} from '@/lib/r37/request-body';
export async function POST(request:Request){try{
 previewOnly();sameOrigin(request);const {owner}=await accountSession();
 const x=z.discriminatedUnion('action',[z.object({action:z.literal('ready'),jobId:z.string().regex(/^[A-Za-z0-9_-]{43}$/)}).strict(),z.object({action:z.literal('reconcile'),orderId:z.string().uuid()}).strict()]).parse(JSON.parse(await readBody(request,1000)));
 const result=x.action==='ready'?await readyTestPayment(owner,x.jobId,new URL(request.url).origin):await reconcileTestPayment(owner,x.orderId);
 return Response.json(result,{headers:{'Cache-Control':'private, no-store'}});
}catch(e){return Response.json({error:(e as Error).message},{status:409,headers:{'Cache-Control':'private, no-store'}});}}
