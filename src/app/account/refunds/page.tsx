import {redirect} from 'next/navigation';import {accountSession,previewOnly} from '@/lib/commerce/session';
export const dynamic='force-dynamic';
export default async function Page(){try{previewOnly();await accountSession();}catch{return redirect('/login?next=%2Faccount%2Frefunds');}return redirect('/undon-v2/refund-preview.html?view=account');}
