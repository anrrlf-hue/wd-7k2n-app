const {randomUUID}=require('node:crypto');
const id=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
module.exports=async function(req,res){
 res.setHeader('Cache-Control','private, no-store');
 const send=(status,data)=>res.status(status).json(data);
 try{
 if(process.env.VERCEL_ENV!=='preview')return send(403,{error:'PREVIEW_ONLY'});
 const host=process.env.VERCEL_URL;
 if(!host||req.headers.host!==host)return send(403,{error:'PREVIEW_ONLY'});
 const url=new URL(process.env.NEXT_PUBLIC_SUPABASE_URL||'https://invalid.invalid');
 if(url.hostname!=='xuqrvexzoykusyswdroj.supabase.co'||url.protocol!=='https:')return send(503,{error:'PREVIEW_DATABASE_REQUIRED'});
 const key=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!key)return send(503,{error:'REFUND_STORAGE_ERROR'});
 if(!['GET','POST'].includes(req.method))return send(405,{error:'INVALID_ACTION'});
 if(req.method==='POST'&&req.headers.origin!=='https://'+host)return send(403,{error:'ORIGIN_DENIED'});
 let actor=(req.headers.cookie||'').match(/(?:^|;\s*)undon_refund_qa=([0-9a-f-]{36})(?:;|$)/i)?.[1];
 if(!id.test(actor||'')){if(req.method!=='GET')return send(403,{error:'QA_SESSION_REQUIRED'});actor=randomUUID();res.setHeader('Set-Cookie','undon_refund_qa='+actor+'; Path=/; HttpOnly; SameSite=Strict; Secure; Max-Age=86400');}
 const input=req.method==='POST'?(typeof req.body==='string'?JSON.parse(req.body):req.body):{};
 if(!input||typeof input!=='object'||Array.isArray(input)||JSON.stringify(input).length>8192)return send(400,{error:'INVALID_REQUEST'});
 const action=req.method==='GET'?'list':String(input.action||'');
 if(!['list','create','request','decide','read'].includes(action))return send(400,{error:'INVALID_ACTION'});
 const role=input.role==='admin'?'fixture_admin':'fixture_customer',payload={};
 if(['request','decide','read'].includes(action)){if(!id.test(input.case_id||''))return send(400,{error:'INVALID_CASE'});payload.case_id=input.case_id;}
 if(action==='request'){
 if(!Number.isSafeInteger(input.amount)||input.amount<=0||typeof input.reason!=='string'||!input.reason.trim()||input.reason.length>1000)return send(400,{error:'INVALID_REQUEST'});
 Object.assign(payload,{amount:input.amount,reason:input.reason});}
 if(action==='decide'){
 if(!id.test(input.request_id||'')||!['approve','reject'].includes(input.decision)||typeof input.note!=='string'||!input.note.trim()||input.note.length>1000||input.decision==='approve'&&(!Number.isSafeInteger(input.amount)||input.amount<=0))return send(400,{error:'INVALID_DECISION'});
 Object.assign(payload,{request_id:input.request_id,decision:input.decision,amount:input.decision==='approve'?input.amount:0,note:input.note});}
 const r=await fetch(new URL('/rest/v1/rpc/undon_refund_preview_action',url),{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({p_actor:actor,p_role:role,p_action:action,p_payload:payload})});
 const data=await r.json();if(!r.ok){const known=['ROLE_DENIED','CASE_ACCESS_DENIED','INVALID_REFUND_AMOUNT','PENDING_REQUEST_EXISTS','REQUEST_NOT_PENDING','ALREADY_REFUNDED','FIXTURE_LIMIT','REQUEST_LIMIT','INVALID_REASON','INVALID_DECISION'];const code=known.includes(data.message)?data.message:'REFUND_STORAGE_ERROR';return send(code.endsWith('DENIED')?403:code==='REFUND_STORAGE_ERROR'?503:409,{error:code});}
 return send(200,data);
 }catch{return send(503,{error:'REFUND_STORAGE_ERROR'});}
};