'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('V13_ANCHOR '+a.slice(0,120));return s.replace(a,()=>b)};
const patch=(f,fn)=>{const s=fs.readFileSync(f,'utf8'),next=fn(s);if(s===next)throw Error('V13_NO_CHANGE '+f);fs.writeFileSync(f,next)};
const pin='692e19f7358916431668bad3e5e7ba4c604bc7e0',root='https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/';
const add=['src/lib/commerce/customer-support.ts','src/app/api/account/support/route.ts','src/app/api/admin/support/route.ts','src/app/account/support-panel.tsx','src/app/admin/support/page.tsx'];
for(const f of add){if(fs.existsSync(f))throw Error('V13_EXISTING '+f);fs.mkdirSync(path.dirname(f),{recursive:true});cp.execFileSync('curl',['-fsSL',root+pin+'/'+f,'-o',f],{stdio:'inherit'})}
const preserved=['src/lib/r37/c36-engine/v11-final/products/c36-signature-stories.json','src/lib/r37/calculation/precise-calendar.ts','src/lib/r37/service.ts','public/undon-v2/undon-destiny-book.webp','public/undon-v2/refund-preview.html','src/app/page.tsx'];
const before=preserved.map(hash);
if(before[0]!=='1a13748bd9ead3fda2425c23acb26a704123d8fdc660cd844bb6c1a1fe51a3bd')throw Error('C36_STORY_DRIFT');
const correctedHours=['자시 23:30~01:29','축시 01:30~03:29','인시 03:30~05:29','묘시 05:30~07:29','진시 07:30~09:29','사시 09:30~11:29','오시 11:30~13:29','미시 13:30~15:29','신시 15:30~17:29','유시 17:30~19:29','술시 19:30~21:29','해시 21:30~23:29'];
patch('src/app/account/profile-manager.tsx',s=>{
 const oldHours="const hours=['자시 23~01시','축시 01~03시','인시 03~05시','묘시 05~07시','진시 07~09시','사시 09~11시','오시 11~13시','미시 13~15시','신시 15~17시','유시 17~19시','술시 19~21시','해시 21~23시'];";
 const helpers=[
 'const hours='+JSON.stringify(correctedHours)+';',
 'const correctedShi=(h:number,m:number)=>Math.floor(((h*60+m+30)%1440)/120);',
 "const timeText=(b:Birth)=>b.hour==null?'시간 모름':b.timePrecision==='two-hour'?hours[correctedShi(b.hour,b.minute??0)]:String(b.hour).padStart(2,'0')+':'+String(b.minute??0).padStart(2,'0')+' · 30분 보정 기준 '+hours[correctedShi(b.hour,b.minute??0)];",
 "function formatDate(value:string){const d=value.replace(/\\D/g,'').slice(0,8);return d.slice(0,4)+(d.length>4?'-'+d.slice(4,6):'')+(d.length>6?'-'+d.slice(6):'');}",
 "function validateDate(value:string,calendar:string){if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(value))throw Error('생년월일을 숫자 8자리로 입력해 주세요.');const [y,m,d]=value.split('-').map(Number);if(y<1901||y>2048||m<1||m>12||d<1||d>31)throw Error('생년월일을 다시 확인해 주세요.');if(calendar==='solar'){const dt=new Date(value+'T00:00:00Z');if(isNaN(dt.valueOf())||dt.toISOString().slice(0,10)!==value)throw Error('양력 생년월일을 다시 확인해 주세요.');}else if(d>30)throw Error('음력 생년월일을 다시 확인해 주세요.');return value;}"
 ].join('\n');
 s=once(s,oldHours,helpers);
 const oldBirth="(b.hour==null?'시간 모름':b.timePrecision==='two-hour'?hours[Math.floor(((b.hour+1)%24)/2)]:String(b.hour).padStart(2,'0')+':'+String(b.minute??0).padStart(2,'0'))";
 s=once(s,oldBirth,'timeText(b)');
 s=once(s," const self=profile?.relationship==='본인';"," const [date,setDate]=useState(formatDate(profile?.birth.date||'')),[exactTime,setExactTime]=useState(precision(profile?.birth)==='exact'&&profile?.birth.hour!=null?String(profile.birth.hour).padStart(2,'0')+':'+String(profile.birth.minute??0).padStart(2,'0'):''),[validation,setValidation]=useState('');\n const self=profile?.relationship==='본인';");
 s=once(s,"const birth={date:f.get('date'),calendar,","let validDate:string;try{validDate=validateDate(date,calendar);if(mode==='exact'&&!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(time))throw Error('정확한 태어난 시각을 선택해 주세요.');}catch(e){setValidation((e as Error).message);return;}setValidation('');const birth={date:validDate,calendar,");
 s=once(s,'<label>생년월일<input name="date" type="text" inputMode="numeric" placeholder="YYYY-MM-DD" pattern="[0-9]{4}-[0-9]{2}-[0-9]{2}" defaultValue={profile?.birth.date} required/></label>','<label>생년월일<input name="date" type="text" inputMode="numeric" autoComplete="off" maxLength={10} placeholder="예: 19990315" value={date} onChange={e=>{setDate(formatDate(e.target.value));setValidation("");}} required/><small>숫자 8자리를 입력하면 하이픈이 자동으로 표시됩니다.</small></label>');
 s=once(s,'{mode===\'exact\'&&<label>태어난 시각<input name="time" type="time" required defaultValue={profile?.birth.hour==null?\'\':String(profile.birth.hour).padStart(2,\'0\')+\':\'+String(profile.birth.minute??0).padStart(2,\'0\')}/></label>}','{mode===\'exact\'&&<label>태어난 시각<input name="time" type="time" required value={exactTime} onChange={e=>setExactTime(e.target.value)}/>{exactTime&&<small>30분 보정 기준 {hours[correctedShi(Number(exactTime.split(":")[0]),Number(exactTime.split(":")[1]))]}</small>}</label>}');
 s=once(s,'defaultValue={String(Math.floor(((profile?.birth.hour??0)+1)%24/2))}','defaultValue={profile?.birth.hour==null?"":String(correctedShi(profile.birth.hour,profile.birth.minute??0))} required');
 s=once(s,'{hours.map((h,i)=><option value={i} key={h}>{h}</option>)}','<option value="" disabled>태어난 시간대를 선택해 주세요</option>{hours.map((h,i)=><option value={i} key={h}>{h}</option>)}');
 s=once(s,' <div><button disabled={busy} type="submit">',' {validation&&<p role="alert">{validation}</p>}<div><button disabled={busy} type="submit">');
 return s;
});
patch('src/app/account/manage.tsx',s=>{
 s=once(s,"import ProfileManager,{type Profile} from './profile-manager';","import ProfileManager,{type Profile} from './profile-manager';\nimport SupportPanel from './support-panel';");
 s=once(s,' useEffect(()=>{void load();},[]);',' useEffect(()=>{void load();},[]);\n useEffect(()=>{if(authState!=="ready")return;const show=()=>{const id=location.hash.slice(1);if(["member-info-menu","order-menu","support-menu","settings-menu"].includes(id)){const el=document.getElementById(id);if(el instanceof HTMLDetailsElement){el.open=true;el.scrollIntoView({block:"start"});}}};show();window.addEventListener("hashchange",show);return()=>window.removeEventListener("hashchange",show);},[authState]);');
 const revoke='<button onClick={()=>send({action:\'consent\',terms:true,privacy:true,marketing:false})}>마케팅 수신 동의 철회</button>';
 s=once(s,revoke,'');
 s=once(s,' <ProfileManager profiles={profiles} send={send}/>',' <div className="uc-member-menu"><details id="member-info-menu"><summary>내 정보</summary><ProfileManager profiles={profiles} send={send}/></details>');
 s=once(s,' <section><h2>주문·환불 내역</h2>',' <details id="order-menu"><summary>주문·환불</summary><section><h2>주문·환불 내역</h2><a href="/account/refunds">주문·환불 신청 및 내역 확인 →</a>');
 const a=s.indexOf('<section><h2>문의</h2>'),b=s.indexOf('<section><h2>회원탈퇴</h2>',a);
 if(a<0||b<=a)throw Error('V13_SUPPORT_SECTION');
 s=s.slice(0,a)+'</details><details id="support-menu"><summary>문의</summary><SupportPanel/></details>\n <details id="settings-menu"><summary>계정 설정</summary>{consented&&'+revoke+'}'+s.slice(b);
 s=once(s,'</form></section></>;','</form></section></details></div></>;');
 return s;
});
patch('src/app/account/page.tsx',s=>once(s,'<AccountPanel/>','<section id="account-library"><AccountPanel/></section>'));
patch('src/app/account/panel.tsx',s=>{
 s=s.replaceAll('계정 보관함','저장한 풀이').replaceAll('기존 브라우저 보관함','내 풀이 전체 보기');
 const a=s.indexOf('items.map(x=>');
 if(a<0)throw Error('V13_ACCOUNT_PANEL_ITEMS');
 const b=s.indexOf('</button>',a);
 if(b<0)throw Error('V13_ACCOUNT_PANEL_BUTTON');
 return s.slice(0,b)+' · 읽던 곳부터 계속 →'+s.slice(b);
});
patch('src/app/admin/overview/page.tsx',s=>once(s,'<a href="/admin/refunds">주문·환불 관리 →</a>','<a href="/admin/refunds">주문·환불 관리 →</a> <a href="/admin/support">고객 문의·답변 →</a>'));
patch('public/undon-v2/account-bridge.js',s=>once(s,'  get signedIn(){return !!account?.accountId;},','  get signedIn(){return !!account?.accountId;},\n  get accountId(){return account?.accountId||null;},'));
const js='public/undon-v2/app.js';
patch(js,s=>{
 const idx=s.indexOf('const defaultBirth=');if(idx<0)throw Error('V13_HOURS');
 const helper=[
 "function correctedBirthTimeDisplay(b){if(b.timeMode==='unknown')return '시간 모름';if(b.timeMode==='two-hour')return hours[Number(b.shi)]||'시간대 선택';if(b.hour===''||!Number.isInteger(Number(b.hour))||!Number.isInteger(Number(b.minute)))return '시간 선택';const h=Number(b.hour),m=Number(b.minute),i=Math.floor(((h*60+m+30)%1440)/120);return h+'시 '+String(m).padStart(2,'0')+'분 · 30분 보정 기준 '+hours[i];}",
 "function freePositionKey(){const id=activeRecord?.access?.jobId||liveSnapshot?.id||screen.job||activeRecord?.report?.id;return id?'free:'+id:null;}"
 ].join('\n')+'\n';
 s=s.slice(0,idx)+helper+s.slice(idx);
 s=once(s,"draft.birth.timeMode==='unknown'?'시간 모름':draft.birth.timeMode==='two-hour'?hours[Number(draft.birth.shi)]:enc(draft.birth.hour+'시 '+draft.birth.minute+'분')","enc(correctedBirthTimeDisplay(draft.birth))");
 s=once(s,"(b.timeMode==='unknown'?'시간 모름':b.timeMode==='two-hour'?enc(hours[Number(b.shi)]):enc(b.hour+'시 '+b.minute+'분'))","enc(correctedBirthTimeDisplay(b))");
 s=once(s,"()=>b.timeMode==='unknown'?'시간 모름':b.timeMode==='two-hour'?hours[Number(b.shi)]:b.hour+'시 '+b.minute+'분'","()=>correctedBirthTimeDisplay(b)");
 const partner="draft.partner.calendar==='lunar'?'음력':'양력'}";
 if(s.includes(partner))s=s.replace(partner,partner+' · $'+'{enc(correctedBirthTimeDisplay(draft.partner))}');
 s=once(s,"if(key!==freeChapterKey){freeChapterKey=key;freeChapterCursor=0;}","if(key!==freeChapterKey){freeChapterKey=key;const pos=freePositionKey();freeChapterCursor=pos?Math.max(0,Number(read(localStorage,POS,{})[pos]?.paragraph)||0):0;}");
 s=once(s,'freeChapterCursor=next;preloadReadingArt','freeChapterCursor=next;if(!webReview&&window.undonAccount?.signedIn){const key=freePositionKey();if(key){const all=read(localStorage,POS,{});all[key]={paragraph:next};write(localStorage,POS,all);window.undonAccount.savePosition(key,next);}}preloadReadingArt');
 s=once(s,'   persistLiveReceipt(snapshot.receipt,context);\n   return;','   persistLiveReceipt(snapshot.receipt,context);\n   if(full&&!snapshot.guestReading)restorePosition();\n   return;');
 s=once(s,"function groupedShelfReadings(){\n const input=records().slice()","function groupedShelfReadings(excluded=[]){\n const input=records().filter(r=>!excluded.some(e=>!r.guest&&(e.reportId===r.report.id||e.id===r.access?.jobId||e.id===r.requestKey))).slice()");
 const start=s.indexOf('function shelf(){'),end=s.indexOf('\nlet waitReading=',start);
 if(start<0||end<=start)throw Error('V13_SHELF_BOUNDARY');
 const code=[
 "let accountShelf={owner:null,phase:'idle',rows:[]};",
 "async function refreshAccountShelf(){const owner=window.undonAccount?.accountId;if(!owner||webReview)return;if(accountShelf.owner===owner&&accountShelf.phase==='loading')return;const next={owner,phase:'loading',rows:accountShelf.owner===owner?accountShelf.rows:[]};accountShelf=next;if(screen.name==='shelf')render();try{const data=await jsonFetch('/api/account/readings',{cache:'no-store',signal:AbortSignal.timeout(20000)});if(accountShelf!==next||window.undonAccount?.accountId!==owner)return;if(!Array.isArray(data.readings))throw Error('READING_LIST_INVALID');next.rows=data.readings.filter(r=>r&&checkpointId(r.id)&&typeof r.product==='string');next.phase='ready';}catch{if(accountShelf===next)next.phase='error';}finally{if(accountShelf===next&&screen.name==='shelf')render();}}",
 "function accountShelfItem(r){const p=products[r.product],d=new Date(r.createdAt||0),date=Number.isFinite(d.valueOf())?d.toLocaleDateString('ko-KR'):'';const status=r.unlocked?'본편 보유':r.state==='complete'?'저장한 첫 이야기':r.state==='failed'?'저장된 장 확인':'풀이 진행 중';const href=launchAvailable(r.product)?checkpointHref(r.product,r.id):'/account#account-library';return '<article class=\"ud2-shelf-item\">'+(p?avatar(p.who):'')+'<div><small>'+enc(date)+'</small><h3>'+enc(p?.name||'저장한 풀이')+'</h3><span>'+enc(status)+'</span></div><a class=\"ud2-btn secondary\" href=\"'+enc(href)+'\" '+(launchAvailable(r.product)?'data-nav':'')+'>읽던 곳부터 계속 →</a></article>';}",
 "function shelf(){",
 " const member=!!window.undonAccount?.signedIn&&!webReview,server=member&&accountShelf.owner===window.undonAccount?.accountId?accountShelf.rows:[],phase=member?(accountShelf.owner===window.undonAccount?.accountId?accountShelf.phase:'loading'):'ready';",
 " const groups=groupedShelfReadings(server),drafts=member?read(sessionStorage,DRAFT,{}):{};",
 " const activeJobs=Object.values(liveJobs()).map(j=>({product:j?.product,id:j?.key&&liveId(j.key),active:true})).filter(j=>launchAvailable(j.product)&&checkpointId(j.id));",
 " const guestJobs=webReview||member?[]:guestCheckpoints();",
 " const jobs=[...new Map([...guestJobs,...activeJobs].map(j=>[j.id,j])).values()].filter(j=>!server.some(r=>r.id===j.id));",
 " const byProduct=new Map();for(const row of server.slice().sort((a,b)=>Number(new Date(b.createdAt))-Number(new Date(a.createdAt)))){if(!byProduct.has(row.product))byProduct.set(row.product,[]);byProduct.get(row.product).push(row);}",
 " const remote=Array.from(byProduct.values()).map(rows=>'<section class=\"ud2-shelf-group\">'+accountShelfItem(rows[0])+(rows.length>1?'<details class=\"ud2-shelf-older\"><summary>이전 이야기 '+(rows.length-1)+'편 보기</summary><div class=\"ud2-shelf-history\">'+rows.slice(1).map(accountShelfItem).join('')+'</div></details>':'')+'</section>').join('');",
 " const local=groups.map(g=>'<section class=\"ud2-shelf-group\">'+shelfReadingItem(g.latest)+(g.older.length?'<details class=\"ud2-shelf-older\"><summary>이전 이야기 '+g.older.length+'편 보기</summary><div class=\"ud2-shelf-history\">'+g.older.map(shelfReadingItem).join('')+'</div></details>':'')+'</section>').join('');",
 " const notice=phase==='loading'||phase==='idle'?'<p role=\"status\">계정에 저장한 풀이를 불러오고 있습니다.</p>':phase==='error'?'<p role=\"alert\">계정에 저장한 풀이를 확인하지 못했습니다. 원고는 삭제되지 않았습니다. <button type=\"button\" class=\"ud2-btn secondary\" data-act=\"reload-account-shelf\">다시 불러오기</button></p>':'';",
 " const empty=!remote&&!local&&!jobs.length&&phase==='ready'?'<div class=\"ud2-empty\"><span>▤</span><h3>아직 보관된 이야기가 없어요.</h3><p>원하는 운세를 골라 나만의 첫 이야기를 시작해 보세요.</p>'+link('/explore/all','상품 둘러보기 →','ud2-btn primary')+'</div>':'';",
 " const menu=member?'<nav class=\"ud2-account-menu\" aria-label=\"내 계정\"><a href=\"/account#member-info-menu\">내 정보 →</a><a href=\"/account#order-menu\">주문·환불 →</a><a href=\"/account#support-menu\">문의 →</a><a href=\"/account#settings-menu\">계정 설정 →</a></nav>':'<p>'+(!webReview?'무료 회원가입을 하시면 첫 이야기 이용권을 하나 더 드려요. ':'')+'<a href=\"/login?signup=1&next=%2Fexplore%2Fmy\" class=\"ud2-btn primary\">무료 회원가입 · 이용권 1회 더 받기 →</a></p>'+((protectedReviewHost||webReview)?'<p><a class=\"ud2-btn secondary\" href=\"/undon-v2/refund-preview.html?view=qa\">주문·환불 기능 검수 →</a></p>':'');",
 " return '<main class=\"ud2-main ud2-page\">'+heading('MY LIBRARY','내 풀이','첫 이야기와 본편을 보관합니다. 같은 상품은 가장 최근 이야기가 먼저 보입니다.')+'<h2>저장한 풀이</h2>'+notice+'<div class=\"ud2-shelf-list\">'+remote+local+empty+'</div>'+(jobs.length?'<section class=\"ud2-section\"><h2>진행 중이거나 중단된 풀이</h2><div class=\"ud2-box\">'+jobs.map(j=>link(j.active?'/explore/input?item='+encodeURIComponent(j.product):checkpointHref(j.product,j.id),products[j.product]?.name+' 저장된 장 읽기 →','ud2-draft-link')).join('')+'</div></section>':'')+menu+(Object.keys(drafts).length?'<section class=\"ud2-section\">'+heading('IN PROGRESS','입력 중인 상담')+'<div class=\"ud2-box\">'+Object.keys(drafts).filter(id=>products[id]).map(id=>link('/explore/input?item='+id,products[id].name+' 이어서 입력 →','ud2-draft-link')).join('')+'</div></section>':'')+(!member?'<p class=\"ud2-muted\">비회원 풀이는 같은 브라우저에서 30일 동안 다시 읽을 수 있습니다. 회원가입 후 계정에 보관하면 다른 기기에서도 열 수 있습니다.</p>':'')+'</main>';",
 "}"
 ].join('\n');
 s=s.slice(0,start)+code+s.slice(end);
 s=once(s,"render();if(screen.name==='input')resumeLive()}","render();if(screen.name==='shelf')void refreshAccountShelf();if(screen.name==='input')resumeLive()}");
 s=once(s,"const action=b.dataset.act;if(action==='save-manse')","const action=b.dataset.act;if(action==='reload-account-shelf'){void refreshAccountShelf();return;}if(action==='save-manse')");
 s=once(s,"'이어 읽기 →','ud2-btn secondary')+'</article>'","'읽던 곳부터 계속 →','ud2-btn secondary')+'</article>'");
 // Prior review: accurate 30-day guest retention before initiating generation.
 s=once(s,"releaseScopeLine(draft.product)+' · 내 풀이에 자동 보관됩니다.'","releaseScopeLine(draft.product)+(window.undonAccount?.signedIn?' · 내 풀이에 보관됩니다.':' · 비회원은 이 브라우저에서 30일간 다시 읽을 수 있어요.')");
 const m=s.match(/const suppliedReadingReviews=(\[.*?\]);\n/),d=s.match(/const purchaseDrama=(\{.*?\});\n/);
 if(!m||JSON.parse(m[1]).length!==28||!d||Object.keys(JSON.parse(d[1])).length!==11)throw Error('V13_REVIEW_PURCHASE_DRIFT');
 return s;
});
patch('src/components/undon-world.tsx',s=>{
 const a='지난 풀이를 언제든 다시 읽을 수 있어요';
 if(!s.includes(a))throw Error('V13_HOME_RETENTION');
 return s.replaceAll(a,'내 풀이에서 저장한 이야기를 다시 읽어보세요').replaceAll('계정 보관함과 이 브라우저의 이전 풀이를 확인하세요.','회원은 계정에, 비회원은 같은 브라우저에서 30일간 보관한 풀이를 확인하세요.').replaceAll('내 풀이에서 저장된 이야기를 찾아보세요.','비회원은 이 브라우저에서 30일간 다시 읽을 수 있어요.');
});
fs.appendFileSync('src/components/undon-service-pages.css',[
 '\n/* UNDON_MEMBER_V13: compact account menus and support UI */',
 '.uc-member-menu{display:grid;gap:12px;margin:22px 0}.uc-member-menu>details{border:1px solid #b99a6266;border-radius:12px;background:#f9efd940;padding:0 14px}.uc-member-menu>details>summary{padding:16px 2px;cursor:pointer;font-weight:750;font-size:16px}.uc-member-menu>details[open]{padding-bottom:16px}.uc-member-menu>details[open]>summary{border-bottom:1px solid #b99a6244;margin-bottom:12px}.uc-member-support label{display:grid;gap:6px;margin:12px 0}.uc-member-support input,.uc-member-support textarea{width:100%;max-width:100%;box-sizing:border-box;border:1px solid #a98b6466;background:#fffbf2;color:#423526;border-radius:8px;padding:12px;font:inherit}.uc-support-categories{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:8px 0}.uc-support-categories button{border:1px solid #b99a6288;border-radius:8px;padding:12px;background:transparent;color:inherit;font:inherit;cursor:pointer}.uc-support-categories button[aria-pressed=true]{background:#795936;color:#fff8eb;border-color:#795936}.uc-support-ticket{border-top:1px solid #b99a6255;padding:14px 0}.uc-support-ticket h4{margin:4px 0;font-size:17px}.uc-support-ticket small,.uc-support-reply small{display:block;margin:4px 0}.uc-support-reply{border-left:3px solid #b99a62;padding:10px 12px;background:#d9bc8420;margin:12px 0}.uc-profile-form input,.uc-profile-form select{max-width:100%;font-size:16px}.uc-member-menu a,.uc-member-menu button{min-height:40px}.uc-support-history{margin-top:20px}.uc-member-support fieldset{border:0;padding:0;margin:10px 0}.uc-member-support fieldset legend{font-weight:700}.uc-support-ticket textarea{min-height:90px}',
 '@media(max-width:640px){.uc-member-menu{margin:16px 0}.uc-member-menu>details{padding-inline:12px}.uc-member-menu>details>summary{min-height:44px}.uc-member-support input,.uc-member-support textarea{font-size:16px}.uc-member-menu>details>*{max-width:100%}}'
].join('\n')+'\n');
fs.appendFileSync('public/undon-v2/app.css','\n/* UNDON_MEMBER_V13 */\n.ud2-account-menu{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:24px 0}.ud2-account-menu a{display:flex;align-items:center;justify-content:space-between;min-height:46px;border:1px solid #b99a6266;border-radius:10px;padding:10px 14px;font-weight:750;text-decoration:none;color:inherit}.ud2-shelf-list .ud2-shelf-item .ud2-btn{white-space:normal;text-align:center}@media(max-width:540px){.ud2-shelf-list .ud2-shelf-item{flex-wrap:wrap}.ud2-shelf-list .ud2-shelf-item .ud2-btn{margin-left:auto}.ud2-account-menu{gap:8px}}\n');
cp.execFileSync(process.execPath,['--check',js],{stdio:'inherit'});
if(preserved.some((f,i)=>hash(f)!==before[i]))throw Error('V13_PRESERVED_SOURCE_CHANGED');
// Real calculation adapter test, no language model or customer data.
const test='scripts/test-undon-member-time-v13.mjs';
fs.writeFileSync(test,[
 "import assert from 'node:assert/strict';",
 "import {calculatedSubject} from '../src/lib/r37/calculation/precise-calendar.ts';",
 "const input={date:'1999-03-15',calendar:'solar',leap:false,gender:'남',timePrecision:'exact'};",
 "const cases=[[5,29,'寅'],[5,30,'卯'],[7,0,'卯'],[7,29,'卯'],[7,30,'辰']];",
 "const actual=cases.map(([hour,minute,expected])=>{const p=calculatedSubject({...input,hour,minute},'QA','2027-01-01').pillars.find(p=>p.pillar==='hour');return {hour,minute,expected,actual:p?.branchHanja};});",
 "console.log('UNDON_ACTUAL_TIME_BOUNDARY '+JSON.stringify(actual));",
 "for(const c of actual)assert.equal(c.actual,c.expected,'TIME_CORRECTION '+c.hour+':'+c.minute);",
 "const selected=calculatedSubject({...input,hour:6,minute:0,timePrecision:'two-hour'},'QA','2027-01-01').pillars.find(p=>p.pillar==='hour');assert.equal(selected?.branchHanja,'卯');",
 "import {calculateFourPillars,lunarToSolar} from 'manseryeok';",
 "const raw=calculateFourPillars({year:1999,month:3,day:14,hour:23,minute:40,dayBoundary:'midnight',gender:'male'});",
 "const midnight=calculatedSubject({...input,hour:0,minute:10},'QA','2027-01-01');assert.equal(midnight.pillars.find(p=>p.pillar==='day')?.ganzhi,raw.dayHanja);assert.equal(midnight.pillars.find(p=>p.pillar==='hour')?.ganzhi,raw.hourHanja);",
 "const lunar=lunarToSolar(1999,3,15,false),lunarRaw=calculateFourPillars({...lunar,hour:6,minute:30,dayBoundary:'midnight',gender:'male'});const lunarActual=calculatedSubject({...input,calendar:'lunar',hour:7,minute:0},'QA','2027-01-01');assert.equal(lunarActual.pillars.find(p=>p.pillar==='hour')?.ganzhi,lunarRaw.hourHanja);",
 "assert.throws(()=>calculatedSubject({...input,date:'1999-02-30',hour:7,minute:0},'QA','2027-01-01'));",
 "import {buildEvidence} from '../src/lib/r37/evidence.ts';",
 "const evidence=buildEvidence({product:'compatibility',birth:{...input,hour:7,minute:0},partner:{...input,hour:7,minute:30},question:''},new Date('2026-12-22T01:00:00Z'));assert.equal(evidence.subjects[0].pillars.find(p=>p.pillar==='hour').branchHanja,'卯');assert.equal(evidence.subjects[1].pillars.find(p=>p.pillar==='hour').branchHanja,'辰');assert.equal(evidence.birthInputs[0].hour,7);assert.equal(evidence.birthInputs[0].minute,0);",
 "console.log('UNDON_MEMBER_TIME_BOUNDARY_PASS exact, direct branch, midnight, lunar, invalid date and pair evidence; no model calls')"
].join('\n'));
cp.execFileSync(process.execPath,['--import','./scripts/register-test-typescript.mjs',test],{stdio:'inherit'});
console.log('UNDON_MEMBER_V13_PASS '+JSON.stringify({accountServerShelf:true,ownerScope:true,profileDate:true,correctedTime:true,support:true,compactMenu:true,stories:26,reviews:28,paidProducts:11,engineChanged:false}));
