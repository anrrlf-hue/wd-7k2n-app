import {z} from 'zod';
import {previewOnly,sameOrigin} from '@/lib/commerce/session';
import {commerceServer} from '@/lib/commerce/admin';
import {readBody} from '@/lib/r37/request-body';
import {products} from '@/lib/r37/catalog';
const schema=z.object({event:z.enum(['visit','product','preview_start','preview_ready','offer','checkout']),product:z.enum(Object.keys(products) as [string,...string[]]).optional(),channel:z.enum(['direct','search','sns','ad','other'])}).strict();
export async function POST(request:Request){try{previewOnly();sameOrigin(request);const value=schema.parse(JSON.parse(await readBody(request,500)));const saved=await commerceServer().from('undon_events').insert({...value,test_only:true});if(saved.error)throw Error();return new Response(null,{status:204});}catch{return new Response(null,{status:400});}}
