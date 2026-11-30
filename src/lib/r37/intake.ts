import type {IntakeResult} from '@/components/fortune-intake-wizard';
import {isPair,type ProductId} from './catalog';
import {koreaDate,type ReadingRequest} from './request';
function birth(date:string,gender:string,calendar:string,hour:string):NonNullable<ReadingRequest['birth']>{
 if(!date||!gender)throw Error('생년월일과 성별을 확인해 주세요.');
 const index=['자시','축시','인시','묘시','진시','사시','오시','미시','신시','유시','술시','해시'].findIndex(x=>hour.startsWith(x));
 return{date,gender:gender==='남성'?'남':gender==='여성'?'여':'unknown',calendar:calendar.startsWith('음력')?'lunar':'solar',leap:calendar==='음력 윤달',hour:index<0?null:index*2,minute:index<0?null:0,timePrecision:index<0?'unknown':'two-hour'};
}
export function intakeRequest(product:ProductId,r:IntakeResult&{lunaTarotSelection?:ReadingRequest['tarot'];palmPayload?:ReadingRequest['palm']}):ReadingRequest{
 if(product==='tarot'&&r.lunaTarotSelection)return{product,question:r.tarotQuestion,tarot:r.lunaTarotSelection};
 if(product==='tarot'){if(!r.tarotDraw||r.tarotCard===null||!r.tarotQuestion.trim())throw Error('질문과 카드를 선택해 주세요.');return{product,question:r.tarotQuestion,tarot:{...r.tarotDraw,selected:r.tarotCard}};}
 if(product==='palm'||product==='fusion'){
  if(!r.palmPayload)throw Error('양손 사진과 GPT 전송 동의가 필요합니다.');
  return{product,question:r.issue??'',palm:r.palmPayload,...product==='fusion'?{birth:birth(r.birth,r.gender,r.calendar,r.hour)}:{}};
 }
 const a=birth(r.birth,r.gender,r.calendar,r.hour);
 return{product,birth:a,...(isPair(product)||(['love','marriage','reunion'].includes(product)&&r.partnerChoice==='있어요'&&r.partnerBirth))?{partner:birth(r.partnerBirth,r.partnerGender,r.partnerCalendar,r.partnerHour)}:{},question:r.issue??'',targetDate:koreaDate(product==='tomorrow'?1:0),...product==='year'?{year:Number(r.year||2027)}:{}};
}
