import assert from 'node:assert/strict';
process.env.VERCEL_ENV='preview';process.env.OPENAI_API_KEY='synthetic-envelope';process.env.NEXT_PUBLIC_SUPABASE_URL='https://storage.synthetic.invalid';process.env.SUPABASE_SERVICE_ROLE_KEY='synthetic';process.env.KAKAOPAY_TEST_ENABLED='true';process.env.KAKAOPAY_TEST_SECRET_KEY='synthetic';
const owner='account:00000000-0000-4000-8000-000000000001',job='a'.repeat(43),id='00000000-0000-4000-8000-000000000002';let row=null,approvalCalls=0,readyCalls=0,refund=0,failApproval=false;const objects=new Map();
const {sealArtifact,ownerJobKey}=await import('../src/lib/r37/report-access.ts');
const key='undon-preview-live-v17/'+ownerJobKey(owner,'path')+'/'+job+'.json';objects.set(key,JSON.stringify(sealArtifact({id:job,product:'life',state:'complete',report:{id:'synthetic-complete'}},owner)));
globalThis.fetch=async(input,init={})=>{const u=new URL(typeof input==='string'?input:input.url),method=init.method||'GET',b=init.body?JSON.parse(typeof init.body==='string'?init.body:await new Response(init.body).text()):{};
 if(u.hostname==='open-api.kakaopay.com'){
  assert.equal(b.cid,'TC0ONETIME');const action=u.pathname.split('/').at(-1);
  if(action==='ready'){readyCalls++;return Response.json({tid:'test-tid',next_redirect_pc_url:'https://online-pay.kakao.com/test'});}
  if(action==='approve'){approvalCalls++;if(failApproval)throw Error('synthetic network interruption');}
  if(action==='cancel')refund+=b.cancel_amount;
  return Response.json({cid:'TC0ONETIME',tid:'test-tid',partner_order_id:id,partner_user_id:owner.slice(8),amount:{total:34900},status:refund===34900?'CANCEL_PAYMENT':refund?'PART_CANCEL_PAYMENT':'SUCCESS_PAYMENT',canceled_amount:{total:refund}});
 }
 assert.equal(u.hostname,'storage.synthetic.invalid');const p=decodeURIComponent(u.pathname);
 if(p.startsWith('/rest/v1/undon_deletion_requests'))return Response.json(null);
 if(p.startsWith('/rest/v1/undon_price_drafts'))return Response.json(null);
 if(p.startsWith('/rest/v1/undon_orders')){
  if(method==='POST'){row??={...b,id,provider_tid:null,provider_busy:false,last_error:null,redirect_url:null,refunded_amount:0};return new Response(null,{status:201});}
  const matched=row&&[...u.searchParams].every(([k,v])=>k==='select'||!v.startsWith('eq.')||String(row[k])===v.slice(3));
  if(method==='PATCH'){if(matched)Object.assign(row,b);return u.searchParams.has('select')?Response.json(matched?{id}:null):new Response(null,{status:204});}
  return matched?Response.json({...row}):Response.json({message:'not found'},{status:404});
 }
 if(p.startsWith('/storage/v1/bucket/'))return Response.json({id:'undon-preview-live-v17',public:false});
 const k=p.replace('/storage/v1/object/','').replace(/^authenticated\//,'');
 if(method==='DELETE'){for(const prefix of b.prefixes)objects.delete(k+'/'+prefix);return Response.json([]);}
 if(method==='GET')return objects.has(k)?new Response(objects.get(k)):Response.json({message:'not found'},{status:404});
 objects.set(k,JSON.stringify(b));return Response.json({Key:k});
};
const {readyTestPayment,approveTestPayment,reconcileTestPayment,cancelTestPayment,safePaymentRedirect}=await import('../src/lib/commerce/payment-orders.ts');
assert.throws(()=>safePaymentRedirect('https://kakao.com.evil.invalid/pay'));
assert.throws(()=>safePaymentRedirect('http://kakao.com/pay'));
const first=await readyTestPayment(owner,job,'https://preview.invalid');assert.equal(first.id,id);await readyTestPayment(owner,job,'https://preview.invalid');assert.equal(readyCalls,1);
await assert.rejects(()=>approveTestPayment('account:other',id,'token'),/ACCESS_DENIED/);
await approveTestPayment(owner,id,'token');await approveTestPayment(owner,id,'token');assert.equal(approvalCalls,1);assert.equal(row.state,'approved');assert.ok(objects.has(key+'.grant'));
await cancelTestPayment(owner,id,1000);assert.equal(row.state,'partially_refunded');assert.ok(objects.has(key+'.grant'));await assert.rejects(()=>cancelTestPayment(owner,id,34900),/INVALID_REFUND/);await cancelTestPayment(owner,id,33900);assert.equal(row.state,'refunded');assert.equal(objects.has(key+'.grant'),false);
row.state='pending';row.last_error=null;refund=0;failApproval=true;await assert.rejects(()=>approveTestPayment(owner,id,'token'),/RECONCILIATION/);const attempts=approvalCalls;await assert.rejects(()=>approveTestPayment(owner,id,'token'),/RECONCILIATION/);assert.equal(approvalCalls,attempts);failApproval=false;await reconcileTestPayment(owner,id);assert.equal(row.state,'approved');
row.provider_busy=true;await assert.rejects(()=>reconcileTestPayment(owner,id),/IN_PROGRESS/);row.provider_busy=false;
process.env.VERCEL_ENV='production';await assert.rejects(()=>readyTestPayment(owner,job,'https://production.invalid'),/NOT_ENABLED/);
console.log('PAYMENT_ORDERS_MOCK_PASS: ready/approve idempotency, owner isolation, amount verification, partial/full refund, uncertain approval blocked until reconciliation, concurrent-operation lock, Production disabled. All provider responses synthetic; actual provider calls 0.');
