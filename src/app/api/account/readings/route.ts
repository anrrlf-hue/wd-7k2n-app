import {accountSession,previewOnly} from '@/lib/commerce/session';
import {listAccountJobs,jobSnapshot} from '@/lib/r37/live-job';
export async function GET(request:Request){try{previewOnly();const {owner}=await accountSession(),id=new URL(request.url).searchParams.get('id');return Response.json(id?await jobSnapshot(owner,id):{readings:await listAccountJobs(owner)},{headers:{'Cache-Control':'private, no-store'}});}catch(e){return Response.json({error:(e as Error).message},{status:403,headers:{'Cache-Control':'no-store'}});}}
