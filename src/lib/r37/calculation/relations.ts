import {HEAVENLY_STEMS,HEAVENLY_STEMS_HANJA,EARTHLY_BRANCHES,EARTHLY_BRANCHES_HANJA,getTenGod,getBranchTenGod,type HeavenlyStem} from 'manseryeok';
import {BRANCH_HIDDEN_STEMS} from './ssaju-skyfield/constants';
import type {calculatedSubject,calculatedPeriods} from './precise-calendar';

type Subject=ReturnType<typeof calculatedSubject>;
type Period=ReturnType<typeof calculatedPeriods>[number];
type Node={id:string;ganzhi:string};
const stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥';
const rules=[
 ['천간합','stem',['甲己','乙庚','丙辛','丁壬','戊癸']],
 ['천간충(관법)','stem',['甲庚','乙辛','丙壬','丁癸']],
 ['육합','branch',['子丑','寅亥','卯戌','辰酉','巳申','午未']],
 ['충','branch',['子午','丑未','寅申','卯酉','辰戌','巳亥']],
 ['파','branch',['子酉','丑辰','寅亥','卯午','巳申','未戌']],
 ['해','branch',['子未','丑午','寅巳','卯辰','申亥','酉戌']],
 ['형(글자 대조)','branch',['子卯','寅巳','巳申','申寅','丑戌','戌未','未丑','辰辰','午午','酉酉','亥亥']],
 ['삼형','branch',['寅巳申','丑戌未']],
 ['삼합','branch',['申子辰','亥卯未','寅午戌','巳酉丑']],
 ['방합','branch',['寅卯辰','巳午未','申酉戌','亥子丑']]
] as const;
const stageOrder=['장생','목욕','관대','건록','제왕','쇠','병','사','묘','절','태','양'];
// 음간 역행, 화토 동궁 관법. 기존 엔진 계산은 바꾸지 않는다.
const stageStart='亥午寅酉寅酉巳子申卯';
const stemKo=(s:string)=>HEAVENLY_STEMS[stems.indexOf(s)] as HeavenlyStem;
const branchKo=(b:string)=>EARTHLY_BRANCHES[branches.indexOf(b)];
export function voidBranches(day:string){
 const i=Array.from({length:60},(_,i)=>stems[i%10]+branches[i%12]).indexOf(day);
 if(i<0)throw Error('INVALID_DAY_PILLAR');
 const start=Math.floor(i/10)*10%12;return [branches[(start+10)%12],branches[(start+11)%12]];
}
export function twelveStage(dayStem:string,branch:string){
 const i=stems.indexOf(dayStem),b=branches.indexOf(branch);if(i<0||b<0)throw Error('INVALID_STAGE_INPUT');
 const start=branches.indexOf(stageStart[i]),direction=i%2===0?1:-1;
 return stageOrder[(12+(b-start)*direction)%12];
}
export function relations(nodes:Node[],requiredIds:string[]=[]){
 const out:Array<{type:string;pattern:string;positions:string[]}>=[];
 const seen=new Set<string>();
 for(const [type,axis,patterns] of rules)for(const pattern of patterns){
  const index=axis==='stem'?0:1;
  const walk=(pos:number,picked:Node[])=>{
   if(pos===pattern.length){
    if(requiredIds.length&&!picked.some(n=>requiredIds.includes(n.id)))return;
    const positions=picked.map(n=>n.id),key=type+':'+pattern+':'+[...positions].sort().join(',');
    if(!seen.has(key)){seen.add(key);out.push({type,pattern,positions});}return;
   }
   for(const n of nodes)if(n.ganzhi[index]===pattern[pos]&&!picked.includes(n))walk(pos+1,[...picked,n]);
  };
  walk(0,[]);
 }
 return out;
}
function facts(day:string,ganzhi:string){
 const [s,b]=ganzhi, d=stemKo(day[0]), hidden=BRANCH_HIDDEN_STEMS[b];
 return {ganzhi,stemTenGod:getTenGod(d,stemKo(s)),branchTenGod:getBranchTenGod(d,branchKo(b)),hiddenStems:Object.entries(hidden??{}).filter(([,v])=>v).map(([qi,v])=>[qi,v,getTenGod(d,stemKo(v!))]),twelveStage:twelveStage(day[0],b),void:voidBranches(day).includes(b),storageBranch:'辰戌丑未'.includes(b)};
}
const instant=(d:string)=>Date.parse(d.length===10?d+'T00:00:00+09:00':d);
export function relationshipFacts(subjects:Subject[],periods:Period[]){
 return {
  convention:'글자와 위치의 대조만 제공. 합화·강약·길흉·창고 개방을 판정하지 않음. 형 및 천간충은 관법 차이; 십이운성은 일간 기준 음간 역행·화토 동궁, 공망은 일주 순공. 대운 시작은 기존 근사일, 모르는 시주는 제외.',
  subjects:subjects.map(s=>{
   const natal=s.pillars.map(p=>({id:'원국.'+p.pillar,ganzhi:p.ganzhi})),day=natal.find(n=>n.id==='원국.day')!.ganzhi;
   const cycles=s.longCycles.map((c,i)=>({id:'대운'+i,ganzhi:c.ganzhi,from:c.approximateStartDate,until:c.until}));
   return {subject:s.label,dayVoid:voidBranches(day),natal:natal.map(n=>({id:n.id,...facts(day,n.ganzhi)})),natalRelations:relations(natal),
    cycles:cycles.map(c=>({...c,...facts(day,c.ganzhi),relations:relations([...natal,c],[c.id])})),
    periods:periods.flatMap((p,i)=>{
     const nodes=[{id:'세운',ganzhi:p.year},...p.month?[{id:'월운',ganzhi:p.month}]:[],...p.day?[{id:'일운',ganzhi:p.day}]:[]];
     const from=instant(p.from),until=instant(p.until);
     const active=cycles.filter(c=>instant(c.from)<until&&instant(c.until)>from);
     const overlaps=active.map(c=>({cycle:c.id,from:new Date(Math.max(from,instant(c.from))).toISOString(),until:new Date(Math.min(until,instant(c.until))).toISOString(),relations:relations([...natal,c,...nodes],nodes.map(n=>n.id))}));
     if(!active.length)overlaps.push({cycle:'미확정/범위밖',from:new Date(from).toISOString(),until:new Date(until).toISOString(),relations:relations([...natal,...nodes],nodes.map(n=>n.id))});
     return [{index:i,scope:p.scope,from:p.from,until:p.until,periodPillars:nodes.map(n=>({id:n.id,...facts(day,n.ganzhi)})),overlaps}];
    })};
  }),
  ...(subjects.length===2?{betweenSubjects:relations(subjects.flatMap(s=>s.pillars.map(p=>({id:s.label+'.'+p.pillar,ganzhi:p.ganzhi}))),subjects[1].pillars.map(p=>subjects[1].label+'.'+p.pillar)).filter(r=>r.positions.some(p=>p.startsWith(subjects[0].label+'.')))}:{})
 };
}

