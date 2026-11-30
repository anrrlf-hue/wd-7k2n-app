import {selectedTarot} from '@/lib/r37/tarot';
import {openArtifact,sealArtifact} from '@/lib/r37/report-access';
import type {ReadingRequest} from '@/lib/r37/request';
export function adoptTarot(request:ReadingRequest,owner:string,guest?:string){
 const t=request.tarot;if(!t||!('version' in t))return request;
 try{selectedTarot(t,owner,request.question);return request;}catch{
  if(!guest||!owner.startsWith('account:'))throw Error('INVALID_TAROT_DRAW');
  selectedTarot(t,guest,request.question);
  return {...request,tarot:{...t,drawToken:sealArtifact(openArtifact(t.drawToken,guest),owner)}};
 }
}
