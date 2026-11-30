import {z} from 'zod';
import {products} from './catalog';
import {tarotSchema} from './tarot-contract';
export const palmSchema=z.object({left:z.string().max(1_900_000),right:z.string().max(1_900_000),dominantHand:z.enum(['left','right','both']),consent:z.object({version:z.literal('palm-openai-2026-11-24'),agreed:z.literal(true)}).strict()}).strict();
export const birthSchema=z.object({date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),calendar:z.enum(['solar','lunar']),leap:z.boolean().default(false),gender:z.enum(['남','여','unknown']),hour:z.number().int().min(0).max(23).nullable(),minute:z.number().int().min(0).max(59).nullable(),timePrecision:z.enum(['exact','two-hour','unknown']).default('exact'),calculationOptions:z.object({dayBoundary:z.enum(['midnight','jasi','splitJasi']).default('midnight'),timeStandard:z.enum(['fixed-kst','historical-seoul']).default('fixed-kst'),trueSolarTime:z.boolean().default(false),longitude:z.number().min(-180).max(180).optional()}).strict().refine(x=>!x.trueSolarTime||x.longitude!==undefined,'Longitude required for true solar time').optional()}).strict();
export const requestSchema=z.object({product:z.enum(Object.keys(products) as [keyof typeof products,...(keyof typeof products)[]]),birth:birthSchema.optional(),partner:birthSchema.optional(),question:z.string().max(12000).default(''),targetDate:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),year:z.number().int().min(1901).max(2048).optional(),tarot:tarotSchema.optional(),palm:palmSchema.optional()}).strict().superRefine((x,c)=>{
 if(x.palm&&!['palm','fusion'].includes(x.product))c.addIssue({code:'custom',message:'Images are only accepted for palm products'});
 if(x.tarot&&!['tarot','sajuTarot'].includes(x.product))c.addIssue({code:'custom',message:'Cards are only accepted for tarot'});
});
export type ReadingRequest=z.infer<typeof requestSchema>;
export function koreaDate(offset=0,now=new Date()){const d=new Date(now.valueOf()+offset*86400000);return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);}
