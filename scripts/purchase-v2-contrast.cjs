const cp=require('node:child_process');const host="https://saju-l2r53p5aj-anrrlf-6100.vercel.app";const token=process.argv[2];if(!/^[A-Za-z0-9]+$/.test(token||''))throw Error('missing protected bundle token');cp.execFileSync('curl',['-fsSL','-c','/tmp/undon-r',host+'/r.cjs?_vercel_share='+token,'-o','/tmp/undon-r.cjs'],{stdio:'inherit'});cp.execFileSync(process.execPath,['/tmp/undon-r.cjs',host],{stdio:'inherit'});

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
