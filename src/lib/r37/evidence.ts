import {createHash} from 'node:crypto';
import {calculatedSubject,calculatedPeriods} from './calculation/precise-calendar';
import {products,isPair,EDITION} from './catalog';
import {koreaDate,type ReadingRequest} from './request';
import {selectedTarot} from './tarot';
import type {PreparedPalm} from './palm-input';
export function digest(x:unknown){return createHash('sha256').update(JSON.stringify(x)).digest('hex');}
export function buildEvidence(r:ReadingRequest,now=new Date(),owner='',palm?:PreparedPalm['evidence']){
 const product=products[r.product];if((r.product==='palm'||r.product==='fusion')&&!palm)throw Error('PALM_IMAGES_AND_CONSENT_REQUIRED');
 const referenceDate=koreaDate(0,now),targetDate=r.targetDate??koreaDate(r.product==='tomorrow'?1:0,now);
 if(!Number.isFinite(Date.parse(targetDate+'T00:00:00Z'))||new Date(targetDate+'T00:00:00Z').toISOString().slice(0,10)!==targetDate)throw Error('INVALID_TARGET_DATE');
 if(r.product==='tarot'){if(!r.tarot||!r.question.trim())throw Error('TAROT_QUESTION_AND_CARD_REQUIRED');return {edition:EDITION,product:r.product,productName:product.name,customerQuestion:r.question,referenceDate,card:selectedTarot(r.tarot,owner,r.question)};}
 if(r.product==='palm')return{edition:EDITION,product:r.product,productName:product.name,customerQuestion:r.question,referenceDate,palm:palm!};
 if(!r.birth)throw Error('BIRTH_REQUIRED');if(isPair(r.product)&&!r.partner)throw Error('PARTNER_REQUIRED');
 const card=r.product==='sajuTarot'?(r.tarot?selectedTarot(r.tarot,owner,r.question):(()=>{throw Error('TAROT_CARDS_REQUIRED');})()):undefined;
 const subjects=[calculatedSubject(r.birth,'A',referenceDate),...r.partner?[calculatedSubject(r.partner,'B',referenceDate)]:[]];
 const year=r.year??(r.product==='year'?Number(referenceDate.slice(0,4))+1:Number(targetDate.slice(0,4)));
 const periods=calculatedPeriods(r.product,targetDate,year);
 return {edition:EDITION,product:r.product,productName:product.name,customerQuestion:r.question,
  card,relationship:'relation' in product?product.relation:null,referenceDate,targetDate,year,subjects,periods,
  birthInputs:[{subject:'A',date:r.birth.date,calendar:r.birth.calendar,leap:r.birth.leap,gender:r.birth.gender,hour:r.birth.hour,minute:r.birth.minute,timePrecision:r.birth.timePrecision},...r.partner?[{subject:'B',date:r.partner.date,calendar:r.partner.calendar,leap:r.partner.leap,gender:r.partner.gender,hour:r.partner.hour,minute:r.partner.minute,timePrecision:r.partner.timePrecision}]:[]],...palm?{palm}:{}};
}
