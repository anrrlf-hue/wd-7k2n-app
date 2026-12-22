'use strict';

const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');

const baseComposerUrl = 'https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/a218e86dfba8e6918abd681ff7b912cce0f4ad3e/scripts/purchase-v14-private-release.cjs';
const baseComposerHash = 'c0886fc11303ea99ca9ad6d092ab6def10bb20789623f1f28e7d0b25f5e2b5be';
const ziMessage = '자시는 날짜 경계를 지나므로 태어난 시와 분을 정확히 입력해 주세요.';
const approvedStories = 'src/lib/r37/c36-engine/v11-final/products/c36-signature-stories.json';
const storiesHash = '1a13748bd9ead3fda2425c23acb26a704123d8fdc660cd844bb6c1a1fe51a3bd';

function once(source, original, replacement) {
  assert.equal(source.split(original).length, 2, 'Expected one source anchor: ' + original.slice(0, 110));
  return source.replace(original, () => replacement);
}

function editFunction(source, start, end, change) {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  assert(from >= 0 && to > from, 'Function boundary missing: ' + start);
  return source.slice(0, from) + change(source.slice(from, to)) + source.slice(to);
}

function patchChart(source) {
  return once(source, '  const v=counts[e];if(typeof v', '  const v=Object.hasOwn(counts,e)?counts[e]:0;if(typeof v');
}

function patchIntake(source) {
  source = once(source, 'function correctedBirthTimeDisplay(b)', [
    'const ziExactMessage='+JSON.stringify(ziMessage)+';',
    "function selectBirthTimeField(key,value){",
    " const [subject,field]=key.split('.');",
    " if(!['birth','partner'].includes(subject)||!['shi','timeMode'].includes(field))return false;",
    " const b=draft[subject];",
    " if(field==='shi'&&String(value)==='0'){Object.assign(b,{shi:'',timeMode:'exact',hour:'',minute:'',ziExact:true});saveDraft();return true;}",
    " if(field==='shi'){Object.assign(b,{shi:value,timeMode:'two-hour',ziExact:false});saveDraft();return true;}",
    " if(b.ziExact&&value==='exact'){saveDraft();return true;}",
    " b.ziExact=false;set(key,value);return true;",
    "}",
    'function correctedBirthTimeDisplay(b)'
  ].join('\n'));
  source = once(source, "set(key,val);if(key.endsWith('.shi'))set(key.replace('.shi','.timeMode'),'two-hour');", 'if(!selectBirthTimeField(key,val))set(key,val);');
  source = once(source, "const val=t.type==='checkbox'?t.checked:k==='spread'?Number(t.value):t.value;set(k,val);", "const val=t.type==='checkbox'?t.checked:k==='spread'?Number(t.value):t.value;if(selectBirthTimeField(k,val)){render();return;}set(k,val);");
  source = editFunction(source, 'function birthForm(', 'function contextForm(', s => {
    s = once(s, "b.timeMode==='exact'?`<label", "b.timeMode==='exact'?`${b.ziExact?'<p class=\"ud2-note\" role=\"status\">'+enc(ziExactMessage)+'</p>':''}<label");
    return once(s, "${Array.from({length:60},(_,i)=>opt(String(i).padStart(2,'0'),String(i).padStart(2,'0')+'분',b.minute)).join('')}", "${opt('','분 선택',b.minute)}${Array.from({length:60},(_,i)=>opt(String(i).padStart(2,'0'),String(i).padStart(2,'0')+'분',b.minute)).join('')}");
  });
  source = editFunction(source, 'function storyQuestionsOriginal(', 'function storyQuestions(s)', s => {
    s = once(s, "(b.timeMode==='exact'?`<div class=\"ud2-form-grid\">", "(b.timeMode==='exact'?`${b.ziExact?'<p class=\"ud2-note\" role=\"status\">'+enc(ziExactMessage)+'</p>':''}<div class=\"ud2-form-grid\">");
    return once(s, "${Array.from({length:60},(_,i)=>opt(String(i).padStart(2,'0'),String(i).padStart(2,'0')+'분',b.minute)).join('')}", "${opt('','분 선택',b.minute)}${Array.from({length:60},(_,i)=>opt(String(i).padStart(2,'0'),String(i).padStart(2,'0')+'분',b.minute)).join('')}");
  });
  source = once(source, " else if(b.timeMode==='two-hour'&&(!/^\\d+$/.test(String(b.shi))||Number(b.shi)>11))", " else if(b.timeMode==='exact'&&b.minute==='')add(key+'.minute',who+' 태어난 분을 선택해 주세요.');\n else if(b.timeMode==='two-hour'&&String(b.shi)==='0')add(key+'.shi',ziExactMessage);\n else if(b.timeMode==='two-hour'&&(!/^\\d+$/.test(String(b.shi))||Number(b.shi)>11))");
  source = once(source, "/\\.(hour|shi)$/.test(x.key)", "/\\.(hour|minute|shi)$/.test(x.key)");
  source = once(source, "(k.endsWith('.hour')||k.endsWith('.shi'))", "(k.endsWith('.hour')||k.endsWith('.minute')||k.endsWith('.shi'))");
  source = once(source, "if(b.timeMode==='two-hour'&&(!/^\\d+$/.test(String(b.shi))||Number(b.shi)<0", "if(b.timeMode==='two-hour'&&String(b.shi)==='0')throw Error(ziExactMessage);if(b.timeMode==='two-hour'&&(!/^\\d+$/.test(String(b.shi))||Number(b.shi)<0");
  return once(source, "if(b.timeMode==='exact'&&(b.hour===''||!Number.isInteger(Number(b.hour))||Number(b.hour)<0||Number(b.hour)>23||!Number.isInteger(Number(b.minute))", "if(b.timeMode==='exact'&&(b.hour===''||b.minute===''||!Number.isInteger(Number(b.hour))||Number(b.hour)<0||Number(b.hour)>23||!Number.isInteger(Number(b.minute))");
}

