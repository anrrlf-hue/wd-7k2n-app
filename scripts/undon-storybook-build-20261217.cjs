'use strict';
/* Builder: append approved, purely visual 13-product chapter layout.
 * Execute AFTER the previously verified 2026-12-16 production visual patch.
 * Does not change any code in the model/research, payment, authentication or manuscripts.
 */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const origin=process.cwd();
const uiJs=path.join(origin,'public/undon-v2/app.js');
const uiCss=path.join(origin,'public/undon-v2/app.css');
const cssExternal='/tmp/undon-storybook-20261217.css';
const books={life:8,year:8,wealth:8,love:8,reunion:8,marriage:8,compatibility:8,spouse:8,job:8,business:8,tarot:6,today:3,tomorrow:3};
if(!fs.existsSync(uiJs)||!fs.existsSync(uiCss)||!fs.existsSync(cssExternal))throw Error('UNDON_VISUAL_BOOK_SOURCE_MISSING');
const manuscriptJs=fs.readFileSync(uiJs,'utf8'),css=fs.readFileSync(uiCss,'utf8'),design=fs.readFileSync(cssExternal,'utf8');
if(!(css.includes('undon-launch-contrast-20261216')||css.includes('2026-12-16 Undon visibility'))||!manuscriptJs.includes('font-size:7px;line-height:1.6;opacity:.8">AI 생성 풀이</p>'))throw Error('UNDON_LATEST_APPROVED_BASELINE_MISSING');
if(!manuscriptJs.includes('HANJI_CHAPTERS=')||!manuscriptJs.includes('function hanjiPlate(')||!manuscriptJs.includes('function renderManuscriptScenes('))throw Error('UNDON_CHAPTER_RENDERING_CONTRACT_MISSING');
if(!design.includes('UNDON_STORYBOOK_20261217')||design.length<10000||design.length>24000)throw Error('UNDON_DESIGN_BUNDLE_INVALID');
if(css.includes('UNDON_STORYBOOK_20261217'))throw Error('UNDON_STORYBOOK_ALREADY_APPLIED');
let count=0;
for(const [id,num] of Object.entries(books)){
 if(!design.includes('data-hanji-art^="'+id+'-"]')||!manuscriptJs.includes('"'+id+'":['))throw Error('PRODUCT_VISUAL_MAPPING_MISSING_'+id);
 for(let i=1;i<=num;i++){
  const p=path.join(origin,'public/undon-v2/hanji',id+'-'+String(i).padStart(2,'0')+'.jpg');
  if(!fs.existsSync(p)||fs.statSync(p).size<1024)throw Error('CHAPTER_ILLUSTRATION_MISSING_'+id+'-'+i);
  count++;
 }
}
if(count!==92)throw Error('CHAPTER_ART_COUNT_'+count);
const out=css+'\n'+design+'\n';
fs.writeFileSync(uiCss,out,'utf8');
console.log('UNDON_STORYBOOK_20261217_PASS '+JSON.stringify({
 products:Object.keys(books).length,existingIllustrations:count,cssAddedBytes:Buffer.byteLength(design),
 visualOnly:true,engineUntouched:true,
 sourceScriptHash:crypto.createHash('sha256').update(manuscriptJs).digest('hex').slice(0,16)
}));
