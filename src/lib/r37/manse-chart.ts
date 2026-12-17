/**
 * 운·돈 실제 원고에 저장된 명리 근거 → 표시용 만세력 v1.
 * 계산은 src/lib/r37/calculation/precise-calendar.ts의 기존 manseryeok 경로가
 * 완료한 subject 데이터만 사용합니다.
 *
 * 금지: 출생시간 재보정, 만세력 재계산, 해석/예언 생성, 원고 변경.
 * 유료 잔여 영역의 대운 자료는 서버에서 validGrant 확인 뒤에만 제공.
 */
export type MansePosition='year'|'month'|'day'|'hour';
export type ManseElement='목'|'화'|'토'|'금'|'수';
export type MansePillar={
 position:MansePosition;
 ganzhi:string;
 stemHanja:string;
 branchHanja:string;
 stemKo:string;
 branchKo:string;
 stemElement:ManseElement;
 branchElement:ManseElement;
 stemTenGod:string;
 branchTenGod:string;
 hiddenStems:string[];
};
export type UndonManseChartData={
 version:'undon-manse-chart-v1';
 status:'computed';
 hasTimeInput:boolean;
 dayMaster:{stemHanja:string;stemKo:string;element:ManseElement};
 pillars:MansePillar[];
 fiveElements:Record<ManseElement,number>;
 daeun:Array<{ageRange:string;ganzhi:string;stemTenGod?:string;branchTenGod?:string;isCurrent:boolean;approximateStartDate?:string|null}>;
 sourceMeta:{engine:'saved-calculatedSubject (manseryeok)';correctionApplied:null};
 partial:boolean;
};
const order=['year','month','day','hour'] as const;
const colors=['목','화','토','금','수'] as const;
const stemKorean:Record<string,string>={甲:'갑',乙:'을',丙:'병',丁:'정',戊:'무',己:'기',庚:'경',辛:'신',壬:'임',癸:'계'};
const branchKorean:Record<string,string>={子:'자',丑:'축',寅:'인',卯:'묘',辰:'진',巳:'사',午:'오',未:'미',申:'신',酉:'유',戌:'술',亥:'해'};
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const text=(v:unknown):string=>typeof v==='string'?v:'';
const isElement=(v:unknown):v is ManseElement=>typeof v==='string'&&(colors as readonly string[]).includes(v);
function safePillar(raw:unknown):MansePillar|null{
 if(!object(raw)||!(order as readonly string[]).includes(text(raw.pillar)))return null;
 const ganzhi=text(raw.ganzhi),stem=text(raw.stemHanja),branch=text(raw.branchHanja);
 if(ganzhi.length!==2||stem.length!==1||branch.length!==1||ganzhi!==stem+branch)return null;
 if(!stemKorean[stem]||!branchKorean[branch]||!isElement(raw.stemElement)||!isElement(raw.branchElement))return null;
 const hidden=Array.isArray(raw.hiddenStems)
   ?raw.hiddenStems.flatMap(v=>object(v)&&typeof v.stem==='string'&&v.stem.length===1&&stemKorean[v.stem]?[v.stem]:[])
   :[];
 return {
  position:raw.pillar as MansePosition,ganzhi,stemHanja:stem,branchHanja:branch,
  stemKo:stemKorean[stem],branchKo:branchKorean[branch],
  stemElement:raw.stemElement,branchElement:raw.branchElement,
  stemTenGod:text(raw.stem),branchTenGod:text(raw.branch),
  hiddenStems:hidden,
 };
}
/** Full is already computed by existing /reading/visuals authorization. */
export function manseFromSavedEvidence(evidence:unknown,full:boolean):UndonManseChartData|null{
 if(!object(evidence)||!Array.isArray(evidence.subjects)||!evidence.subjects.length)return null;
 const subject=evidence.subjects[0];
 if(!object(subject)||!Array.isArray(subject.pillars)||typeof subject.knownTime!=='boolean')return null;
 const pillars=subject.pillars.map(safePillar).filter((p):p is MansePillar=>p!==null);
 const unique=new Map<MansePosition,MansePillar>();
 for(const p of pillars){if(unique.has(p.position))return null;unique.set(p.position,p)}
 if(!['year','month','day'].every(x=>unique.has(x as MansePosition)))return null;
 if(subject.knownTime!==unique.has('hour'))return null;
 const ordered=order.flatMap(k=>{const p=unique.get(k);return p?[p]:[]});
 const day=unique.get('day')!;
 const counts=subject.visibleElementCounts;
 if(!object(counts))return null;
 const fiveElements={} as Record<ManseElement,number>;
 for(const e of colors){
  const v=counts[e];if(typeof v!=='number'||!Number.isInteger(v)||v<0||v>8)return null;
  fiveElements[e]=v;
 }
 if(Object.values(fiveElements).reduce((a,b)=>a+b,0)!==ordered.length*2)return null;
 const daeun:UndonManseChartData['daeun']=[];
 // Preview must never reveal remaining time-based paid interpretations.
 if(full&&subject.knownTime&&Array.isArray(subject.longCycles)){
  for(const raw of subject.longCycles.slice(0,20)){
   if(!object(raw)||typeof raw.ganzhi!=='string'||raw.ganzhi.length!==2)continue;
   const start=raw.roundedStartAge;
   const position=raw.position;
   const d={
    ageRange:typeof start==='number'&&Number.isInteger(start)&&start>=0&&start<=150?start+'세 시작':'',
    ganzhi:raw.ganzhi,
    ...(typeof raw.stemTenGod==='string'?{stemTenGod:raw.stemTenGod}:{}),
    ...(typeof raw.branchTenGod==='string'?{branchTenGod:raw.branchTenGod}:{}),
    isCurrent:position==='current',
    ...(typeof raw.approximateStartDate==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(raw.approximateStartDate)?{approximateStartDate:raw.approximateStartDate}:{}),
   };
   daeun.push(d);
  }
 }
 return {
  version:'undon-manse-chart-v1',status:'computed',hasTimeInput:subject.knownTime,
  dayMaster:{stemHanja:day.stemHanja,stemKo:day.stemKo,element:day.stemElement},
  pillars:ordered,fiveElements,daeun,
  sourceMeta:{engine:'saved-calculatedSubject (manseryeok)',correctionApplied:null},
  partial:!full,
 };
}
