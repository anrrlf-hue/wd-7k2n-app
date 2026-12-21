const cp=require('node:child_process');const host="https://saju-603rb4mwi-anrrlf-6100.vercel.app";const token=process.argv[2];if(!/^[A-Za-z0-9]+$/.test(token||''))throw Error('missing protected bundle token');cp.execFileSync('curl',['-fsSL','-c','/tmp/undon-r',host+'/r.cjs?_vercel_share='+token,'-o','/tmp/undon-r.cjs'],{stdio:'inherit'});cp.execFileSync(process.execPath,['/tmp/undon-r.cjs',host],{stdio:'inherit'});
{
'use strict';
const fs=require('node:fs'),crypto=require('node:crypto');
const js='public/undon-v2/app.js',css='public/undon-v2/app.css';
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
let a=fs.readFileSync(js,'utf8'),b=fs.readFileSync(css,'utf8');
if(hash(a)!=='0f4978ff41fdb23686fbe1531e6658d9b6eea55e81f8fe4c04bc33f77dc81f68'||hash(b)!=='5d33991639bd2fb999b569f50f9818667aa1e1da2c433c5477ad04d0a8bda838')throw Error('UNDON_CURRENT_BASE_MISMATCH');
function replace(old,next){if(a.split(old).length!==2)throw Error('PATCH_ANCHOR '+old.slice(0,100));a=a.replace(old,()=>next)}
const copy={
life:['지금까지의 인생은 시작에 불과했습니다.','당신의 운명이 가장 화려하게 뒤바뀌는 순간, 그때 어떤 삶을 살게 될지 펼쳐보세요.','내 인생의 전성기 보기'],
year:['2027년, 무엇이 당신의 인생을 뒤집을까요?','돈일까요, 사람일까요, 뜻밖의 기회일까요? 새해 가장 강렬한 행운의 이야기를 지금 만나보세요.','2027년 나의 행운 보기'],
wealth:['당신은 어디까지 부자가 될 수 있을까요?','큰돈이 움직이는 시기부터 재물복을 깨우는 결정적인 인연까지, 당신의 돈에 얽힌 비밀을 펼쳐보세요.','내 재물의 황금기 보기'],
love:['평생 잊지 못할 사랑.','그 사람은 언제 어떤 모습으로 당신 앞에 나타날까요? 가슴 뛰는 다음 이야기를 만나보세요.','내 운명의 사랑 보기'],
reunion:['다시 돌아올 사람인가, 평생 그리워할 사람인가.','아직 끝나지 않은 두 사람의 인연, 그 마지막 페이지를 펼쳐보세요.','두 사람의 마지막 이야기 보기'],
marriage:['당신의 마지막 사랑은 어떤 얼굴을 하고 있을까요?','첫 만남부터 결혼에 이르기까지, 두 사람의 운명 이야기를 미리 만나보세요.','내 배우자 인연 보기'],
compatibility:['이 사람과 평생을 함께할 운명일까요?','아니면 언젠가 놓아주어야 할 인연일까요? 사랑에 가려 보이지 않았던 두 사람의 이야기를 확인하세요.','우리 사랑의 운명 보기'],
spouse:['두 사람이 부부가 된 것은 우연이었을까요?','함께 누릴 복과 앞으로 맞이할 인생의 가장 큰 변화를 들여다보세요.','우리 부부의 미래 보기'],
job:['지금의 자리가 당신의 한계는 아닙니다.','능력과 가치를 인정받는 새로운 무대, 인생을 바꿀 기회의 이야기를 만나보세요.','내 인생의 다음 무대 보기'],
business:['당신은 얼마나 큰 사업을 일으킬 수 있을까요?','성공의 판을 뒤집을 시기와 사람, 숨겨진 사업가의 운을 펼쳐보세요.','내 사업의 승부처 보기'],
tarot:['그토록 알고 싶었던 답.','당신이 직접 뽑은 카드 속에 어떤 이야기가 숨어 있을까요? 마지막 카드의 비밀을 확인하세요.','카드 속 마지막 답 보기']
};
replace("function conversionQuestion(id){return approvedPurchaseQuestions[id]||approvedPurchaseQuestions.life;}",'/* UNDON_PURCHASE_DESIGN_V2 */\nconst purchaseDrama='+JSON.stringify(copy)+';\nfunction conversionQuestion(id){return purchaseDrama[id]?.[0]||approvedPurchaseQuestions[id]||approvedPurchaseQuestions.life;}\nfunction conversionPitch(id){const x=purchaseDrama[id]||purchaseDrama.life;return \'<div class="ud2-purchase-pitch"><small>본편 · 나의 운명책</small><h2>\'+enc(x[0])+\'</h2><p>\'+enc(x[1])+\'</p></div>\';}\nfunction conversionBuy(id,ready){const x=purchaseDrama[id]||purchaseDrama.life;return \'<button type="button" class="ud2-btn primary ud2-conversion-cta ud2-drama-buy" data-act="purchase-open" \'+(ready?\'\':\'disabled\')+\'><span class="ud2-drama-buy-label">\'+enc(ready?x[2]:\'이야기를 준비하고 있습니다\')+\'</span><span class="ud2-drama-buy-price">복채 \'+purchasePriceSpan(id)+\' <i aria-hidden="true">→</i></span></button>\';}');
replace("(personalizedConversionBridge(id,activeReport)||conversionQuestionBlock(id))+paidTeaser(id)","(personalizedConversionBridge(id,activeReport)||'')+conversionPitch(id)");
replace("</small><button type=\"button\" class=\"ud2-btn primary ud2-conversion-cta\" data-act=\"purchase-open\" '+(ready?'':'disabled')+'>내 본편 펼치기 · '+purchasePriceSpan(id)+' →</button>'","</small>'+conversionBuy(id,ready)");
const start=a.indexOf('function offerCard(id,report,preview){'),end=a.indexOf('function bookCover(',start);
if(start<0||end<0)throw Error('offer');
const newOffer=[
'function offerCard(id,report,preview){',
' const o=bookOfferInfo(id,report,preview),ready=!!activeRecord?.access?.sealed&&!busy||webReview&&!!report;',
' return `<section class="ud2-purchase-offer ud2-book-offer ud2-conversion-offer" data-purchase-offer="${enc(id)}"><div class="ud2-conversion-offer-head"><img src="/undon-v2/${enc(o.p.who)}.webp" alt="" width="76" height="96"><div><small>${enc(o.p.name)} · ${enc(o.who.name)}</small></div></div>${conversionPitch(id)}<div class="ud2-book-buybar">${conversionBuy(id,ready)}<small>복채 결제 화면에서 최종 금액과 조건을 확인합니다.</small></div>${socialProof(id)}</section>`;',
'}\n'].join('\n');
a=a.slice(0,start)+newOffer+a.slice(end);
replace('<label class="ud2-check"><input type="checkbox" data-field="privacyConsent"','<label class="ud2-check ud2-required-consent"><input type="checkbox" required data-field="privacyConsent"');
replace('<label class="ud2-checkout-consent"><input type="checkbox" id="ud2-checkout-agree"','<label class="ud2-checkout-consent ud2-required-consent"><input type="checkbox" required id="ud2-checkout-agree"');
b+=`
/* UNDON_PURCHASE_DESIGN_V2 — conversion only; existing reading and payment handlers retained. */
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-purchase-pitch{
  display:grid;gap:10px;padding:clamp(20px,5vw,36px);border:1px solid #b79158;border-radius:15px;
  background:radial-gradient(ellipse at 92% 0%,#42364a 0%,#252333 50%,#201e2a 100%)!important;
  text-align:left;word-break:keep-all;overflow-wrap:break-word;box-shadow:0 8px 24px #35262b29;
}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-purchase-pitch small{color:#f6cf90!important;opacity:1!important;font-size:12px!important;font-weight:750;letter-spacing:.05em}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-purchase-pitch h2{color:#fff2d7!important;opacity:1!important;text-shadow:none!important;font:800 clamp(23px,5.5vw,34px)/1.45 "Noto Serif KR",Batang,serif!important;margin:0!important}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-purchase-pitch p{color:#f4e8d9!important;opacity:1!important;text-shadow:none!important;font-size:clamp(15px,3.6vw,18px)!important;line-height:1.75!important;margin:0!important}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-drama-buy,#undon-rebuild#undon-rebuild[data-screen=checkout] .ud2-checkout-confirm{
 display:flex!important;align-items:center;justify-content:center;gap:5px;flex-direction:column;box-sizing:border-box;width:100%!important;min-height:78px!important;padding:13px 12px!important;
 background:linear-gradient(125deg,#ffe0a0,#eab75f 60%,#f8d38d)!important;border:1px solid #9c6c30!important;border-radius:13px!important;color:#2b2019!important;box-shadow:0 5px 0 #a57236,0 9px 18px #432c2730!important;text-shadow:none!important;font-size:17px!important;font-weight:800!important;line-height:1.35;white-space:normal;word-break:keep-all;transition:transform .18s,box-shadow .18s;
}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-drama-buy :is(span,strong,b,del,i){color:#2b2019!important;opacity:1!important;text-shadow:none!important}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-drama-buy .ud2-drama-buy-label{font-size:clamp(16px,4vw,21px);font-weight:850}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-drama-buy .ud2-drama-buy-price{font-size:14px;font-weight:650}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-drama-buy .ud2-drama-buy-price del{font-weight:400;color:#634323!important}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-drama-buy i{font-style:normal;margin-left:4px}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-drama-buy:disabled{background:#e1d5c1!important;box-shadow:none!important;opacity:1!important;cursor:not-allowed}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-drama-buy:focus-visible,#undon-rebuild#undon-rebuild .ud2-required-consent input:focus-visible{outline:3px solid #9c631f!important;outline-offset:4px}
#undon-rebuild#undon-rebuild .ud2-required-consent{display:flex!important;align-items:center!important;gap:12px!important;padding:15px!important;margin:16px 0!important;border:2px solid #b38442!important;border-radius:12px!important;background:#fff8e9!important;color:#33251b!important;opacity:1!important;cursor:pointer;min-height:58px;box-sizing:border-box;text-align:left;font-size:15px!important;font-weight:650;line-height:1.65!important}
#undon-rebuild#undon-rebuild .ud2-required-consent :is(span,a){color:#33251b!important;opacity:1!important;text-shadow:none!important}
#undon-rebuild#undon-rebuild .ud2-required-consent a{text-decoration:underline!important;text-underline-offset:3px}
#undon-rebuild#undon-rebuild .ud2-required-consent input[type=checkbox]{color-scheme:light!important;appearance:auto!important;display:block!important;width:24px!important;height:24px!important;min-width:24px!important;flex:0 0 24px!important;opacity:1!important;accent-color:#79501e!important;position:static!important;margin:0!important}
#undon-rebuild#undon-rebuild .ud2-required-consent:has(input:checked){background:#f2e8cf!important;border-color:#79501e!important}
#undon-rebuild#undon-rebuild .ud2-required-consent:has(input[aria-invalid=true]){border-color:#ad2828!important}
#undon-rebuild#undon-rebuild[data-screen="checkout"] .ud2-independent-checkout{background:#fff8ed!important;color:#34291f!important;opacity:1!important}
#undon-rebuild#undon-rebuild[data-screen="checkout"] .ud2-checkout-back{color:#604326!important;opacity:1!important}
#undon-rebuild#undon-rebuild[data-screen="checkout"] .ud2-legal-note{color:#716353!important;opacity:1!important}
#undon-rebuild#undon-rebuild[data-screen="checkout"] .ud2-independent-checkout>.ud2-muted{color:#554331!important;opacity:1!important}
@media(hover:hover){#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-drama-buy:not(:disabled):hover{transform:translateY(-2px);box-shadow:0 7px 0 #a57236,0 12px 22px #432c2730!important}}
@media(prefers-reduced-motion:reduce){#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-drama-buy{transition:none!important;transform:none!important}}
`;
fs.writeFileSync(js,a);fs.writeFileSync(css,b);
console.log('UNDON_PURCHASE_DESIGN_V2_PASS '+JSON.stringify({products:Object.keys(copy).length,js:hash(a),css:hash(b)}));

}
{
'use strict';
const fs=require('node:fs'),crypto=require('node:crypto');
const js='public/undon-v2/app.js',css='public/undon-v2/app.css',social='src/app/api/shop/social/route.ts';
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
let a=fs.readFileSync(js,'utf8'),b=fs.readFileSync(css,'utf8'),c=fs.readFileSync(social,'utf8');
if(hash(a)!=='e2da23bbf6e7d2afbfb53584ecc745b83815042d0f1d62818e04c3e8bcf89bea'||hash(b)!=='aaf167215ece1a1423d009ce6b531353600d954e814b153699a358b03d855f30'||hash(c)!=='c569882218c40877732089e404eaddac0301b51ea408bc0541419f5de39c28ba')throw Error('UNDON_V3_BASE_MISMATCH');
function rep(old,next){if(a.split(old).length!==2)throw Error('V3_ANCHOR '+old.slice(0,100));a=a.replace(old,()=>next)}
const scenes={
life:['지금의 고생이 인생의 끝은 아닙니다.','인생의 가장 화려한 전성기는 몇 살에 열릴까요?','돈 걱정에서 벗어나 가장 풍요로운 삶을 누릴 때는?','당신의 인생을 바꿔줄 사람은 어떤 얼굴을 하고 있을까요?','마지막에 당신의 손에 남을 가장 귀한 복은 무엇일까요?'],
year:['새해에는 무엇이 가장 먼저 달라질까요?','2027년, 가장 크게 운이 움직이는 달은 언제일까요?','뜻밖의 돈과 기회는 어디서 찾아올까요?','당신의 편이 되어줄 귀인은 어떤 사람일까요?','새해가 끝날 무렵, 무엇을 손에 쥐게 될까요?'],
wealth:['열심히 살아온 만큼 풍요로운 삶을 누리고 싶지 않으십니까?','내 인생에서 가장 큰돈이 움직이는 시기는 언제일까요?','나에게 돈길을 열어줄 인연은 어떤 사람일까요?','지금껏 발견하지 못한 나만의 돈길은 어디일까요?','내 팔자에는 어떤 방식으로 재물이 쌓이는 이야기가 있을까요?'],
love:['다시 가슴이 뛰는 사랑을 만나고 싶지 않으십니까?','당신의 마음을 빼앗을 사람은 어떤 얼굴을 하고 있을까요?','첫 만남은 언제, 어디에서 시작될까요?','누가 먼저 사랑에 빠지고 어떻게 가까워질까요?','이번 사랑은 어떤 이야기로 이어질까요?'],
reunion:['그 사람의 빈자리가 아직 마음에 남아 있습니까?','두 사람의 인연은 다시 이어질까요, 여기서 끝날까요?','연락과 만남에 새로운 흐름이 생기는 때는 언제일까요?','다시 마주한다면 두 사람은 무엇이 달라질까요?','옛사랑 이후 당신 앞에 펼쳐질 인연은 어떤 모습일까요?'],
marriage:['평생 내 편이 되어줄 사람을 미리 만나볼 수 있다면?','배우자의 얼굴과 성격은 어떠한 모습일까요?','어디에서 만남이 시작되고 결혼으로 이어질까요?','결혼 후 내 삶과 재물복에는 어떤 변화가 찾아올까요?','두 사람이 함께 만들어갈 가정의 모습은 어떨까요?'],
compatibility:['사랑하는 이 사람과 오래 함께하는 삶을 그려본 적 있습니까?','두 사람은 왜 서로에게 강하게 끌렸을까요?','상대가 당신에게 더욱 깊이 빠지는 순간은 언제일까요?','두 사람 사이에 운이 크게 움직이는 때는 언제일까요?','함께할 때만 살아나는 두 사람의 복은 무엇일까요?'],
spouse:['부부가 함께 살아온 시간 뒤에는 어떤 이야기가 남아 있을까요?','두 사람이 부부가 된 인연의 의미는 무엇일까요?','둘이 함께할 때 더 커지는 재물복과 가정복은?','앞으로 부부의 삶을 바꿔 놓을 인연과 기회는?','함께 누릴 가장 행복한 날은 언제일까요?'],
job:['당신의 능력을 제대로 인정받는 삶을 상상해 보세요.','내 능력에 가장 높은 값을 매기는 직업은 무엇일까요?','새로운 일자리와 인연은 언제 어디서 찾아올까요?','지금보다 큰 무대에서 인정받는 순간은 언제일까요?','당신이 가진 재능은 어떤 성취로 이어질까요?'],
business:['내 이름을 건 사업이 크게 성장하는 날을 꿈꿔보셨습니까?','내 팔자에 돈이 붙는 업종과 고객은 누구일까요?','창업과 사업 확장의 흐름이 달라지는 시기는 언제일까요?','내 사업과 함께 커질 사람은 어떤 인연일까요?','당신이 가진 재능으로 어떤 사업 이야기를 만들어 갈까요?'],
tarot:['마음에 걸리는 그 질문, 마지막 답이 궁금하지 않으십니까?','직접 뽑은 세 장의 카드가 함께 전하는 답은 무엇일까요?','지금 마음에 담아둔 질문의 다음 장면은 어떻게 펼쳐질까요?','카드가 보여주는 관계와 선택의 숨은 의미는 무엇일까요?']
};
const accents={life:'#b78d59',year:'#ce914e',wealth:'#d6ad5d',love:'#cb899f',reunion:'#b28fae',marriage:'#c4a0a2',compatibility:'#af90c8',spouse:'#9dbaa0',job:'#87aac9',business:'#b1bd83',tarot:'#aa9ae0'};
const pitchStart=a.indexOf('function conversionPitch(id)'),pitchEnd=a.indexOf('function conversionBuy',pitchStart);
if(pitchStart<0||pitchEnd<0)throw Error('PITCH');
a=a.slice(0,pitchStart)+'const purchaseScenes='+JSON.stringify(scenes)+';\nconst purchaseAccents='+JSON.stringify(accents)+';\n'+
`function conversionPitch(id){const p=products[id],x=purchaseDrama[id]||purchaseDrama.life,q=purchaseScenes[id]||purchaseScenes.life,who=people[p.who];return '<div class="ud2-purchase-pitch ud2-purchase-hero" data-funnel-offer="'+enc(id)+'" style="--purchase-accent:'+enc(purchaseAccents[id]||purchaseAccents.life)+'"><div class="ud2-purchase-hero-art"><img src="'+enc(id==='spouse'?'/undon-v2/products/spouse.webp':productArt(id))+'" alt="" width="600" height="600" loading="lazy"><div class="ud2-purchase-hero-caption"><small>'+enc(who.name)+'의 '+enc(p.name)+'</small><strong>'+enc(q[0])+'</strong></div></div><div class="ud2-purchase-hero-copy"><h2>'+enc(x[0])+'</h2><p>'+enc(x[1])+'</p></div></div>';}
function conversionSecrets(id){const q=purchaseScenes[id]||purchaseScenes.life;return '<section class="ud2-purchase-secrets"><h3>아직 펼쳐지지 않은 이야기</h3><ul>'+q.slice(1).map(t=>'<li><span aria-hidden="true" class="ud2-purchase-lock">◇</span><strong>'+enc(t)+'</strong></li>').join('')+'</ul></section>';}
function conversionValue(id){const name=readingCustomerName(),p=products[id];return '<section class="ud2-purchase-value ud2-collector-book"><div class="ud2-purchase-book"><img src="'+enc(id==='spouse'?'/undon-v2/products/spouse.webp':productArt(id))+'" alt="" width="600" height="600" loading="lazy"><div><small>운 · 돈 | 나만의 서재</small><strong>'+enc(name?name+'의 '+p.name:p.name+' 운명책')+'</strong></div></div><div class="ud2-purchase-value-copy"><h3>세상에 단 하나, 나만의 운명책</h3><p>나의 이야기를 담은 본편을 내 풀이에서 다시 읽으세요.</p></div></section>';}
function conversionPricePanel(id,ready){return '<section class="ud2-purchase-pricepanel"><div class="ud2-purchase-pricehead"><span>본편 복채</span><strong>'+purchasePriceSpan(id)+'</strong></div><small class="ud2-discount-note" data-review-discount-note="'+enc(id)+'" '+(currentPurchaseQuote(id)?.discount===2000?'':'hidden')+'>후기 할인쿠폰 2,000원 적용</small>'+conversionBuy(id,ready)+'<small class="ud2-purchase-payment-note">복채 결제 화면에서 최종 금액과 조건을 확인합니다.</small></section>';}
function conversionMobileBar(id,ready){return '<aside class="ud2-purchase-mobilebar" aria-label="본편 구매">'+conversionBuy(id,ready)+'</aside>';}
`+a.slice(pitchEnd);
rep("const count=false,rows=", "const count=Number.isSafeInteger(data?.customerVisitsTotal)&&data.customerVisitsTotal>0,rows=");
rep("운·돈을 먼저 찾아온 발걸음 '+data.visitsTotal.toLocaleString('ko-KR')+'회","운·돈 누적 고객 페이지 조회 '+data.customerVisitsTotal.toLocaleString('ko-KR')+'회");
rep('function hydrateSocial(){\n  hydrateReviewCoupon();','function hydrateSocial(){\n  observePurchaseOffer();\n  hydrateReviewCoupon();');
rep(" if(next===parts.length-1&&parts.length===3)trackUndonFunnel('offer',activeReport?.product||liveTask?.product||screen.item);\n",'');
rep("const undonFunnelSeen=new Set();",`let purchaseObserver=null;
function observePurchaseOffer(){purchaseObserver?.disconnect();purchaseObserver=null;if(webReview||screen.name!=='free'||!window.IntersectionObserver)return;const node=root.querySelector('[data-funnel-offer]');if(!node)return;purchaseObserver=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){trackUndonFunnel('offer',node.dataset.funnelOffer);purchaseObserver?.disconnect();}},{threshold:.15});purchaseObserver.observe(node);}
const undonFunnelSeen=new Set();`);
const start=a.indexOf(" const discount=currentPurchaseQuote(id)?.discount===2000;\n return '<div class=\"ud2-free-end ud2-design-free-end"),end=a.indexOf('\n}',start);
if(start<0||end<0)throw Error('FREE_TAIL');
a=a.slice(0,start)+` return '<div class="ud2-free-end ud2-design-free-end ud2-conversion-bridge ud2-purchase-story">'+(personalizedConversionBridge(id,activeReport)||'')+conversionPitch(id)+conversionSecrets(id)+conversionValue(id)+socialProof(id)+'<details class="ud2-after-reading-more ud2-purchase-extras"><summary>후기 남기고 2,000원 할인 · 저장 · 공유 · 다른 운세</summary>'+guestSaveButton()+socialProof(id,true)+readingExtras(id)+'</details>'+conversionPricePanel(id,ready)+conversionMobileBar(id,ready)+'</div>';`+a.slice(end);
const os=a.indexOf('function offerCard(id,report,preview){'),oe=a.indexOf('function bookCover(',os);
if(os<0||oe<0)throw Error('OFFER');
a=a.slice(0,os)+`function offerCard(id,report,preview){
 const o=bookOfferInfo(id,report,preview),ready=!!activeRecord?.access?.sealed&&!busy||webReview&&!!report;
 return '<section class="ud2-purchase-offer ud2-book-offer ud2-conversion-offer ud2-purchase-story" data-purchase-offer="'+enc(id)+'"><div class="ud2-conversion-offer-head"><img src="/undon-v2/'+enc(o.p.who)+'.webp" alt="" width="76" height="96"><div><small>'+enc(o.p.name)+' · '+enc(o.who.name)+'</small><strong>나의 이야기를 이어서</strong></div></div>'+(personalizedConversionBridge(id,report)||'')+conversionPitch(id)+conversionSecrets(id)+conversionValue(id)+socialProof(id)+'<details class="ud2-after-reading-more ud2-purchase-extras"><summary>후기 남기고 2,000원 할인 · 저장 · 공유 · 다른 운세</summary>'+guestSaveButton()+socialProof(id,true)+readingExtras(id)+'</details>'+conversionPricePanel(id,ready)+conversionMobileBar(id,ready)+'</section>';
}
`+a.slice(oe);
// actual customer-only aggregate; retain old public count and comments response for existing clients
c=c.replace('const [views,comments]=await Promise.all([','const [views,comments,customerViews]=await Promise.all([').replace(".order('created_at',{ascending:false}).limit(8)]);",".order('created_at',{ascending:false}).limit(8),db.from('undon_events').select('id',{count:'exact',head:true}).eq('public_site',true).eq('event','visit').eq('customer_visit',true)]);").replace('visitsTotal:views.count,includesChecks:true,','visitsTotal:views.count,includesChecks:true,customerVisitsTotal:customerViews.error?null:customerViews.count,');
if(!c.includes('customerViews.error?null:customerViews.count')||!c.includes(".eq('customer_visit',true)"))throw Error('COUNT_PATCH');
b+=`
/* UNDON_PURCHASE_V3: original visual assets and product-specific story/benefits preserved. */
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-purchase-story{display:grid!important;gap:17px!important;min-width:0;box-sizing:border-box;padding:clamp(12px,3vw,24px)!important}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-purchase-hero{padding:0!important;overflow:hidden;gap:0!important;border-color:var(--purchase-accent,#cba66b)!important}
#undon-rebuild .ud2-purchase-hero-art{position:relative;overflow:hidden;isolation:isolate;aspect-ratio:1.65;background:#29232d}
#undon-rebuild .ud2-purchase-hero-art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;filter:saturate(.94)}
#undon-rebuild .ud2-purchase-hero-art::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,transparent 12%,#11101c26 33%,#171321e8 94%);z-index:1}
#undon-rebuild .ud2-purchase-hero-art::before{content:"";position:absolute;inset:-30%;background:radial-gradient(ellipse at center,#f7d38a48 0%,transparent 45%);z-index:2;pointer-events:none;animation:undonPurchaseLight 9s ease-in-out infinite;mix-blend-mode:screen}
@keyframes undonPurchaseLight{0%,100%{transform:translate3d(-13%,-8%,0);opacity:.35}50%{transform:translate3d(12%,8%,0);opacity:.8}}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-purchase-hero-caption{position:absolute;inset:auto 0 0;padding:18px 20px;z-index:3;display:grid;gap:6px;background:none!important}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-purchase-hero-caption small{color:#ffe2a9!important;font-size:12px!important;opacity:1!important}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-purchase-hero-caption strong{color:#fff5df!important;font:750 clamp(17px,4vw,25px)/1.5 "Noto Serif KR",Batang,serif!important;text-shadow:0 2px 12px #0008!important}
#undon-rebuild .ud2-purchase-hero-copy{padding:clamp(18px,4.5vw,30px);display:grid;gap:12px;border-top:1px solid var(--purchase-accent,#cba66b)}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-purchase-secrets,#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-purchase-value,#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-purchase-pricepanel{margin:0!important;padding:clamp(16px,4vw,24px)!important;background:#fff8ec!important;color:#3f3024!important;border:1px solid #c5a776!important;border-radius:14px!important;min-width:0;box-shadow:0 4px 14px #3c2b2110!important;text-align:left}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-purchase-story :is(.ud2-purchase-secrets,.ud2-purchase-value,.ud2-purchase-pricepanel) :is(h3,p,small,strong,span){color:#3f3024!important;opacity:1!important;text-shadow:none!important}
#undon-rebuild .ud2-purchase-story :is(.ud2-purchase-secrets,.ud2-purchase-value) h3{font:800 clamp(19px,4vw,25px)/1.4 "Noto Serif KR",Batang,serif!important;margin:0 0 12px!important}
#undon-rebuild .ud2-purchase-secrets ul{display:grid;gap:0;padding:0!important;margin:0!important;list-style:none!important}
#undon-rebuild .ud2-purchase-secrets li{display:flex;align-items:center;gap:11px;padding:13px 0;border-bottom:1px solid #d9c5a3;line-height:1.55;font-size:15px;word-break:keep-all;list-style:none!important}
#undon-rebuild .ud2-purchase-secrets li:last-child{border-bottom:0;padding-bottom:0}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-purchase-lock{display:grid;place-items:center;flex:0 0 30px;width:30px;height:30px;background:#392c3b!important;color:#f1d29b!important;border-radius:50%;font-size:18px}
#undon-rebuild .ud2-purchase-value{display:grid;grid-template-columns:90px minmax(0,1fr);align-items:center;gap:17px}
#undon-rebuild .ud2-purchase-book{position:relative;isolation:isolate;aspect-ratio:.73;overflow:hidden;border-radius:3px 9px 9px 3px;border:1px solid #b08c52;box-shadow:-3px 3px 0 #c6b393,4px 8px 12px #3d2d2540;background:#252035}
#undon-rebuild .ud2-purchase-book img{width:100%;height:100%;object-fit:cover;position:absolute;inset:0}
#undon-rebuild .ud2-purchase-book>div{position:absolute;inset:auto 0 0;padding:8px 6px;background:#201b2ae8}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-purchase-book :is(strong,small){display:block;color:#fff1d7!important;font-size:11px!important;line-height:1.5}
#undon-rebuild .ud2-purchase-book small{font-size:8px!important}
#undon-rebuild .ud2-purchase-value-copy p{margin:0 0 12px!important;font-size:14px!important;line-height:1.6}
#undon-rebuild .ud2-purchase-facts{display:flex;gap:6px;flex-wrap:wrap}
#undon-rebuild .ud2-purchase-facts>span{display:flex;flex-direction:column;gap:3px;min-width:0;padding:7px 9px;background:#ede2cc;border-radius:7px;line-height:1.4}
#undon-rebuild .ud2-purchase-facts strong{font-size:13px!important}
#undon-rebuild .ud2-purchase-facts small{font-size:10px!important}
#undon-rebuild .ud2-purchase-pricepanel{display:grid;gap:12px}
#undon-rebuild .ud2-purchase-pricehead{display:flex;align-items:center;justify-content:space-between;gap:10px}
#undon-rebuild .ud2-purchase-pricehead>strong{font-size:23px;font-weight:800;text-align:right}
#undon-rebuild .ud2-purchase-payment-note{text-align:center;font-size:12px}
#undon-rebuild .ud2-purchase-extras{margin:0!important;border:1px solid #b79b73!important;border-radius:12px!important;padding:12px!important;background:#fff8ec!important;color:#3f3024!important}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-purchase-extras summary{color:#3f3024!important;opacity:1!important;cursor:pointer;font-size:14px;line-height:1.6;font-weight:700}
#undon-rebuild .ud2-purchase-extras :is([data-social-count],[data-social-heading],[data-social-comments]){display:none!important}
#undon-rebuild .ud2-purchase-story .ud2-social-count{border-color:#bca077!important;background:#f2e7d3!important;color:#4d3622!important}
#undon-rebuild .ud2-purchase-story .ud2-social-count small{color:#4d3622!important}
#undon-rebuild .ud2-purchase-story .ud2-conversion-offer-head{margin:0!important}
#undon-rebuild .ud2-purchase-story .ud2-conversion-offer-head strong{display:block;color:#f3e6cf;font-size:18px;margin-top:6px}
#undon-rebuild .ud2-purchase-mobilebar{display:none!important}
@media(max-width:640px){
 #undon-rebuild .ud2-purchase-story .ud2-purchase-value{grid-template-columns:72px minmax(0,1fr);gap:12px}
 #undon-rebuild .ud2-purchase-hero-art{aspect-ratio:1.22}
 #undon-rebuild .ud2-purchase-mobilebar{position:fixed!important;display:block!important;left:0;right:0;bottom:calc(64px + env(safe-area-inset-bottom));z-index:125;padding:9px 12px 12px;background:#211c2bee!important;border-top:1px solid #bc9d63;box-shadow:0 -5px 16px #0003}
 #undon-rebuild .ud2-purchase-mobilebar .ud2-drama-buy{min-height:57px!important;gap:2px!important;padding:7px 10px!important;box-shadow:0 3px 0 #a57236!important}
 #undon-rebuild .ud2-purchase-mobilebar .ud2-drama-buy-label{font-size:16px!important}
 #undon-rebuild .ud2-purchase-mobilebar .ud2-drama-buy-price{font-size:12px!important}
 #undon-rebuild:has(.ud2-purchase-mobilebar) .ud2-main{padding-bottom:calc(182px + env(safe-area-inset-bottom))!important}
}
@media(prefers-reduced-motion:reduce){#undon-rebuild .ud2-purchase-hero-art::before{animation:none!important}}
`;
b+=`\n#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-collector-book{grid-template-columns:minmax(100px,42%) minmax(0,1fr)!important;gap:20px!important;align-items:center;padding:24px!important} #undon-rebuild .ud2-collector-book .ud2-purchase-book{width:100%;max-width:210px;justify-self:center;box-shadow:-5px 4px 0 #c6b393, -8px 6px 0 #a68a62, 9px 14px 22px #3d2d2540;transform:perspective(700px) rotateY(-8deg)} @media(max-width:360px){#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-collector-book{padding:16px!important;gap:12px!important}}\n`;fs.writeFileSync(js,a);fs.writeFileSync(css,b);fs.writeFileSync(social,c);
console.log('UNDON_PURCHASE_V3_PASS '+JSON.stringify({products:Object.keys(scenes).length,js:hash(a),css:hash(b),social:hash(c)}));

}
