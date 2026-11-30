import type {ProductReport} from './catalog';
import {getTenGod,getBranchTenGod,HEAVENLY_STEMS,HEAVENLY_STEMS_HANJA,EARTHLY_BRANCHES,EARTHLY_BRANCHES_HANJA} from 'manseryeok';
const elements=['목','화','토','금','수'] as const;
type Pillar={pillar:string;ganzhi:string;stemHanja:string;branchHanja:string;stemElement:string;branchElement:string;stem?:string;branch?:string};
type Subject={label:string;knownTime:boolean;pillars:Pillar[];visibleElementCounts?:Record<string,number>;longCycles?:{ganzhi:string;approximateStartDate:string;until:string;roundedStartAge:number;position:string;stemTenGod:string;branchTenGod:string}[]};
type Period={scope:string;from:string;until:string;year:string;month?:string;day?:string};
type Score={label:string;value:number;basis:string};
type Card={id:number;name:string;orientation:string;position:number;meaning:string};
type Row={label:string;description:string;ganzhi:string;stemTenGod:string;branchTenGod:string;count?:number;position?:string};
type Visuals={version:string;source:string;title?:string;summary?:number;scores?:Score[];scoreMethod?:string;elements?:{label:string;knownTime:boolean;values:{label:string;value:number}[]}[];timeline?:Row[];timelineTitle?:string;flowMetric?:string;cards?:Card[];palm?:{status:string;images:{side:string;width:number;height:number}[]};partial?:boolean};
const validPillar=(p:unknown):p is Pillar=>{if(!p||typeof p!=='object')return false;const x=p as Pillar;return ['year','month','day','hour'].includes(x.pillar)&&typeof x.ganzhi==='string'&&x.ganzhi.length===2&&typeof x.stemHanja==='string'&&typeof x.branchHanja==='string'&&elements.includes(x.stemElement as typeof elements[number])&&elements.includes(x.branchElement as typeof elements[number])};
function subjectsOf(e:Record<string,unknown>):Subject[]{
 const raw=e.subjects;
 return Array.isArray(raw)?raw.filter((s):s is Subject=>!!s&&typeof s==='object'&&Array.isArray(s.pillars)&&s.pillars.length>=3&&s.pillars.every(validPillar)): [];
}
const hasPair=(a:string,b:string,arr:string[])=>arr.some(p=>p.length===2&&(p===a+b||p===b+a));
const groups=['申子辰','亥卯未','寅午戌','巳酉丑'];
function interaction(a:Pillar,b:Pillar,part:'stem'|'branch'):{value:number;basis:string}{
 const ah=part==='stem'?a.stemHanja:a.branchHanja,bh=part==='stem'?b.stemHanja:b.branchHanja;
 const ae=part==='stem'?a.stemElement:a.branchElement,be=part==='stem'?b.stemElement:b.branchElement;
 const ia=elements.indexOf(ae as typeof elements[number]),ib=elements.indexOf(be as typeof elements[number]);
 let value=50,relation='직접 합·충 관계 없음';
 if(part==='branch'&&hasPair(ah,bh,['子午','丑未','寅申','卯酉','辰戌','巳亥'])){value=20;relation='육충'}
 else if(part==='stem'&&hasPair(ah,bh,['甲己','乙庚','丙辛','丁壬','戊癸'])){value=100;relation='천간합'}
 else if(part==='branch'&&hasPair(ah,bh,['子丑','寅亥','卯戌','辰酉','巳申','午未'])){value=100;relation='육합'}
 else if(ah===bh){value=70;relation='같은 간·지'}
 else if(part==='branch'&&groups.some(g=>g.includes(ah)&&g.includes(bh))){value=85;relation='같은 삼합군의 두 지지 (완전한 삼합 아님)'}
 else if(ia===ib){value=70;relation='같은 오행'}
 else if((ia+1)%5===ib||(ib+1)%5===ia){value=75;relation='오행 상생'}
 else if((ia+2)%5===ib||(ib+2)%5===ia){value=35;relation='오행 상극'}
 return{value,basis:ah+'('+ae+') · '+bh+'('+be+') / '+relation};
}
const pairProducts=['compatibility','spouse','friend','partner','coworker','family'];
const axisLabels:Record<string,string[]>={compatibility:['기질의 관계','가까운 인연','표현 방식','일상 리듬','가치관 배경','외부 환경','장기 지향'],spouse:['기질의 관계','부부의 관계 자리','표현 방식','생활 리듬','가족 배경','사회 환경','장기 지향'],friend:['기질의 관계','친밀한 교류','표현 방식','만남의 리듬','가치관 배경','사회 환경','장기 지향'],partner:['기질의 관계','협력 관계','일의 표현 방식','운영 리듬','판단의 배경','사업 환경','장기 지향'],coworker:['기질의 관계','협업 관계','업무 표현 방식','업무 리듬','판단의 배경','조직 환경','장기 지향'],family:['기질의 관계','가까운 가족 관계','표현 방식','생활 리듬','가족 가치관','가족 환경','장기 지향']};
function pairScores(a:Subject,b:Subject,product:string):Score[]{
 const labels=axisLabels[product]??axisLabels.compatibility;
 const axes:[string,'stem'|'branch',string][]=[['day','stem','일간'],['day','branch','일지'],['month','stem','월간'],['month','branch','월지'],['year','stem','연간'],['year','branch','연지'],['hour','branch','시지']];
 return axes.flatMap(([k,part,tag],i)=>{const ap=a.pillars.find(p=>p.pillar===k),bp=b.pillars.find(p=>p.pillar===k);if(!ap||!bp)return[];return [{label:labels[i]+' · '+tag,...interaction(ap,bp,part)}]});
}
function tg(day:string,ganzhi:string){
 const i=HEAVENLY_STEMS_HANJA.indexOf(day as typeof HEAVENLY_STEMS_HANJA[number]),s=HEAVENLY_STEMS_HANJA.indexOf(ganzhi[0] as typeof HEAVENLY_STEMS_HANJA[number]),b=EARTHLY_BRANCHES_HANJA.indexOf(ganzhi[1] as typeof EARTHLY_BRANCHES_HANJA[number]);
 if(i<0||s<0||b<0)return null;
 return {stemTenGod:getTenGod(HEAVENLY_STEMS[i],HEAVENLY_STEMS[s]),branchTenGod:getBranchTenGod(HEAVENLY_STEMS[i],EARTHLY_BRANCHES[b])};
}
const metrics:Record<string,{label:string;gods:string[]}>={wealth:{label:'재성(정재·편재) 등장 자리 수',gods:['정재','편재']},business:{label:'식상·재성 등장 자리 수',gods:['식신','상관','정재','편재']},job:{label:'관성·인성 등장 자리 수',gods:['정관','편관','정인','편인']},love:{label:'비겁·재성·관성 등장 자리 수',gods:['비견','겁재','정재','편재','정관','편관']},marriage:{label:'비겁·재성·관성 등장 자리 수',gods:['비견','겁재','정재','편재','정관','편관']},reunion:{label:'비겁·재성·관성 등장 자리 수',gods:['비견','겁재','정재','편재','정관','편관']}};
function timelineOf(e:Record<string,unknown>,a:Subject,product:string):Row[]{
 const metric=metrics[product],day=a.pillars.find(p=>p.pillar==='day')?.stemHanja;
 const count=(g:{stemTenGod:string;branchTenGod:string})=>metric?[g.stemTenGod,g.branchTenGod].filter(x=>metric.gods.includes(x)).length:undefined;
 if(product==='life'||product==='fusion'){
  const cycles=Array.isArray(a.longCycles)?a.longCycles:[];
  return cycles.filter(x=>x&&typeof x.ganzhi==='string'&&typeof x.approximateStartDate==='string'&&typeof x.until==='string'&&typeof x.stemTenGod==='string'&&typeof x.branchTenGod==='string').slice(0,15).map(x=>({label:x.approximateStartDate.slice(0,4)+'~'+x.until.slice(0,4)+'년',ganzhi:x.ganzhi,description:x.approximateStartDate+' ~ '+x.until+' · '+(x.position==='current'?'현재 대운':x.position==='past'?'지난 대운':'앞으로의 대운'),stemTenGod:x.stemTenGod,branchTenGod:x.branchTenGod,position:x.position,count:count(x)}));
 }
 if(!day)return[];
 const scope=product==='year'?'month':product==='today'||product==='tomorrow'?'day':'year';
 return (Array.isArray(e.periods)?e.periods as Period[]:[]).filter(p=>p&&p.scope===scope&&typeof p.from==='string'&&typeof p.until==='string').slice(0,24).flatMap(p=>{
  const ganzhi=scope==='month'?p.month:scope==='day'?p.day:p.year;if(typeof ganzhi!=='string')return[];
  const g=tg(day,ganzhi);if(!g)return[];
  return [{label:scope==='year'?p.from.slice(0,4)+'년':p.from.slice(0,10),ganzhi,description:p.from.slice(0,16).replace('T',' ')+' ~ '+p.until.slice(0,16).replace('T',' ')+' (한국시간)',...g,count:count(g)}];
 });
}
function cardsOf(e:Record<string,unknown>):Card[]{
 const v=e.card as {cards?:unknown[]}|undefined;
 const list=Array.isArray(v?.cards)?v.cards:[];
 return list.filter((x):x is Card=>!!x&&typeof x==='object'&&Number.isInteger((x as Card).id)&&(x as Card).id>=0&&(x as Card).id<=21&&typeof (x as Card).name==='string'&&['정방향','역방향'].includes((x as Card).orientation)&&Number.isInteger((x as Card).position)&&typeof (x as Card).meaning==='string').slice(0,10).map(x=>({id:x.id,name:x.name,orientation:x.orientation,position:x.position,meaning:x.meaning}));
}
export function reportVisuals(report:ProductReport,full:boolean):Visuals{
 const product=report.product,e=report.evidence&&typeof report.evidence==='object'?report.evidence as Record<string,unknown>:{},subjects=subjectsOf(e);
 const v:Visuals={version:'undon-calculated-visuals-v1',source:'저장된 원고의 실제 명식·절기·선택 카드',partial:!full};
 if(subjects.length){
  v.elements=subjects.slice(0,2).map((s,i)=>({label:i?'상대':'본인',knownTime:!!s.knownTime,values:elements.map(label=>({label,value:s.pillars.flatMap(p=>[p.stemElement,p.branchElement]).filter(x=>x===label).length}))}));
  if(pairProducts.includes(product)&&subjects.length>1){const scores=pairScores(subjects[0],subjects[1],product);if(scores.length){v.title='운·돈 명식 궁합지수';v.summary=Math.round(scores.reduce((sum,x)=>sum+x.value,0)/scores.length);v.scores=full?scores:scores.slice(0,2);v.scoreMethod='전통 명식의 같은 자리 간 상호작용을 수치화한 자체 해석 규칙입니다. 합 100, 동일 간·지/오행 70, 같은 삼합군 85, 상생 75, 상극 35, 충 20, 기타 50. 확인된 자리의 산술 평균이며 실제 관계 성공 확률이나 상대 마음의 측정값이 아닙니다. 시각 미상인 자리는 제외합니다.';}}
  else if(!pairProducts.includes(product)){
   const rows=timelineOf(e,subjects[0],product);if(rows.length){v.timelineTitle=product==='life'||product==='fusion'?'대운의 흐름':product==='year'?'절기 기준 월별 운의 흐름':product==='today'||product==='tomorrow'?'하루의 명리 흐름':'연도별 명리 흐름';v.timeline=full?rows:rows.slice(0,3);v.flowMetric=metrics[product]?.label;}
  }
 }
 const cards=cardsOf(e);if(cards.length)v.cards=cards;
 const palm=e.palm as {images?:unknown[];observationStatus?:string}|undefined;
 if(Array.isArray(palm?.images))v.palm={status:'사진 원본은 저장하지 않으며 실제 선 위치는 고객 기기의 별도 관측 결과가 있는 경우만 표시합니다.',images:palm.images.flatMap(x=>{const p=x as {side?:string;width?:number;height?:number};return p&&['left','right'].includes(p.side??'')&&Number.isFinite(p.width)&&Number.isFinite(p.height)?[{side:p.side!,width:p.width!,height:p.height!}]:[]})};
 return v;
}
