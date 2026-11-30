import {NextResponse} from 'next/server';
import {randomUUID} from 'node:crypto';
import {z} from 'zod';
import {drawTarot,drawTarotSpread} from '@/lib/r37/tarot';
import {spreadSchema} from '@/lib/r37/tarot-contract';
export async function POST(req:Request){
 if(process.env.VERCEL_ENV!=='preview'&&process.env.NODE_ENV!=='development')return new Response(null,{status:404});
 const origin=req.headers.get('origin');if(origin&&origin!==new URL(req.url).origin)return new Response(null,{status:403});
 try{
  const text=await req.text();if(text.length>4000)return new Response(null,{status:413});
  // Preserve the existing one-card UI until the separate web team connects the new contract.
  if(!text.trim()||text==='{}')return NextResponse.json(drawTarot(),{headers:{'Cache-Control':'no-store'}});
  const x=z.object({spread:spreadSchema,question:z.string().trim().min(1).max(2000)}).strict().safeParse(JSON.parse(text));
  if(!x.success)return NextResponse.json({error:'INVALID_TAROT_DRAW'},{status:400});
  const cookie=req.headers.get('cookie')?.match(/(?:^|;\s*)undon_r37_guest=([a-f0-9-]{36})(?:;|$)/)?.[1],owner=cookie??randomUUID();
  const response=NextResponse.json(drawTarotSpread(owner,x.data.spread,x.data.question),{headers:{'Cache-Control':'no-store'}});
  if(!cookie)response.cookies.set('undon_r37_guest',owner,{httpOnly:true,secure:process.env.NODE_ENV!=='development',sameSite:'strict',path:'/',maxAge:60*60*24*30});
  return response;
 }catch(e){return NextResponse.json({error:(e as Error).message==='OPENAI_NOT_CONFIGURED'?'OPENAI_NOT_CONFIGURED':'INVALID_TAROT_DRAW'},{status:(e as Error).message==='OPENAI_NOT_CONFIGURED'?503:400});}
}
