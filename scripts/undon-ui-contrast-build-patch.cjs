'use strict';
// Vercel preview BUILD ONLY: check exact live source before scoped visual patch.
// Never edits research, manuscript or payment code. Fail closed on drift.
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const expected={
 js:'5a6457f15de2156f15a9a91673e9448f604a5c5d0d045c414767623f266bd93f',
 css:'dacb93fe39d3d5bc4fe5b07b4beaea3f49537403a33966fcbadf53c66edaf7e4'
};
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const root=process.cwd();
const files={js:path.join(root,'public/undon-v2/app.js'),css:path.join(root,'public/undon-v2/app.css'),global:path.join(root,'src/app/globals.css')};
for(const f of Object.values(files))if(!fs.existsSync(f))throw Error('UNDON_EXPECTED_SOURCE_MISSING:'+path.relative(root,f));
let js=fs.readFileSync(files.js),css=fs.readFileSync(files.css);
if(sha(js)!==expected.js||sha(css)!==expected.css)throw Error('UNDON_LIVE_SOURCE_DRIFT; refuse to deploy');
const before='font-size:10px;line-height:1.6;opacity:.2">AI 생성 풀이</p>';
const after='font-size:7px;line-height:1.6;opacity:.8">AI 생성 풀이</p>';
let s=js.toString('utf8');
if(s.split(before).length!==2)throw Error('UNDON_AI_LABEL_GUARD_FAILURE');
s=s.replace(before,after);
const cssFix=[
'','/* 2026-12-16 Undon visibility: only confirmed low-contrast elements */',
'.ud2 .ud2-purchase-offer .ud2-conversion-intro > p { color:#e9decf !important; }',
'@media(max-width:760px){',
'.ud2 .ud2-mobile-nav a:not(.current)>b,.ud2 .ud2-mobile-nav a:not(.current)>span {color:#e9decf !important;opacity:1 !important;}',
'}',''
].join('\n');
const legalFix=[
'','/* 2026-12-16 Undon mobile privacy tables: horizontal reading */',
'@media(max-width:760px){',
'.legal-transfer-scroll{max-width:100% !important;overflow-x:auto !important;-webkit-overflow-scrolling:touch;}',
'.legal-transfer-scroll table{min-width:760px !important;table-layout:auto !important;}',
'.legal-transfer-scroll th,.legal-transfer-scroll td{min-width:100px !important;white-space:normal !important;word-break:keep-all !important;overflow-wrap:break-word !important;}',
'}',''
].join('\n');
let g=fs.readFileSync(files.global,'utf8');
if(g.includes('2026-12-16 Undon mobile privacy tables'))throw Error('UNDON_LEGAL_PATCH_ALREADY_PRESENT');
fs.writeFileSync(files.js,s,'utf8');
fs.appendFileSync(files.css,cssFix,'utf8');
fs.appendFileSync(files.global,legalFix,'utf8');
console.log('UNDON_CONTRAST_PATCH_VALIDATED',{aiSizePx:7,aiOpacity:0.8,contrastTargets:2,privacyTable:true,unchangedEngine:true});
