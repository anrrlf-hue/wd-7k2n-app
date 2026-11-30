import {NextResponse} from 'next/server';
import {createSupabaseServerClient} from '@/lib/supabase/server';
import {safeReturnPath} from '@/lib/commerce/return-path';
export async function GET(request:Request){
 const url=new URL(request.url),next=safeReturnPath(url.searchParams.get('next'));
 try{const db=await createSupabaseServerClient();const {data,error}=await db.auth.signInWithOAuth({provider:'kakao',options:{redirectTo:url.origin+'/auth/callback?next='+encodeURIComponent(next),skipBrowserRedirect:true}});
 if(error||!data.url)return NextResponse.redirect(new URL('/login?error=kakao_not_configured&next='+encodeURIComponent(next),url.origin));
 return NextResponse.redirect(data.url);
 }catch{return NextResponse.redirect(new URL('/login?error=kakao_not_configured&next='+encodeURIComponent(next),url.origin));}
}