function patchProfiles(source) {
  source = once(source, "[validation,setValidation]=useState('');", "[validation,setValidation]=useState(''),[needsZiTime,setNeedsZiTime]=useState(false);");
  source = once(source, 'defaultValue={profile?.birth.hour==null?"":String(correctedShi(profile.birth.hour,profile.birth.minute??0))} required', 'defaultValue={profile?.birth.hour==null?"":String(correctedShi(profile.birth.hour,profile.birth.minute??0))} onChange={e=>{if(e.target.value==="0"){setNeedsZiTime(true);setExactTime("");setValidation("");setMode("exact");}}} required');
  return once(source, '>{exactTime&&<small>30분 보정 기준', '>{needsZiTime&&<small role="status">'+ziMessage+'</small>}{exactTime&&<small>30분 보정 기준');
}

function contractCheck(appSource) {
  const visibleFns=appSource.split('\n').filter(l=>/^const hours=|^const ziExactMessage=|^function normalizeDate\(|^function birthPayload\(|^function correctedBirthTimeDisplay\(/.test(l));
  const selector=appSource.slice(appSource.indexOf('function selectBirthTimeField('),appSource.indexOf('function correctedBirthTimeDisplay('));
  const state={draft:{birth:{},partner:{}},saveDraft(){},set(key,value){const [subject,field]=key.split('.');state.draft[subject][field]=value;}};
  const a=vm.runInNewContext(visibleFns.join('\n')+'\n'+selector+'\n({shape:birthPayload,select:selectBirthTimeField,display:correctedBirthTimeDisplay})',state);
  const person={date:'1991-02-08',gender:'남',calendar:'solar',leap:false,timeMode:'two-hour',shi:'0'};
  for(const subject of ['birth','partner']){
    state.draft[subject]={...person};
    assert.throws(()=>a.shape(state.draft[subject]),/자시는 날짜 경계/);
    assert(a.select(subject+'.shi','0'));
    assert.equal(state.draft[subject].timeMode,'exact');
    assert.equal(state.draft[subject].hour,'');assert.equal(state.draft[subject].minute,'');
    assert.throws(()=>a.shape({...state.draft[subject],hour:'0'}),/태어난 시와 분/);
    Object.assign(state.draft[subject],{hour:'0',minute:'00'});
    assert.equal(a.shape(state.draft[subject]).timePrecision,'exact');
    assert.match(a.display(state.draft[subject]),/자시/);
  }
  for(let i=1;i<=11;i++){
    state.draft.birth={...person};a.select('birth.shi',String(i));
    assert.equal(a.shape(state.draft.birth).hour,2*i);
    assert.equal(a.shape(state.draft.birth).timePrecision,'two-hour');
  }
}

function testChart(testsDir) {
  const cwd=process.cwd();
  const testPath=path.join(testsDir,'clock-tests.mjs');
  fs.writeFileSync(testPath,`import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const path = (p) => pathToFileURL(${JSON.stringify(cwd)}+'/'+p).href;
const {calculatedSubject}=await import(path('src/lib/r37/calculation/precise-calendar.ts'));
const {manseFromSavedEvidence}=await import(path('src/lib/r37/manse-chart.ts'));
const {reportVisuals}=await import(path('src/lib/r37/visual-data.ts'));
const zodiac=[...'子丑寅卯辰巳午未申酉戌亥'];
const day='2026-12-22', birth={date:'1991-02-08',gender:'남',calendar:'solar',leap:false,timePrecision:'exact'};
const fixture=(n, precision='exact')=>calculatedSubject({...birth,timePrecision:precision,hour:Math.floor(n/60),minute:n%60},'QA',day);
const units=['목','화','토','금','수'];
let sparse=0, checked=0;
for(let i=0;i<12;i++){
 const start=(i*120+1410)%1440;
 for(const [n,want] of [[(start+1439)%1440,(i+11)%12],[start,i],[(start+119)%1440,i],[(start+120)%1440,(i+1)%12]]) {
  assert.equal(fixture(n).pillars.find(p=>p.pillar==='hour').branchHanja,zodiac[want]);checked++;
 }
 if(i>0)assert.equal(fixture(120*i,'two-hour').pillars.find(p=>p.pillar==='hour').branchHanja,zodiac[i]);
 const subject=fixture(i*120+45), payload={subjects:[subject]}, report={product:'year',evidence:payload};
 const snapshot=JSON.stringify(payload);
 if(units.some(e=>!Object.hasOwn(subject.visibleElementCounts,e)))sparse++;
 for(const full of [false,true]){
  const chart=reportVisuals(report,full).manse;
  assert.equal(chart?.pillars.find(p=>p.position==='hour')?.branchHanja,zodiac[i]);
  assert.equal(chart.partial,!full);
  assert.equal(Object.values(chart.fiveElements).reduce((a,b)=>a+b,0),8);
  if(!full)assert.equal(chart.daeun.length,0);
 }
 assert.equal(JSON.stringify(payload),snapshot);
}
assert(sparse>0);
const review=fixture(7*60);
assert(!Object.hasOwn(review.visibleElementCounts,'수'));
assert.equal(reportVisuals({product:'today',evidence:{subjects:[review]}},true).manse.pillars.find(p=>p.position==='hour').ganzhi,'丁卯');
const bad={...review,visibleElementCounts:{...review.visibleElementCounts,수:null}};
assert.equal(manseFromSavedEvidence({subjects:[bad]},false),null);
const noTime=calculatedSubject({...birth,timePrecision:'unknown',hour:null,minute:null},'QA',day);
const noTimeChart=manseFromSavedEvidence({subjects:[noTime]},false);
assert.equal(noTimeChart?.pillars.length,3);assert.equal(noTimeChart.hasTimeInput,false);
console.log('UNDON_CLOCK_MANSE_12_PASS '+JSON.stringify({edges:checked,cycles:12,sparse,freeAndFull:24,otherDirectBranches:11,sourcePreserved:true}));\n`);
  execFileSync(process.execPath,['--import','./scripts/register-test-typescript.mjs',testPath],{stdio:'inherit',timeout:65000});
}

function main() {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'undon-clock-release-'));
  const basePath=path.join(dir,'base.cjs');
  execFileSync('curl',['-fsSL',baseComposerUrl,'-o',basePath],{stdio:'inherit',timeout:30000});
  assert.equal(createHash('sha256').update(fs.readFileSync(basePath)).digest('hex'),baseComposerHash);
  execFileSync(process.execPath,[basePath],{stdio:'inherit',timeout:340000});
  const verifyStories=()=>assert.equal(createHash('sha256').update(fs.readFileSync(approvedStories)).digest('hex'),storiesHash);
  verifyStories();
  const changes=[['public/undon-v2/app.js',patchIntake],['src/app/account/profile-manager.tsx',patchProfiles],['src/lib/r37/manse-chart.ts',patchChart]];
  for(const [file,transform] of changes){const source=fs.readFileSync(file,'utf8'), next=transform(source);assert.notEqual(next,source);fs.writeFileSync(file,next);}
  contractCheck(fs.readFileSync(changes[0][0],'utf8'));
  testChart(dir);
  verifyStories();
  console.log('UNDON_CLOCK_MANSE_SCOPE_READY '+JSON.stringify({files:changes.map(([file])=>file),storiesUnchanged:26,writingChanged:false,storageChanged:false}));
}

if(require.main===module)main();
module.exports={patchChart,patchIntake,patchProfiles,contractCheck};
