import {createHash,timingSafeEqual} from 'node:crypto';
import sources from '@/lib/r37/brain/knowledge-sources.json';
export const runtime='nodejs';export const maxDuration=120;
function authorized(req:Request){const hash=process.env.LUNA_ADMIN_HASH,expiry=Date.parse(process.env.LUNA_ADMIN_EXPIRES??'');if(process.env.VERCEL_ENV!=='preview'||!hash||!Number.isFinite(expiry)||Date.now()>expiry)return false;const actual=createHash('sha256').update(req.headers.get('x-undon-admin')??'').digest('hex');return hash.length===actual.length&&timingSafeEqual(Buffer.from(hash),Buffer.from(actual));}
export async function POST(req:Request){
 if(!authorized(req))return new Response(null,{status:404});
 const key=process.env.OPENAI_API_KEY;if(!key)return Response.json({error:'NOT_CONFIGURED'},{status:503});
 const headers={Authorization:'Bearer '+key};
 const call=async(endpoint:string,body?:unknown)=>{const r=await fetch('https://api.openai.com/v1/'+endpoint,{method:body?'POST':'GET',headers:{...headers,'Content-Type':'application/json'},...body?{body:JSON.stringify(body)}:{}});if(!r.ok)throw Error('KNOWLEDGE_API_'+r.status);return r.json();};
 try{
  const body=await req.json();
  if(body.action==='status'&&/^vs_[a-zA-Z0-9]+$/.test(body.id))return Response.json(await call('vector_stores/'+body.id));
  if(body.action!=='setup')return Response.json({error:'INVALID_ACTION'},{status:400});
  const name='undon-public-references-20261125';const existing=await call('vector_stores?limit=100');let store=existing.data?.find((x:{name:string})=>x.name===name);
  if(!store)store=await call('vector_stores',{name,expires_after:{anchor:'last_active_at',days:7},metadata:{purpose:'public historical reference only; no customer files'}});
  const prior=await call('vector_stores/'+store.id+'/files?limit=100');
  const uploaded=[];
  for(const source of sources){
   if(prior.data?.some((x:{attributes?:{source_id?:string}})=>x.attributes?.source_id===source.id))continue;
   const form=new FormData();form.set('purpose','assistants');form.set('file',new Blob([source.title+'\nSource: '+source.url+'\nLicense: '+source.license+'\nHistorical interpretation reference, not verified personal events or medical evidence.\n\n'+source.text],{type:'text/plain'}),source.id+'.txt');
   const r=await fetch('https://api.openai.com/v1/files',{method:'POST',headers,body:form});if(!r.ok)throw Error('FILE_UPLOAD_'+r.status);const f=await r.json();
   uploaded.push(await call('vector_stores/'+store.id+'/files',{file_id:f.id,attributes:{source_id:source.id,url:source.url,sha256:source.sha256}}));
  }
  return Response.json({store,uploaded,sources:sources.map(({text,...meta})=>meta),note:'Index readiness must be checked before use. No customer data uploaded; expires seven days after last active.'});
 }catch(e){return Response.json({error:(e as Error).message},{status:503});}
}
