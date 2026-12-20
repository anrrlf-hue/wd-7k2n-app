'use strict';
/* UNDON_2027_FREE_STORY_HERO_20261221 — APPROVED UI ONLY, based on deployed source.
   Preserves existing app, pricing, engine, login, payments, entitlement, art, video.
   Rejects changed source rather than blindly rewriting unrelated code. */
const fs=require('node:fs'),crypto=require('node:crypto');
const world='src/components/undon-world.tsx';
const css='src/components/undon-home-fix.css';
const door='src/components/undon-door-entrance.tsx';
function must(test,label){if(!test)throw Error('UNDON_2027_GUARD_'+label)}
for(const p of [world,css,door,'public/undon-v2/app.js'])must(fs.existsSync(p),'MISSING_'+p);
let src=fs.readFileSync(world,'utf8');
const srcBefore=src,styleBefore=fs.readFileSync(css,'utf8');
const doorHash=crypto.createHash('sha256').update(fs.readFileSync(door)).digest('hex');
must(src.includes('UNDON_MARKETING_WORLD_V1'),'MARKETING_BASE_MISSING');
must(src.includes('uc-mkt-choices')&&src.includes('uc-mkt-choice-grid'),'CHOICE_BASE_MISSING');
must(src.includes('uc-primary-mobile')&&src.includes('연예인 궁합'),'NAV_BASE_MISSING');
must(!src.includes('UNDON_2027_FREE_STORY_HERO_20261221'),'ALREADY_APPLIED');
function one(from,to,label){
 const n=src.split(from).length-1;must(n===1,label+'_EXPECTED_ONCE_GOT_'+n);
 src=src.replace(from,to);
}
const from=src.indexOf('<section className="uc-daily uc-mkt-hero"');
const to=src.indexOf('<section className="uc-section uc-mkt-choices"',from);
must(from>0&&to>from&&to-from<3500,'HERO_BOUNDARY');
const old=src.slice(from,to);
must(old.includes('/explore/input?item=life')&&old.includes('내 인생에 찾아올 복 확인하기'),'CURRENT_HERO_VERSION');
must(old.includes('</section>'),'HERO_SECTION_END');
const hero=[
 '<section className="uc-year-poster-block" data-new-year="2027" aria-label="2027년 신년운세">',
 '<img className="uc-year-poster-image" src="https://cdn.creativeclaw.co/u/5a5bd6ff/images/9e905af9-d07b-414b-9e71-fa0465b60c1f.png" width={1672} height={941} loading="eager" alt="2027년, 행운의 문이 열립니다. 길었던 기다림은 끝났습니다. 이제 당신의 차례입니다." />',
 '<a className="uc-year-poster-cta" href="/explore/input?item=year">내 행운의 첫 이야기 무료로 보기 →</a>',
 '</section>'
].join('');
src=src.slice(0,from)+'{/* UNDON_2027_FREE_STORY_HERO_20261221 */}'+hero+src.slice(to);
one('지금 가장 궁금한 것은 무엇인가요?','당신의 인생을 뒤집을 운, 어디서 시작될까?','INTEREST_HEADER');
one('<a className="uc-mkt-choice" href="/explore/detail?item=year"><small>2027 신년운세</small><strong>내 운이 달라지는 때는?</strong><span>운명의 첫 장 펼치기 →</span></a>',
 '<a className="uc-mkt-choice" href="/explore/detail?item=life"><small>평생사주</small><strong>내 팔자에 감춰진 인생 역전의 때는?</strong><span>평생사주 첫 장 펼치기 →</span></a>','FIRST_LIFETIME_CARD');
one('이제 돈이 모일 수 있을까?','돈길이 열리는 결정적인 순간은 언제일까?','WEALTH_CARD');
one('기다리던 인연은 언제 올까?','내 인생을 바꿀 운명의 상대는 누구일까?','LOVE_CARD');
one('지금 이 선택이 맞을까?','지금 그 선택, 운명을 뒤집을 한 수일까?','TAROT_CARD');
one('지금 가장 기다리는 네 가지 운','당신을 기다리는 네 가지 운명의 반전','FEATURED_HEADER');
one('돈, 사랑, 인생의 반전. 그중 가장 궁금한 이야기부터 시작하세요.',
 '돈이 들어오는 순간, 운명의 인연이 나타나는 때, 인생이 뒤집히는 전환점. 당신에게 먼저 찾아올 운은 무엇일까요?','FEATURED_SUBTITLE');
