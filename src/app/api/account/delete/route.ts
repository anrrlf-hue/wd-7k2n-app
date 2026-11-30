import {accountSession,previewOnly,sameOrigin} from '@/lib/commerce/session';
import {commerceServer} from '@/lib/commerce/admin';
import {deleteAccountJobs} from '@/lib/r37/live-job';
import {readBody} from '@/lib/r37/request-body';
export async function POST(request:Request){try{
 previewOnly();sameOrigin(request);const {db,user,owner}=await accountSession();
 const input=JSON.parse(await readBody(request,1000));if(input.confirm!=='회원탈퇴')throw Error('CONFIRMATION_REQUIRED');
 const admin=commerceServer();
 const orders=await admin.from('undon_orders').select('id').eq('owner_id',user.id).neq('mode','preview-test').limit(1);
 if(orders.error)throw Error('ACCOUNT_STORAGE_NOT_READY');
 if(orders.data.length)throw Error('TRANSACTION_RETENTION_REVIEW_REQUIRED');
 const requested=await admin.from('undon_deletion_requests').upsert({owner_id:user.id},{onConflict:'owner_id',ignoreDuplicates:true});
 if(requested.error)throw Error('ACCOUNT_STORAGE_NOT_READY');
 const marker=await admin.from('undon_deletion_requests').select('requested_at').eq('owner_id',user.id).single();
 if(marker.error)throw Error('ACCOUNT_STORAGE_NOT_READY');
 // Requests admitted just before the barrier have a 300s function lifetime.
 // Wait beyond it before deleting storage so no worker can recreate an orphan.
 const remaining=310000-(Date.now()-Date.parse(marker.data.requested_at));
 if(remaining>0)return Response.json({deleted:false,pending:true,retryAfterSeconds:Math.ceil(remaining/1000)},{status:202,headers:{'Cache-Control':'no-store'}});
 await deleteAccountJobs(owner);
 const removedOrders=await admin.from('undon_orders').delete().eq('owner_id',user.id).eq('mode','preview-test');
 if(removedOrders.error)throw Error('ACCOUNT_DELETE_FAILED');
 const deleted=await admin.auth.admin.deleteUser(user.id);if(deleted.error)throw Error('ACCOUNT_DELETE_FAILED');
 await db.auth.signOut();return Response.json({deleted:true},{headers:{'Cache-Control':'no-store'}});
 }catch(e){return Response.json({error:(e as Error).message},{status:400,headers:{'Cache-Control':'no-store'}});}}
