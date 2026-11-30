import {ADVANCED_SINSAL} from '../calculation/ssaju-skyfield/constants';
type Pillar={pillar:string;ganzhi:string;stemHanja:string;branchHanja:string};
type Subject={subject:string;knownTime:boolean;pillars:Pillar[];longCycles:Array<{ganzhi:string;approximateStartDate:string;until:string}>};
type Period={scope:string;from:string;until:string;year:string;month?:string;day?:string};
// Character concordance only; no personality, scene or outcome mapping.
const triads=[['申子辰','酉','寅','辰'],['亥卯未','子','巳','未'],['寅午戌','卯','申','戌'],['巳酉丑','午','亥','丑']];
const hong:Record<string,string>={甲:'午',乙:'午',丙:'寅',丁:'未',戊:'辰',己:'辰',庚:'戌',辛:'酉',壬:'子',癸:'申'};
const wen:Record<string,string>={甲:'巳',乙:'午',丙:'申',丁:'酉',戊:'申',己:'酉',庚:'亥',辛:'子',壬:'寅',癸:'卯'};
export function sinsalReferences(subjects:Subject[],periods:Period[]=[]){
 return subjects.map(s=>{
  const day=s.pillars.find(p=>p.pillar==='day');if(!day)throw Error('DAY_PILLAR_REQUIRED');
  const rules:Array<{name:string;basis:string;targets:string[];source:string;exclude?:string}>=[];
  for(const p of s.pillars.filter(p=>p.pillar==='year'||p.pillar==='day')){
   const row=triads.find(t=>t[0].includes(p.branchHanja));if(!row)continue;
   ['도화','역마','화개'].forEach((name,i)=>rules.push({name,basis:p.pillar+'支 '+p.branchHanja,targets:[row[i+1]],exclude:p.pillar,source:'https://saju.site/guide/sinsal'}));
  }
  const noble=Object.entries(ADVANCED_SINSAL.천을귀인).find(([k])=>k.includes(day.stemHanja))?.[1]??[];
  rules.push({name:'천을귀인',basis:'日干 '+day.stemHanja,targets:[...noble],source:'retained ssaju ADVANCED_SINSAL'},
   {name:'양인',basis:'日干 '+day.stemHanja,targets:[ADVANCED_SINSAL.양인[day.stemHanja as keyof typeof ADVANCED_SINSAL.양인]],source:'retained ssaju ADVANCED_SINSAL'},
   {name:'홍염',basis:'日干 '+day.stemHanja,targets:[hong[day.stemHanja]],source:'https://saju.site/guide/sinsal'},
   {name:'문창귀인',basis:'日干 '+day.stemHanja,targets:[wen[day.stemHanja]],source:'https://hyewondang.com/guide/shinsal/munchang'});
  // Preserve the exact existing matching rules; monthly rows must not create
  // duplicate year matches with misleading month-length annual intervals.
  const times=[...s.longCycles.map(c=>({scope:'대운',from:c.approximateStartDate,until:c.until,ganzhi:c.ganzhi})),...periods.flatMap(p=>(p.scope==='month'?['month']:p.scope==='year'?['year']:['year',...p.month?['month']:[],...p.day?['day']:[]]).map(k=>({scope:k,from:p.from,until:p.until,ganzhi:p[k as 'year'|'month'|'day']!})).filter(t=>!!t.ganzhi))];
  return {subject:s.subject,scope:'선택한 조견표와 실제 글자의 대조. 사건 예측이나 관법 전체 인증이 아님',unknownHour:!s.knownTime,convention:'도화·역마·화개는 년지와 일지 각각 기준, 기준 자리 자체는 원국 해당 위치에서 제외. 천을·양인·문창·홍염은 일간 기준. 음간 양인 및 乙 홍염은 관법 차이가 있으며 여기서는 보존 표/乙午 사용.',rules:rules.map(r=>({name:r.name,basis:r.basis,targetBranches:r.targets,source:r.source,natal:s.pillars.filter(p=>p.pillar!==r.exclude&&r.targets.includes(p.branchHanja)).map(p=>({position:p.pillar,ganzhi:p.ganzhi})),periods:times.filter(t=>r.targets.includes(t.ganzhi[1]))}))};
 });
}
