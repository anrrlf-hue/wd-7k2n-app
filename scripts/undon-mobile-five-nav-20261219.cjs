'use strict';
/**
 * UNDON_MOBILE_FIVE_NAV_20261219
 * Approved scope: show top brand + "내 풀이", bottom discovery five tabs.
 * Explicit non-scope: door video, saju engine, payment, auth, quotas, prices, art.
 */
const fs=require('node:fs'),crypto=require('node:crypto');
const paths={
 world:'src/components/undon-world.tsx',
 worldCSS:'src/components/undon-home-fix.css',
 r37:'public/undon-v2/app.js',
 r37CSS:'public/undon-v2/app.css',
 door:'src/components/undon-door-entrance.tsx'
};
function die(c,m){if(!c)throw Error('UNDON_5NAV_GUARD_'+m)}
for(const p of Object.values(paths))die(fs.existsSync(p),'MISSING_'+p);
let w=fs.readFileSync(paths.world,'utf8'),wc=fs.readFileSync(paths.worldCSS,'utf8');
let a=fs.readFileSync(paths.r37,'utf8'),ac=fs.readFileSync(paths.r37CSS,'utf8');
const doorBefore=fs.readFileSync(paths.door,'utf8');
const doorHash=crypto.createHash('sha256').update(doorBefore).digest('hex');
die(doorBefore.includes('door-entry-final.mp4'),'ORIGINAL_VIDEO_MISSING');
die(w.includes('uc-primary-mobile')&&w.includes('uc-primary-nav'),'react approved nav version missing');
die(a.includes('function undonFinalMobileNav()')&&a.includes('function undonInputNavigation()'),'r37 approved nav version missing');
die(!w.includes('UNDON_MOBILE_FIVE_NAV_20261219')&&!a.includes('UNDON_MOBILE_FIVE_NAV_20261219'),'already modified');
const unique=(s,oldVal,newVal,name)=>{
 const n=s.split(oldVal).length-1;
 die(n===1,name+'_COUNT_'+n);
 return s.replace(oldVal,newVal);
};
// Customer homepage/all React nav: keep top brand and its existing text-labelled My Reading link unchanged.
// Restore 5 discovery links only in a viewport-fixed mobile nav, NOT under sticky header.
const start=w.indexOf('<nav className="uc-mobile uc-primary-mobile"');
const end=w.indexOf('</nav>',start)+6;
die(start>0&&end>start&&end-start<1200,'REACT_MOBILE_NAV_BOUNDARY');
const original=w.slice(start,end);
die(original.includes('href="/explore/my"')&&original.includes('href="/explore/all"'),'REACT_PREVIOUS_3_NAV');
const replacement='<nav className="uc-mobile uc-primary-mobile" aria-label="하단 고정 메뉴">'
 +'<a href="/explore/home" aria-current={home?"page":undefined}>⌂<small>홈</small></a>'
 +'<a href="/explore/all" aria-current={!home&&!chart?"page":undefined}>▦<small>전체 운세</small></a>'
 +'<a href="/explore/popular" aria-current={chart?"page":undefined}>♛<small>인기차트</small></a>'
 +'<a href="/celebrities">♡<small>연예인 궁합</small></a>'
 +'<a href="/explore/detail?item=tarot">✧<small>타로</small></a>'
 +'</nav>';
w=w.slice(0,start)+replacement+w.slice(end);
die(w.includes('className="uc-account" href="/explore/my">▤ 내 풀이</a>'),'TOP_MY_TEXT_MUST_BE_PRESERVED');
die(!w.slice(start,start+1000).includes('href="/explore/my"'),'MOBILE_NO_DUPLICATE_MY');
// R37 detail/reader upper-right: turn glyph-only bookmark into glyph + readable text; desktop keeps 3 main links.
a=unique(a,'class="ud2-head-library" aria-label="내 풀이">▤</a>',
            'class="ud2-head-library" aria-label="내 풀이"><span aria-hidden="true">▤</span><span>내 풀이</span></a>',
            'R37_MY_TOP_LABEL');
