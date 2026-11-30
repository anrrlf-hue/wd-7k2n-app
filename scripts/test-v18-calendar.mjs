import assert from 'node:assert/strict';
import {calculatedSubject,calculatedPeriods} from '../src/lib/r37/calculation/precise-calendar.ts';
const b={date:'1980-07-10',calendar:'solar',leap:false,gender:'남',hour:6,minute:0,timePrecision:'two-hour'};
const s=calculatedSubject(b,'본인','2026-11-26');
assert.equal(s.longCycles.find(x=>x.ganzhi==='己丑').ganzhiKorean,'기축');
assert.equal(s.pillars.find(x=>x.pillar==='month').ganzhiKorean,'계미');
const jan=calculatedPeriods('year','2027-01-10',2027).find(x=>x.scope==='month'&&x.from<'2027-01-10'&&x.until>'2027-01-10');
assert.equal(jan.month,'辛丑');assert.equal(jan.monthKorean,'신축');
console.log(JSON.stringify({ganzhiReadings:true,solarMonthJan2027:true,apiCalls:0}));
