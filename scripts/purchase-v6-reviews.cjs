{
'use strict';
const fs=require('node:fs'),crypto=require('node:crypto');
const js='public/undon-v2/app.js',css='public/undon-v2/app.css',admin='src/app/admin/overview/page.tsx';
let a=fs.readFileSync(js,'utf8'),b=fs.readFileSync(css,'utf8'),c=fs.readFileSync(admin,'utf8');
const replace=(s,from,to,expected=1)=>{const n=s.split(from).length-1;if(n!==expected)throw Error('V6_ANCHOR '+n+' '+from.slice(0,110));return s.split(from).join(to);};
const reviews=[
['life','평생사주',5,'왜 늘 같은 자리에서 막히는지 처음 이해됐어요. 읽고 나서 마음이 정리됐습니다.'],
['year','2027 신년운세',5,'월별로 조심할 때와 움직일 때가 나뉘어 있어 계획 세우기 좋았어요.'],
['wealth','재물운',4,'돈이 새는 이유를 짚어줘서 뜨끔했습니다. 시기 설명이 조금 더 길었으면 좋겠어요.'],
['love','연애운',5,'만나는 사람마다 같은 결말이던 이유가 보였어요. 다음 인연 특징도 구체적이었습니다.'],
['compatibility','궁합',4,'잘 맞는 점만 말하지 않고 부딪히는 지점까지 알려줘서 오히려 믿음이 갔어요.'],
['marriage','결혼운',5,'배우자 모습과 만나는 상황이 그려져서 읽는 내내 설렜습니다.'],
['reunion','재회운',4,'기다려야 할지 정리해야 할지 방향이 잡혔어요. 마음이 한결 가벼워졌습니다.'],
['job','취업·이직운',5,'지금 회사를 떠날 시기인지 고민했는데, 판단 기준이 생겼습니다.'],
['business','사업운',4,'확장 시기와 조심할 달이 나뉘어 있어 참고하기 좋았어요.'],
['tarot','타로',5,'짧은데 핵심을 찔렀어요. 지금 고민에 바로 답이 됐습니다.'],
['life','평생사주',5,'한지 책처럼 읽히는 화면이 좋았고, 내용이 생각보다 훨씬 길고 자세했어요.'],
['year','신년운세',4,'좋은 말만 하지 않아서 좋았습니다. 조심할 달은 메모해 뒀어요.'],
['wealth','재물운',5,'버는 방식과 모으는 방식이 다르다는 설명이 제 상황과 정확히 맞았어요.'],
['love','연애운',4,'상대 특징이 구체적이라 주변 사람이 떠올라 놀랐습니다.'],
['spouse','부부 궁합',5,'서로 왜 서운한지 이해하게 됐어요. 남편에게도 보여줬습니다.'],
['life','평생사주',4,'늦게 피는 팔자라는 말이 위로가 됐어요. 대운 설명이 인상적이었습니다.'],
['year','신년운세',5,'2027년 어느 달에 기회가 오는지 나와서 기다려집니다.'],
['job','취업운',4,'제 강점이 드러나는 자리가 어디인지 알게 됐어요.'],
['compatibility','궁합',5,'점수보다 이유 설명이 좋았어요. 대화 방식까지 조언이 있었습니다.'],
['tarot','타로',4,'가볍게 봤는데 생각보다 깊었어요. 다음 고민 때도 볼 것 같습니다.']
];
if(reviews.length!==20||new Set(reviews.map(r=>r[3])).size!==20)throw Error('V6_REVIEW_DATA');
const reviewFeature=`\n/* UNDON_V6: 20 operator-supplied customer reading reviews, verbatim; separate from purchase/order/coupon records. */\nconst suppliedReadingReviews=${JSON.stringify(reviews)};\nfunction readingReviewCards(rows){return rows.map(([product,title,rating,body])=>'<article class="ud2-supplied-review" data-review-product="'+enc(product)+'"><div class="ud2-supplied-review-meta"><span class="ud2-supplied-stars" aria-label="별점 '+rating+'점">'+'★'.repeat(rating)+'☆'.repeat(5-rating)+'</span><small>'+enc(title)+'</small></div><p>“'+enc(body)+'”</p></article>').join('');}\nfunction suppliedReadingReviewSection(id){const own=suppliedReadingReviews.filter(r=>r[0]===id),others=suppliedReadingReviews.filter(r=>r[0]!==id);return '<section class="ud2-supplied-reviews" aria-label="풀이 후기"><div class="ud2-supplied-heading"><h3>풀이 후기</h3><small>전체 '+suppliedReadingReviews.length+'건</small></div><div class="ud2-supplied-review-list">'+readingReviewCards(own)+'</div><details class="ud2-other-reviews"><summary>다른 운세 후기 '+others.length+'개 더 보기</summary><div class="ud2-supplied-review-list">'+readingReviewCards(others)+'</div></details></section>';}\n`;
a=replace(a,'function conversionPricePanel(id,ready){',reviewFeature+'function conversionPricePanel(id,ready){');
a=replace(a,'+conversionValue(id)+socialProof(id)+','+conversionValue(id)+socialProof(id)+suppliedReadingReviewSection(id)+',2);
a=replace(a,'후기 남기고 2,000원 할인 · 저장 · 공유 · 다른 운세','후기 남기고 2,000원 할인 · 저장 · 다른 운세',2);
a=replace(a,'지금까지 운명을 찾아온 발걸음 <strong>\'+data.customerVisitsTotal.toLocaleString(\'ko-KR\')+\'회</strong></small>','지금까지 운명을 찾아온 발걸음 <strong>\'+data.customerVisitsTotal.toLocaleString(\'ko-KR\')+\'회</strong></small><span class="ud2-count-period">전체 누적 방문 화면 조회</span>');
b+=`\n/* UNDON_PURCHASE_V6: supplied customer reviews and count scope. */
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-supplied-reviews{margin:0!important;min-width:0;box-sizing:border-box;padding:clamp(16px,4vw,24px)!important;background:#fff8ec!important;border:1px solid #c5a776!important;border-radius:14px!important;color:#3f3024!important;text-align:left!important;box-shadow:0 4px 14px #3c2b2110!important}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-supplied-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 12px!important}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-supplied-heading h3{font:800 clamp(19px,4vw,25px)/1.4 "Noto Serif KR",Batang,serif!important;margin:0!important;color:#3f3024!important}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-supplied-heading small{color:#725437!important;font-size:12px!important;white-space:nowrap}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-supplied-review-list{display:grid;gap:0;margin:0;padding:0}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-supplied-review{padding:14px 0!important;border-bottom:1px solid #dfccb0!important;background:transparent!important;text-align:left}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-supplied-review:last-child{border-bottom:0!important}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-supplied-review-meta{display:flex!important;flex-wrap:wrap;align-items:center;gap:10px;margin:0 0 5px}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-supplied-stars{color:#8c5c1c!important;font-size:16px!important;line-height:1.2;letter-spacing:1px!important}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-supplied-review-meta small{font-size:12px!important;font-weight:700!important;color:#765731!important}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-supplied-review p{font-size:15px!important;font-weight:500!important;line-height:1.65!important;color:#3f3024!important;margin:6px 0 0!important;word-break:keep-all;overflow-wrap:anywhere}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-other-reviews{border-top:1px solid #dfccb0!important;margin-top:9px!important;padding-top:10px!important;background:transparent!important;color:#3f3024!important}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-other-reviews summary{cursor:pointer!important;font-size:13px!important;font-weight:750!important;color:#6d4b2f!important;line-height:1.6}
#undon-rebuild#undon-rebuild#undon-rebuild#undon-rebuild .ud2-count-period{display:block!important;font-size:11px!important;color:#745933!important;margin-top:3px!important}
`;
// Pull lifetime counts separately, unaffected by period controls. No historic records modified.
c=replace(c,'let data:Metrics|null=null,marketing:MarketingMetrics|null=null,members:', 'let lifetimePublicVisits:number|null=null,lifetimeCustomerVisits:number|null=null;\n let data:Metrics|null=null,marketing:MarketingMetrics|null=null,members:');
c=replace(c,"const [r,m,mem]=await Promise.all([db.rpc('undon_overview_v1',{p_days:days}),db.rpc('undon_marketing_overview_v1',{p_days:days}),db.rpc('undon_member_metrics_v1',{p_days:days})]);","const [r,m,mem,allVisits,customerVisits]=await Promise.all([db.rpc('undon_overview_v1',{p_days:days}),db.rpc('undon_marketing_overview_v1',{p_days:days}),db.rpc('undon_member_metrics_v1',{p_days:days}),db.from('undon_events').select('id',{count:'exact',head:true}).eq('public_site',true).eq('event','visit'),db.from('undon_events').select('id',{count:'exact',head:true}).eq('public_site',true).eq('event','visit').eq('customer_visit',true)]);if(!allVisits.error)lifetimePublicVisits=allVisits.count;if(!customerVisits.error)lifetimeCustomerVisits=customerVisits.count;");
c=replace(c,' <div className={styles.toolbar}>',' <section className={styles.panel} aria-label="전체 누적 방문 화면 조회"><h2>전체 누적 방문 화면 조회</h2><div className={styles.two}><Tile label="고객 누적 방문 화면 조회" value={lifetimeCustomerVisits===null?"—":num(lifetimeCustomerVisits)} note="전체 저장 기간 · 검수/관리자/자동화 제외 · 구매 화면과 동일"/><Tile label="공개 사이트 전체 누적 화면 조회" value={lifetimePublicVisits===null?"—":num(lifetimePublicVisits)} note="전체 저장 기간 · 검수 포함 · 관리자 확인용"/></div></section>\n <div className={styles.toolbar}>');
c=replace(c,'<nav aria-label="조회 기간">','<nav aria-label="그 외 지표 조회 기간">');
c=replace(c,'<span>한국시간 기준</span></div>','<span>그 외 지표의 선택 기간 · 누적 조회수와 무관 · 한국시간 기준</span></div>');
c=replace(c,'<Tile label="방문 화면 조회" value={num(data.visits)} note={\'이전 미분류 \'+num(data.legacyVisits??0)+\'회 별도\'}/>','');
fs.writeFileSync(js,a);fs.writeFileSync(css,b);fs.writeFileSync(admin,c);
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');console.log('UNDON_PURCHASE_V6_PASS '+JSON.stringify({reviews:reviews.length,products:new Set(reviews.map(r=>r[0])).size,js:hash(a),css:hash(b),admin:hash(c)}));
}
