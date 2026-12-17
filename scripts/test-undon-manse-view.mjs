'use strict';
/* Synthetic contract fixtures only: no customer identity, no AI generation. */
import {strict as assert} from 'node:assert';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
const uri=pathToFileURL(path.join(process.cwd(),'src/lib/r37/manse-chart.ts')).href;
const {manseFromSavedEvidence}=await import(uri);
const p=(pillar,ganzhi,stemElement,branchElement,stem,branch,hiddenStems=[])=>({
 pillar,ganzhi,stemHanja:ganzhi[0],branchHanja:ganzhi[1],stemElement,branchElement,stem,branch,
 hiddenStems:hiddenStems.map(stem=>({qi:'정기',stem,tenGod:'비견'}))
});
const pillars=[
 p('year','庚申','금','금','편관','편관',['庚']),
 p('month','癸巳','수','화','정인','식신',['丙']),
 p('day','甲子','목','수','비견','정인',['癸']),
 p('hour','丁卯','화','목','상관','겁재',['乙'])
];
const subject={label:'본인',knownTime:true,pillars,
 visibleElementCounts:{목:2,화:2,토:0,금:2,수:2},
 longCycles:[
 {ganzhi:'壬辰',roundedStartAge:7,stemTenGod:'편인',branchTenGod:'편재',position:'past',approximateStartDate:'1987-01-01'},
 {ganzhi:'癸巳',roundedStartAge:17,stemTenGod:'정인',branchTenGod:'식신',position:'current',approximateStartDate:'1997-01-01'}
 ]};
const evidence={subjects:[subject]};
const before=JSON.stringify(evidence);
const free=manseFromSavedEvidence(evidence,false);
assert(free);
assert.equal(free.version,'undon-manse-chart-v1');
assert.equal(free.status,'computed');
assert.equal(free.pillars.length,4);
assert.deepEqual(free.pillars.map(x=>x.position),['year','month','day','hour']);
assert.equal(free.dayMaster.stemHanja,'甲');
assert.equal(free.dayMaster.stemKo,'갑');
assert.equal(free.dayMaster.element,'목');
assert.deepEqual(free.daeun,[]);
assert.equal(free.sourceMeta.correctionApplied,null);
assert.equal(free.fiveElements['목'],2);
const full=manseFromSavedEvidence(evidence,true);
assert(full);
assert.equal(full.daeun.length,2);
assert.equal(full.daeun[1].isCurrent,true);
assert.equal(full.daeun[0].ageRange,'7세 시작');
assert.equal(full.pillars[0].hiddenStems[0],'庚');
const unknown={...subject,knownTime:false,pillars:pillars.filter(x=>x.pillar!=='hour'),visibleElementCounts:{목:1,화:1,토:0,금:2,수:2}};
const missing=manseFromSavedEvidence({subjects:[unknown]},true);
assert(missing);
assert.equal(missing.pillars.length,3);
assert.equal(missing.hasTimeInput,false);
assert.equal(missing.daeun.length,0);
assert.equal(missing.fiveElements['목'],1);
assert.equal(manseFromSavedEvidence({subjects:[{...subject,pillars:pillars.slice(0,3)}]},true),null);
assert.equal(manseFromSavedEvidence({subjects:[{...subject,visibleElementCounts:{...subject.visibleElementCounts,금:9}}]},true),null);
assert.equal(JSON.stringify(evidence),before,'must never modify stored report data');
console.log('UNDON_MANSE_CONTRACT_PASS '+JSON.stringify({syntheticFixtures:2,known:4,unknown:3,paidCycleGate:true,correctionRecalculated:false,storedEvidenceMutated:false}));
