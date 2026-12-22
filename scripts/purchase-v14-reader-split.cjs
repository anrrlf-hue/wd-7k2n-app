'use strict';
const fs=require('node:fs'),cp=require('node:child_process'),assert=require('node:assert/strict'),vm=require('node:vm'),crypto=require('node:crypto');
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('V14_ANCHOR '+a.slice(0,100));return s.replace(a,()=>b)};
const patch=(f,fn)=>fs.writeFileSync(f,fn(fs.readFileSync(f,'utf8')));
const preserved=['src/lib/r37/c36-engine/v11-final/products/c36-signature-stories.json','src/lib/r37/calculation/precise-calendar.ts','src/lib/r37/service.ts','public/undon-v2/undon-destiny-book.webp'];
const dig=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'),hashes=preserved.map(dig);
const js='public/undon-v2/app.js';
patch(js,s=>{
 s=once(s,"const checkpointHref=(item,id)=>'/explore/free?item='+encodeURIComponent(item)+'&job='+encodeURIComponent(id);","const checkpointHref=(item,id,part='free')=>'/explore/free?item='+encodeURIComponent(item)+'&job='+encodeURIComponent(id)+'&part='+part;");
 s=once(s,"job:section==='free'&&checkpointId(url.searchParams.get('job'))?url.searchParams.get('job'):null}","job:section==='free'&&checkpointId(url.searchParams.get('job'))?url.searchParams.get('job'):null,part:url.searchParams.get('part')==='paid'?'paid':'free'}");
 s=once(s,"if(record){activeRecord=record;activeReport=safePreview(record.report);","if(record&&wanted==='free'&&checkpointId(record.access?.jobId)){screen.job=record.access.jobId;screen.part='free';void openCheckpoint();return;}\n if(record){activeRecord=record;activeReport=safePreview(record.report);");
 const start=s.indexOf('async function openCheckpoint(){'),end=s.indexOf('\nfunction bridgeReady()',start);if(start<0||end<0)throw Error('V14_CHECKPOINT');
 const replacement=[
 "async function openCheckpoint(){",
 " const route=screen;stopPaidWait();paidLive=null;paidRecovery=null;liveTask=null;",
 " activeRecord=null;activeReport=null;full=false;liveSnapshot=null;visualState=null;visualTicket++;freeChapterKey='';",
 " checkpointLoading=route;render();",
 " try{",
 "  const snapshot=await jsonFetch('/api/shop/live?id='+encodeURIComponent(route.job),{cache:'no-store'});",
 "  if(screen!==route)return;",
 "  if(snapshot.id!==route.job||!launchAvailable(snapshot.product))throw Error('READING_ACCESS_DENIED');",
 "  route.item=snapshot.product;liveSnapshot=snapshot;",
 "  if(snapshot.receipt){",
 "   const receipt=snapshot.receipt,old=records().find(entry=>entry.report.id===receipt.report?.id);",
 "   const job=liveJobs()[snapshot.product];const context=job&&liveId(job.key)===snapshot.id?job:{key:snapshot.id,product:snapshot.product,name:snapshot.customerName,guest:snapshot.guestReading};",
 "   if(!receipt.report?.id||receipt.report.product!==snapshot.product&&!products[snapshot.product]?.daily)throw Error('SERVER_RESPONSE_ERROR');",
 "   const chapters=Array.isArray(snapshot.freeChapters)&&snapshot.freeChapters.length?snapshot.freeChapters:old?.freeChapters;",
 "   const record=saveRecord({...old,report:safePreview(receipt.report),requestKey:old?.requestKey||context.key,unlocked:!!snapshot.unlocked&&!snapshot.refundRevoked,access:{...receipt.access,jobId:snapshot.id},customerName:context.name||old?.customerName||'',guest:snapshot.guestReading===true,refundRevoked:!!snapshot.refundRevoked,...chapters?.length?{freeChapters:chapters}:{}});",
 "   activeRecord=record;activeReport=record.report;full=false;",
 "   if(route.part==='paid'&&!snapshot.refundRevoked&&(snapshot.paymentApproved||snapshot.unlocked)){screen.name='reader';screen.id=record.report.id;history.replaceState({},'',flowHref('reader',record));await openSaved(record);return;}",
 "   if(products[snapshot.product]?.daily){activeReport=receipt.report;full=true;screen.name='reader';screen.id=record.report.id;history.replaceState({},'',flowHref('reader',record));render();restorePosition();return;}",
 "   history.replaceState({},'',checkpointHref(snapshot.product,snapshot.id));render();void loadVisuals(record,false);return;",
 "  }",
 "  if(!window.undonAccount?.signedIn)rememberGuestCheckpoint(snapshot,snapshot.product);",
 "  if(!snapshot.freeChapters?.length)err=snapshot.state==='failed'?'풀이가 중단되어 읽을 수 있는 장이 없습니다.':'아직 저장된 장이 없습니다. 잠시 후 다시 확인해 주세요.';",
 " }catch(e){if(screen===route)err=liveMessage(e);}",
 " finally{if(checkpointLoading===route)checkpointLoading=null;if(screen===route)render();}",
 "}"
 ].join('\n');
 s=s.slice(0,start)+replacement+s.slice(end);
 s=once(s,"function shortReading(){return activeReport?.previewKind==='short-v1'||activeRecord?.report?.previewKind==='short-v1'||liveSnapshot?.previewKind==='short-v1';}","function shortReading(){if(activeRecord?.freeChapters?.length||liveSnapshot?.freeChapters?.length)return false;return activeReport?.previewKind==='short-v1'||activeRecord?.report?.previewKind==='short-v1'||liveSnapshot?.previewKind==='short-v1';}");
 s=once(s,"const ready=webReview?!!activeRecord?.demo:!!activeRecord?.access?.sealed&&!busy;","if(!webReview&&(liveSnapshot?.paymentApproved&&!liveSnapshot?.refundRevoked||activeRecord?.unlocked)){const job=activeRecord?.access?.jobId||liveSnapshot?.id;return '<section class=\"ud2-free-end\"><p>첫 이야기를 모두 읽으셨습니다. 이미 열어 둔 본편은 별도로 확인할 수 있습니다.</p>'+link(checkpointHref(id,job,'paid'),'본편 이어읽기 →','ud2-btn primary')+link('/explore/my','내 풀이로 →','ud2-btn secondary')+'</section>';}\n const ready=webReview?!!activeRecord?.demo:!!activeRecord?.access?.sealed&&!busy;");
 s=once(s,"if(!r&&!s?.text)return busy?loading():flowMissing();","if(!r&&!s?.text&&!s?.freeChapters?.length)return busy?loading():flowMissing();");
 s=once(s,"if(!finished&&screen.job)return","if(!finished&&screen.job)return");
 const a=s.indexOf('function accountShelfItem(r){'),b=s.indexOf('\nfunction shelf(){',a);if(a<0||b<0)throw Error('V14_SHELF');
 const item="function accountShelfItem(r){const p=products[r.product],d=new Date(r.createdAt||0),date=Number.isFinite(d.valueOf())?d.toLocaleDateString('ko-KR'):'';const status=r.unlocked?'본편 보유':r.state==='complete'?'저장한 첫 이야기':r.state==='failed'?'저장된 장 확인':'풀이 진행 중';const href=launchAvailable(r.product)?checkpointHref(r.product,r.id):'/account#account-library';const paid=launchAvailable(r.product)&&(r.unlocked||r.paymentApproved)&&!products[r.product]?.daily;return '<article class=\"ud2-shelf-item\">'+(p?avatar(p.who):'')+'<div><small>'+enc(date)+'</small><h3>'+enc(p?.name||'저장한 풀이')+'</h3><span>'+enc(status)+'</span></div><div class=\"ud2-shelf-actions\"><a class=\"ud2-btn secondary\" href=\"'+enc(href)+'\" '+(launchAvailable(r.product)?'data-nav':'')+'>'+ (products[r.product]?.daily?'다시 읽기 →':'첫 이야기 다시 읽기 →')+'</a>'+(paid?'<small>'+ (r.unlocked?'본편 열람 가능':'본편 미완료 · 저장된 장 확인')+'</small>'+link(checkpointHref(r.product,r.id,'paid'),r.unlocked?'본편 이어읽기 →':'본편 저장된 장 읽기 →','ud2-btn secondary'):'')+'</div></article>';}";
 s=s.slice(0,a)+item+s.slice(b);
 s=once(s,"const p=products[r.report.product]||products.life,who=people[p.who];\n return '<article class=\"ud2-shelf-item\">'","const p=products[r.report.product]||products.life,who=people[p.who];\n if(checkpointId(r.access?.jobId)&&!r.guest)return accountShelfItem({id:r.access.jobId,product:r.report.product,createdAt:r.report.createdAt,state:'complete',unlocked:r.unlocked});\n return '<article class=\"ud2-shelf-item\">'");
 s=once(s,"if(snap.paymentApproved&&!snap.unlocked&&snap.state==='failed'&&activeRecord?.report.id===record.report.id)","if(snap.paymentApproved&&!snap.unlocked&&snap.state==='failed'&&activeRecord?.report.id===record.report.id&&screen.name!=='free')");
 s=once(s,"if(snap.paymentApproved&&!snap.unlocked&&snap.state==='running'&&activeRecord?.report.id===record.report.id&&readPageKind())","if(snap.paymentApproved&&!snap.unlocked&&snap.state==='running'&&activeRecord?.report.id===record.report.id&&screen.name==='reader')");
 s=once(s,"if(snap.unlocked&&snap.receipt&&snap.receipt.report.id===record.report.id&&activeRecord?.report.id===record.report.id){","if(snap.unlocked&&snap.receipt&&snap.receipt.report.id===record.report.id&&activeRecord?.report.id===record.report.id&&screen.name!=='free'){");
 s=once(s,"if(record.unlocked||full){screen.name='reader';history.replaceState({},'',flowHref('reader',record))}","if((record.unlocked||full)&&wanted!=='free'){screen.name='reader';history.replaceState({},'',flowHref('reader',record))}");
 s=once(s,"else if(record.unlocked&&record.access?.sealed&&record.access?.grant&&!full)","else if(record.unlocked&&record.access?.sealed&&record.access?.grant&&!full&&screen.name!=='free')");
 s=once(s,"function markPaidIssue(record,e,snapshot){if(!record?.report?.id)return;","function markPaidIssue(record,e,snapshot){if(screen.name==='free'&&screen.job&&screen.part==='free')return;if(!record?.report?.id)return;");
 s=once(s,"function onPaidProgress(record,snap){","function onPaidProgress(record,snap){\n if(screen.name==='free'&&screen.job&&screen.part==='free')return;");
 s=once(s,"<div class=\"ud2-read-top\"><span>'+enc(p.name)+'</span><div class=\"ud2-font-controls\">","<div class=\"ud2-read-top\">'+link('/explore/my','← 내 풀이','ud2-back')+link(checkpointHref(activeRecord.report.product,activeRecord.access.jobId),'첫 이야기 다시 읽기','ud2-back')+'<span>'+enc(p.name)+'</span><div class=\"ud2-font-controls\">");

 // A finished free daily or paid book can receive the same native review; do not offer a coupon for an already owned book.
 s=once(s,"${unlocked?'본편 보유':'첫 이야기'}","${p.daily?'무료 운세':unlocked?'본편 보유':'첫 이야기'}");
 s=once(s,"${guestSaveButton()||link('/explore/my','내 풀이로 →','ud2-btn secondary')}</div>`:''}</article></main>`;","${guestSaveButton()||link('/explore/my','내 풀이로 →','ud2-btn secondary')}${(webReview||activeRecord?.access?.jobId)?'<details class=\"ud2-after-reading-more\"><summary>후기 남기기</summary>'+socialProof(r.product,true,true)+'</details>':''}</div>`:''}</article></main>`;");
 // Hide only completed historical drafts from the shelf; never delete persisted account state.
 s=once(s,"function shelf(){","function visibleShelfDrafts(drafts,rows){return Object.fromEntries(Object.entries(drafts).filter(([id,entry])=>{const started=Number(entry?.draft?.createdAt)||0;return !started||!rows.some(r=>r.product===id&&r.state==='complete'&&new Date(r.createdAt).getTime()>=started)}))}\nfunction shelf(){");
 s=once(s,"const groups=groupedShelfReadings(server),drafts=member?read(sessionStorage,DRAFT,{}):{};","const groups=groupedShelfReadings(server),drafts=member?visibleShelfDrafts(read(sessionStorage,DRAFT,{}),server):{};");
 s=once(s,"function socialProof(id,writeReview=false){","function socialProof(id,writeReview=false,alreadyPurchased=false){");
 s=once(s,"reward=!products[id]?.daily;","reward=!products[id]?.daily&&!alreadyPurchased;");
 s=once(s,"+link('/explore/my','내 풀이로 →','ud2-btn secondary')+'</section>';}", "+link('/explore/my','내 풀이로 →','ud2-btn secondary')+'<details class=\"ud2-after-reading-more ud2-purchase-extras\"><summary>후기 · 다른 운세</summary>'+socialProof(id,true,true)+readingExtras(id)+'</details></section>';}");
 return s;
});
patch('src/app/api/account/readings/route.ts',s=>{
 const a=s.indexOf('export async function GET(');if(a<0)throw Error('V14_READINGS_API');
 return s.slice(0,a)+[
 "export async function GET(request:Request){try{",
 " previewOnly();const {owner,user,db}=await accountSession(),id=new URL(request.url).searchParams.get('id');",
 " if(id)return Response.json(await jobSnapshot(owner,id),{headers:{'Cache-Control':'private, no-store'}});",
 " const readings=await listAccountJobs(owner);",
 " const orders=await db.from('undon_orders').select('job_id,state,amount,refunded_amount').eq('owner_id',user.id);",
 " if(orders.error)throw Error('ACCOUNT_STORAGE_NOT_READY');",
 " const paid=new Set((orders.data||[]).filter(x=>x.state==='approved'&&Number(x.refunded_amount||0)<Number(x.amount||0)||x.state==='approved'&&Number(x.amount||0)===0).map(x=>x.job_id));",
 " // An earlier test grant may exist only in encrypted job storage, not in the commerce table. Reconcile each owned job, never expose the underlying snapshot.",
 " const checked: Array<(typeof readings)[number]&{paymentApproved:boolean}>=[];",
 " for(let i=0;i<readings.length;i+=4){checked.push(...await Promise.all(readings.slice(i,i+4).map(async r=>{if(r.unlocked)return {...r,paymentApproved:true};try{const snap=await jobSnapshot(owner,r.id);return {...r,paymentApproved:!snap.refundRevoked&&!!(('paymentApproved' in snap&&snap.paymentApproved===true)||snap.unlocked||paid.has(r.id))};}catch{return {...r,paymentApproved:paid.has(r.id)};}})));}",
 " return Response.json({readings:checked},{headers:{'Cache-Control':'private, no-store'}});",
 "}catch(e){return Response.json({error:(e as Error).message},{status:403,headers:{'Cache-Control':'no-store'}});}}"
 ].join('\n')+'\n';
});
patch('src/app/account/panel.tsx',s=>{
 const start=s.indexOf(' async function open('),end=s.indexOf(' async function importOld()',start);if(start<0||end<0)throw Error('V14_ACCOUNT_PANEL');
 s=s.slice(0,start)+" async function open(id:string){const r=items.find(x=>x.id===id);if(r)location.href='/explore/free?item='+encodeURIComponent(r.product)+'&job='+encodeURIComponent(id)+'&part=free';}\n"+s.slice(end);
 s=once(s,' · 읽던 곳부터 계속 →',' · 첫 이야기 다시 읽기 →');
 const names={life:'평생사주',year:'2027년 신년운세',love:'연애운',reunion:'이별·재회운',marriage:'결혼운',compatibility:'연인 궁합',spouse:'부부 궁합',wealth:'재물운',job:'취업·이직운',business:'사업·창업운',tarot:'타로',today:'오늘의 운세',tomorrow:'내일의 운세'};
 s=s.replace('type Entry=', 'const readingNames:Record<string,string>='+JSON.stringify(names)+';\ntype Entry=');
 s=once(s,'{x.product} · {new Date(x.createdAt).toLocaleDateString(\'ko-KR\')} · {x.state}',"{readingNames[x.product]||'저장한 풀이'} · {new Date(x.createdAt).toLocaleDateString('ko-KR')} · {x.unlocked?'본편 보유':x.state==='complete'?'저장 완료':x.state==='failed'?'저장된 장 확인':'진행 중'}");
 return s;
});

