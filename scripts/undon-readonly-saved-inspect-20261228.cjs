'use strict';
const crypto=require('node:crypto'),zlib=require('node:zlib'),assert=require('node:assert/strict');
(async()=>{
 assert.equal(process.env.VERCEL_ENV,'preview');
 const [owner,objectPath]=process.argv.slice(2);assert(/^account:[a-f0-9-]{36}$/.test(owner));assert(/^[A-Za-z0-9_-]{43}\/[A-Za-z0-9_-]{43}\.json$/.test(objectPath));
 const base=process.env.NEXT_PUBLIC_SUPABASE_URL;assert.equal(new URL(base).hostname,'xuqrvexzoykusyswdroj.supabase.co');
 const auth=process.env.SUPABASE_SERVICE_ROLE_KEY;assert(auth&&process.env.OPENAI_API_KEY);
 const key=crypto.createHmac('sha256',process.env.OPENAI_API_KEY).update('undon/report-envelope/2026-11-23').digest();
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
