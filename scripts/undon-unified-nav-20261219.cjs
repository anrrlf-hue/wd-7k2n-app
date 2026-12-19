'use strict';
/* UNDON_UNIFIED_NAV_V1: React landing/catalog and R37 detail/reader/input navigation. UI only. */
const fs=require('node:fs');
const pp=['src/components/undon-world.tsx','src/components/undon-home-fix.css','public/undon-v2/app.js','public/undon-v2/app.css'];
for(const p of pp)if(!fs.existsSync(p))throw Error('NAV_MISSING_'+p);
let w=fs.readFileSync(pp[0],'utf8'),wc=fs.readFileSync(pp[1],'utf8'),a=fs.readFileSync(pp[2],'utf8'),ac=fs.readFileSync(pp[3],'utf8');
const must=(c,m)=>{if(!c)throw Error('NAV_GUARD_'+m)};
must(w.includes('UNDON_MARKETING_WORLD_V1')&&wc.includes('UNDON_MARKETING_LAYOUT_POLISH_V1')&&a.includes('undonMarketingChoices()')&&a.includes('UNDON_MANSE_VIEW_V1'),'approved existing marketing/hanji/manse source absent');
must(!w.includes('UNDON_UNIFIED_NAV_V1')&&!a.includes('UNDON_UNIFIED_NAV_V1'),'already applied');
const one=(s,k,v,n)=>{must(s.split(k).length===2,n+' count '+(s.split(k).length-1));return s.replace(k,v)};
const fromW='<nav aria-label="주 메뉴"><a href="/explore/home">홈</a><a href="/explore/all">전체 운세</a><a href="/explore/popular">인기차트</a><a href="/explore/counsel">고민 상담</a><a href="/explore/my">내 풀이</a></nav>';
const toW='<nav aria-label="주 메뉴" className="uc-primary-nav"><a href="/explore/home" aria-current={home?"page":undefined}>홈</a><a href="/explore/all" aria-current={!home&&!chart?"page":undefined}>전체 운세</a><a href="/explore/my">내 풀이</a></nav>';
const wNav=w.match(/<nav aria-label="주 메뉴">[\s\S]*?<\/nav>/);must(wNav&&wNav[0].includes('/explore/home')&&wNav[0].includes('/explore/all')&&wNav[0].includes('/explore/my'),'React nav DOM anchor changed');console.log('UNDON_NAV_BASE_REACT_DESKTOP '+wNav[0].slice(0,850));w=w.replace(wNav[0],toW);
const fromM='<nav className="uc-mobile" aria-label="하단 메뉴"><a href="/explore/home">⌂<small>홈</small></a><a href="/explore/all">▦<small>운세</small></a><a href="/explore/popular">♛<small>인기차트</small></a><a href="/explore/counsel">✧<small>고민</small></a><a href="/explore/my">▤<small>내 풀이</small></a></nav>';
const toM='<nav className="uc-mobile uc-primary-mobile" aria-label="하단 고정 메뉴"><a href="/explore/home" aria-current={home?"page":undefined}>⌂<small>홈</small></a><a href="/explore/all" aria-current={!home&&!chart?"page":undefined}>▦<small>전체 운세</small></a><a href="/explore/my">▤<small>내 풀이</small></a></nav>';
const mPos=w.indexOf('className="uc-mobile"');must(mPos>0,'React mobile class missing');const mStart=w.lastIndexOf('<',mPos);const mOpenEnd=w.indexOf('>',mPos);const mTag=/^<([a-z]+)/i.exec(w.slice(mStart,mOpenEnd+1))?.[1];must(mTag&&mOpenEnd>mStart,'mobile tag boundary');const mClose='</'+mTag+'>';const mEnd=w.indexOf(mClose,mOpenEnd);must(mEnd>mOpenEnd,'mobile close boundary');const mOriginal=w.slice(mStart,mEnd+mClose.length);must(mOriginal.includes('/explore/home')&&mOriginal.includes('/explore/all'),'old mobile routes missing: '+mOriginal.slice(0,900));console.log('UNDON_NAV_BASE_REACT_MOBILE '+mOriginal.slice(0,1000));w=w.slice(0,mStart)+toM+w.slice(mEnd+mClose.length);
must(w.includes('/explore/popular')&&w.includes('/celebrities')&&w.includes('item=tarot')&&w.includes('catalogOrder'),'other features must remain reachable through sections');
const j=a.indexOf('function header(){'),k=a.indexOf('function heading(',j);
must(j>0&&k>j,'R37 header/footer boundaries');
let h=a.slice(j,k);
console.log('UNDON_NAV_BASE_R37 '+h.slice(0,1800));
h=h.replace("link('/explore/all','전체 상품'","link('/explore/all','전체 운세'");
h=h.replace("link('/explore/my','내 사주함'","link('/explore/my','내 풀이'");
const formerExtra=String.fromCharCode(36)+'{'+"link('/explore/popular','인기차트','')+link('/explore/counsel','고민 상담',screen.name==='counsel'?'current':'')"+'}';
if(h.includes(formerExtra))h=h.replace(formerExtra,'');
must(!h.slice(0,h.indexOf('function footer(){')).includes('인기차트'),'R37 extra nav selector needs review');
h=h.replace('aria-label="내 사주함"','aria-label="내 풀이"');
const toArray="[['/explore/home','⌂','홈','home'],['/explore/all','▦','전체 운세','catalog'],['/explore/my','▤','내 풀이','shelf']]";
const pStart=h.indexOf("[['/explore/home'"),pEnd=h.indexOf("]].map(([u,i,l,n])",pStart);
must(pStart>0&&pEnd>pStart&&pEnd-pStart<800,'R37 mobile menu array anchor');
h=h.slice(0,pStart)+toArray+h.slice(pEnd+2);
h=h.replace('aria-label="하단 메뉴"','aria-label="하단 고정 메뉴"');
must(h.includes("link('/explore/home'")&&h.includes("link('/explore/all'")&&h.includes("link('/explore/my'"),'R37 primary URLs missing');
a=a.slice(0,j)+h+a.slice(k);
const navMethod='function undonInputNavigation(){return \'<nav class="ud2-input-nav" aria-label="입력 중 이동 메뉴"><a data-nav href="/explore/home" class="ud2-input-brand" aria-label="운·돈 홈">運·돈</a><a data-nav href="/explore/home">홈</a><a data-nav href="/explore/all">전체 운세</a><a data-nav href="/explore/my">내 풀이</a></nav>\'}\n/* UNDON_UNIFIED_NAV_V1 */\n';
a=one(a,'function render(){',navMethod+'function render(){','input-navigation-function');
a=one(a,'root.innerHTML=body;','root.innerHTML=body+undonInputNavigation();','input-initial-dom');
a=one(a,'다른 운명책도 둘러보기 ↓','돈도, 사랑도… 아직 궁금한 운이 남아 있나요? ↓','collapsed-related-offer-label');
must(a.includes('function freeTail(')&&a.includes('function bookReader(')&&a.includes('updateCineBody('),'reading and incremental input untouched');
const wcAdd=[
'/* UNDON_UNIFIED_NAV_V1: persistent 3-item navigation */',
'.uc .uc-header{position:sticky;top:0;z-index:110;width:100%;max-width:none;box-sizing:border-box;background:#1a1a25f5;border-bottom:1px solid #a7855a66;box-shadow:0 3px 14px #0002;backdrop-filter:blur(13px);}',
'.uc .uc-header .uc-primary-nav{display:flex;gap:clamp(12px,2vw,27px);align-items:center;}',
'.uc .uc-header .uc-primary-nav a{white-space:nowrap;font-weight:650;}',
'.uc .uc-header .uc-primary-nav a[aria-current=page]{color:#f1cf9e;}',
'.uc .uc-header a:focus-visible,.uc .uc-primary-mobile a:focus-visible{outline:3px solid #f1cf9e;outline-offset:3px;}',
'@media(max-width:760px){.uc .uc-header{min-height:56px;padding:9px 15px;}.uc .uc-header .uc-primary-nav{display:none;}.uc .uc-primary-mobile{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));z-index:120;}.uc .uc-primary-mobile a{min-height:45px;font-size:22px;text-align:center;}.uc .uc-primary-mobile a[aria-current=page]{color:#f5d19c;}.uc .uc-primary-mobile a small{font-size:11px;}.uc main{padding-bottom:calc(92px + env(safe-area-inset-bottom));}}'
].join('\n')+'\n';
const acAdd=[
'/* UNDON_UNIFIED_NAV_V1: R37 content and cinematic input */',
'#undon-rebuild .ud2-header{position:sticky;top:0;z-index:110;box-shadow:0 3px 14px #0002;}',
'#undon-rebuild .ud2-input-nav{position:fixed;inset:0 0 auto 0;z-index:130;display:flex;align-items:center;justify-content:flex-end;gap:24px;height:57px;padding:8px clamp(18px,4vw,48px);box-sizing:border-box;background:#191a24f1;border-bottom:1px solid #ac885f66;backdrop-filter:blur(13px);}',
'#undon-rebuild .ud2-input-nav a{color:#f5dfba;text-decoration:none;font-size:13px;font-weight:650;white-space:nowrap;}',
'#undon-rebuild .ud2-input-nav .ud2-input-brand{font:800 20px/1.2 "Noto Serif KR",Batang,serif;color:#f4d19b;margin-right:auto;}',
'#undon-rebuild .ud2-input-nav a:focus-visible,#undon-rebuild .ud2-mobile-nav a:focus-visible{outline:3px solid #f2cc8a;outline-offset:3px;}',
'#undon-rebuild[data-screen=input] .ud2-v8-intake{padding-top:57px;}',
'@media(max-width:640px){#undon-rebuild .ud2-mobile-nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));z-index:120;}#undon-rebuild .ud2-mobile-nav a{min-height:46px;}#undon-rebuild .ud2-main{padding-bottom:calc(94px + env(safe-area-inset-bottom));}#undon-rebuild .ud2-input-nav{top:auto;bottom:0;height:calc(62px + env(safe-area-inset-bottom));padding:7px 5px calc(7px + env(safe-area-inset-bottom));gap:0;justify-content:space-around;}#undon-rebuild .ud2-input-nav .ud2-input-brand{display:none;}#undon-rebuild .ud2-input-nav>a:not(.ud2-input-brand){flex:1;min-height:44px;display:flex;align-items:center;justify-content:center;font-size:13px;}#undon-rebuild[data-screen=input] .ud2-v8-intake{padding-top:0;padding-bottom:calc(83px + env(safe-area-inset-bottom));}}'
].join('\n')+'\n';
fs.writeFileSync(pp[0],w,'utf8');fs.appendFileSync(pp[1],wcAdd,'utf8');fs.writeFileSync(pp[2],a,'utf8');fs.appendFileSync(pp[3],acAdd,'utf8');
console.log('UNDON_UNIFIED_NAV_PASS '+JSON.stringify({primary:['홈','전체 운세','내 풀이'],reactAndR37:true,stickyDesktop:true,fixedMobile:true,cinematicInputNavigation:true,otherFortunesCollapsed:true,entrancePreserved:true,readingEngineUnchanged:true,accountPaymentUnchanged:true}));
