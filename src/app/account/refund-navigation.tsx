import {accountSession} from '@/lib/commerce/session';
import {requireAdmin} from '@/lib/commerce/admin';
export default async function RefundNavigation(){
 if(process.env.VERCEL_ENV!=='preview')return null;
 let signedIn=false,admin=false;
 try{await accountSession();signedIn=true;}catch{}
 if(signedIn)try{await requireAdmin();admin=true;}catch{}
 if(!signedIn)return null;
 return <nav aria-label="계정 주문 및 관리" style={{display:'flex',gap:12,flexWrap:'wrap',margin:'16px 0'}}><a href="/account/refunds" style={{padding:'12px 18px',border:'1px solid #bca37e',borderRadius:10}}>주문·환불 내역 →</a>{admin&&<><a href="/admin/overview" style={{padding:'12px 18px',border:'1px solid #bca37e',borderRadius:10}}>관리자 페이지 →</a><a href="/admin/refunds" style={{padding:'12px 18px',border:'1px solid #bca37e',borderRadius:10}}>환불 관리 →</a></>}</nav>;
}
