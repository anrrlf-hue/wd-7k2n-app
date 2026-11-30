import {previewOnly} from '@/lib/commerce/session';
import {launchProducts} from '@/lib/r37/launch-policy';
export async function GET(){try{previewOnly();}catch{return new Response(null,{status:404});}return Response.json({prices:Object.fromEntries(Object.entries(launchProducts).map(([id,p])=>[id,p.price])),approved:true,chargeAmount:0,policy:'2026-11-28'},{headers:{'Cache-Control':'no-store'}});}
