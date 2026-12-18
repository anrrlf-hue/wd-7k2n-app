'use strict';
/** UNDON_MARKETING_WORLD_V1: patch actual customer-visible React homepage only. */
const fs=require('node:fs');
const world='src/components/undon-world.tsx',css='src/components/undon-home-fix.css';
function must(v,m){if(!v)throw Error('UNDON_WORLD_GUARD '+m)}
must(fs.existsSync(world)&&fs.existsSync(css),'actual sources absent');
let s=fs.readFileSync(world,'utf8'),original=s,c=fs.readFileSync(css,'utf8');
must(s.length>14000&&s.length<23000,'drift world length '+s.length);
must(s.includes('export default function UndonWorld')&&s.includes('2027년, 새해 복 많이 받으세요!')&&s.includes('팔자는 타고나지만,'),'not actual live React homepage');
must(!s.includes('UNDON_MARKETING_WORLD_V1'),'patch already present');
function one(from,to,label){let n=s.split(from).length-1;must(n===1,label+' source drift count '+n);s=s.replace(from,to)}
one('2027 丁未年 · 새해 인사','運 · 돈 | 나만의 운명책','eyebrow');
one('<h2>2027년, 새해 복 많이 받으세요!</h2>',
 '<h1 className="uc-mkt-hero-title">오래 참아온 당신에게도,<br/><em>활짝 웃을 날이 찾아옵니다.</em></h1>','main copy');
one('<p>다가오는 새해, 나에게 찾아올 복과 인연을 미리 만나보세요.</p>',
 '<p className="uc-mkt-hero-sub">기다리던 인연, 찾아오는 재물복, 그리고 인생이 달라지는 순간.<br/><strong>당신이 기다려온 그날은 언제일까요?</strong></p>','subtitle');
one('<p className="uc-featured-price">무료 미리보기 · 본편 19,900원</p>',
 '<p className="uc-featured-price">평생 심층사주 첫 이야기 이용권 확인 · 본편 복채 29,900원</p>','life price');
one('<a className="uc-primary" href="/explore/detail?item=year">2027년 신년운세 무료 미리보기 →</a>',
 '<a className="uc-primary uc-mkt-main-action" href="/explore/input?item=life">내 인생에 찾아올 복 확인하기 →</a>','direct life CTA');
one('<section className="uc-daily" data-new-year="2027"','<section className="uc-daily uc-mkt-hero" data-new-year="2027"','hero design');
const choices=[
'<section className="uc-section uc-mkt-choices" aria-label="관심사별 운세 선택">',
'<div className="uc-heading"><div><small>당신이 기다리는 변화</small><h2>지금 가장 궁금한 것은 무엇인가요?</h2></div></div>',
'<div className="uc-mkt-choice-grid">',
'<a className="uc-mkt-choice" href="/explore/detail?item=year"><small>2027 신년운세</small><strong>내 운이 달라지는 때는?</strong><span>운명의 첫 장 펼치기 →</span></a>',
'<a className="uc-mkt-choice" href="/explore/detail?item=wealth"><small>재물·일</small><strong>이제 돈이 모일 수 있을까?</strong><span>내 돈복 펼쳐보기 →</span></a>',
'<a className="uc-mkt-choice" href="/explore/detail?item=love"><small>사랑·궁합</small><strong>기다리던 인연은 언제 올까?</strong><span>인연 이야기 열기 →</span></a>',
'<a className="uc-mkt-choice" href="/explore/detail?item=tarot"><small>타로·고민</small><strong>지금 이 선택이 맞을까?</strong><span>첫 카드 펼치기 →</span></a>',
'</div></section>'].join('');
one('</section><section className="uc-daily" aria-label="연예인 궁합관"',
 '</section>'+choices+'<section className="uc-daily" aria-label="연예인 궁합관"','interests');
one('<div className="uc-grid uc-featured-grid">{recommend.map(id=><Card key={id} id={id}/>)}</div>',
 '<div className="uc-grid uc-featured-grid">{recommend.slice(0,4).map(id=><Card key={id} id={id}/>)}</div>','featured four');
