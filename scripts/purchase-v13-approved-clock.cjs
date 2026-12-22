'use strict';
const fs=require('node:fs'),crypto=require('node:crypto');
const f='src/lib/r37/calculation/precise-calendar.ts',service='src/lib/r37/service.ts';
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('APPROVED_CLOCK_ANCHOR '+a.slice(0,100));return s.replace(a,()=>b)};
const story='src/lib/r37/c36-engine/v11-final/products/c36-signature-stories.json',digest=x=>crypto.createHash('sha256').update(fs.readFileSync(x)).digest('hex'),before=digest(story);
let s=fs.readFileSync(f,'utf8');
s=once(s,"export function calculatedSubject(b:Birth,label:string,referenceDate:string){",[
 "// Approved 2026-12-16 Korean birth-clock rule. Apply once to exact clock input only.",
 "// A directly selected two-hour branch is already represented by its canonical center.",
 "// Explicit historical/true-solar calculations retain their own clock standard.",
 "export function usesKoreanBirthClockCorrection(b?:Birth){return !!b&&b.hour!==null&&b.minute!==null&&b.timePrecision!=='two-hour'&&!b.calculationOptions?.trueSolarTime&&b.calculationOptions?.timeStandard!=='historical-seoul';}",
 "export function calculatedSubject(b:Birth,label:string,referenceDate:string){"
].join('\n'));
const a="const options=calendarOptions(b),input={...solar,hour:b.hour??12,minute:b.minute??0,...options,...knownTime&&b.gender!=='unknown'?{gender:b.gender==='남'?'male' as const:'female' as const}:{}};";
const b=[
 "const options=calendarOptions(b);",
 " const wallDay=new Date(Date.UTC(solar.year,solar.month-1,solar.day));if(wallDay.getUTCFullYear()!==solar.year||wallDay.getUTCMonth()+1!==solar.month||wallDay.getUTCDate()!==solar.day)throw Error('INVALID_BIRTH_DATE');",
 " const corrected=usesKoreanBirthClockCorrection(b)?new Date(Date.UTC(solar.year,solar.month-1,solar.day,b.hour!,b.minute!)-30*60000):null;",
 " const clock=corrected?{year:corrected.getUTCFullYear(),month:corrected.getUTCMonth()+1,day:corrected.getUTCDate(),hour:corrected.getUTCHours(),minute:corrected.getUTCMinutes()}:{...solar,hour:b.hour??12,minute:b.minute??0};",
 " const input={...clock,...options,...knownTime&&b.gender!=='unknown'?{gender:b.gender==='남'?'male' as const:'female' as const}:{}};"
].join('\n');
s=once(s,a,b);
fs.writeFileSync(f,s);
let v=fs.readFileSync(service,'utf8');
v="import {usesKoreanBirthClockCorrection} from './calculation/precise-calendar';\n"+v;
const flag="...(usesKoreanBirthClockCorrection(r.birth)||usesKoreanBirthClockCorrection(r.partner)?{birthClockRevision:'kst-minus-30-v1'}:{}),";
v=once(v,"edition:EDITION,model:LUNA_MODEL,...(process.env.VERCEL_ENV", "edition:EDITION,model:LUNA_MODEL,"+flag+"...(process.env.VERCEL_ENV");
v=once(v,"edition:DELIVERY_EDITION,model:LUNA_MODEL,request:datedRequest(r,now)","edition:DELIVERY_EDITION,model:LUNA_MODEL,"+flag+"request:datedRequest(r,now)");
fs.writeFileSync(service,v);
if(digest(story)!==before)throw Error('APPROVED_STORY_CHANGED');
console.log('UNDON_APPROVED_CLOCK_RESTORED '+JSON.stringify({exactClockCorrectionMinutes:-30,selectedShiDoubleCorrection:false,explicitHistoricalOrTrueSolarPreserved:true,rawInputUnchanged:true,oldSavedReadingUnchanged:true,newExactReadingCacheRevision:true,writingChanged:false}));
