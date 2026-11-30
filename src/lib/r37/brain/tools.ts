import {z} from 'zod';
import {relationshipFacts} from '../calculation/relations';
import {sinsalReferences} from '../skills/sinsal';
import {calculatedPeriods,calculatedSubject} from '../calculation/precise-calendar';
import type {buildEvidence} from '../evidence';
import {palmRetakeDetails} from '../calculation/openai-writing/writer';
import type {Item,BrainContext} from './types';

type Evidence=ReturnType<typeof buildEvidence>;
export function subjectFacts(s:ReturnType<typeof calculatedSubject>){
 return {subject:s.label,gender:s.gender,knownTime:s.knownTime,pillars:s.pillars,visibleElementCounts:s.visibleElementCounts,elementCountScope:s.elementCountScope,longCycles:s.longCycles,luckStart:s.luckStart,uncertainty:s.uncertainty};
}
const fn=(name:string,description:string,properties:Item,required:string[],deferred=false):Item=>({type:'function',name,description,strict:true,parameters:{type:'object',properties,required,additionalProperties:false},...deferred?{defer_loading:true}:{}});
export function readingTools(e:Evidence,includeRelations=false,onDemandMonths=false):BrainContext{
 const subjects='subjects' in e?e.subjects:[];
 const tools:Item[]=[{type:'web_search'},{type:'code_interpreter',container:{type:'auto',memory_limit:'1g'}}];
 const stores=(process.env.LUNA_KNOWLEDGE_STORE_IDS??'').split(',').filter(x=>/^vs_[a-zA-Z0-9]+$/.test(x));
 if(stores.length)tools.push({type:'file_search',vector_store_ids:stores});
 if(subjects.length){
  tools.push(fn('calculate_saju','Retrieve the same verified snapshot already supplied in 계산된명식 for this customer or supplied partner. It returns no additional fields or fresh calculation; available when you need to retrieve/check that snapshot: four pillars, ten gods, hidden stems, major cycles. Does not invent personality interpretations.',{subject:{type:'string',enum:subjects.map(s=>s.label)}},['subject']));
  tools.push(fn('calculate_periods',onDemandMonths?'Retrieve exact existing calendar and objective relation facts: month for the solar-term month(s) overlapping the requested Korean calendar date, year for all solar-term months and annual pillar if useful, day for daily pillars. No prediction or interpretive ranking.':'Calculate calendar periods relevant to this reading. Choose year for solar-term months and annual pillar, or day for Korean-date daily pillars. Existing calculator; no prediction text.',{scope:{type:'string',enum:onDemandMonths?['year','month','day']:['year','day']},date:{type:'string',description:'YYYY-MM-DD; year is taken from this date'}},['scope','date'],true));
 }
 if(e.card)tools.push(fn('get_selected_cards','Retrieve this customer’s server-verified selected tarot cards, orientation and spread positions. Cannot draw, replace or add cards.',{},[],true));
 if(e.palm)tools.push(fn('request_palm_retake','If either supplied image is not a palm or major lines cannot be read, stop the reading and ask for a replacement. Do not invent observations.',{sides:{type:'array',items:{type:'string',enum:['left','right']}},reason:{type:'string'}},['sides','reason']));
 if(tools.some(t=>t.defer_loading))tools.push({type:'tool_search'});
 return {tools,async execute(name,args){
  if(name==='calculate_saju'){
   const a=z.object({subject:z.string()}).strict().parse(args),s=subjects.find(x=>x.label===a.subject);if(!s)throw Error('SUBJECT_ACCESS_DENIED');return includeRelations?{...subjectFacts(s),관계계산:relationshipFacts([s],[])}:subjectFacts(s);
  }
  if(name==='calculate_periods'){
   const a=z.object({scope:z.enum(onDemandMonths?['year','month','day']:['year','day']),date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/)}).strict().parse(args),year=Number(a.date.slice(0,4));
   if(year<1901||year>2047||!Number.isFinite(Date.parse(a.date))||new Date(a.date).toISOString().slice(0,10)!==a.date)throw Error('CALENDAR_RANGE');
   if(!subjects.length)throw Error('TOOL_NOT_AVAILABLE');let periods=calculatedPeriods(a.scope==='day'?'today':'year',a.date,year);
   if(a.scope==='month'){
    const from=Date.parse(a.date+'T00:00:00+09:00'),until=from+86400000;
    periods=periods.filter(p=>p.scope==='month'&&Date.parse(p.from)<until&&Date.parse(p.until)>from);
   }
   return includeRelations?{periods,관계계산:relationshipFacts(subjects,periods),...onDemandMonths?{검증된신살참고:sinsalReferences(subjects.map(subjectFacts),periods)}:{}}:periods;
  }
  if(name==='get_selected_cards'){z.object({}).strict().parse(args);if(!e.card)throw Error('TOOL_NOT_AVAILABLE');return e.card;}
  if(name==='request_palm_retake'&&e.palm){const retake=palmRetakeDetails(args);if(!retake)throw Error('INVALID_RETAKE');throw Object.assign(Error('PALM_PHOTO_RETAKE_REQUIRED'),{code:'PALM_PHOTO_RETAKE_REQUIRED',retake});}
  throw Error('TOOL_NOT_ALLOWED');
 }};
}
