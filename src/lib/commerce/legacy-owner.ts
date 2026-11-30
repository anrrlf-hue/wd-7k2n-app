import {readingOwner} from './session';
import {openReport} from '@/lib/r37/report-access';
import type {Envelope} from '@/lib/r37/report-access';
// A sealed historical receipt is usable only with its original HttpOnly owner cookie.
// Login alone never claims another browser's historical receipts.
export async function receiptOwner(request:Request,sealed:Envelope){
 const account=await readingOwner(request);
 if(account)try{return {owner:account,report:openReport(sealed,account)};}catch{}
 const guest=request.headers.get('cookie')?.match(/(?:^|;\s*)undon_r37_guest=([a-f0-9-]{36})(?:;|$)/)?.[1];
 if(guest)return {owner:guest,report:openReport(sealed,guest)};
 throw Error('READING_ACCESS_DENIED');
}
