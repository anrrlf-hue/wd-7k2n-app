import {NextResponse} from 'next/server';
import {previewAttemptLimit} from '@/lib/r37/service';
import {EDITION} from '@/lib/r37/catalog';
export const runtime='nodejs';export const maxDuration=300;
export async function GET(){
 if(process.env.VERCEL_ENV!=='preview'&&process.env.NODE_ENV!=='development')return new Response(null,{status:404});
 return NextResponse.json({edition:EDITION,model:'gpt-6-luna',configured:!!process.env.OPENAI_API_KEY,sourceSHA:process.env.SAJU_SOURCE_SET_SHA??null,persistence:'account-bound encrypted server jobs; same manuscript preview/full; historical sealed receipts retained',generationAttemptLimit:previewAttemptLimit(),payments:false},{headers:{'Cache-Control':'no-store'}});
}
// All new generation shares the durable, authenticated live-job path.
export {POST} from '../live/route';
