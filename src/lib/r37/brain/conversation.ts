import {openReport,type Envelope} from '../report-access';
import type {ProductId} from '../catalog';
import type {Item} from './types';
import {digest} from '../evidence';
import type {ReadingRequest} from '../request';
export const conversationSubject=(r:ReadingRequest)=>digest({birth:r.birth??null,partner:r.partner??null});
/** Only authenticated, owner-bound saved text can supply previous assistant turns. */
export function conversationHistory(envelope:Envelope|undefined,owner:string,product:ProductId,request?:ReadingRequest):Item[]{
 if(!envelope)return [];
 const report=openReport(envelope,owner);
 if(report.product!==product)throw Error('CONVERSATION_PRODUCT_MISMATCH');
 if(request){
  if(report.conversationSubject){if(report.conversationSubject!==conversationSubject(request))throw Error('CONVERSATION_SUBJECT_MISMATCH');}
  else {
   const prior=(report.evidence as {birthInputs?:Array<Record<string,unknown>>})?.birthInputs;
   const expected=[request.birth,request.partner].filter(Boolean).map((b,i)=>({subject:i?'B':'A',date:b!.date,calendar:b!.calendar,leap:b!.leap,gender:b!.gender,hour:b!.hour,minute:b!.minute,timePrecision:b!.timePrecision}));
   if(!prior||digest(prior)!==digest(expected)||request.birth?.calculationOptions||request.partner?.calculationOptions)throw Error('CONVERSATION_SUBJECT_MISMATCH');
  }
 }
 const history=report.conversation??[{role:'assistant',content:report.rawManuscript??report.manuscript.paragraphs.join('\n\n')}];
 if(Buffer.byteLength(JSON.stringify(history))>150000)throw Error('CONVERSATION_CONTEXT_LIMIT');
 return history;
}
