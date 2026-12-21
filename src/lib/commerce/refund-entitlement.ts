import {commerceServer} from './admin';
/** Only the isolated, zero-charge Preview ledger is consulted here.
 * Never revoke or mutate a production order or an original manuscript. */
export async function previewRefundRevoked(owner:string,jobId:string):Promise<boolean>{
 if(process.env.VERCEL_ENV!=='preview'||!owner.startsWith('account:'))return false;
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 if(!url||new URL(url).hostname!=='xuqrvexzoykusyswdroj.supabase.co')return false;
 const id=owner.slice(8);
 const {data,error}=await commerceServer().rpc('undon_refund_preview_revoked',{p_owner:id,p_job:jobId});
 if(error||typeof data!=='boolean')throw Error('REFUND_STATUS_UNAVAILABLE');
 return data;
}
export async function assertPreviewRefundAccess(owner:string,id:string){if(await previewRefundRevoked(owner,id))throw Error('READING_REFUNDED');}
