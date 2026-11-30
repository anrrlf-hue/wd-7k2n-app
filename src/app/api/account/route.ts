import {z} from 'zod';
import {accountSession,sameOrigin,previewOnly} from '@/lib/commerce/session';
import {birthSchema} from '@/lib/r37/request';
import {readBody} from '@/lib/r37/request-body';
import {adoptTarot} from '@/lib/commerce/tarot-owner';
import {requestSchema} from '@/lib/r37/request';
const respond=(x:unknown,status=200)=>Response.json(x,{status,headers:{'Cache-Control':'private, no-store'}});
const profile=z.object({action:z.literal('profile'),id:z.string().uuid().optional(),nickname:z.string().trim().min(1).max(80),relationship:z.string().max(80),birth:birthSchema}).strict();
const schema=z.discriminatedUnion('action',[profile,z.object({action:z.literal('draft'),id:z.string().min(1).max(100),value:z.object({draft:z.record(z.string(),z.unknown()),step:z.number().int().min(0).max(20),chatCursor:z.number().int().min(0).max(100)}).strict()}).strict(),z.object({action:z.literal('delete-profile'),id:z.string().uuid()}).strict(),z.object({action:z.literal('consent'),terms:z.literal(true),privacy:z.literal(true),marketing:z.boolean()}).strict(),z.object({action:z.literal('support'),subject:z.string().trim().min(1).max(120),message:z.string().trim().min(1).max(4000)}).strict(),z.object({action:z.literal('logout')}).strict(),z.object({action:z.literal('position'),id:z.string().min(1).max(100),value:z.number().finite().min(0).max(10000000)}).strict()]);
export async function GET(){try{previewOnly();const {db,user}=await accountSession();const results=await Promise.all([db.from('undon_profiles').select('*').eq('owner_id',user.id),db.from('undon_consents').select('*').eq('owner_id',user.id).maybeSingle(),db.from('undon_reading_index').select('job_id,product,created_at').eq('owner_id',user.id),db.from('undon_orders').select('id,job_id,product,amount,mode,state,refunded_amount,created_at').eq('owner_id',user.id),db.from('undon_saved_state').select('kind,item_id,value,updated_at').eq('owner_id',user.id)]);if(results.some(x=>x.error))return respond({error:'ACCOUNT_STORAGE_NOT_READY'},503);return respond({signedIn:true,accountId:user.id,profiles:results[0].data,consent:results[1].data,readings:results[2].data,orders:results[3].data,saved:results[4].data});}catch(e){return respond({error:(e as Error).message},401);}}
export async function POST(request:Request){try{previewOnly();sameOrigin(request);const {db,user}=await accountSession();const x=schema.parse(JSON.parse(await readBody(request,20000)));let result;
 if(x.action==='logout'){await db.auth.signOut();return respond({ok:true});}
 if(x.action==='profile')result=x.id?await db.from('undon_profiles').update({nickname:x.nickname,relationship:x.relationship,birth:x.birth,updated_at:new Date().toISOString()}).eq('owner_id',user.id).eq('id',x.id):await db.from('undon_profiles').insert({owner_id:user.id,nickname:x.nickname,relationship:x.relationship,birth:x.birth});
 else if(x.action==='delete-profile')result=await db.from('undon_profiles').delete().eq('owner_id',user.id).eq('id',x.id);
 else if(x.action==='consent')result=await db.from('undon_consents').upsert({owner_id:user.id,terms_version:'draft-20261127',privacy_version:'draft-20261127',marketing:x.marketing});
 else if(x.action==='support')result=await db.from('undon_support').insert({owner_id:user.id,subject:x.subject,message:x.message});
 else if(x.action==='draft'){
 const draftData:Record<string,unknown>={...x.value.draft,photos:{left:'',right:''}};
 const safe={...x.value,draft:draftData};
 if(safe.draft.deck){
  const deck=safe.draft.deck as {drawToken:unknown};
  const spread=Number(safe.draft.spread);
  const tarot=requestSchema.parse({product:'tarot',question:safe.draft.signedQuestion,tarot:{version:2,spread,drawToken:deck.drawToken,selections:Array.from({length:Math.min(10,Math.max(0,spread))},(_,i)=>i)}});
  const guest=request.headers.get('cookie')?.match(/(?:^|;\s*)undon_r37_guest=([a-f0-9-]{36})(?:;|$)/)?.[1];
  const adopted=adoptTarot(tarot,'account:'+user.id,guest).tarot;
  if(adopted&&'version' in adopted)safe.draft.deck={...deck,drawToken:adopted.drawToken};
 }
 result=await db.from('undon_saved_state').upsert({owner_id:user.id,kind:'draft',item_id:x.id,value:safe,updated_at:new Date().toISOString()});
 }
 else result=await db.from('undon_saved_state').upsert({owner_id:user.id,kind:'position',item_id:x.id,value:x.value,updated_at:new Date().toISOString()});
 if(result.error)return respond({error:'ACCOUNT_STORAGE_NOT_READY'},503);return respond({ok:true});
 }catch(e){return respond({error:e instanceof z.ZodError?'INVALID_REQUEST':(e as Error).message},400);}}
