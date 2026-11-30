import {commerceServer} from './admin';
import {previewOnly} from './session';
import {jobSnapshot,unlockJob,completedJobProduct} from '@/lib/r37/live-job';
export async function testOrder(owner:string,id:string){
 previewOnly();if(!owner.startsWith('account:'))throw Error('LOGIN_REQUIRED');
 const db=commerceServer();
 const deleting=await db.from('undon_deletion_requests').select('owner_id').eq('owner_id',owner.slice(8)).maybeSingle();
 if(deleting.error)throw Error('ACCOUNT_STORAGE_NOT_READY');if(deleting.data)throw Error('ACCOUNT_DELETION_PENDING');
 // Only a fully generated and saved report can become a test purchase.
 const product=await completedJobProduct(owner,id);
 if(!product)throw Error('READING_ACCESS_DENIED');
 const record={owner_id:owner.slice(8),job_id:id,product,amount:0,mode:'preview-test',state:'approved'};
 const saved=await db.from('undon_orders').upsert(record,{onConflict:'owner_id,job_id,mode'});if(saved.error)throw Error('ORDER_SAVE_FAILED');
 await unlockJob(owner,id);return jobSnapshot(owner,id);
}
