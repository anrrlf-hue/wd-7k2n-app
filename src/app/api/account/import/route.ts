import {accountSession,sameOrigin,previewOnly} from '@/lib/commerce/session';
import {importLegacyReading} from '@/lib/r37/live-job';
import {readBody} from '@/lib/r37/request-body';
export async function POST(request:Request){try{previewOnly();sameOrigin(request);const {owner}=await accountSession();const guest=request.headers.get('cookie')?.match(/(?:^|;\s*)undon_r37_guest=([a-f0-9-]{36})(?:;|$)/)?.[1];if(!guest)throw Error('LEGACY_OWNER_REQUIRED');const x=JSON.parse(await readBody(request,2100000));return Response.json(await importLegacyReading(owner,guest,x.sealed,x.grant),{headers:{'Cache-Control':'no-store'}});}catch{return Response.json({error:'IMPORT_ACCESS_DENIED'},{status:403});}}
