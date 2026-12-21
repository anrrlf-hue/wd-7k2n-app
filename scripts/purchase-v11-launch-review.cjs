'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('LAUNCH_REVIEW_ANCHOR '+a.slice(0,100));return s.replace(a,()=>b)};
const need=(s,x)=>{if(!s.includes(x))throw Error('LAUNCH_REVIEW_MISSING '+x)};
const patch=(f,fn)=>{const old=fs.readFileSync(f,'utf8'),next=fn(old);if(old===next)throw Error('LAUNCH_REVIEW_NO_CHANGE '+f);fs.writeFileSync(f,next);};
const story='src/lib/r37/c36-engine/v11-final/products/c36-signature-stories.json',before=hash(fs.readFileSync(story));
if(before!=='1a13748bd9ead3fda2425c23acb26a704123d8fdc660cd844bb6c1a1fe51a3bd')throw Error('C36_BASE_DRIFT');
const asset='public/undon-v2/undon-destiny-book.webp',assetHash=hash(fs.readFileSync(asset));
if(assetHash!=='86a5373320b18a36542e77f0fe85b9d42a070b5bb70245a0ed18679ac808eea9')throw Error('BOOK_ASSET_DRIFT');
patch('src/components/undon-packages.tsx',s=>{
 const re=/(<strong\s+className=["']uc-package-price["'][^>]*>)([\s\S]*?)(<\/strong>)/g;
 let n=0;s=s.replace(re,(_,a,b,c)=>{n++;return a+'예정 '+b+' · 구매 준비 중'+c;});
 if(n<1)throw Error('PACKAGE_PRICE_ELEMENT');
 return s;
});
const world='src/components/undon-world.tsx';
patch(world,s=>{
 need(s,'initialFreeQuota');need(s,'uc-card-price');
 const component='function Card({id}:{id:string})';
 const helper=[
 'const ReleaseQuotaContext = createContext<number|null>(null);',
 'function ReleaseFreeLabel({id}:{id:string}){const remaining=useContext(ReleaseQuotaContext);',
 ' const amount=launchProducts[id as keyof typeof launchProducts]?.price??0;',
 ' if(amount===0)return <span>전체 무료</span>;',
 ' return <span>{remaining===0?"첫 대목만 보기 · 0원":typeof remaining==="number"&&remaining>0?"첫 이야기 3장 무료":"이용권 확인 후 첫 이야기 3장 무료"} · 본편 {amount.toLocaleString("ko-KR")}원</span>;}',
 'function ReleaseCardAction({id,action}:{id:string;action:string}){const remaining=useContext(ReleaseQuotaContext);return <>{remaining===0&&((launchProducts[id as keyof typeof launchProducts]?.price??0)>0)?"첫 대목만 보기":action} ↗</>;}',
 'function ReleaseHeroAction(){const remaining=useContext(ReleaseQuotaContext);return <>{remaining===0?"첫 대목만 보기":"내 행운의 첫 이야기 무료로 보기"} →</>;}'
 ].join('\n');
 s=s.replace(/^(['"])use client\1;?/,m=>m+"\nimport {createContext,useContext} from 'react';");
 need(s,"import {createContext,useContext}");
 s=once(s,component,helper+'\n'+component);
 const priceRe=/<div className=["']uc-card-price["']>[\s\S]*?<\/div>/g;
 let prices=0;s=s.replace(priceRe,()=>{prices++;return '<div className="uc-card-price"><strong><ReleaseFreeLabel id={id}/></strong></div>';});
 if(prices!==1)throw Error('WORLD_CARD_PRICE_COUNT '+prices);
 s=once(s,'<span className="uc-link">{marketingCardActions[id]||"첫 이야기 보기"} ↗</span>','<span className="uc-link"><ReleaseCardAction id={id} action={marketingCardActions[id]||"첫 이야기 보기"}/></span>');
 const hero='<a className="uc-year-poster-cta" href="/explore/input?item=year">내 행운의 첫 이야기 무료로 보기 →</a>';
 s=once(s,hero,'<a className="uc-year-poster-cta" href="/explore/input?item=year"><ReleaseHeroAction/></a><p style={{textAlign:"center",margin:"8px 0 0",fontSize:14}}><ReleaseFreeLabel id="year"/></p>');
 s=s.replaceAll('평생사주 첫 장 펼치기','평생사주 첫 이야기 펼치기');
 s=s.replaceAll('무료 미리보기 · 본편 복채','첫 이야기 3장 무료 · 본편');
 const m=s.match(/\[\s*([A-Za-z_$][\w$]*)\s*,\s*[A-Za-z_$][\w$]*\s*\]\s*=\s*useState(?:<[^;\n]*?>)?\(\s*initialFreeQuota\s*\)/);
 const quota=m?m[1]:'initialFreeQuota';
 const ts=require(path.join(process.cwd(),'node_modules/typescript'));
 const ast=ts.createSourceFile(world,s,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
 const fn=ast.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='UndonWorld');
 if(!fn?.body)throw Error('WORLD_COMPONENT');
 const ret=fn.body.statements.find(n=>ts.isReturnStatement(n)&&n.expression&&(ts.isJsxElement(n.expression)||ts.isParenthesizedExpression(n.expression)));
 if(!ret?.expression)throw Error('WORLD_RETURN');
 const pos=ret.expression.getStart(ast),end=ret.expression.end;
 let jsx=ret.expression.getText(ast);if(ts.isParenthesizedExpression(ret.expression))jsx=ret.expression.expression.getText(ast);
 s=s.slice(0,pos)+'<ReleaseQuotaContext.Provider value={typeof '+quota+'==="number"?'+quota+':null}>'+jsx+'</ReleaseQuotaContext.Provider>'+s.slice(end);
 console.log('WORLD_QUOTA_STATE '+quota);
 return s;
});
const js='public/undon-v2/app.js';
patch(js,s=>{
 const begin=s.indexOf('function firstStoryAccess(id){'),end=s.indexOf('\nfunction detailPrice(id){',begin);
 if(begin<0||end<=begin)throw Error('FIRST_ACCESS_BOUNDARY');
 s=s.slice(0,begin)+[
 "function firstStoryAccess(id){",
 " if(products[id]?.daily)return {kind:'daily',price:'전체 무료 · 0원',title:'전체 무료 운세',scope:'0원 · 전체 열람'};",
 " if(freeQuotaRemaining===0)return {kind:'short',price:'첫 대목만 보기 · 0원',title:'첫 대목',scope:'0원 · 첫 부분만 열람'};",
 " if(webReview||protectedReviewGuest||Number.isInteger(freeQuotaRemaining)&&freeQuotaRemaining>0)return {kind:'first',price:'첫 이야기 3장 무료',title:'첫 이야기',scope:'0원 · 3장 열람'};",
 " return {kind:'pending',price:'이용권 확인 후 첫 이야기 3장 무료',title:'이용권 확인 중',scope:'이용권 확인 후 열람 범위 안내'};",
 "}",
 "function releaseScopeLine(id){const access=firstStoryAccess(id);if(access.kind==='daily')return access.price;const n=window.undonProposedPrices?.[id]??launchProducts[id]?.price;return access.price+' · 본편 '+(Number.isInteger(n)?n.toLocaleString('ko-KR')+'원':'가격 확인');}",
 "function releaseDetailButton(id){const access=firstStoryAccess(id);return access.kind==='short'?'첫 대목만 보기 →':access.kind==='daily'?'전체 무료로 보기 →':access.kind==='pending'?'무료 이용권 확인 후 시작하기 →':'첫 이야기 3장 무료로 보기 →';}",
 "function releaseDetailLink(id,cls){return '<a data-nav data-release-free-action=\"'+enc(id)+'\" href=\"/explore/input?item='+enc(id)+'\" class=\"'+enc(cls)+'\">'+enc(releaseDetailButton(id))+'</a>';}"
 ].join('\n')+s.slice(end);
 const priceStart=s.indexOf('function detailPrice(id){'),priceEnd=s.indexOf('\nconst detailChapterGuide=',priceStart);
 if(priceStart<0||priceEnd<=priceStart)throw Error('DETAIL_PRICE_BOUNDARY');
 s=s.slice(0,priceStart)+"function detailPrice(id){return '<div class=\"ud2-detail-pricing\"><strong data-release-scope=\"'+enc(id)+'\">'+enc(releaseScopeLine(id))+'</strong></div>';}\n"+s.slice(priceEnd);
 s=s.replaceAll("link('/explore/input?item='+id,undonMarketingAction[id]||'무료 첫 이야기 열기 →','ud2-btn primary ud2-design-cta')","releaseDetailLink(id,'ud2-btn primary ud2-design-cta')");
 s=s.replaceAll("link('/explore/input?item='+id,undonMarketingAction[id]||'무료 첫 이야기 열기 →','ud2-btn primary')","releaseDetailLink(id,'ud2-btn primary')");
 need(s,"releaseDetailLink(id,'ud2-btn primary ud2-design-cta')");need(s,"releaseDetailLink(id,'ud2-btn primary')");
 s=once(s,"function paintFreeQuota(){","function paintFreeQuota(){for(const el of root.querySelectorAll('[data-release-free-action]'))el.textContent=releaseDetailButton(el.dataset.releaseFreeAction);for(const el of root.querySelectorAll('[data-release-scope]'))el.textContent=releaseScopeLine(el.dataset.releaseScope);");
 s=s.replaceAll('이용권 확인 후 첫 이야기 3장 또는 첫 대목이 열립니다.','무료 이용권을 확인하고 있습니다.');
 s=once(s,"'이용권이 남아 있으면 첫 이야기 3장을, 소진 후에는 첫 대목을 엽니다. 내 풀이에 자동 보관됩니다.'","releaseScopeLine(draft.product)+' · 내 풀이에 자동 보관됩니다.'");
 const cardOld="$"+"{p.daily?'0원 · 전체 열람':'첫 이야기 · 본편 복채'}";
 s=once(s,cardOld,"$"+"{enc(p.daily?'0원 · 전체 열람':firstStoryAccess(id).price+' · 본편')}");
 const m=s.match(/const suppliedReadingReviews=(\[.*?\]);\n/);
 if(!m||JSON.parse(m[1]).length!==28)throw Error('REVIEW_COUNT');
 const drama=s.match(/const purchaseDrama=(\{.*?\});\n/);
 if(!drama||Object.keys(JSON.parse(drama[1])).length!==11)throw Error('PAID_PRODUCT_COUNT');
 return s;
});
let navFiles=0;
function walk(dir){for(const ent of fs.readdirSync(dir,{withFileTypes:true})){
 const f=path.join(dir,ent.name);
 if(ent.isDirectory())walk(f);
 else if(/\.(?:tsx|ts|js|jsx)$/.test(f)){
  const s=fs.readFileSync(f,'utf8'),next=s.replaceAll('인기차트','운·돈 추천').replaceAll('운돈 추천','운·돈 추천').replaceAll('차트 전체 보기','추천 운세 전체 보기');
  if(s!==next){fs.writeFileSync(f,next);navFiles++;}
 }
}}
walk('src/components');walk('src/app');let a=fs.readFileSync(js,'utf8');fs.writeFileSync(js,a.replaceAll('인기차트','운·돈 추천').replaceAll('운돈 추천','운·돈 추천'));
if(!navFiles)throw Error('RECOMMENDATION_NAV_FILES');
cp.execFileSync(process.execPath,['--check',js],{stdio:'inherit'});
if(hash(fs.readFileSync(story))!==before||hash(fs.readFileSync(asset))!==assetHash)throw Error('APPROVED_CONTENT_CHANGED');
console.log('UNDON_LAUNCH_REVIEW_V11_PASS '+JSON.stringify({packagePreparationLabel:true,quotaAwareFreeScope:true,recommendationNaming:true,navFiles,approvedStories:26,paidProducts:11,reviews:28,engineChanged:false,paymentChanged:false}));