patch('src/proxy.ts',s=>{
 const a="if (path!=='/admin/overview' && (";
 const b="const adminPaths=new Set(['/admin/overview','/admin/reviews','/admin/refunds','/admin/support','/api/admin/reviews','/api/admin/refunds','/api/admin/support']);\n    if (!adminPaths.has(path) && (";
 return once(s,a,b);
});
// Use the verified single representative's existing overview allowlist only when a dedicated admin list has not been configured. Never widen an explicitly configured list.
patch('src/lib/commerce/admin.ts',s=>once(s,"(process.env.UNDON_ADMIN_USER_IDS??'').split(',').filter(Boolean)","(process.env.UNDON_ADMIN_USER_IDS??process.env.UNDON_OVERVIEW_ADMIN_IDS??'').split(',').map(x=>x.trim()).filter(Boolean)"));
// All newly reachable pages/APIs must continue to use their existing authenticated admin handlers.
for(const f of ['src/app/admin/reviews/page.tsx','src/app/api/admin/reviews/route.ts','src/app/admin/refunds/page.tsx','src/app/api/admin/refunds/route.ts','src/app/admin/support/page.tsx','src/app/api/admin/support/route.ts']){
 const s=fs.readFileSync(f,'utf8');if(!/requireAdmin|requireSupportAdmin|requireOverviewAdmin|refundPreview|customerSupport|adminReviews|reviewAdmin|adminSession|accountSession|reviewModeration|reviewsAdmin|moderateReview/i.test(s))throw Error('ADMIN_GUARD_CHECK '+f);console.log('UNDON_ADMIN_PROTECTED_ROUTE '+f);
}

