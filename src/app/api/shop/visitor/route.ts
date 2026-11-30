import {NextResponse} from 'next/server';
import {createSupabaseServerClient} from '@/lib/supabase/server';
import {reviewMode,guestOwner,newReviewGuest,reviewCookie} from '@/lib/commerce/preview-review';
export const dynamic='force-dynamic';
export async function GET(req:Request){
 const headers={'Cache-Control':'private, no-store'};
 try{
  const supabase=await createSupabaseServerClient();const {data,error}=await supabase.auth.getUser();
  if(!error&&data.user)return NextResponse.json({authenticated:true,accountAuthenticated:true,previewReview:false},{headers});
 }catch{}
 // "authenticated" is the legacy UI's permission-to-enter-generation field,
 // not an account identity. Account APIs always check Supabase getUser.
 if(reviewMode(req)){const old=guestOwner(req),owner=old??newReviewGuest();return NextResponse.json({authenticated:true,accountAuthenticated:false,previewReview:true},{headers:{...headers,...(!old?{'Set-Cookie':reviewCookie(owner)}:{})}});}
 return NextResponse.json({authenticated:false,accountAuthenticated:false,previewReview:false},{headers});
}
