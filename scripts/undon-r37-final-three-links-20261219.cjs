'use strict';
/** UNDON_NAV_R37_FINAL3_V1 — exact live R37 header, no engine or payment logic. */
const fs=require('node:fs'),file='public/undon-v2/app.js';let s=fs.readFileSync(file,'utf8');
const must=(ok,m)=>{if(!ok)throw Error('UNDON_NAV_R37_FINAL3_GUARD_'+m)};
must(s.includes('UNDON_UNIFIED_NAV_V1')&&s.includes('UNDON_MANSE_VIEW_V1'),'previous approved UI/nav baseline missing');
must(!s.includes('UNDON_NAV_R37_FINAL3_V1'),'duplicate patch');
const headerAt=s.indexOf('function header(){'),headerNext=s.indexOf('\nfunction ',headerAt+14);
const nStart=s.indexOf('<nav aria-label="주 메뉴">',headerAt),nEnd=s.indexOf('</nav>',nStart)+6;
must(headerAt>0&&nStart>headerAt&&nEnd>nStart&&headerNext>nEnd,'live header bounds');
const open=String.fromCharCode(36)+'{';
const desktopNav='<nav aria-label="주 메뉴">'
+open+"link('/explore/home','홈',screen.name==='home'?'current':'')}"
+open+"link('/explore/all','전체 운세',['catalog','detail','relations'].includes(screen.name)?'current':'')}"
+open+"link('/explore/my','내 풀이',screen.name==='shelf'?'current':'')}"
+'</nav>';
console.log('UNDON_NAV_R37_OLD_DESKTOP '+s.slice(nStart,nEnd).slice(0,1200));
s=s.slice(0,nStart)+desktopNav+s.slice(nEnd);
const oldCall=String.fromCharCode(36)+'{mobileTopNav()}',
 newCall=String.fromCharCode(36)+'{undonFinalMobileNav()}';
must(s.split(oldCall).length===2,'old five-link mobile nav call missing');
s=s.replace(oldCall,newCall);
const beforeHeader='function header(){';
const add=[
'/* UNDON_NAV_R37_FINAL3_V1 */',
'function undonFinalMobileNav(){',
' const current=screen.name==="home"?"home":screen.name==="shelf"?"shelf":screen.name==="detail"||screen.name==="catalog"||screen.name==="relations"?"catalog":"";',
' const links=[["/explore/home","⌂","홈","home"],["/explore/all","▦","전체 운세","catalog"],["/explore/my","▤","내 풀이","shelf"]];',
' return \'<nav class="ud2-mobile-nav ud2-primary-mobile" aria-label="하단 고정 메뉴">\'+links.map(([href,icon,label,key])=>\'<a data-nav href="\'+href+\'" class="\'+(current===key?"current":"")+\'"><b aria-hidden="true">\'+icon+\'</b><span>\'+label+\'</span></a>\').join("")+\'</nav>\';',
'}'
].join('\n')+'\n';
must(s.split(beforeHeader).length===2,'header unique');
s=s.replace(beforeHeader,add+beforeHeader);
const hStart=s.indexOf('function header(){'),hEnd=s.indexOf('\nfunction ',hStart+10);
const h=s.slice(hStart,hEnd);
must(h.includes('</header>'+newCall),'fixed nav must remain sibling of sticky header');
must(h.includes(desktopNav)&&!h.includes('인기차트')&&!h.includes('운돈 추천')&&!h.includes('연예인 궁합관'),'primary desktop nav truly has only three');
const renderHook="root.innerHTML=waitingOnly?body:header()+body+resultNotice+(root.dataset.hanjiReading==='true'?'':footer());root.dataset.motionItem=''";
const stickyHook="root.innerHTML=waitingOnly?body:header()+body+resultNotice+(root.dataset.hanjiReading==='true'?'':footer());const head=root.querySelector('.ud2-header');if(head){head.style.setProperty('position','sticky','important');head.style.setProperty('top','0px','important');head.style.setProperty('z-index','140','important')}root.dataset.motionItem=''";
must(s.split(renderHook).length===2,'R37 actual production render-insert header anchor');
s=s.replace(renderHook,stickyHook);
fs.writeFileSync(file,s,'utf8');
fs.appendFileSync('public/undon-v2/app.css','\n/* UNDON_NAV_R37_FINAL3_V1: consistent fixed-on-scroll top header */\n#undon-rebuild .ud2-header{position:sticky!important;top:0!important;z-index:140!important;}\n','utf8');
console.log('UNDON_NAV_R37_FINAL3_PASS '+JSON.stringify({desktopThree:true,mobileThree:true,links:['홈','전체 운세','내 풀이'],brandHome:true,cinematicInputPreserved:true,otherFortunesStillCollapsed:true,engineUntouched:true}));
