'use strict';
// Scope: preview deployment only. Never deploy a stale source or alter the original.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const expected={js:'5a6457f15de2156f15a9a91673e9448f604a5c5d0d045c414767623f266bd93f',css:'dacb93fe39d3d5bc4fe5b07b4beaea3f49537403a33966fcbadf53c66edaf7e4'};
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const requiredProject='prj_FuqYCB9yIuFbPrZziGHjDw3bDBtB';
const before='font-size:10px;line-height:1.6;opacity:.2">AI 생성 풀이</p>';
const after ='font-size:7px;line-height:1.6;opacity:.8">AI 생성 풀이</p>';
const cssFix=[
'','/* 2026-12-16 Undon visibility: only confirmed low-contrast elements */',
'.ud2 .ud2-purchase-offer .ud2-conversion-intro > p { color:#e9decf !important; }',
'@media(max-width:760px){',
'.ud2 .ud2-mobile-nav a:not(.current)>b,.ud2 .ud2-mobile-nav a:not(.current)>span {color:#e9decf !important;opacity:1 !important;}',
'}',''
].join('\n');
const legalFix=[
'','/* 2026-12-16 Undon mobile privacy tables: horizontal reading, not one character per line */',
'@media(max-width:760px){',
'.legal-transfer-scroll{max-width:100% !important;overflow-x:auto !important;-webkit-overflow-scrolling:touch;}',
'.legal-transfer-scroll table{min-width:760px !important;table-layout:auto !important;}',
'.legal-transfer-scroll th,.legal-transfer-scroll td{min-width:100px !important;white-space:normal !important;word-break:keep-all !important;overflow-wrap:break-word !important;}',
'}',''
].join('\n');
function fail(msg){throw Error(msg)}
function findMatchingRoots(dir,maxDepth=9){
 const hits=[],seen={count:0};const skip=new Set(['node_modules','.next','.git','dist','build','.vercel','out','coverage','.cache','target','test-results','playwright-report','__pycache__','undon-ui-contrast-preview']);
 function walk(parent,depth){
  if(depth>maxDepth||seen.count>18000)return;
  let entries;try{entries=fs.readdirSync(parent,{withFileTypes:true})}catch{return}
  seen.count+=entries.length;
  const file=path.join(parent,'public','undon-v2','app.js'),style=path.join(parent,'public','undon-v2','app.css');
  if(fs.existsSync(file)&&fs.existsSync(style)){
   try{if(sha(fs.readFileSync(file))===expected.js&&sha(fs.readFileSync(style))===expected.css)hits.push(parent)}catch{}
   return;
  }
  for(const e of entries)if(e.isDirectory()&&!skip.has(e.name)&&!e.name.startsWith('undon-ui-contrast-preview'))walk(path.join(parent,e.name),depth+1);
 }
 walk(dir,0);return hits;
}
async function main(){
 if(process.env.UNDON_DEPLOY_ONLY!=='1')fail('Deployment guard: UNDON_DEPLOY_ONLY=1 required');
 const host='https://undonsaju.com';
 for(const [name,file] of [['js','app.js'],['css','app.css']]){
  const r=await fetch(host+'/undon-v2/'+file,{signal:AbortSignal.timeout(15000)});
  if(!r.ok)fail('Public source verification HTTP '+r.status+' '+name);
  const live=Buffer.from(await r.arrayBuffer());
  if(sha(live)!==expected[name])fail('Public source drift: '+name+'. No deployment.');
 }
 const rootDir='D:\\UndonResearch';
 if(!fs.existsSync(rootDir))fail('NO_DEPLOY_SOURCE_D_DRIVE');
 const hits=findMatchingRoots(rootDir);
 if(hits.length!==1)fail('NO_UNIQUE_EXACT_SOURCE_MATCH: '+hits.length+'. Refuse to replace current engine.');
 const source=hits[0];
 const pj=path.join(source,'.vercel','project.json');
 if(!fs.existsSync(pj))fail('Missing existing .vercel/project.json, refusing to relink.');
 const project=JSON.parse(fs.readFileSync(pj,'utf8'));
 if(project.projectId!==requiredProject)fail('Wrong Vercel project '+String(project.projectId));
 const sourceGlobal=path.join(source,'src','app','globals.css');
 if(!fs.existsSync(sourceGlobal))fail('Missing legal CSS source');
 const tmp=path.join(rootDir,'undon-ui-contrast-preview-20261216');
 if(fs.existsSync(tmp))fail('A preview directory already exists. Refusing to replace it.');
 const banned=new Set(['node_modules','.git','.next','out','dist','.cache','test-results','playwright-report','coverage']);
 fs.cpSync(source,tmp,{recursive:true,filter:(f)=>{
  if(f===source)return true;
  const rel=path.relative(source,f).split(path.sep);
  return !rel.some(x=>banned.has(x));
 }});
 const jsPath=path.join(tmp,'public','undon-v2','app.js'),cssPath=path.join(tmp,'public','undon-v2','app.css'),globalPath=path.join(tmp,'src','app','globals.css');
 let js=fs.readFileSync(jsPath,'utf8');
 if(js.split(before).length!==2)fail('AI source snippet guard failed');
 js=js.replace(before,after);
 fs.writeFileSync(jsPath,js,'utf8');
 let css=fs.readFileSync(cssPath,'utf8');
 if(css.includes('2026-12-16 Undon visibility'))fail('CSS fix already present');
 fs.writeFileSync(cssPath,css+cssFix,'utf8');
 let global=fs.readFileSync(globalPath,'utf8');
 if(global.includes('2026-12-16 Undon mobile privacy tables'))fail('Legal fix already present');
 fs.writeFileSync(globalPath,global+legalFix,'utf8');
 if(cp.spawnSync(process.platform==='win32'?'node.exe':'node',['--check',jsPath],{encoding:'utf8'}).status!==0)fail('JavaScript syntax check failed');
 const exe=process.platform==='win32'?'npx.cmd':'npx';
 const arg=['--yes','vercel','deploy','--yes','--target=preview','--scope=anrrlf-6100'];
 console.log('PREVIEW_DEPLOY_START '+JSON.stringify({source,target:tmp,changed:['public/undon-v2/app.js','public/undon-v2/app.css','src/app/globals.css'],production:false}));
 const res=cp.spawnSync(exe,arg,{cwd:tmp,encoding:'utf8',timeout:240000,env:{...process.env,CI:'1'},windowsHide:true});
 const output=(res.stdout||'')+'\n'+(res.stderr||'');
 const url=output.match(/https:\/\/saju-[\w-]+\.vercel\.app/)?.[0]||null;
 console.log('PREVIEW_DEPLOY_RESULT '+JSON.stringify({exit:res.status,url,output:output.slice(-2400)}));
 if(res.status!==0||!url)fail('PREVIEW_DEPLOY_FAILED');
}
main().catch(e=>{console.error('PREVIEW_ABORT '+String(e.message));process.exitCode=2});
