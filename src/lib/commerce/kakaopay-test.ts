/** Direct KakaoPay test transport. No live CID, credential or automatic retry path. */
export type PaymentOrder={id:string;ownerId:string;tid:string;amount:number};
export type ProviderOrder={cid:string;tid:string;partner_order_id:string;partner_user_id:string;status?:string;amount:{total:number};canceled_amount?:{total:number}};
export function verifyPayment(order:PaymentOrder,value:ProviderOrder){
 if(value.cid!=='TC0ONETIME'||value.tid!==order.tid||value.partner_order_id!==order.id||value.partner_user_id!==order.ownerId||value.amount?.total!==order.amount)throw Error('PAYMENT_VERIFICATION_FAILED');
 return value;
}
export function verifiedState(order:PaymentOrder,value:ProviderOrder){
 verifyPayment(order,value);
 if(value.status==='SUCCESS_PAYMENT')return {state:'approved',refundedAmount:0};
 if(value.status==='CANCEL_PAYMENT'||value.status==='PART_CANCEL_PAYMENT'){
  const refunded=value.canceled_amount?.total;if(typeof refunded!=='number'||!Number.isInteger(refunded)||refunded<0||refunded>order.amount)throw Error('REFUND_VERIFICATION_FAILED');
  if(value.status==='CANCEL_PAYMENT'&&refunded!==order.amount||value.status==='PART_CANCEL_PAYMENT'&&(refunded===0||refunded===order.amount))throw Error('REFUND_VERIFICATION_FAILED');
  return {state:refunded===order.amount?'refunded':'partially_refunded',refundedAmount:refunded};
 }
 if(value.status==='QUIT_PAYMENT')return {state:'cancelled',refundedAmount:0};
 if(value.status==='FAIL_PAYMENT'||value.status==='FAIL_AUTH_PASSWORD')return {state:'failed',refundedAmount:0};
 return {state:'pending',refundedAmount:0};
}
export function kakaoPayTest(transport:typeof fetch=fetch){
 if(process.env.VERCEL_ENV!=='preview'||process.env.KAKAOPAY_TEST_ENABLED!=='true')throw Error('PAYMENT_TEST_NOT_ENABLED');
 const secret=process.env.KAKAOPAY_TEST_SECRET_KEY;if(!secret)throw Error('PAYMENT_TEST_NOT_CONFIGURED');
 async function call(action:'ready'|'approve'|'order'|'cancel',input:Record<string,unknown>){
  const r=await transport('https://open-api.kakaopay.com/online/v1/payment/'+action,{method:'POST',headers:{Authorization:'SECRET_KEY '+secret,'Content-Type':'application/json'},body:JSON.stringify({...input,cid:'TC0ONETIME'}),signal:AbortSignal.timeout(20000)});
  if(!r.ok)throw Error('PAYMENT_PROVIDER_'+r.status);return r.json();
 }
 return {
  ready:(input:{partner_order_id:string;partner_user_id:string;item_name:string;total_amount:number;tax_free_amount:number;approval_url:string;cancel_url:string;fail_url:string})=>call('ready',{...input,quantity:1}),
  approve:(order:PaymentOrder,pg_token:string)=>call('approve',{tid:order.tid,partner_order_id:order.id,partner_user_id:order.ownerId,pg_token}).then(x=>verifyPayment(order,x)),
  reconcile:(order:PaymentOrder)=>call('order',{tid:order.tid}).then(x=>verifiedState(order,x)),
  cancel:async(order:PaymentOrder,amount:number,taxFree:number)=>{
   if(!Number.isInteger(amount)||amount<=0||amount>order.amount||!Number.isInteger(taxFree)||taxFree<0||taxFree>amount)throw Error('INVALID_REFUND_AMOUNT');
   await call('cancel',{tid:order.tid,cancel_amount:amount,cancel_tax_free_amount:taxFree});
   return call('order',{tid:order.tid}).then(x=>verifiedState(order,x));
  }
 };
}
