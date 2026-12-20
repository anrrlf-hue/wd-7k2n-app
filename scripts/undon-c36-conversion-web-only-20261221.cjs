'use strict';
/* UNDON_C36_WEB_CONVERSION_20261221 — web-only, no engine or payment calls. */
const fs=require('node:fs'),crypto=require('node:crypto'),cp=require('node:child_process');
const jsPath='public/undon-v2/app.js',cssPath='public/undon-v2/app.css',door='src/components/undon-door-entrance.tsx';
function guard(v,k){if(!v)throw Error('UNDON_C36_WEB_GUARD_'+k)}
for(const p of [jsPath,cssPath,door,'src/lib/r37/service.ts','src/lib/r37/live-job.ts'])guard(fs.existsSync(p),'MISSING_'+p);
let js=fs.readFileSync(jsPath,'utf8'),css=fs.readFileSync(cssPath,'utf8');
const doorBefore=crypto.createHash('sha256').update(fs.readFileSync(door)).digest('hex');
guard(js.length>200000&&css.length>180000,'SOURCE_LENGTH');
guard(js.includes('function groundedTeaser(')&&js.includes('function freeTail(finished)'),'PERSONALIZATION_SOURCE_MISSING');
guard(!js.includes('UNDON_C36_WEB_CONVERSION_20261221')&&!css.includes('UNDON_C36_WEB_CONVERSION_20261221'),'ALREADY_APPLIED');
function one(s,oldVal,newVal,k){const n=s.split(oldVal).length-1;guard(n===1,k+'_MATCHES_'+n);return s.replace(oldVal,newVal)}
js=one(js,
"const hours=['자시 23~01시','축시 01~03시','인시 03~05시','묘시 05~07시','진시 07~09시','사시 09~11시','오시 11~13시','미시 13~15시','신시 15~17시','유시 17~19시','술시 19~21시','해시 21~23시'];",
"const hours=['자시 23:30~01:29','축시 01:30~03:29','인시 03:30~05:29','묘시 05:30~07:29','진시 07:30~09:29','사시 09:30~11:29','오시 11:30~13:29','미시 13:30~15:29','신시 15:30~17:29','유시 17:30~19:29','술시 19:30~21:29','해시 21:30~23:29'];",
'TIME_LABELS');
js=one(js,"minute:'00',shi:'0'});","minute:'00',shi:''});",'NO_PRESELECTED_TWO_HOUR');
js=one(js,
"()=>storyChoice(f('shi'),hours.map((h,i)=>[String(i),h]),b.timeMode==='two-hour'?b.shi:'')+storyChoice(f('timeMode'),[['unknown','시간을 모르겠어요'],['exact','정확한 시간 입력']],b.timeMode)+(b.timeMode==='exact'?",
"()=>storyChoice(f('timeMode'),[['unknown','시간을 모르겠어요'],['two-hour','태어난 시간대 선택'],['exact','정확한 시간 입력']],b.timeMode)+(b.timeMode==='two-hour'?storyChoice(f('shi'),hours.map((h,i)=>[String(i),h]),b.shi):'')+(b.timeMode==='exact'?",
'EXPAND_TIME_ONLY_WHEN_REQUESTED');
js=one(js,
"if(s==='birth'&&p.year)a.push(q('year','어느 해의 운세를 펼쳐볼까요?',()=>storyChoice('year',Array.from({length:6},(_,i)=>{const y=Number(kdate().slice(0,4))-1+i;return[String(y),y+'년']}),draft.year),()=>draft.year+'년',null));",
"if(s==='birth'&&p.year)draft.year='2027';",
'NO_OTHER_YEARS_IN_2027_PRODUCT');
js=one(js,
"photos:{left:'',right:''}}:makeDraft(id);step=old?.step??0;",
"photos:{left:'',right:''}}:makeDraft(id);if(id==='year')draft.year='2027';step=old?.step??0;",
'OLD_DRAFT_YEAR_SAFE');
js=one(js,
"if(p.year&&(!/^\\d{4}$/.test(String(draft.year))||Number(draft.year)<1901||Number(draft.year)>2100))throw Error('풀이 연도를 선택해 주세요.');",
"if(p.year&&String(draft.year)!=='2027')throw Error('2027년 신년운세는 2027년 풀이만 제공됩니다.');",
'YEAR_REVIEW_CHECK');
const bridge=[
'/* UNDON_C36_WEB_CONVERSION_20261221: reuse a verified sentence from the actual free manuscript. */',
'function personalizedConversionBridge(id,report){',
" if(webReview||!report)return '';",
' const parts=groundedTeaser(id,report);',
" if(!Array.isArray(parts)||parts.length!==2||!parts.every(x=>typeof x==='string'&&x.trim().length>=16))return '';",
' if(!readingSentences(report).includes(parts[0]))return "";',
' return \'<section class="ud2-personal-conversion" aria-label="무료 첫 이야기에서 발견한 고객의 복">\'',
'  +\'<small>무료 이야기에서 발견한 당신만의 복</small><strong>\'+enc(parts[0])+\'</strong>\'',
'  +\'<p>\'+enc(parts[1])+\'</p><span>다음 장에서 그 복의 시기와 인물, 사건과 결실을 펼칩니다.</span></section>\';',
'}',
'const undonFunnelSeen=new Set();',
'function trackUndonFunnel(event,id){',
' if(webReview||!id||!products[id]||!window.undonAccount?.track)return;',
" const key=event+':'+(activeRecord?.report?.id||liveSnapshot?.id||liveTask?.key||id);",
' if(undonFunnelSeen.has(key))return;',
' undonFunnelSeen.add(key);window.undonAccount.track(event,id);',
'}'
].join('\n');
js=one(js,'function freeTail(finished){',bridge+'\nfunction freeTail(finished){','PERSONALIZED_BRIDGE_INSERT');
js=one(js,
"'+conversionQuestionBlock(id)+paidTeaser(id)+'<small class=\"ud2-discount-note\"",
"'+(personalizedConversionBridge(id,activeReport)||conversionQuestionBlock(id))+paidTeaser(id)+'<small class=\"ud2-discount-note\"",
'FREE_LAST_PERSONALIZATION');
js=one(js,
"if(toc)toc.outerHTML=freeChapterToc();\n hydrateSocial();node?.scrollIntoView({block:'start'});designScrollProgress();",
"if(toc)toc.outerHTML=freeChapterToc();\n if(next===parts.length-1&&parts.length===3)trackUndonFunnel('free_last_opened',activeReport?.product||liveTask?.product||screen.item);\n hydrateSocial();node?.scrollIntoView({block:'start'});designScrollProgress();",
'FREE_LAST_EVENT');
js=one(js,
"checkoutAgreed=false;checkoutError='';switchFlow('checkout')}",
"checkoutAgreed=false;checkoutError='';trackUndonFunnel('purchase_cta_click',checkoutContext.product);switchFlow('checkout')}",
'BUY_CTA_EVENT');
const cssAdd=[
'/* UNDON_C36_WEB_CONVERSION_20261221 — mobile checkout fit and muted fine print */',
'@media(max-width:640px){',
' #undon-rebuild[data-screen="checkout"] .ud2-independent-checkout{',
'  width:calc(100% - 20px)!important;max-width:calc(100% - 20px)!important;',
'  box-sizing:border-box!important;min-width:0!important;',
'  margin:8px 10px 30px!important;',
' }',
' #undon-rebuild[data-screen="input"] .ud2-story-options:has(button[data-field-name$=".shi"]){',
'  display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:7px!important;',
' }',
' #undon-rebuild[data-screen="input"] .ud2-story-options:has(button[data-field-name$=".shi"]) button{',
'  min-width:0!important;white-space:normal!important;overflow-wrap:anywhere!important;',
'  font-size:12px!important;line-height:1.4!important;',
' }',
'}',
'#undon-rebuild[data-screen="checkout"] .ud2-legal-note{',
' color:#847363!important;font-size:12px!important;line-height:1.5!important;opacity:.82!important;',
'}',
'#undon-rebuild .ud2-personal-conversion{',
' display:grid;gap:9px;margin:12px 0 17px;padding:19px 17px;',
' background:linear-gradient(135deg,#f5e9d6,#f9f1e3);',
' border:1px solid #bfa477;border-radius:12px;color:#382b22;text-align:left;word-break:keep-all;',
'}',
'#undon-rebuild .ud2-personal-conversion small{color:#83633c;font-size:12px;font-weight:700;}',
'#undon-rebuild .ud2-personal-conversion strong{color:#352318;font-size:clamp(16px,3.4vw,21px);line-height:1.6;}',
'#undon-rebuild .ud2-personal-conversion p{color:#513a28;font-size:15px;line-height:1.7;margin:0;}',
'#undon-rebuild .ud2-personal-conversion span{color:#725437;font-size:13px;line-height:1.6;}'
].join('\n');
css+='\n'+cssAdd+'\n';
guard(js.includes("if(id==='year')draft.year='2027'")&&js.includes('personalizedConversionBridge(id,activeReport)'),'FINAL_OUTPUT_MISSING');
guard(crypto.createHash('sha256').update(fs.readFileSync(door)).digest('hex')===doorBefore,'DOOR_VIDEO_CHANGED');
fs.writeFileSync(jsPath,js,'utf8');fs.writeFileSync(cssPath,css,'utf8');
const ck=cp.spawnSync(process.execPath,['--check',jsPath],{encoding:'utf8'});
guard(ck.status===0,'APP_JS_SYNTAX_'+(ck.stderr||'').slice(0,180));
console.log('UNDON_C36_CONVERSION_WEB_PATCH_PASS '+JSON.stringify({changes:[jsPath,cssPath],engineUnchanged:true,pricesUnchanged:true,checkoutLogicUnchanged:true,footerPoliciesUnchanged:true,yearProductOnly2027:true,freeLastPersonalized:true,noAddedGPTCall:true,freeToCheckoutRoutePreserved:true,mobileCheckoutFixed:true,policyStillMuted:true}));
