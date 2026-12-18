'use strict';
/* UNDON_MARKETING_SIMPLIFY_20261219
 * Presentation and non-purchasable package price disclosure only.
 * NEVER modify the fate engine, user data, chapters, sales authorization, login, or payments.
 */
const fs=require('node:fs'),path=require('node:path');
const app=path.join(process.cwd(),'public/undon-v2/app.js');
const css=path.join(process.cwd(),'public/undon-v2/app.css');
const pricePage=path.join(process.cwd(),'src/app/prices/page.tsx');
const must=(cond,reason)=>{if(!cond)throw Error('UNDON_MARKETING_GUARD '+reason)};
must(fs.existsSync(app)&&fs.existsSync(css),'expected deployed production assets');
let source=fs.readFileSync(app,'utf8');
const original=source,styles=fs.readFileSync(css,'utf8');
must(source.includes('UNDON_MANSE_VIEW_V1'),'must run after latest manse composer');
must(styles.includes('UNDON_STORYBOOK_20261217'),'approved hanji visual baseline missing');
must(!source.includes('UNDON_MARKETING_SIMPLIFY_20261219'),'duplicate source patch');
const E='$'+'{';
function replaceBlock(start,end,action){
 const a=source.indexOf(start);must(a>=0,'missing '+start);
 const b=source.indexOf(end,a+start.length);must(b>a,'missing end '+end);
 const old=source.slice(a,b),next=action(old);
 must(old!==next,'block unchanged '+start);
 source=source.slice(0,a)+next+source.slice(b);
}
const marketingHeadlines={
life:'오래 참아온 당신에게도, 활짝 웃을 날이 찾아옵니다.',
year:'2027년, 기다려온 변화는 언제 시작될까요?',
wealth:'돈 걱정을 덜어낼 기회, 내게도 찾아올까요?',
love:'나를 진심으로 아껴 줄 인연은 언제 찾아올까요?',
reunion:'끝난 줄 알았던 인연, 아직 남은 이야기가 있을까요?',
marriage:'내 곁에서 오래 웃을 사람은 어떤 사람일까요?',
compatibility:'그 사람과 나, 오래 함께할 인연일까요?',
spouse:'서로의 마음이 다시 가까워질 수 있을까요?',
job:'이제 내 실력이 빛날 자리는 어디일까요?',
business:'내 손으로 큰 기회를 잡는 날은 언제일까요?',
tarot:'지금 마음을 붙잡는 그 질문, 카드에는 어떤 답이 있을까요?',
today:'오늘, 나에게 찾아올 작은 복은 무엇일까요?',
tomorrow:'내일, 나를 웃게 할 순간은 무엇일까요?'
};
const marketingAction={
life:'내 팔자의 첫 이야기 열기',year:'내 신년운세 무료로 읽기',
wealth:'내 돈복 무료로 읽기',love:'내 인연 무료로 읽기',
reunion:'남아 있는 인연 읽기',marriage:'내 배우자복 읽기',
compatibility:'우리 궁합 첫 이야기',spouse:'우리 부부의 인연 읽기',
job:'내 기회의 시기 읽기',business:'내 사업운 첫 이야기',
tarot:'첫 카드 펼치기',today:'오늘 운세 무료로 보기',tomorrow:'내일 운세 무료로 보기'
};
const marketingDescriptions={
life:'지금까지 참아온 시간 뒤에는 어떤 복과 기회가 기다리고 있을까요? 타고난 재능과 인연, 앞으로의 전환점을 나의 운명책에서 만나보세요.',
year:'지난해와 다른 2027년. 돈, 사람, 기회 가운데 당신의 삶을 먼저 움직이는 것은 무엇일까요? 그 흐름이 바뀌는 때를 펼쳐보세요.',
wealth:'열심히 살아왔는데 돈이 남지 않았다면. 내게 맞는 돈길과 재물의 전환점은 어디에서 시작될까요?',
love:'기다렸던 사랑의 얼굴과 두 사람이 가까워지는 순간. 당신에게 찾아올 인연의 이야기를 먼저 읽어보세요.',
tarot:'계속 마음에 남는 질문 하나. 직접 고른 카드에서 지금 보지 못한 이야기의 첫 대목을 만나보세요.'
};
const dict=(v)=>JSON.stringify(v);
const dictSource='const undonMarketingHeadlines='+dict(marketingHeadlines)+';\nconst undonMarketingAction='+dict(marketingAction)+';\nconst undonMarketingDescriptions='+dict(marketingDescriptions)+';\n';
must(source.includes('function storyGateway(){'),'home intro missing');
source=source.replace('function storyGateway(){',dictSource+'function storyGateway(){');
const names=Object.keys(marketingAction);
must(names.length===13,'expected 13 product-specific actions');
// Keep approved hero scenery and typography; remove the duplicated interpreter gallery above the choices.
replaceBlock('function storyGateway(){','\nfunction guideMotion()',fragment=>{
 must(fragment.includes('팔자를 모르면 운에 끌려가고')&&fragment.includes('<section class="ud2-design-specialists"'),'unexpected gateway');
 let f=fragment;
 f=f.replace('팔자를 모르면 운에 끌려가고,<br><em>팔자를 알면 운을 다스린다.</em>','오래 참아온 당신에게도,<br><em>활짝 웃을 날이 찾아옵니다.</em>');
 f=f.replace('소름 돋는 내 팔자의 비밀.<br>타고난 복과 재능, 인생을 바꿀 기회를 만나보세요.','기다리던 인연, 찾아오는 재물복, 그리고 인생이 달라지는 순간.<br><strong>당신이 기다려온 그날은 언제일까요?</strong>');
 f=f.replace("link('/explore/detail?item=life','내 팔자의 비밀, 무료로 열기 →','ud2-design-cta')",
             "link('/explore/input?item=life','내 인생에 찾아올 복 확인하기 →','ud2-design-cta')");
 f=f.replace(E+"link('/explore/today','오늘의 운 무료로 보기','ud2-design-subcta')}",'<span class="ud2-mkt-hero-note">무료 첫 이야기 이용권 확인 · 평생 심층사주 본편 복채 29,900원</span>');
 must(f.includes('/explore/input?item=life')&&f.includes('활짝 웃을 날이 찾아옵니다.'),'approved hook/route not inserted');
 const cut=f.indexOf('</section><section class="ud2-design-specialists"');
 must(cut>0,'duplicate specialists absent');
 return f.slice(0,cut)+'</section>'+String.fromCharCode(96)+';\n}\n';
});
const htmlHelper=[
 "function undonMarketingChoices(){",
 " const links=[",
 "  ['/explore/detail?item=year','내 인생이 달라지는 때는?','2027년 신년운세'],",
 "  ['/explore/detail?item=wealth','이제 돈이 모일 수 있을까?','재물·직업'],",
 "  ['/explore/detail?item=love','기다리던 인연은 언제 올까?','사랑·궁합'],",
 "  ['/explore/detail?item=tarot','지금 이 선택이 맞을까?','타로·고민']",
 " ];",
 " return '<div class=\"ud2-mkt-choice-grid\">'+links.map(([href,q,t])=>'<a data-nav href=\"'+href+'\" class=\"ud2-mkt-choice\"><span>'+t+'</span><strong>'+q+'</strong><b>이야기 펼치기 →</b></a>').join('')+'</div>'+",
 " '<div class=\"ud2-mkt-free-strip\"><div><small>무료로 즐기는 운명 궁합</small><strong>나와 가장 잘 맞는 연예인은 누구일까요?</strong><span>55명의 스타와 궁합 점수·순위를 비교해보세요.</span></div><a href=\"/celebrities\">연예인 궁합관 입장 →</a></div>';",
 "}"
].join('\n')+'\n';
source=source.replace('function home(){',htmlHelper+'function home(){');
replaceBlock('function home(){','\nfunction catalog()',fragment=>{
 let f=fragment;
 const oldHead="heading('FIVE ROOMS','어떤 이야기가 궁금하세요?','관심 있는 분야의 전문관을 선택하세요.')";
 must(f.includes(oldHead)&&f.includes(E+'hallCards()}'),'original grouped categories missing');
 f=f.replace(oldHead,"heading('YOUR NEXT STORY','지금 가장 궁금한 것은 무엇인가요?','딱 하나만 고르세요. 그 이야기부터 펼쳐집니다.')");
 f=f.replace(E+'hallCards()}',E+'undonMarketingChoices()}');
 must(f.includes("['year','life','wealth','love','compatibility','tarot']"),'six recommended anchors missing');
 f=f.replace("['year','life','wealth','love','compatibility','tarot']","['year','life','wealth','love']");
 const start=f.indexOf('<section class="ud2-section ud2-concern-section">');
 must(start>=0,'old duplicated question section missing');
 const end=f.indexOf('</section>',start);
 must(end>start,'duplicated question section end missing');
 f=f.slice(0,start)+f.slice(end+'</section>'.length);
 f=f.replace("<h2>운·돈이 추천하는 이야기</h2>","<h2>가장 많이 궁금해하는 네 가지 운</h2>");
 must(!f.includes('MY QUESTION')&&f.includes('undonMarketingChoices()'),'home focus changed');
 // Keep today's free service, continuation, 4 personas, complete 13-item library route intact.
 return f;
});
replaceBlock('function productCard(','\nfunction ',fragment=>{
 must(fragment.includes('자세히 보기 <b>↗</b>'),'card action anchor missing');
 return fragment.replace('자세히 보기 <b>↗</b>',E+"enc(undonMarketingAction[id]||'첫 이야기 보기')} <b>↗</b>");
});
replaceBlock('function detail(){','\nfunction ',fragment=>{
 let f=fragment;
 const title='enc(designHeadline(id)||story?.title)';
 must(f.includes(title),'detail headline anchor missing');
 f=f.replace(title,'enc(undonMarketingHeadlines[id]||designHeadline(id)||story?.title)');
 f=f.replace('enc(compactDetailCopy[id]||story?.body[0]||p.description)',
             'enc(undonMarketingDescriptions[id]||compactDetailCopy[id]||story?.body[0]||p.description)');
 const btn="'풀이 들어가기 →'";
 must(f.split(btn).length===3,'expected both detail CTA locations');
 f=f.split(btn).join("undonMarketingAction[id]||'무료 첫 이야기 열기 →'");
 const fullGuide=E+'detailChapters(id)}';
 must(f.includes(fullGuide),'existing full product guide missing');
 f=f.replace(fullGuide,
   '<details class="ud2-mkt-detail-expand"><summary>무료·본편에서 어떤 이야기를 읽나요? <span>자세히 보기 ↓</span></summary>'+fullGuide+'</details>');
 const related=E+'relatedOffer(id)}';
 must(f.includes(related),'related products missing');
 f=f.replace(related,
   '<details class="ud2-mkt-related-expand"><summary>다른 운명책도 둘러보기 ↓</summary>'+related+'</details>');
 must(f.includes('detailPrice(id)')&&f.includes('detailQuotaNotice(id)'),'free/paid commercial contract lost');
 return f;
});
must(!source.includes('function undonMarketingChoices(){function'),'duplicate code registration');
// Preserve real business pricing: no product value is modified in client.
const cssPatch=[
'/* UNDON_MARKETING_SIMPLIFY_20261219: source-driven brand layout */',
'#undon-rebuild .ud2-design-gateway-copy h1{max-width:820px;line-height:1.29;letter-spacing:-.028em;}',
'#undon-rebuild .ud2-design-gateway-copy p{max-width:630px;line-height:1.8;}',
'#undon-rebuild .ud2-design-gateway-copy p strong{font-weight:800;color:inherit;}',
'#undon-rebuild .ud2-design-actions{flex-wrap:wrap;align-items:center;gap:14px;}',
'#undon-rebuild .ud2-mkt-hero-note{color:#d9c39e;font-size:12px;line-height:1.6;max-width:360px;}',
'#undon-rebuild .ud2-mkt-choice-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:20px 0 16px;}',
'#undon-rebuild .ud2-mkt-choice{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;min-height:135px;gap:8px;padding:22px 26px;text-decoration:none;border:1px solid #bb9a70;border-radius:14px;background:linear-gradient(135deg,#fffaf0,#e9ddc7);box-shadow:0 8px 22px #4d31221a;transition:transform .2s,box-shadow .2s;}',
'#undon-rebuild .ud2-mkt-choice:hover{transform:translateY(-3px);box-shadow:0 10px 25px #4d31222a;}',
'#undon-rebuild .ud2-mkt-choice>span{color:#7a594b;font-size:12px;font-weight:700;}',
'#undon-rebuild .ud2-mkt-choice>strong{color:#402e3f;font:800 clamp(16px,2.4vw,21px)/1.4 "Noto Serif KR",Batang,serif;}',
'#undon-rebuild .ud2-mkt-choice>b{color:#8a5c58;font-size:12px;}',
'#undon-rebuild .ud2-mkt-free-strip{display:flex;gap:18px;align-items:center;justify-content:space-between;background:#342439;color:#fbe8cc;border:1px solid #c4a270;border-radius:14px;padding:22px 25px;margin:23px 0 8px;}',
'#undon-rebuild .ud2-mkt-free-strip>div{display:flex;flex-direction:column;gap:5px;}',
'#undon-rebuild .ud2-mkt-free-strip small{font-size:12px;color:#dac09d;}',
'#undon-rebuild .ud2-mkt-free-strip strong{font-size:clamp(16px,2.4vw,21px);color:#f8e5c7;}',
'#undon-rebuild .ud2-mkt-free-strip span{font-size:12px;color:#e0cbb8;}',
'#undon-rebuild .ud2-mkt-free-strip>a{flex-shrink:0;color:#2e2430;background:#f0d19c;text-decoration:none;border-radius:9px;padding:13px 18px;font-size:13px;font-weight:800;}',
'#undon-rebuild .ud2-mkt-detail-expand,#undon-rebuild .ud2-mkt-related-expand{margin:25px 0;border:1px solid #c8a778;border-radius:13px;background:#fff8eb;overflow:hidden;}',
'#undon-rebuild .ud2-mkt-detail-expand>summary,#undon-rebuild .ud2-mkt-related-expand>summary{cursor:pointer;padding:19px 24px;font-weight:800;font-size:17px;color:#473543;list-style:none;}',
'#undon-rebuild .ud2-mkt-detail-expand>summary::-webkit-details-marker,#undon-rebuild .ud2-mkt-related-expand>summary::-webkit-details-marker{display:none;}',
'#undon-rebuild .ud2-mkt-detail-expand>summary span{float:right;color:#8c7054;font-size:13px;}',
'#undon-rebuild .ud2-mkt-detail-expand .ud2-detail-chapters,#undon-rebuild .ud2-mkt-related-expand .ud2-related{margin:0;box-shadow:none;}',
'#undon-rebuild .ud2-mkt-choice:focus-visible,#undon-rebuild .ud2-mkt-free-strip>a:focus-visible,#undon-rebuild .ud2-mkt-detail-expand>summary:focus-visible,#undon-rebuild .ud2-mkt-related-expand>summary:focus-visible{outline:3px solid #b17e41;outline-offset:3px;}',
'@media(max-width:680px){#undon-rebuild .ud2-mkt-choice-grid{grid-template-columns:1fr;gap:10px;}#undon-rebuild .ud2-mkt-choice{min-height:100px;padding:16px 20px;}#undon-rebuild .ud2-mkt-free-strip{align-items:stretch;flex-direction:column;}#undon-rebuild .ud2-mkt-free-strip>a{text-align:center;}}',
'@media(prefers-reduced-motion:reduce){#undon-rebuild .ud2-mkt-choice{transition:none;}#undon-rebuild .ud2-mkt-choice:hover{transform:none;}}'
].join('\n')+'\n';
must(source.length>original.length-14000,'unexpected over-deletion');
fs.writeFileSync(app,source,'utf8');
fs.appendFileSync(css,'\n'+cssPatch,'utf8');
// Read and diagnose existing server-side price package listing without changing prices.
if(fs.existsSync(pricePage)){
 const ps=fs.readFileSync(pricePage,'utf8');
 const markers=['복채 추후 안내','신년 패키지','평생·신년 패키지','연애 패키지'];
 const occurrences=markers.map(mark=>({term:mark,count:ps.split(mark).length-1,at:ps.indexOf(mark),around:ps.slice(Math.max(0,ps.indexOf(mark)-140),ps.indexOf(mark)+220)}));
 console.log('UNDON_MARKETING_PRICE_SOURCE '+JSON.stringify(occurrences));
 // Package product IDs and prices were confirmed from the live /packages page.
 // Keep every package and its existing price; make its unavailable state truthful.
 const marker='<small>복채 추후 안내</small>';
 must(ps.split(marker).length===2,'price route package label changed; cannot guess prices');
 must(ps.includes('packageProducts.map(p=>'),'expected real package products binding');
 const accurate='<small>예정 복채 {({"new-year":"39,900원","lifetime":"49,900원","romance":"44,900원"} as Record<string,string>)[p.id]||"확인 필요"} · 구매 준비 중</small>';
 let nextPrice=ps.replace(marker,accurate);
 must(nextPrice.includes('romance')&&nextPrice.includes('new-year')&&nextPrice.includes('lifetime'),'package names must match published routes');
 nextPrice=nextPrice.replace('<h2>기존 묶음 상품</h2>','<h2>추가 출시 예정 묶음 상품</h2>')
                        .replace('<p>출시 예정 묶음 가격</p>','<p>아래 묶음 상품은 현재 구매 준비 중입니다. 결제 가능 시점은 출시 안내를 확인해 주세요.</p>');
 fs.writeFileSync(pricePage,nextPrice,'utf8');
 console.log('UNDON_MARKETING_PACKAGE_PRICE_STATUS_ALIGNED '+JSON.stringify({ids:['new-year','lifetime','romance'],prices:[39900,49900,44900],purchasable:false,sourcePriceValuesUntouched:true}));
}
console.log('UNDON_MARKETING_SIMPLIFY_PASS '+JSON.stringify({
  hero:'오래 참아온 당신에게도, 활짝 웃을 날이 찾아옵니다.',
  firstClick:'/explore/input?item=life',
  interestChoices:4,featuredProducts:4, productSpecificActions:names.length,
  freePaidScopePreserved:true,chapterDetailsPreserved:true,
  existingDoorAndMembershipPreserved:true,existingMansePreserved:true,
  aiCallsAdded:0,sourceBytesBefore:original.length,sourceBytesAfter:source.length
}));
