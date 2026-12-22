import {customerSupport} from '@/lib/commerce/customer-support';
export const dynamic='force-dynamic';
export function GET(req:Request){return customerSupport(req,true)}
export function POST(req:Request){return customerSupport(req,true)}
