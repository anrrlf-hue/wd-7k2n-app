import assert from 'node:assert/strict';
process.env.VERCEL_ENV='preview';process.env.OPENAI_API_KEY='synthetic-envelope-key';process.env.NEXT_PUBLIC_SUPABASE_URL='https://storage.synthetic.invalid';process.env.SUPABASE_SERVICE_ROLE_KEY='synthetic-service-key';
const objects=new Map(),orders=new Map();let providerCalls=0;
globalThis.fetch=async(input,init={})=>{
 const u=new URL(typeof input==='string'?input:input.url),method=init.method||'GET';
 if(u.hostname!=='storage.synthetic.invalid'){providerCalls++;throw Error('Unexpected network destination');}
 const pathname=decodeURIComponent(u.pathname),body=typeof init.body==='string'?init.body:await new Response(init.body).text();
 if(pathname.startsWith('/rest/v1/undon_deletion_requests'))return Response.json(null);
 if(pathname.startsWith('/storage/v1/bucket/'))return Response.json({id:'undon-preview-live-v17',public:false});
 if(pathname.startsWith('/rest/v1/undon_orders')){const o=JSON.parse(body);orders.set(o.owner_id+o.job_id+o.mode,o);return new Response(null,{status:201});}
 const prefix='/storage/v1/object/';if(!pathname.startsWith(prefix))throw Error('Unhandled mock path '+pathname);
 let key=pathname.slice(prefix.length).replace(/^authenticated\//,'');
 if(key.startsWith('list/')){const x=JSON.parse(body),start=x.prefix+'/',names=[...objects.keys()].filter(k=>k.startsWith(key.slice(5)+'/'+start)).map(k=>({name:k.split('/').at(-1)})).sort((a,b)=>a.name.localeCompare(b.name));return Response.json(names.slice(x.offset||0,(x.offset||0)+(x.limit||100)));}
 if(method==='DELETE'){for(const p of JSON.parse(body).prefixes)objects.delete(key+'/'+p);return Response.json([]);}
 if(method==='GET')return objects.has(key)?new Response(objects.get(key),{headers:{'Content-Type':'application/json'}}):Response.json({message:'not found'},{status:404});
 if(method==='POST'||method==='PUT'){const headers=new Headers(init.headers);if(objects.has(key)&&headers.get('x-upsert')!=='true')return Response.json({message:'exists'},{status:409});objects.set(key,body);return Response.json({Key:key});}
 throw Error('Unhandled mock method');
};
const {products}=await import('../src/lib/r37/catalog.ts');
const {sealReport,openArtifact,sealArtifact}=await import('../src/lib/r37/report-access.ts');
const {importLegacyReading,jobSnapshot,listAccountJobs,startJob}=await import('../src/lib/r37/live-job.ts');
const {inputKey}=await import('../src/lib/r37/service.ts');
const {testOrder}=await import('../src/lib/commerce/test-order.ts');
const guest='00000000-0000-4000-8000-000000000001',owner='account:00000000-0000-4000-8000-000000000002',other='account:00000000-0000-4000-8000-000000000003';
let paid=0;
for(const product of Object.keys(products)){
 const request={product,question:'synthetic',targetDate:'2026-11-27'};
 const paragraphs=['미리보기 합성 원고입니다. '.repeat(100),'유료 본편에만 있는 합성 원고입니다. '.repeat(100)];
 const report={id:'synthetic-'+product,edition:'luna-brain-v20-flow',product,createdAt:new Date().toISOString(),inputKey:inputKey(request),evidence:{private:true},brain:{trace:[{private:true}]},rawManuscript:paragraphs.join('\n\n'),manuscript:{title:'합성 시험',paragraphs,headings:[{title:'뒤의 이야기',beforeParagraph:1}],previewEnd:1},model:'synthetic-NOT-LUNA',usage:{calls:0,retries:0,inputTokens:0,outputTokens:0,cachedInputTokens:0,elapsedMs:0,costUSD:0},sourceSHA:null,quality:'INDEPENDENT_REVIEW_REQUIRED'};
 const sealed=sealReport(report,guest),first=await importLegacyReading(owner,guest,sealed),again=await importLegacyReading(owner,guest,sealed);
 assert.equal(first.id,again.id);const locked=await jobSnapshot(owner,first.id);
 const reused=await startJob(owner,request,[],Date.now());assert.equal(reused.coalesced,true);assert.equal(reused.id,first.id);await reused.work;
 await assert.rejects(()=>jobSnapshot(other,first.id));
 if(!['today','tomorrow'].includes(product)){
  paid++;assert.ok(locked.text.length<report.rawManuscript.length);assert.equal(locked.unlocked,false);
  const objectKey=[...objects.keys()].find(k=>k.endsWith('/'+first.id+'.json')),savedJob=objects.get(objectKey),job=openArtifact(JSON.parse(savedJob),owner);
  const priorOrders=orders.size;
  for(const state of ['running','failed']){objects.set(objectKey,JSON.stringify(sealArtifact({...job,state,report:undefined},owner)));await assert.rejects(()=>testOrder(owner,first.id),/READING_NOT_COMPLETE/);assert.equal(orders.size,priorOrders);}
  objects.set(objectKey,savedJob);
  const full=await testOrder(owner,first.id);assert.equal(full.text,report.rawManuscript);assert.equal(full.receipt.report.brain,undefined);assert.equal(full.receipt.report.evidence,undefined);
  assert.equal((await testOrder(owner,first.id)).text,full.text);
 }else assert.equal(locked.text,report.rawManuscript);
}
assert.equal(paid,18);assert.equal((await listAccountJobs(owner)).length,20);assert.equal(orders.size,18);assert.equal(providerCalls,0);
console.log('ACCOUNT_LIBRARY_MOCK_PASS: 18 paid + 2 free, same manuscript, owner isolation, idempotent import/unlock, distinct zero-charge test orders, private trace stripped, 0 model/payment calls. Storage is an in-memory test double, not a deployed OAuth/storage end-to-end test.');
