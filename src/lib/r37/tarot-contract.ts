import {z} from 'zod';
export const spreads={
 1:['질문의 핵심'],
 3:['현재 상황','걸림돌','조언'],
 5:['현재 상황','겉으로 드러난 영향','놓치고 있는 영향','선택과 대응','가능한 흐름'],
 10:['현재 상황','가로막거나 돕는 힘','바탕','지나온 영향','의식하는 목표','가까운 흐름','자신의 태도','주변 환경','기대와 두려움','가능한 방향'],
} as const;
export type SpreadSize=keyof typeof spreads;
export const spreadSchema=z.union([z.literal(1),z.literal(3),z.literal(5),z.literal(10)]);
export const envelopeSchema=z.object({version:z.union([z.literal(1),z.literal(2)]),iv:z.string().max(32),tag:z.string().max(32),data:z.string().max(16000)}).strict();
const legacy=z.object({drawId:z.string().max(64),cards:z.array(z.object({id:z.number().int().min(0).max(21),reversed:z.boolean(),position:z.string().max(40)}).strict()).length(3),signature:z.string().regex(/^[a-f0-9]{64}$/),selected:z.number().int().min(0).max(2)}).strict();
export const tarotSchema=z.union([legacy,z.object({version:z.literal(2),spread:spreadSchema,drawToken:envelopeSchema,selections:z.array(z.number().int().min(0).max(21)).min(1).max(10)}).strict().refine(x=>x.selections.length===x.spread&&new Set(x.selections).size===x.spread,'Distinct selected backs must match spread')]);
