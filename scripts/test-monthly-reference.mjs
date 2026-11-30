import assert from 'node:assert/strict';
import {brainInput} from '../src/lib/r37/brain/input.ts';
import {buildEvidence} from '../src/lib/r37/evidence.ts';
import {calculatedPeriods} from '../src/lib/r37/calculation/precise-calendar.ts';
const A={date:'1980-07-10',calendar:'solar',leap:false,gender:'남',hour:6,minute:0,timePrecision:'two-hour'},B={...A,date:'1978-12-22',hour:2};
const now=new Date('2026-11-29T03:00:00Z');
function data(product,birth,year){return JSON.parse(brainInput(buildEvidence({product,birth,year,targetDate:'2026-11-29',question:'가상 월운 자료 검증'},now)).prompt)}
const love=data('love',A,2027),wealth=data('wealth',B,2026);
assert.deepEqual(love.계산된시기.filter(p=>p.scope==='month'),calculatedPeriods('year','2026-11-29',2027).filter(p=>p.scope==='month'));
assert.deepEqual(wealth.계산된시기.filter(p=>p.scope==='month'),[2026,2027].flatMap(y=>calculatedPeriods('year','2026-11-29',y).filter(p=>p.scope==='month')));
const check=(d,name,ganzhi,year)=>assert.ok(d.검증된신살참고[0].rules.filter(r=>r.name===name).some(r=>r.periods.some(p=>p.scope==='month'&&p.ganzhi===ganzhi&&p.from.startsWith(year))),name+':'+ganzhi);
check(love,'도화','己酉','2027');check(love,'홍염','丙午','2027');check(love,'천을귀인','丁未','2027');check(love,'역마','壬寅','2027');
check(wealth,'문창귀인','戊申','2027');check(wealth,'역마','戊申','2027');check(wealth,'천을귀인','丁未','2027');check(wealth,'도화','癸卯','2027');
assert.equal(love.검증된신살참고[0].rules.find(r=>r.name==='양인').natal[0].ganzhi,'丁卯');
assert.equal(wealth.검증된신살참고[0].rules.find(r=>r.name==='양인').natal.length,2);
assert.equal(data('today',A,2026).계산된시기[0].scope,'day');
console.log('UNDON_MONTH_DATA_PASS existing calendar rows and exact natal/monthly sinsal concordances, no new interpretation algorithm');
