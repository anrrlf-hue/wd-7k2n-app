import {redirect} from 'next/navigation';import {requireAdmin} from '@/lib/commerce/admin';import {previewOnly} from '@/lib/commerce/session';
export const dynamic='force-dynamic';
export default async function Page(){try{previewOnly();await requireAdmin();}catch{return redirect('/login?next=%2Fadmin%2Frefunds');}return redirect('/undon-v2/refund-preview.html?view=admin');}
