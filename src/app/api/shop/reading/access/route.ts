import {readingOwner} from '@/lib/commerce/session';
import {receiptOwner} from '@/lib/commerce/legacy-owner';
import {reviewGuest,reviewOrigin} from '@/lib/commerce/preview-review';
import {importLegacyReading,listAccountJobs,jobSnapshot} from '@/lib/r37/live-job';
import {testOrder} from '@/lib/commerce/test-order';
import {NextResponse} from 'next/server';
import {customerReport,testGrant,validGrant} from '@/lib/r37/report-access';
export const runtime='nodejs';
export async function POST(req:Request){
 if(process.env.VERCEL_ENV!=='preview'&&process.env.NODE_ENV!=='development')return new Response(null,{status:404});
 if(req.headers.get('origin')&&req.headers.get('origin')!==new URL(req.url).origin)return new Response(null,{status:403});
 const signedOwner=await readingOwner(req);if(!signedOwner)return NextResponse.json({error:'READING_ACCESS_DENIED'},{status:403});
 try{const body=await req.text();if(body.length>2_100_000)return new Response(null,{status:413});const x=JSON.parse(body),{owner,report}=await receiptOwner(req,x.sealed);let grant=x.grant;
 if(x.action==='test-unlock'){
  const guest=reviewGuest(req);
  if(guest&&signedOwner===guest&&owner===guest&&reviewOrigin(req)){
   // Historical receipt: verify its original owner and grant the exact
   // existing manuscript. No regeneration, import, overwrite or payment.
   grant=testGrant(report,owner);
  }else{
   const account=(await readingOwner(req,true))!;
   const imported=owner===account?(await listAccountJobs(account)).find(j=>j.reportId===report.id):await importLegacyReading(account,owner,x.sealed,grant);
   if(!imported)throw Error('READING_ACCESS_DENIED');
   await testOrder(account,imported.id);
   grant=testGrant(report,owner);
  }
 }
 else if(x.action!=='read'||!validGrant(grant,report,owner))return NextResponse.json({error:'READING_ACCESS_DENIED'},{status:403});
 if(x.action==='read'&&signedOwner.startsWith('account:')){const job=(await listAccountJobs(signedOwner)).find(j=>j.reportId===report.id);if(!job||!(await jobSnapshot(signedOwner,job.id)).unlocked)throw Error('READING_ACCESS_DENIED');}
 return NextResponse.json({report:customerReport(report),grant,payments:false},{headers:{'Cache-Control':'no-store'}});
 }catch{return NextResponse.json({error:'READING_ACCESS_DENIED'},{status:403});}
}
