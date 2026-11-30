import {createSupabaseServerClient} from '@/lib/supabase/server';
export async function accountSession(){
 const db=await createSupabaseServerClient();
 const {data,error}=await db.auth.getUser();
 if(error||!data.user)throw Error('LOGIN_REQUIRED');
 return {db,user:data.user,owner:'account:'+data.user.id};
}
export function sameOrigin(request:Request){
 const origin=request.headers.get('origin');
 if(!origin||origin!==new URL(request.url).origin)throw Error('ORIGIN_DENIED');
}
export function previewOnly(){
 if(process.env.VERCEL_ENV!=='preview'&&process.env.NODE_ENV!=='development')throw Error('PREVIEW_ONLY');
}
export async function readingOwner(request:Request,required=false){
 try{return (await accountSession()).owner;}catch{
  if(required)throw Error('LOGIN_REQUIRED');
  return request.headers.get('cookie')?.match(/(?:^|;\s*)undon_r37_guest=([a-f0-9-]{36})(?:;|$)/)?.[1];
 }
}
