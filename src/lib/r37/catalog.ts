/** Customer product identities without authoring prompts. */
export const products = {
 life:{name:'평생 심층사주'},
 year:{name:'신년운세'},
 wealth:{name:'금전·재물운'},
 love:{name:'연애운'},
 marriage:{name:'결혼운'},
 reunion:{name:'이별·재회운'},
 job:{name:'취업·이직운'},
 business:{name:'사업·창업운'},
 compatibility:{name:'연인 궁합',relation:'연애·썸'},
 spouse:{name:'부부 궁합',relation:'결혼·동반자'},
 friend:{name:'친구 궁합',relation:'친구'},
 family:{name:'가족 궁합',relation:'가족'},
 coworker:{name:'직장 동료 궁합',relation:'직장·동료'},
 partner:{name:'사업 파트너 궁합',relation:'동업·사업'},
 tarot:{name:'독립 질문 타로'},
 sajuTarot:{name:'사주+타로'},
 today:{name:'오늘의 운세'},
 tomorrow:{name:'내일의 운세'},
 palm:{name:'정통 손금'},
 fusion:{name:'사주·손금 인생종합'},
} as const;
export type ProductId=keyof typeof products;
export const isPair=(id:ProductId)=>'relation' in products[id];
export const EDITION='luna-author-knowledge-storage-2026-11-30';
export type Manuscript={title:string;paragraphs:string[];headings:{beforeParagraph:number;title:string}[];previewEnd:number};
export type ProductReport={performance?:Record<string,unknown>;conversationSubject?:string;brain?:{trace:import('./brain/types').Turn[];production?:Record<string,unknown>};conversation?:import('./brain/types').Item[];id:string;edition:string;product:ProductId;createdAt:string;inputKey:string;evidence:unknown;rawManuscript?:string;format?:'markdown';generation?:{request:Record<string,unknown>;responseId:string|null};manuscript:Manuscript;model:string;usage:{inputTokens:number|null;outputTokens:number|null;cachedInputTokens:number|null;reasoningTokens?:number|null;elapsedMs:number;calls:number;retries:number;costUSD:number|null;};sourceSHA:string|null;quality:'INDEPENDENT_REVIEW_REQUIRED'};