fs.appendFileSync('public/undon-v2/app.css','\n/* UNDON_V14: separate free and paid shelf links */\n.ud2-shelf-actions{display:flex;flex-direction:column;align-items:stretch;gap:7px;min-width:0}.ud2-shelf-actions small{font-size:12px;text-align:center}.ud2-shelf-actions .ud2-btn{margin:0!important}.ud2-shelf-actions a{white-space:normal;text-align:center}@media(max-width:540px){.ud2-shelf-actions{width:100%;margin-top:8px}.ud2-shelf-actions a{width:100%;box-sizing:border-box}}\n');
cp.execFileSync(process.execPath,['--check',js],{stdio:'inherit'});
assert.deepEqual(preserved.map(dig),hashes);
// Execute the actual patched checkpoint function against independently constructed server snapshots.
const source=fs.readFileSync(js,'utf8'),fn=source.slice(source.indexOf('async function openCheckpoint(){'),source.indexOf('\nfunction bridgeReady()'));
const draftFn=source.slice(source.indexOf('function visibleShelfDrafts('),source.indexOf('\nfunction shelf(){',source.indexOf('function visibleShelfDrafts(')));
const draftFilter=vm.runInNewContext(draftFn+'\nvisibleShelfDrafts');
const drafts={today:{draft:{createdAt:1000}},year:{draft:{createdAt:3000}},love:{draft:{}},wealth:{draft:{createdAt:1000}}};
const row=(product,state,time)=>({product,state,createdAt:new Date(time).toISOString()});
assert.deepEqual(Object.keys(draftFilter(drafts,[{product:'today',state:'complete',createdAt:2000},row('year','complete',2000),row('wealth','failed',2000)])).sort(),['love','wealth','year']);
assert.equal(Object.keys(drafts).length,4);
console.log('UNDON_V14_SHELF_DRAFT_PASS completed filtered; newer, unknown and failed retained; no mutation');
(async()=>{for(const [label,part,approved,unlocked,refund,expected] of [['free-complete','free',false,false,false,'free'],['free-paid-failed','free',true,false,false,'free'],['free-paid-complete','free',true,true,false,'free'],['paid-failed','paid',true,false,false,'reader'],['paid-complete','paid',true,true,false,'reader'],['paid-denied','paid',false,false,false,'free'],['paid-refunded','paid',true,false,true,'free']]){
 const route={name:'free',item:'year',job:'A'.repeat(43),part},report={id:'fixture',product:'year',manuscript:{paragraphs:['free','paid'],previewEnd:1}},snap={id:route.job,product:'year',state:label.includes('failed')?'failed':'complete',paymentApproved:approved,unlocked,refundRevoked:refund,freeChapters:[{text:'one'},{text:'two'},{text:'three'}],receipt:{report,access:{sealed:'fixture'}}};
 let opened=0;const box={screen:route,stopPaidWait(){},paidLive:null,paidRecovery:null,liveTask:null,activeRecord:null,activeReport:null,full:false,liveSnapshot:null,visualState:null,visualTicket:0,freeChapterKey:'',checkpointLoading:null,render(){},jsonFetch:async()=>snap,launchAvailable:()=>true,records:()=>[],liveJobs:()=>({}),liveId:()=>null,products:{year:{}},saveRecord:r=>r,safePreview:r=>({...r,manuscript:{...r.manuscript,paragraphs:['free']}}),history:{replaceState(){}},flowHref:()=>'/full',checkpointHref:()=>'/free',openSaved:async()=>{opened++},loadVisuals(){},liveMessage:e=>e.message,err:''};
 await vm.runInNewContext(fn+'\nopenCheckpoint()',box);assert.equal(box.screen.name,expected,label);assert.equal(opened,expected==='reader'?1:0,label);assert.equal(box.activeRecord.freeChapters.length,3,label);assert.equal(box.activeReport.manuscript.paragraphs.length,1,label);
 }console.log('UNDON_V14_CHECKPOINT_PASS 7 explicit free/paid/failed/refunded access scenarios; preserved engine and book');})().catch(e=>{console.error(e);process.exitCode=2});
