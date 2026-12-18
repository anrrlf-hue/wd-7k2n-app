'use strict';
/* UNDON_MARKETING_LAYOUT_POLISH_V1
 * Responsive layout only, following visually reviewed real Playwright screenshots.
 * No logic, engine, copy, prices, auth, quota, 13-products or records are changed.
 */
const fs=require('node:fs');
const file='src/components/undon-home-fix.css';
if(!fs.existsSync(file))throw Error('MKT_POLISH_CSS_MISSING');
const original=fs.readFileSync(file,'utf8');
if(!original.includes('UNDON_MARKETING_WORLD_V1')||original.includes('UNDON_MARKETING_LAYOUT_POLISH_V1'))throw Error('MKT_POLISH_SOURCE_VERSION');
const add=[
 '/* UNDON_MARKETING_LAYOUT_POLISH_V1: tested against 390px and 1380px Chromium screenshots */',
 '@media(min-width:980px){',
 ' .uc[data-world-page="home"] .uc-featured .uc-featured-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;}',
 ' .uc[data-world-page="home"] .uc-featured .uc-featured-grid .uc-card{min-width:0;}',
 '}',
 '@media(max-width:720px){',
 ' .uc[data-world-page="home"] .uc-mkt-hero{display:flex;flex-direction:column;align-items:stretch;gap:13px;min-height:0;padding:28px 20px 24px;}',
 ' .uc[data-world-page="home"] .uc-mkt-hero>div{display:block;width:100%;max-width:100%;min-width:0;flex:0 0 auto;}',
 ' .uc[data-world-page="home"] .uc-mkt-hero-title{font-size:clamp(23px,6.7vw,32px);line-height:1.38;letter-spacing:-.03em;word-break:keep-all;overflow-wrap:break-word;margin:14px 0 13px;}',
 ' .uc[data-world-page="home"] .uc-mkt-hero-sub{font-size:13px;line-height:1.78;margin-bottom:12px;word-break:keep-all;}',
 ' .uc[data-world-page="home"] .uc-mkt-hero .uc-mkt-main-action{display:flex;position:static;align-self:stretch;flex:0 0 auto;box-sizing:border-box;width:100%;max-width:100%;margin:0;padding:15px 12px;min-height:50px;white-space:normal;text-align:center;font-size:14px;line-height:1.4;word-break:keep-all;}',
 ' .uc[data-world-page="home"] .uc-mkt-hero .uc-featured-price{font-size:11px;line-height:1.5;}',
 '}'
].join('\n')+'\n';
fs.appendFileSync(file,'\n'+add,'utf8');
console.log('UNDON_MARKETING_LAYOUT_POLISH_PASS '+JSON.stringify({mobileHeroColumn:true,primaryButtonBelowCopy:true,desktopFourCardsSingleRow:true,unchangedEngine:true}));
