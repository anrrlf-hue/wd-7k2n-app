import {refundPreview} from '@/lib/commerce/refund-preview';
export const dynamic='force-dynamic';
export const GET=(req:Request)=>refundPreview(req,'admin');
export const POST=GET;
