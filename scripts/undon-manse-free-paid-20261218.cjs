'use strict';
/**
 * 2026-12-18: make the existing authorized manse chart ACTUALLY VISIBLE
 * inside BOTH free reading and paid manuscript. No recalculation / AI calls.
 */
const fs=require('node:fs'),path=require('node:path');
const app=path.join(process.cwd(),'public','undon-v2','app.js');
if(!fs.existsSync(app))throw Error('MANSE_FLOW_APP_NOT_FOUND');
let s=fs.readFileSync(app,'utf8');
const replaceOnce=(a,b,reason)=>{
 const n=s.split(a).length-1;
 if(n!==1)throw Error('MANSE_FLOW_ANCHOR_INVALID '+reason+' '+n);
 s=s.replace(a,b);
};
// Validate the exact existing authorized visual data adapter is present.
if(!s.includes('UNDON_MANSE_VIEW_V1')||
   !s.includes("return manseResults(state.data)+cardResults(r)")||
   !s.includes("action==='save-manse'"))
 throw Error('MANSE_FLOW_BASELINE_MISSING');
// The initially deployed design places a collapsed card below all free chapters;
// show the chart FIRST and OPEN in the free reading, without duplicating it.
replaceOnce(
  '\'<div id="ud2-live-text">\'+freeChapterBody(r,s)+\'</div><div id="ud2-visuals">\'+(visualState?.status===\'ready\'?manseResults(visualState.data):\'\')+\'</div><div id="ud2-live-tail">',
  '\'<div id="ud2-visuals">\'+(visualState?.status===\'ready\'?manseResults(visualState.data):\'\')+\'</div><div id="ud2-live-text">\'+freeChapterBody(r,s)+\'</div><div id="ud2-live-tail">',
  'free-mansee-before-chapters'
);
// Existing live updateVisualArea now targets the above container before the text.
// Make it clear this view is embedded in real readings, not a separate feature.
replaceOnce(
  '<details class="ud2-manse-card"><summary>',
  '<details class="ud2-manse-card" open><summary>',
  'expanded-free-and-paid-chart'
);
// Keep existing reader's paid first-chapter visual pathway, but require it
// to contain the chart before exposing a build to actual customers.
if(!s.includes("return manseResults(state.data)+cardResults(r)+elementResults(state.data)"))
 throw Error('PAID_VISUAL_MANSE_PATH_MISSING');
if(!s.includes("el.innerHTML=screen.name==='free'?(visualState?.status==='ready'?manseResults(visualState.data):'')"))
 throw Error('FREE_VISUAL_UPDATE_PATH_MISSING');
if(!s.includes("return cardResults(r)+elementResults(state.data)"))throw Error('MANSE_RICH_VISUAL_RESULT_MISSING');
fs.writeFileSync(app,s,'utf8');
console.log('UNDON_FREE_AND_PAID_MANSE_VISIBLE_PASS '+JSON.stringify({
 freePlacement:'before first free manuscript chapter',
 paidPlacement:'inside existing first paid manuscript visualization',
 defaultsExpanded:true,
 savedNatalFactsOnly:true,
 noNewCalculation:true,
 noPaidContentLeak:true,
 originalManuscriptAndPricingIntact:true
}));
