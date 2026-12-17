'use strict';
/**
 * Source-controlled, build-only visual integration. No mutation of existing
 * stored reports, authoring engine, natal calculation or payment flows.
 * Called after the pinned approved Undon storybook visual patch.
 */
const fs=require('node:fs'),path=require('node:path');
const root=process.cwd();
const base='https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/';
const sha='fdc3385a4e2b3ef13bba60e236e910e3b0cebbb8';
const files={
  module:{url:base+'d39f745f23abc1dc2547279be5ba37be4b67cf20/src/lib/r37/manse-chart.ts',dest:'src/lib/r37/manse-chart.ts'},
  view:{url:base+sha+'/scripts/undon-manse-view-inline.js',dest:null},
  css:{url:base+'4653484140306cf582a33f0612d73aab2e54292d/public/undon-v2/manse-chart-v1.css',dest:null},
};
const must=(value,description)=>{if(!value)throw Error('MANSE_BUILD_GUARD: '+description)};
const replaceOnce=(text,needle,replacement,description)=>{
 const parts=text.split(needle);must(parts.length===2,description+' count '+(parts.length-1));
 return parts[0]+replacement+parts[1];
};
const repoFile=rel=>path.join(root,rel);
async function download(url,min,max){
 const response=await fetch(url,{signal:AbortSignal.timeout(25000)});
 must(response.ok,'download failed '+url.split('/').at(-1)+' '+response.status);
 const data=await response.text();
 must(data.length>=min&&data.length<=max,'source length '+data.length+' '+url);
 return data;
}
(async()=>{
 const originalView=repoFile('public/undon-v2/app.js');
 const originalCss=repoFile('public/undon-v2/app.css');
 const visualPath=repoFile('src/lib/r37/visual-data.ts');
 for(const rel of [originalView,originalCss,visualPath])must(fs.existsSync(rel),'missing existing source '+rel);
 const [moduleData,clientFragment,manseCss]=await Promise.all([
  download(files.module.url,4500,8000),
  download(files.view.url,6500,11000),
  download(files.css.url,6500,11000)
 ]);
 must(moduleData.includes("version:'undon-manse-chart-v1'")&&moduleData.includes('manseFromSavedEvidence'),'invalid adapter');
 must(clientFragment.includes('UNDON_MANSE_VIEW_V1')&&clientFragment.includes('function manseResults(')&&clientFragment.includes('function saveMansePng('),'invalid client');
 must(manseCss.includes('UNDON_MANSE_VIEW_V1'),'invalid styles');
 const app=fs.readFileSync(originalView,'utf8'),css=fs.readFileSync(originalCss,'utf8'),visual=fs.readFileSync(visualPath,'utf8');
 // Never modify a released source whose approved visual patch/engine differs.
 must(app.includes('font-size:7px;line-height:1.6;opacity:.8">AI 생성 풀이</p>'),'not the approved latest UI');
 must(css.includes('UNDON_STORYBOOK_20261217'),'storybook baseline absent');
 must(visual.includes("version:'undon-calculated-visuals-v1'"),'original visuals contract absent');
 must(!app.includes('UNDON_MANSE_VIEW_V1')&&!visual.includes('manseFromSavedEvidence')&&!css.includes('UNDON_MANSE_VIEW_V1'),'already patched; abort duplicate');
 let nextVisual=visual;
 nextVisual=replaceOnce(nextVisual,"import type {ProductReport} from './catalog';",
 "import type {ProductReport} from './catalog';\nimport {manseFromSavedEvidence,type UndonManseChartData} from './manse-chart';",'visual module import');
 nextVisual=replaceOnce(nextVisual,'partial?:boolean};','partial?:boolean;manse?:UndonManseChartData};','visual type extension');
 nextVisual=replaceOnce(nextVisual,
  "const v:Visuals={version:'undon-calculated-visuals-v1',source:'저장된 원고의 실제 명식·절기·선택 카드',partial:!full};",
  "const v:Visuals={version:'undon-calculated-visuals-v1',source:'저장된 원고의 실제 명식·절기·선택 카드',partial:!full};\n const manse=manseFromSavedEvidence(e,full);if(manse)v.manse=manse;",
  'chart adapter insertion');
 let nextApp=app;
 nextApp=replaceOnce(nextApp,'function visualArea(report){',
  clientFragment+'\nfunction visualArea(report){','client view insertion');
 nextApp=replaceOnce(nextApp,'return cardResults(r)+elementResults(state.data)+scoreResults(r)+flowResults(r)+palmResults(r);',
  'return manseResults(state.data)+cardResults(r)+elementResults(state.data)+scoreResults(r)+flowResults(r)+palmResults(r);',
  'full-view visual results');
 // Preview reader gets only the source chart, never a paid timeline or premium score.
 nextApp=replaceOnce(nextApp,
  '\'</div><div id="ud2-live-tail">\'+freeChapterNav(finished)',
  '\'</div><div id="ud2-visuals">\'+(visualState?.status===\'ready\'?manseResults(visualState.data):\'\')+\'</div><div id="ud2-live-tail">\'+freeChapterNav(finished)',
  'free reading visual container');
 nextApp=replaceOnce(nextApp,
  "el.innerHTML=screen.name==='offer'?visualArea(activeReport):bookVisualArea(activeReport)",
  "el.innerHTML=screen.name==='free'?(visualState?.status==='ready'?manseResults(visualState.data):''):screen.name==='offer'?visualArea(activeReport):bookVisualArea(activeReport)",
  'free visual gate');
 nextApp=replaceOnce(nextApp,
  "const action=b.dataset.act;if(action==='share-reading')",
  "const action=b.dataset.act;if(action==='save-manse'){saveMansePng();return}if(action==='share-reading')",
  'click export action');
 // Keep current JS, CSS, and model inputs immutable except additive renderer.
 fs.writeFileSync(repoFile('src/lib/r37/manse-chart.ts'),moduleData,'utf8');
 fs.writeFileSync(visualPath,nextVisual,'utf8');
 fs.writeFileSync(originalView,nextApp,'utf8');
 fs.appendFileSync(originalCss,'\n'+manseCss+'\n','utf8');
 console.log('UNDON_MANSE_INTEGRATION_PASS '+JSON.stringify({
  source:'saved calculatedSubject (manseryeok)',
  birthCorrectionRecalculated:false,
  narrativeUnchanged:true,reportFormatsUnchanged:true,
  accountAndPaymentUntouched:true,
  previewGate:'no daeun until authorized',
  updated:['src/lib/r37/manse-chart.ts','src/lib/r37/visual-data.ts','public/undon-v2/app.js','public/undon-v2/app.css'],
 }));
})().catch(e=>{console.error('UNDON_MANSE_INTEGRATION_ABORT '+String(e.stack||e).slice(0,1250));process.exitCode=2;});
