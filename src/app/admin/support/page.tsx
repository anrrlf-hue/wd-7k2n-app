import {notFound} from 'next/navigation';
import {requireSupportAdmin} from '@/lib/commerce/customer-support';
import SupportPanel from '../../account/support-panel';
export const dynamic='force-dynamic';
export default async function Page(){
 try{await requireSupportAdmin()}catch{notFound()}
 return <main className="journey-shell py-10"><a href="/admin/overview">← 관리자 페이지</a><h1>고객 문의·답변</h1><p>등록한 답변은 해당 고객의 내 문의에 표시됩니다.</p><SupportPanel admin/></main>
}
