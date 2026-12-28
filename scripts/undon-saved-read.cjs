'use strict';
const crypto=require('node:crypto'),zlib=require('node:zlib'),assert=require('node:assert/strict');
(async()=>{
 assert.equal(process.env.VERCEL_ENV,'preview');
 const base=process.env.NEXT_PUBLIC_SUPABASE_URL;assert.equal(new URL(base).hostname,'xuqrvexzoykusyswdroj.supabase.co');
 const auth=process.env.SUPABASE_SERVICE_ROLE_KEY;assert(auth&&process.env.OPENAI_API_KEY);
 const key=crypto.createHmac('sha256',process.env.OPENAI_API_KEY).update('undon/report-envelope/2026-11-23').digest();
 const query=new URL(base+'/rest/v1/undon_orders');for(const [k,v] of Object.entries({select:'owner_id,job_id,amount,approved_at,supplied_at',mode:'eq.live',product:'eq.year',state:'eq.approved',order:'approved_at.desc',limit:'1'}))query.searchParams.set(k,v);
 const ordersResponse=await fetch(query,{headers:{apikey:auth,Authorization:'Bearer '+auth},signal:AbortSignal.timeout(20000)});assert(ordersResponse.ok);const orders=await ordersResponse.json();assert.equal(orders.length,1);const order=orders[0];assert(order.approved_at.startsWith('2026-12-27'));assert.equal(order.amount,19900);
 const owner='account:'+order.owner_id,prefix=crypto.createHmac('sha256',key).update('job:'+owner+':path').digest('base64url'),objectPath=prefix+'/'+order.job_id+'.json';
 console.log('READONLY_TARGET',JSON.stringify({approvedAt:order.approved_at,amount:order.amount,job:order.job_id}));
 const out={};
 const stripKeys=new Set(['brain','conversation','conversationSubject','evidence','generation','performance','diagnostic','diagnostics','recovery','sealed','access','grant','request','requestKey','customerName','customerBirth','birth','input','inputKey','sourceInput','stateSnapshot']);
 function safe(v,depth=0){if(depth>20)return '[omitted-depth]';if(Array.isArray(v))return v.map(x=>safe(x,depth+1));if(v&&typeof v==='object'){return Object.fromEntries(Object.entries(v).filter(([k])=>!stripKeys.has(k)&&!/token|secret|password|email|phone|owner|iv|apiKey/i.test(k)).map(([k,x])=>[k,safe(x,depth+1)]));}return v;}
 for(const suffix of ['','.paid']){
 const url=base+'/storage/v1/object/authenticated/undon-preview-live-v17/'+objectPath+suffix;
 const r=await fetch(url,{headers:{apikey:auth,Authorization:'Bearer '+auth},signal:AbortSignal.timeout(20000)});assert(r.ok,'existing storage object '+r.status);
 const raw=await r.text(),x=JSON.parse(raw);assert([1,2].includes(x.version));
 const c=crypto.createDecipheriv('aes-256-gcm',key,Buffer.from(x.iv,'base64url'));c.setAAD(Buffer.from(x.version===2?owner+':gzip-v2':owner));c.setAuthTag(Buffer.from(x.tag,'base64url'));const bytes=Buffer.concat([c.update(Buffer.from(x.data,'base64url')),c.final()]);const data=JSON.parse((x.version===2?zlib.gunzipSync(bytes,{maxOutputLength:64000000}):bytes).toString('utf8'));assert.equal(data.owner,owner);
 out[suffix||'free']={storageSha256:crypto.createHash('sha256').update(raw).digest('hex'),keys:Object.keys(data.report),saved:safe(data.report)};
 }
 const payload=zlib.gzipSync(JSON.stringify(out)).toString('base64');console.log('UNDON_SAVED_READONLY_BEGIN',payload.length);for(let i=0;i<payload.length;i+=5000)console.log('UNDON_SAVED_READONLY_CHUNK',String(i).padStart(6,'0'),payload.slice(i,i+5000));console.log('UNDON_SAVED_READONLY_END');
 console.log('READONLY_INSPECTION_COMPLETE_NO_DEPLOYMENT_NO_MODEL_OR_PAYMENT_CALLS');process.exitCode=1;
})().catch(e=>{console.error('READONLY_INSPECTION_ERROR',e.message);process.exitCode=1;});
