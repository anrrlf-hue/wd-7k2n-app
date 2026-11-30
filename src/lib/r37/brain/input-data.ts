import type {buildEvidence} from '../evidence';
import {readerPersona} from '../reader-persona';
import {productBrief} from '../product-brief';
import {subjectFacts} from './tools';
import {calculatedPeriods} from '../calculation/precise-calendar';
export function brainInput(e:ReturnType<typeof buildEvidence>){
 const system='';
 const prompt=JSON.stringify({상품:e.productName,담당풀이인:readerPersona(e.product),상품방향:productBrief(e.product),질문:e.customerQuestion,기준일:e.referenceDate,...'relationship' in e?{관계:e.relationship}:{},...'birthInputs' in e?{출생정보:e.birthInputs}:{},...'targetDate' in e?{대상날짜:e.targetDate,대상연도:e.year}:{},...e.card?{선택카드:e.card}:{},...e.palm?{주사용손:e.palm.dominantHand}:{}});
 const data=JSON.parse(prompt);
 if('subjects' in e){
  data.계산된명식=e.subjects.map(subjectFacts);
  data.계산된시기=e.periods;
  // Reuse the existing calendar. Preserve annual periods and supply the monthly
  // data that the existing approved example and sinsal calculations depend on.
  if(['life','love','reunion','marriage','compatibility','spouse','wealth','job','business'].includes(e.product)){
   const years=[e.year,...e.year===Number(e.referenceDate.slice(0,4))?[e.year+1]:[]];
   const months=years.flatMap(y=>calculatedPeriods('year',e.targetDate,y).filter(p=>p.scope==='month'));
   data.계산된시기=[...e.periods,...months];
  }
 }
 return {system:system,prompt:JSON.stringify(data)};
}