one('<h2>운돈 추천</h2><p>돈과 사랑, 인생의 갈림길. 당신도 몰랐던 팔자의 복부터 가장 알고 싶은 운명의 순간까지 펼쳐보세요.</p>',
 '<h2>지금 가장 기다리는 네 가지 운</h2><p>돈, 사랑, 인생의 반전. 그중 가장 궁금한 이야기부터 시작하세요.</p>','featured copy');
const actions={year:'내 신년운세 첫 이야기',life:'내 팔자의 첫 이야기',wealth:'내 돈복 무료로 읽기',love:'내 인연 무료로 읽기',compatibility:'우리 궁합 첫 이야기',reunion:'남아 있는 인연 읽기',marriage:'내 배우자복 첫 이야기',spouse:'우리 부부의 인연 읽기',tarot:'첫 카드 펼치기',job:'내 기회의 시기 읽기',business:'내 사업운 첫 이야기'};
one('function Card({id}:{id:string})','const UNDON_MARKETING_WORLD_V1=true;\nconst marketingCardActions:Record<string,string>='+JSON.stringify(actions)+';\nfunction Card({id}:{id:string})','card actions source');
one('<span className="uc-link">팔자의 비밀 열기 ↗</span>',
 '<span className="uc-link">{marketingCardActions[id]||"첫 이야기 보기"} ↗</span>','card actions display');
const a=s.indexOf('<section className="uc-hero"><div className="uc-hero-text">'),end='</section><div className="uc-resume">',b=s.indexOf(end,a+50);
must(a>0&&b>a&&b-a<2600&&s.slice(a,b).includes('팔자는 타고나지만'),'secondary hero boundary');
s=s.slice(0,a)+s.slice(b+'</section>'.length);
const homePackageMarker='<UndonPackages/>';
const homePkgStart=s.indexOf('className="uc-featured"'),homePkgEnd=s.indexOf('className="uc-resume"',homePkgStart);
const packageAt=s.indexOf(homePackageMarker,homePkgStart);
must(homePkgStart>0&&homePkgEnd>homePkgStart&&packageAt>homePkgStart&&packageAt<homePkgEnd,'home package location');
s=s.slice(0,packageAt)+'<details className="uc-mkt-collapsed"><summary>운·돈 패키지 살펴보기 <small>현재 구매 준비 중</small></summary><UndonPackages/></details>'+s.slice(packageAt+homePackageMarker.length);
one('<section className="uc-section uc-character-world">',
 '<details className="uc-mkt-collapsed uc-mkt-personas"><summary>운·돈의 네 풀이인 만나보기</summary><section className="uc-section uc-character-world">','persona disclosure');
