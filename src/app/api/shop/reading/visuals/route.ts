import {receiptOwner} from '@/lib/commerce/legacy-owner';
import {NextResponse} from 'next/server';
import {openReport,validGrant} from '@/lib/r37/report-access';
import {reportVisuals} from '@/lib/r37/visual-data';
import {readBody} from '@/lib/r37/request-body';
export const runtime='nodejs';
export async function POST(req:Request){
 const headers={'Cache-Control':'no-store'};
 if(process.env.VERCEL_ENV!=='preview'&&process.env.NODE_ENV!=='development')return new Response(null,{status:404});
 const origin=req.headers.get('origin');if(origin&&origin!==new URL(req.url).origin)return new Response(null,{status:403});
 try{
  const raw=await readBody(req,2_100_000),x=JSON.parse(raw);
  if(!x?.sealed||typeof x.id!=='string'||x.id.length>80||x.grant!==undefined&&typeof x.grant!=='string')throw Error('READING_ACCESS_DENIED');
  const {owner,report}=await receiptOwner(req,x.sealed);
  if(report.id!==x.id||typeof report.product!=='string'||!Array.isArray(report.manuscript?.paragraphs))throw Error('READING_ACCESS_DENIED');
  const daily=report.product==='today'||report.product==='tomorrow';
  if(x.grant&&!validGrant(x.grant,report,owner))throw Error('READING_ACCESS_DENIED');
  const full=daily||Boolean(x.grant);
  return NextResponse.json({id:report.id,visuals:reportVisuals(report,full)},{headers});
 }catch{return NextResponse.json({error:'READING_ACCESS_DENIED'},{status:403,headers});}
}
