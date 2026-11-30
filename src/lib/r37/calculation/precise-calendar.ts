import {calculateFourPillars,getSolarTermsOfYear,getSolarTerm,getTenGod,getBranchTenGod,lunarToSolar,HEAVENLY_STEMS,HEAVENLY_STEMS_HANJA,type BirthInfo,type HeavenlyStem} from 'manseryeok';
import {BRANCH_HIDDEN_STEMS} from './ssaju-skyfield/constants';
import type {ReadingRequest} from '../request';

type Birth=NonNullable<ReadingRequest['birth']>;
const keys=['year','month','day','hour'] as const;
const koStem=(s:string)=>HEAVENLY_STEMS[HEAVENLY_STEMS_HANJA.indexOf(s as typeof HEAVENLY_STEMS_HANJA[number])] as HeavenlyStem;
export function ganzhiKorean(value:string){const a=(HEAVENLY_STEMS_HANJA as readonly string[]).indexOf(value[0]),b=(EARTHLY_BRANCHES_HANJA as readonly string[]).indexOf(value[1]);if(a<0||b<0)throw Error('INVALID_GANZHI');return HEAVENLY_STEMS[a]+EARTHLY_BRANCHES[b];}
const kst=(ms:number)=>new Date(ms+9*3600000).toISOString().slice(0,19)+'+09:00';
function at(ms:number){const d=new Date(ms+9*3600000);return calculateFourPillars({year:d.getUTCFullYear(),month:d.getUTCMonth()+1,day:d.getUTCDate(),hour:d.getUTCHours(),minute:d.getUTCMinutes()});}
export function calendarOptions(b:Birth){
 const o=b.calculationOptions;
 return {dayBoundary:o?.dayBoundary??'midnight',...(o?.trueSolarTime?{trueSolarTime:{longitude:o.longitude!,applyEquationOfTime:true,applyHistoricalDst:o.timeStandard==='historical-seoul'}}:o?.timeStandard==='historical-seoul'?{trueSolarTime:{longitude:135,applyEquationOfTime:false,applyHistoricalDst:true}}:{})} satisfies Partial<BirthInfo>;
}
export function calculatedSubject(b:Birth,label:string,referenceDate:string){
 const [year,month,day]=b.date.split('-').map(Number);
 if(year<1901||year>2048)throw Error('CALENDAR_RANGE');
 const solar=b.calendar==='lunar'?lunarToSolar(year,month,day,b.leap):{year,month,day};
 // v2's pre-1908 historical fallback is UTC+9, unlike IANA Seoul LMT.
 if(b.calculationOptions?.timeStandard==='historical-seoul'&&Date.UTC(solar.year,solar.month-1,solar.day)<Date.UTC(1908,3,1))throw Error('CALCULATION_HISTORICAL_TIME_UNVERIFIED');
 const knownTime=b.hour!==null&&b.minute!==null;
 if((b.hour===null)!==(b.minute===null))throw Error('INVALID_BIRTH_TIME');
 const options=calendarOptions(b),input={...solar,hour:b.hour??12,minute:b.minute??0,...options,...knownTime&&b.gender!=='unknown'?{gender:b.gender==='남'?'male' as const:'female' as const}:{}};
 if(knownTime&&b.calculationOptions?.timeStandard==='historical-seoul'){
  const wall=Date.UTC(solar.year,solar.month-1,solar.day,b.hour!,b.minute!);
  const formatter=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const valid=[510,540,570,600].filter(offset=>{const parts=Object.fromEntries(formatter.formatToParts(new Date(wall-offset*60000)).map(p=>[p.type,p.value]));return Number(parts.year)===solar.year&&Number(parts.month)===solar.month&&Number(parts.day)===solar.day&&Number(parts.hour)===b.hour&&Number(parts.minute)===b.minute;});
  if(valid.length!==1)throw Error('CALCULATION_HISTORICAL_CLOCK_AMBIGUOUS');
 }
 const r=calculateFourPillars(input);
 if(knownTime&&b.timePrecision==='two-hour'){
  const total=b.hour!*60+b.minute!,start=Math.floor((total+60)/120)*120-60;
  if(start<0||start+119>=1440)throw Error('CALCULATION_EXACT_TIME_REQUIRED');
  const a=calculateFourPillars({...input,hour:Math.floor(start/60),minute:start%60}),z=calculateFourPillars({...input,hour:Math.floor((start+119)/60),minute:(start+119)%60});
  if(keys.some(k=>a[`${k}Hanja`]!==z[`${k}Hanja`]))throw Error('CALCULATION_EXACT_TIME_REQUIRED');
 }
 if(!knownTime){const a=calculateFourPillars({...input,hour:0,minute:0}),z=calculateFourPillars({...input,hour:23,minute:59});if(['yearHanja','monthHanja','dayHanja'].some(k=>a[k as 'yearHanja']!==z[k as 'yearHanja']))throw Error('CALCULATION_TIME_REQUIRED_AT_BOUNDARY');}
 const pillars=keys.filter(k=>knownTime||k!=='hour').map(pillar=>{
  const ganzhi=r[`${pillar}Hanja`],hidden=BRANCH_HIDDEN_STEMS[ganzhi[1]],element=r[`${pillar}Element`];
  return {pillar,ganzhi,ganzhiKorean:ganzhiKorean(ganzhi),stemHanja:ganzhi[0],branchHanja:ganzhi[1],stemElement:element.stem,branchElement:element.branch,yinYang:r[`${pillar}YinYang`],...r.tenGods[pillar],hiddenStems:Object.entries(hidden).filter(([,stem])=>stem).map(([qi,stem])=>({qi,stem,tenGod:getTenGod(r.day.heavenlyStem,koStem(stem!))})),branchTenGodBasis:'지장간 정기'};
 });
 const visibleElementCounts:Record<string,number>={};for(const p of pillars)for(const element of [p.stemElement,p.branchElement])visibleElementCounts[element]=(visibleElementCounts[element]??0)+1;
 const luck=r.luckPillars;
 const longCycles=luck?.pillars.map((p,i)=>{
  const d=new Date(Date.UTC(solar.year+luck.startYears+i*10,solar.month-1+luck.startMonths,solar.day+luck.startDays));
  const end=new Date(Date.UTC(solar.year+luck.startYears+(i+1)*10,solar.month-1+luck.startMonths,solar.day+luck.startDays));
  const startDate=d.toISOString().slice(0,10),until=end.toISOString().slice(0,10);
  return{ganzhi:toHanja(p.pillar),ganzhiKorean:ganzhiKorean(toHanja(p.pillar)),roundedStartAge:p.age,approximateStartDate:startDate,until,position:referenceDate<startDate?'future':referenceDate>=until?'past':'current',stemTenGod:getTenGod(r.day.heavenlyStem,p.pillar.heavenlyStem),branchTenGod:getBranchTenGod(r.day.heavenlyStem,p.pillar.earthlyBranch)};
 })??[];
 const birthTerms=getSolarTermsOfYear(solar.year).filter(t=>t.index%2===0).map(t=>({name:t.name,instant:kst(t.date.valueOf())}));
 return {label,gender:b.gender,knownTime,timePrecision:b.timePrecision,pillars,visibleElementCounts,elementCountScope:'천간·지지의 표면 자리 수이며 지장간과 강약 판단을 대신하지 않음',longCycles,luckStart:luck?{forward:luck.forward,roundedAge:luck.startAge,years:luck.startYears,months:luck.startMonths,days:luck.startDays,method:'인접 절까지 3일=1년·1일=4개월, 잔여 환산. 시작일은 달력상 가산한 근사일이며 출생 시각 정밀도에 의존.'}:null,birthTerms,calculationContract:{engine:'manseryeok@2.0.0',solarBirth:solar,dayBoundary:options.dayBoundary,timeStandard:b.calculationOptions?.timeStandard??'fixed-kst',trueSolarTime:b.calculationOptions?.trueSolarTime??false,longitude:b.calculationOptions?.trueSolarTime?b.calculationOptions.longitude:null,hiddenStems:'retained ssaju three-qi table; branch ten-god uses main qi',solarTermPrecision:'minute; differences below one minute against retained DE440s table require boundary review'},uncertainty:[...!knownTime?['HOUR_AND_PRECISE_LONG_CYCLE_UNKNOWN']:[],...b.timePrecision==='two-hour'?['BIRTH_IS_TWO_HOUR_WINDOW; cycle start dates are approximate']:[],...b.gender==='unknown'?['LONG_CYCLE_DIRECTION_UNKNOWN']:[]]};
}
import {EARTHLY_BRANCHES,EARTHLY_BRANCHES_HANJA,type Pillar} from 'manseryeok';
function toHanja(p:Pillar){return HEAVENLY_STEMS_HANJA[HEAVENLY_STEMS.indexOf(p.heavenlyStem)]+EARTHLY_BRANCHES_HANJA[EARTHLY_BRANCHES.indexOf(p.earthlyBranch)];}
export function calculatedPeriods(product:string,targetDate:string,year:number){
 const rows:Array<{scope:string;from:string;until:string;year:string;yearKorean:string;month?:string;monthKorean?:string;day?:string;dayKorean?:string}>=[];
 const row=(scope:string,from:number,until:number)=>{const p=at(from+60000);return{scope,from:kst(from),until:kst(until),year:p.yearHanja,yearKorean:ganzhiKorean(p.yearHanja),...scope!=='year'?{month:p.monthHanja,monthKorean:ganzhiKorean(p.monthHanja)}:{},...scope==='day'?{day:p.dayHanja,dayKorean:ganzhiKorean(p.dayHanja)}:{}};};
 const yrow=(y:number)=>row('year',getSolarTerm(y,2).date.valueOf(),getSolarTerm(y+1,2).date.valueOf());
 if(product==='today'||product==='tomorrow'){
  const from=Date.parse(targetDate+'T00:00:00+09:00'),until=from+86400000;
  const cuts=[from,...getSolarTermsOfYear(Number(targetDate.slice(0,4))).filter(t=>t.index%2===0&&t.date.valueOf()>from&&t.date.valueOf()<until).map(t=>t.date.valueOf()),until];
  cuts.slice(0,-1).forEach((v,i)=>rows.push(row('day',v,cuts[i+1])));
 }else if(product==='year'){
  const from=Date.parse(year+'-01-01T00:00:00+09:00'),until=Date.parse((year+1)+'-01-01T00:00:00+09:00');
  const cuts=[from,...getSolarTermsOfYear(year).filter(t=>t.index%2===0).map(t=>t.date.valueOf()),until].sort((a,b)=>a-b);
  cuts.slice(0,-1).forEach((v,i)=>rows.push(row('month',v,cuts[i+1])));rows.push(yrow(year));
 }else for(let i=0;i<6;i++)rows.push(yrow(year+i));
 return rows;
}