one('</section><Counsel/>','</section></details><Counsel/>','persona disclosure close');
must(s.includes('catalogOrder')&&s.includes('initialFreeQuota')&&s.includes('recommend.map((id,i)')&&s.includes('UndonPackages')&&s.includes('uc-character-world'),'catalog/quota/features missing');
must(c.includes('.uc .uc-daily'),'real UI CSS missing');
const add=[
'/* UNDON_MARKETING_WORLD_V1 — real React homepage, no engine changes */',
'.uc[data-world-page="home"] .uc-mkt-hero{position:relative;min-height:345px;display:flex;align-items:center;padding:clamp(28px,5vw,64px) clamp(23px,6vw,76px);border:1px solid #c6a472;border-radius:20px;background:radial-gradient(circle at 87% 22%,#bda06c40,transparent 52%),linear-gradient(130deg,#30253b,#252332 65%,#302338);box-shadow:0 18px 36px #0002;}',
'.uc[data-world-page="home"] .uc-mkt-hero>div{max-width:820px;z-index:1;}',
'.uc[data-world-page="home"] .uc-mkt-hero-title{font-family:"Noto Serif KR",Batang,serif;font-size:clamp(28px,4.6vw,52px);line-height:1.35;font-weight:800;color:#fff2dc;margin:13px 0 19px;letter-spacing:-.025em;}',
'.uc[data-world-page="home"] .uc-mkt-hero-title em{color:#f1ce94;font-style:normal;}',
'.uc[data-world-page="home"] .uc-mkt-hero-sub{color:#ede0cd;font-size:clamp(13px,1.7vw,17px);line-height:1.9;margin-bottom:21px;}',
'.uc[data-world-page="home"] .uc-mkt-hero-sub strong{color:#fff4df;font-weight:800;}',
'.uc[data-world-page="home"] .uc-mkt-hero .uc-featured-price{color:#e9d0a8;font-size:12px;}',
'.uc[data-world-page="home"] .uc-mkt-main-action{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:15px 22px;font-weight:800;font-size:15px;}',
'.uc[data-world-page="home"] .uc-mkt-choice-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px;margin-top:15px;}',
'.uc[data-world-page="home"] .uc-mkt-choice{display:flex;min-height:140px;flex-direction:column;justify-content:center;gap:9px;padding:22px 25px;border:1px solid #bfa1756e;background:linear-gradient(135deg,#30293b,#272634);border-radius:14px;color:#fff0db;text-decoration:none;transition:transform .2s,border-color .2s;}',
'.uc[data-world-page="home"] .uc-mkt-choice:hover{transform:translateY(-3px);border-color:#f0c78a;}',
'.uc[data-world-page="home"] .uc-mkt-choice small{font-size:12px;color:#dbc293;}',
'.uc[data-world-page="home"] .uc-mkt-choice strong{font:800 clamp(17px,2.2vw,22px)/1.4 "Noto Serif KR",Batang,serif;color:#fff0da;}',
'.uc[data-world-page="home"] .uc-mkt-choice span{font-size:12px;color:#eec38b;}',
'.uc[data-world-page="home"] .uc-mkt-collapsed{background:#292631;border:1px solid #bb9a6b66;border-radius:13px;margin:18px 0;overflow:hidden;}',
'.uc[data-world-page="home"] .uc-mkt-collapsed>summary{padding:17px 22px;font-size:16px;color:#f7deba;font-weight:800;cursor:pointer;list-style:none;}',
'.uc[data-world-page="home"] .uc-mkt-collapsed>summary::-webkit-details-marker{display:none;}',
'.uc[data-world-page="home"] .uc-mkt-collapsed>summary small{font-size:12px;margin-left:8px;color:#ddbea0;}',
'.uc[data-world-page="home"] .uc-mkt-collapsed .uc-section{margin:12px;}',
'.uc[data-world-page="home"] a:focus-visible,.uc[data-world-page="home"] details>summary:focus-visible{outline:3px solid #f2d19b;outline-offset:3px;}',
'@media(max-width:720px){.uc[data-world-page="home"] .uc-mkt-hero{min-height:0;padding:31px 20px;border-radius:15px;}.uc[data-world-page="home"] .uc-mkt-hero-title{font-size:clamp(26px,7vw,34px);}.uc[data-world-page="home"] .uc-mkt-hero-sub{font-size:13px;}.uc[data-world-page="home"] .uc-mkt-main-action{width:100%;}.uc[data-world-page="home"] .uc-mkt-choice-grid{grid-template-columns:1fr;gap:9px;}.uc[data-world-page="home"] .uc-mkt-choice{min-height:101px;padding:17px 19px;}}',
'@media(prefers-reduced-motion:reduce){.uc[data-world-page="home"] .uc-mkt-choice{transition:none;}.uc[data-world-page="home"] .uc-mkt-choice:hover{transform:none;}}'
].join('\n')+'\n';
fs.writeFileSync(world,s,'utf8');
fs.appendFileSync(css,'\n'+add,'utf8');
console.log('UNDON_MARKETING_WORLD_PASS '+JSON.stringify({reactActual:true,mainCopy:'오래 참아온 당신에게도, 활짝 웃을 날이 찾아옵니다.',cta:'/explore/input?item=life',interestChoices:4,featured:4,allCatalogPreserved:true,personaAndPackagesAccessible:true,freeQuotaUntouched:true,sourceBefore:original.length,sourceAfter:s.length}));