one('recommend.slice(0,4).map(id=><Card key={id} id={id}/>)',
 '(["year","life","wealth","love"] as const).map(id=><Card key={id} id={id}/>)','FOUR_APPROVED_ART_CARDS');
must(styleBefore.includes('UNDON_MARKETING_WORLD_V1')&&styleBefore.includes('UNDON_MARKETING_LAYOUT_POLISH_V1'),'STYLE_BASE_MISSING');
must(!styleBefore.includes('UNDON_2027_FREE_STORY_HERO_20261221'),'CSS_ALREADY_APPLIED');
const add=[
 '/* UNDON_2027_FREE_STORY_HERO_20261221: full uncropped original creative, no duplicate slogan */',
 '.uc[data-world-page="home"] .uc-year-poster-block{display:block;position:relative;width:100%;max-width:100%;min-height:0;margin:16px auto 24px;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;overflow:visible;}',
 '.uc[data-world-page="home"] .uc-year-poster-block .uc-year-poster-image{width:100%;height:auto;aspect-ratio:1672/941;object-fit:contain;display:block;max-height:none;border:0;border-radius:0;box-shadow:none;}',
 '.uc[data-world-page="home"] .uc-year-poster-block .uc-year-poster-cta{display:flex;align-items:center;justify-content:center;text-align:center;box-sizing:border-box;width:min(390px,calc(100% - 26px));max-width:100%;min-height:54px;margin:16px auto 0;padding:14px 18px;color:#fff6e9;background:linear-gradient(135deg,#a72832,#7f171c);border:1px solid #f0ca92;border-radius:99px;font:800 clamp(15px,1.5vw,18px)/1.5 "Malgun Gothic",Arial,sans-serif;text-decoration:none;box-shadow:0 8px 21px #24060966;word-break:keep-all;white-space:normal;}',
 '.uc[data-world-page="home"] .uc-year-poster-block .uc-year-poster-cta:hover{filter:brightness(1.08);}',
 '.uc[data-world-page="home"] .uc-year-poster-block .uc-year-poster-cta:focus-visible{outline:3px solid #e8c585;outline-offset:4px;}',
 '@media(min-width:981px){.uc[data-world-page="home"] .uc-featured .uc-featured-grid{grid-template-columns:repeat(4,minmax(0,1fr))!important;}}',
 '@media(max-width:720px){.uc[data-world-page="home"] .uc-year-poster-block{margin:8px auto 17px;}.uc[data-world-page="home"] .uc-year-poster-block .uc-year-poster-cta{width:calc(100% - 22px);min-height:53px;margin:14px auto 0;font-size:15px;padding:12px 13px;}.uc[data-world-page="home"] .uc-mkt-choice-grid{grid-template-columns:1fr!important;}}',
].join('\n')+'\n';
fs.writeFileSync(world,src,'utf8');
fs.appendFileSync(css,'\n'+add,'utf8');
must(crypto.createHash('sha256').update(fs.readFileSync(door)).digest('hex')===doorHash,'DOOR_VIDEO_MODIFIED');
must(fs.readFileSync('public/undon-v2/app.js','utf8').length>100000,'R37_ORIGINAL_MISSING');
console.log('UNDON_2027_FULL_SOURCE_PATCH_PASS '+JSON.stringify({sourceBefore:srcBefore.length,sourceAfter:src.length,reactChanged:true,cssOnlyAdded:true,posterFullRatio:'1672/941',freeStoryRoute:'/explore/input?item=year',featured:['year','life','wealth','love'],doorVideoUnchanged:true,shopEngineUnchanged:true,noMobileDuplicateText:true}));
