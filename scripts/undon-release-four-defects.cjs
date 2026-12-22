'use strict';
const fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict'),path=require('node:path');
const base='/tmp/undon-six-base.cjs';
cp.execFileSync('curl',['-fsSL','https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/39308cc96ace8d6e1efab94c3083bc7aed235b8f/scripts/undon-six-defect-fix.cjs','-o',base],{stdio:'inherit',timeout:30000});
cp.execFileSync(process.execPath,[base],{stdio:'inherit',timeout:600000});
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const once=(s,a,b)=>{assert.equal(s.split(a).length,2,'RELEASE4_ANCHOR '+a.slice(0,120));return s.replace(a,()=>b)};
const preserve=['public/undon-v2/app.css','public/undon-v2/account-bridge.js','src/lib/r37/live-job.ts','src/lib/r37/report-access.ts','src/lib/r37/c36-engine/v11-final/products/c36-signature-stories.json','src/lib/commerce/live-refund.ts','src/lib/commerce/payapp-protocol.ts','src/components/live-refund-panel.tsx','src/app/api/account/readings/route.ts'];
const before=preserve.map(f=>sha(fs.readFileSync(f)));
const f='public/undon-v2/app.js';let js=fs.readFileSync(f,'utf8');assert.equal(sha(js),'8ae10e797194a768eebce5bb63c3aa62d5c20132e82c81dd1c6f36c0f1b5674a','exact prior official app');
const edits=[
  [
    "function flowHref(kind,record=activeRecord,task=liveTask){const section=kind==='reader'?'full':kind;if(webReview)return '/explore/'+section+'?item='+encodeURIComponent(record?.report?.product||screen.item)+'&web_review=1';if(record?.report?.id)",
    "function flowHref(kind,record=activeRecord,task=liveTask){const section=kind==='reader'?'full':kind;if(webReview)return '/explore/'+section+'?item='+encodeURIComponent(record?.report?.product||screen.item)+'&web_review=1';if(kind==='reader'&&checkpointId(record?.access?.jobId)&&!products[record.report.product]?.daily)return checkpointHref(record.report.product,record.access.jobId,'paid');if(record?.report?.id)"
  ],
  [
    "if(record&&wanted==='free'&&checkpointId(record.access?.jobId)){screen.job=record.access.jobId;screen.part='free';void openCheckpoint();return;}",
    "if(record&&['free','reader'].includes(wanted)&&checkpointId(record.access?.jobId)){screen.job=record.access.jobId;screen.part=wanted==='reader'?'paid':'free';screen.name='free';void openCheckpoint();return;}"
  ],
  [
    "function onPaidProgress(record,snap){",
    "function paidPositionKey(record=activeRecord){const job=record?.access?.jobId;return checkpointId(job)?'paid:'+job:null;}\nfunction savedPaidIndex(record,parts){const key=paidPositionKey(record);const n=key?Number(read(localStorage,POS,{})[key]?.paragraph):0;return Math.max(0,Math.min(parts.length-1,Number.isInteger(n)?n:0));}\nfunction savePaidPosition(){if(webReview||!window.undonAccount?.signedIn||!paidLive||paidLive.id!==activeRecord?.report?.id)return;const key=paidPositionKey();if(!key)return;const all=read(localStorage,POS,{});if(all[key]?.paragraph===paidLive.index)return;all[key]={paragraph:paidLive.index};write(localStorage,POS,all);window.undonAccount.savePosition(key,paidLive.index);}\nfunction onPaidProgress(record,snap){"
  ],
  [
    "||!snap?.paymentApproved||snap.unlocked||!['running','failed'].includes(snap.state)",
    "||!snap?.paymentApproved||snap.refundRevoked||snap.id!==record.access?.jobId||snap.unlocked||!['running','failed'].includes(snap.state)"
  ],
  [
    "paidLive={id:record.report.id,parts:snap.paidChapters,index:0};",
    "paidLive={id:record.report.id,parts:snap.paidChapters,index:savedPaidIndex(record,snap.paidChapters),complete:snap.savedPaidComplete===true};"
  ],
  [
    "paidLive.index=i;const body=",
    "paidLive.index=i;savePaidPosition();const body="
  ],
  [
    "function savePosition(){if(webReview||activeRecord?.guest)return;if(activeRecord&&screen.name==='reader'){",
    "function savePosition(){if(webReview||activeRecord?.guest)return;if(activeRecord&&screen.name==='reader'){if(paidLive?.id===activeRecord.report.id){savePaidPosition();return;}if(!full&&!products[activeRecord.report.product]?.daily)return;"
  ],
  [
    "if(screen.name==='reader')restorePosition();void loadVisuals(record,full)",
    "if(screen.name==='reader'&&full)restorePosition();void loadVisuals(activeRecord?.report.id===record.report.id?activeRecord:record,full)"
  ],
  [
    "if(route.part==='paid'&&!snapshot.refundRevoked&&(snapshot.paymentApproved||snapshot.unlocked)){screen.name='reader';screen.id=record.report.id;history.replaceState({},'',flowHref('reader',record));await openSaved(record);return;}",
    "if(route.part==='paid'&&!products[snapshot.product]?.daily){if(snapshot.refundRevoked){route.part='free';err='전액 환불된 본편입니다. 첫 이야기는 다시 읽을 수 있습니다.';}else{screen.name='reader';screen.id=record.report.id;history.replaceState({},'',flowHref('reader',record));if(snapshot.paymentApproved||snapshot.unlocked){await openSaved(record,snapshot);return;}paidRecovery={id:record.report.id,code:'READING_ACCESS_DENIED',recoverable:false};render();return;}}"
  ],
  [
    "async function openSaved(record){visualState=null;",
    "async function openSaved(record,verifiedSnapshot){const readingRoute=screen;visualState=null;"
  ],
  [
    "let snap=await jsonFetch('/api/shop/live?id='+encodeURIComponent(record.access.jobId));",
    "let snap=verifiedSnapshot||await jsonFetch('/api/shop/live?id='+encodeURIComponent(record.access.jobId),{cache:'no-store'});if(screen!==readingRoute||activeRecord?.report.id!==record.report.id)return;if(snap.id!==record.access.jobId)throw Error('READING_ACCESS_DENIED');liveSnapshot=snap;"
  ],
  [
    "if(Array.isArray(snap.freeChapters)&&snap.freeChapters.length&&!record.freeChapters)",
    "if(screen.name==='reader'&&!snap.paymentApproved&&!snap.unlocked){stopPaidWait();paidLive=null;paidRecovery={id:record.report.id,code:'READING_ACCESS_DENIED',recoverable:false};render();return;}if(Array.isArray(snap.freeChapters)&&snap.freeChapters.length&&!record.freeChapters)"
  ],
  [
    "if(!paidRecovery){screen.name='free';history.replaceState({},'',flowHref('free',record));}render()",
    "if(!paidRecovery){if(screen.name==='reader'){paidLive=null;paidRecovery={id:record.report.id,code:'PAID_STATUS_UNAVAILABLE',recoverable:false};}else{screen.name='free';history.replaceState({},'',flowHref('free',record));}}render()"
  ],
  [
    "if(paidWait)return paidWaitingPage();if(liveTask&&liveSnapshot?.unlocked)",
    "if(paidWait)return paidWaitingPage();if(!webReview&&checkpointId(activeRecord?.access?.jobId)&&screen.name==='reader'&&!liveTask)return '<main class=\"ud2-main ud2-page\"><p role=\"status\">저장된 본편의 열람 권한을 확인하고 있습니다.</p>'+link('/explore/my','내 풀이로 →','ud2-btn secondary')+'</main>';if(liveTask&&liveSnapshot?.unlocked)"
  ],
  [
    "liveSnapshot?.paymentApproved&&!liveSnapshot?.refundRevoked||activeRecord?.unlocked",
    "liveSnapshot?.paymentApproved&&!liveSnapshot?.refundRevoked||!activeRecord?.refundRevoked&&(activeRecord?.unlocked||activeRecord?.paymentApproved)"
  ],
  [
    "function detailQuotaNotice(id){if(firstStoryAccess(id).kind==='short')return '<p class=\"ud2-quota-note\">회원가입 추가 이용권을 아직 받지 않았다면 가입 후 첫 이야기를 더 읽을 수 있습니다.</p>';return quotaNotice(id);}",
    "function detailQuotaNotice(id){if(firstStoryAccess(id).kind==='short'&&!window.undonAccount?.signedIn)return '<p class=\"ud2-quota-note\">회원가입 추가 이용권을 아직 받지 않았다면 가입 후 첫 이야기를 더 읽을 수 있습니다.</p>';return quotaNotice(id);}"
  ],
  [
    "}catch(e){if(activeRecord?.report.id===record.report.id){markPaidIssue(record,e);stopPaidWait();err=errorText(e);",
    "}catch(e){if(screen===readingRoute&&activeRecord?.report.id===record.report.id){markPaidIssue(record,e);stopPaidWait();err=errorText(e);"
  ],
  [
    "if(screen.name==='reader'&&full)restorePosition();void loadVisuals(activeRecord?.report.id===record.report.id?activeRecord:record,full)",
    "if(screen!==readingRoute||activeRecord?.report.id!==record.report.id)return;if(screen.name==='reader'&&full)restorePosition();void loadVisuals(activeRecord,full)"
  ]
];
for(const [a,b] of edits)js=once(js,a,b);
assert.equal(sha(js),'5daa713be18d1f422b94eeeffc636334010eb6e65e9509be2571f2adf1c0637d','exact locally QA-tested app');
fs.writeFileSync(f,js);cp.execFileSync(process.execPath,['--check',f],{stdio:'inherit'});
const panel='src/app/account/panel.tsx';let p=fs.readFileSync(panel,'utf8');
const entry=p.match(/type Entry=\{[^}]+\}/)?.[0];assert(entry&&entry.includes('unlocked:boolean'),'account entry shape');let newEntry=entry;if(!entry.includes('paymentApproved'))newEntry=newEntry.replace('unlocked:boolean','unlocked:boolean;paymentApproved?:boolean');if(!entry.includes('savedPaidComplete'))newEntry=newEntry.replace('unlocked:boolean','unlocked:boolean;savedPaidComplete?:boolean');if(newEntry!==entry)p=once(p,entry,newEntry);
p=once(p,"async function open(id:string){const r=items.find(x=>x.id===id);if(r)location.href='/explore/free?item='+encodeURIComponent(r.product)+'&job='+encodeURIComponent(id)+'&part=free';}","async function open(id:string,part:'free'|'paid'='free'){const r=items.find(x=>x.id===id);if(r)location.href='/explore/free?item='+encodeURIComponent(r.product)+'&job='+encodeURIComponent(id)+'&part='+part;}");
p=once(p,"x.unlocked?'본편 보유':x.state==='complete'","((x.unlocked||x.savedPaidComplete)&&x.product!=='today'&&x.product!=='tomorrow')?'본편 보유':x.paymentApproved?'본편 준비 중':x.state==='complete'");
p=once(p," · 첫 이야기 다시 읽기 →</button>"," · {x.product==='today'||x.product==='tomorrow'?'다시 읽기 →':'첫 이야기 다시 읽기 →'}</button>{(x.unlocked||x.paymentApproved)&&x.product!=='today'&&x.product!=='tomorrow'&&<button type=\"button\" onClick={()=>open(x.id,'paid')}>{x.unlocked||x.savedPaidComplete?'본편 이어읽기 →':'본편 저장된 장 읽기 →'}</button>}");
fs.writeFileSync(panel,p);
const admin='src/app/admin/overview/page.tsx';let overview=fs.readFileSync(admin,'utf8');overview=once(overview,'전체 가입 회원','일반 가입 회원');overview=once(overview,'인증 계정 기준','내부 관리자 제외 · 인증 계정 기준');fs.writeFileSync(admin,overview);
assert.deepEqual(preserve.map(f=>sha(fs.readFileSync(f))),before);
const test='/tmp/undon-release4-qa.cjs';fs.writeFileSync(test,"'use strict';\nconst fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');\nconst source=fs.readFileSync(process.argv[2],'utf8');\nconst extract=(start,end)=>{const a=source.indexOf(start),b=source.indexOf(end,a+start.length);assert(a>=0&&b>a,start);return source.slice(a,b)};\nconst defs=[\nextract('function flowHref(','\\nfunction switchFlow('),\nextract('function routeReading(','\\nfunction parseRoute('),\nextract('const checkpointId=','\\nfunction guestCheckpoints('),\nextract('async function openCheckpoint(','\\nfunction bridgeReady('),\nextract('async function openSaved(','\\nasync function unlock('),\nextract('function paidIssueText(','\\nfunction paidRecoveryPage('),\nextract('function paidPositionKey(','\\nfunction paidFinalPosition('),\nextract('function paidPartialNav(','\\nfunction paidPositionKey('),\nextract('function detailQuotaNotice(','\\nfunction ')\n].join('\\n');\nconst job='A'.repeat(43),report={id:'report-1',product:'year',delivery:{mode:'phased-v1'},manuscript:{paragraphs:['free']}};\nconst record={report,requestKey:job,unlocked:false,access:{jobId:job,sealed:'fixture'},paymentApproved:true,savedPaidComplete:true};\nconst chapters=Array.from({length:5},(_,i)=>({title:'chapter'+i,text:'stored '+i}));\nconst snap={id:job,product:'year',paymentApproved:true,savedPaidComplete:true,unlocked:false,state:'failed',paidChapters:chapters,freeChapters:[{text:'free'}],receipt:{report,access:{sealed:'fixture',jobId:job}}};\nfunction box(route,server,store={},signed=true){\n const positions=store,urls=[],writes=[],renders=[];\n const b={screen:route,activeRecord:null,activeReport:null,full:false,liveSnapshot:null,visualState:null,visualTicket:0,freeChapterKey:'',paidLive:null,paidRecovery:null,paidWait:null,liveTask:null,checkpointLoading:null,bookChapter:0,err:'',webReview:false,localStorage:{},sessionStorage:{},\n window:{undonAccount:{signedIn:signed,savePosition:(key,n)=>writes.push([key,n])},scrollTo(){}},\n root:{querySelector(){return null}},read:(storage,key,def)=>key==='pos'?positions:def,write:(storage,key,x)=>Object.assign(positions,x),POS:'pos',GUEST_INTENT:'intent',products:{year:{},today:{daily:true}},\n history:{replaceState:(a,c,u)=>urls.push(u)},render(){renders.push([b.screen.name,b.paidLive?.index,b.full])},\n stopPaidWait(){},safePreview:r=>r,records:()=>[record],liveJobs:()=>({}),liveId:()=>null,launchAvailable:()=>true,\n saveRecord:r=>r,jsonFetch:async()=>{if(server instanceof Error)throw server;return server},loadVisuals(){},restorePosition(){},rememberGuestCheckpoint(){},liveMessage:e=>e.message,errorText:e=>e.message,enc:String,\n firstStoryAccess:()=>({kind:'short'}),quotaNotice:()=> 'QUOTA',flowResume:()=>false,post:async()=>{throw Error('unexpected write')},\n _positions:positions,_urls:urls,_writes:writes,_renders:renders};\n vm.createContext(b);vm.runInContext(defs,b);return b;\n}\n(async()=>{\n let b=box({name:'free',item:'year',job,part:'paid'},snap);\n await vm.runInContext('openCheckpoint()',b);\n assert.equal(b.screen.name,'reader');assert.equal(b.paidLive.parts.length,5);assert.equal(b.paidLive.complete,true);\n assert.equal(b.paidLive.index,0);for(let i=0;i<4;i++)vm.runInContext('movePaidChapter(1)',b);assert.equal(b.paidLive.index,4);assert.equal(b._positions['paid:'+job].paragraph,4);assert.equal(b._writes.at(-1)[1],4);\n assert(b._urls.at(-1).includes('job='+job+'&part=paid'));assert(!b.paidRecovery);\n let fresh=box({name:'free',item:'year',job,part:'paid'},snap,b._positions);\n await vm.runInContext('openCheckpoint()',fresh);assert.equal(fresh.paidLive.index,4);assert(fresh.paidPartialNav().includes('5장'));assert(!fresh.paidPartialNav().includes('다음 장을 집필'));\n let legacy=box({name:'reader',item:'year',id:report.id},snap,b._positions);vm.runInContext('routeReading()',legacy);await new Promise(r=>setImmediate(r));assert.equal(legacy.paidLive.index,4);assert(legacy._urls.at(-1).includes('part=paid'));\n let free=box({name:'free',item:'year',job,part:'free'},snap,b._positions);await vm.runInContext('openCheckpoint()',free);assert.equal(free.screen.name,'free');assert.equal(free.paidLive,null);\n let refunded=box({name:'free',item:'year',job,part:'paid'},{...snap,paymentApproved:false,savedPaidComplete:false,refundRevoked:true,paidChapters:[]},b._positions);await vm.runInContext('openCheckpoint()',refunded);assert.equal(refunded.screen.name,'free');assert.equal(refunded.paidLive,null);assert(refunded.err.includes('전액 환불'));\n let denied=box({name:'free',item:'year',job,part:'paid'},{...snap,paymentApproved:false,savedPaidComplete:false,paidChapters:[]},b._positions);await vm.runInContext('openCheckpoint()',denied);assert.equal(denied.screen.name,'reader');assert.equal(denied.paidLive,null);assert.equal(denied.paidRecovery.recoverable,false);\n let unauthorized=box({name:'free',item:'year',job,part:'paid'},new Error('READING_ACCESS_DENIED'),b._positions);await vm.runInContext('openCheckpoint()',unauthorized);assert.equal(unauthorized.activeRecord,null);assert.equal(unauthorized.paidLive,null);\n let incomplete=box({name:'free',item:'year',job,part:'paid'},{...snap,savedPaidComplete:false,paidChapters:chapters.slice(0,2)},b._positions);await vm.runInContext('openCheckpoint()',incomplete);assert.equal(incomplete.paidLive.index,1);assert.equal(incomplete.paidLive.complete,false);assert(incomplete.paidRecovery);\n let q=box({name:'detail',item:'year'},snap);assert.equal(q.detailQuotaNotice('year'),'QUOTA');let g=box({name:'detail',item:'year'},snap,{},false);assert(g.detailQuotaNotice('year').includes('회원가입 추가 이용권'));\n console.log('UNDON_RELEASE4_QA_PASS 9 scenarios: paid chapter 5 reload, old URL, free/paid separation, refund guard, denied/unauthorized, incomplete clamp, signed-in versus guest quota. No payment or model calls.');\n})().catch(e=>{console.error(e);process.exitCode=1});\n\n");
cp.execFileSync(process.execPath,[test,f],{stdio:'inherit',timeout:30000});
console.log('UNDON_RELEASE4_PATCH_READY '+JSON.stringify({app:sha(js),changedFiles:[f,panel,admin],preservedFiles:preserve.length,dbWrites:0,paymentCalls:0,modelCalls:0}));