// R37 customer detail/free/reader lower nav: existing single method owns all three tabs. Replace method only.
const mobileStart=a.indexOf('function undonFinalMobileNav(){');
const mobileEnd=a.indexOf('\nfunction ',mobileStart+20);
die(mobileStart>0&&mobileEnd>mobileStart&&mobileEnd-mobileStart<1100,'R37_MOBILE_METHOD_BOUNDARY');
const previous=a.slice(mobileStart,mobileEnd);
die(previous.includes('const links=')&&previous.includes('"/explore/my"'),'R37_PREVIOUS_3_ITEMS');
const method=[
'/* UNDON_MOBILE_FIVE_NAV_20261219 */',
'function undonFinalMobileNav(){',
' const links=[["/explore/home","⌂","홈","home"],["/explore/all","▦","전체 운세","catalog"],["/explore/popular","♛","인기차트","popular"],["/celebrities","♡","연예인 궁합","celebrity"],["/explore/detail?item=tarot","✧","타로","tarot"]];',
' const current=screen.name==="home"?"home":screen.name==="popular"?"popular":screen.name==="detail"&&screen.item==="tarot"?"tarot":screen.name==="catalog"||screen.name==="relations"||screen.name==="detail"?"catalog":"";',
' return \'<nav class="ud2-mobile-nav ud2-primary-mobile" aria-label="하단 고정 메뉴">\'+links.map(([href,icon,label,key])=>\'<a \'+(key==="celebrity"?"":"data-nav ")+\'href="\'+href+\'" class="\'+(current===key?"current":"")+\'"><b aria-hidden="true">\'+icon+\'</b><span>\'+label+\'</span></a>\').join("")+\'</nav>\';',
'}'].join('\n');
a=a.slice(0,mobileStart)+method+a.slice(mobileEnd);
// Immersive birth input: upper brand + labeled My Reading; lower five; desktop retains original three actions.
const inputStart=a.indexOf('function undonInputNavigation(){'),inputEnd=a.indexOf('\n/* UNDON_UNIFIED_NAV_V1 */',inputStart);
die(inputStart>0&&inputEnd>inputStart&&inputEnd-inputStart<800,'IMMERSIVE_NAV_BOUNDARY');
const beforeInput=a.slice(inputStart,inputEnd);
die(beforeInput.includes('class="ud2-input-nav"')&&beforeInput.includes('href="/explore/my"'),'IMMERSIVE_PREVIOUS_NAV');
const input=[
'function undonInputNavigation(){',
' return \'<div class="ud2-input-mobile-header" aria-label="상단 이동 메뉴"><a data-nav href="/explore/home" class="ud2-input-mobile-brand">運·돈</a><a data-nav href="/explore/my" class="ud2-input-mobile-library"><span aria-hidden="true">▤</span><span>내 풀이</span></a></div>\'+',
' \'<nav class="ud2-input-nav" aria-label="하단 고정 메뉴">\'',
' +\'<a data-nav href="/explore/home" class="ud2-input-brand" aria-label="운·돈 홈">運·돈</a>\'',
' +\'<a data-nav href="/explore/home" class="ud2-input-item-home">홈</a>\'',
' +\'<a data-nav href="/explore/all" class="ud2-input-item-all">전체 운세</a>\'',
' +\'<a data-nav href="/explore/popular" class="ud2-input-item-popular">인기차트</a>\'',
' +\'<a href="/celebrities" class="ud2-input-item-celeb">연예인 궁합</a>\'',
' +\'<a data-nav href="/explore/detail?item=tarot" class="ud2-input-item-tarot">타로</a>\'',
' +\'<a data-nav href="/explore/my" class="ud2-input-item-library">내 풀이</a></nav>\';',
'}'].join('\n');
a=a.slice(0,inputStart)+input+a.slice(inputEnd);
die(a.includes('function freeTail(')&&a.includes('function bookReader(')&&a.includes('UNDON_MANSE_VIEW_V1'),'reading code must remain');
// Additional CSS scoped to navigation only. Order is after approved base + fixed menu styles.
const wcAdd=[
'/* UNDON_MOBILE_FIVE_NAV_20261219 — React 5 fixed discovery tabs */',
'@media(max-width:760px){',
' .uc .uc-primary-mobile{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));z-index:120;padding:6px 3px calc(7px + env(safe-area-inset-bottom));}',
' .uc .uc-primary-mobile a{font-size:21px;min-width:0;min-height:47px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;}',
' .uc .uc-primary-mobile a small{font-size:10px;line-height:1.2;letter-spacing:-.04em;white-space:nowrap;}',
' .uc .uc-header .uc-account{display:flex;align-items:center;gap:5px;min-height:39px;font-size:13px;white-space:nowrap;}',
'}'
].join('\n')+'\n';
const aAdd=[
'/* UNDON_MOBILE_FIVE_NAV_20261219 — R37 five discovery tabs, labeled upper library */',
'@media(max-width:640px){',
' #undon-rebuild .ud2-head-library{display:flex;align-items:center;justify-content:center;gap:5px;font-size:13px;line-height:1.25;font-weight:700;min-height:40px;white-space:nowrap;}',
' #undon-rebuild .ud2-head-library span:first-child{font-size:21px;line-height:1;}',
' #undon-rebuild .ud2-mobile-nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:0;padding:6px 2px calc(7px + env(safe-area-inset-bottom));z-index:120;}',
' #undon-rebuild .ud2-mobile-nav a{min-width:0;min-height:47px;font-size:10px;gap:3px;text-align:center;padding:3px 1px;}',
' #undon-rebuild .ud2-mobile-nav a b{font-size:20px;line-height:1.1;}',
' #undon-rebuild .ud2-mobile-nav a span{font-size:10px;line-height:1.2;white-space:nowrap;letter-spacing:-.04em;}',
' #undon-rebuild .ud2-input-mobile-header{display:flex;position:fixed;top:0;left:0;right:0;z-index:149;min-height:53px;padding:7px 15px;box-sizing:border-box;align-items:center;justify-content:space-between;background:#181b25ef;border-bottom:1px solid #b38d6166;backdrop-filter:blur(13px);}',
' #undon-rebuild .ud2-input-mobile-header a{color:#f5dfbd;font-size:13px;text-decoration:none;font-weight:700;}',
' #undon-rebuild .ud2-input-mobile-header .ud2-input-mobile-brand{font:800 22px/1.15 "Noto Serif KR",Batang,serif;color:#e9c893;}',
' #undon-rebuild .ud2-input-mobile-library{display:flex;align-items:center;gap:5px;min-height:40px;}',
' #undon-rebuild .ud2-input-mobile-library span:first-child{font-size:20px;}',
' #undon-rebuild .ud2-input-nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:0;bottom:0;top:auto;z-index:149;padding:6px 3px calc(7px + env(safe-area-inset-bottom));min-height:62px;height:auto;}',
' #undon-rebuild[data-screen=input] .ud2-input-nav>a.ud2-input-brand,#undon-rebuild[data-screen=input] .ud2-input-nav>a.ud2-input-item-library{display:none!important;visibility:hidden!important;}',
' #undon-rebuild .ud2-input-nav>a:not(.ud2-input-brand):not(.ud2-input-item-library){min-width:0;min-height:45px;display:flex;align-items:center;justify-content:center;text-align:center;padding:3px 1px;white-space:normal;font-size:10px;font-weight:650;letter-spacing:-.04em;}',
' #undon-rebuild[data-screen=input] .ud2-v8-intake{padding-top:53px;padding-bottom:calc(86px + env(safe-area-inset-bottom));}',
'}',
'@media(min-width:641px){',
' #undon-rebuild .ud2-input-mobile-header{display:none;}',
' #undon-rebuild .ud2-input-nav .ud2-input-item-popular,#undon-rebuild .ud2-input-nav .ud2-input-item-celeb,#undon-rebuild .ud2-input-nav .ud2-input-item-tarot{display:none;}',
'}'
].join('\n')+'\n';
fs.writeFileSync(paths.world,w,'utf8');
fs.appendFileSync(paths.worldCSS,'\n'+wcAdd,'utf8');
fs.writeFileSync(paths.r37,a,'utf8');
fs.appendFileSync(paths.r37CSS,'\n'+aAdd,'utf8');
die(crypto.createHash('sha256').update(fs.readFileSync(paths.door)).digest('hex')===doorHash,'VIDEO_MUTATION');
const navCheck={
 mobileFive:['홈','전체 운세','인기차트','연예인 궁합','타로'],
 top:['運·돈','내 풀이'],
 doorVideoSha256:doorHash,
 preservedDoor:true,existingWriterUntouched:true,
 noUserDataOrCommerceChanges:true, catalogAndReadersPreserved:true
};
console.log('UNDON_MOBILE_FIVE_NAV_PASS '+JSON.stringify(navCheck));
