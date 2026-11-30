export type Item = Record<string, unknown>;
export type Progress = {type:'started'|'tool'|'writing'|'text';tool?:string;turn:number;text?:string;elapsedMs?:number};
export type Turn = {request:Item;response:Item;elapsedMs:number;requestStartedMs?:number;headersMs?:number;tools:Array<{name:string;arguments:unknown;result:unknown;durationMs?:number}>};
export type BrainContext = {tools:Item[];execute:(name:string,args:unknown)=>Promise<unknown>;history?:Item[];onProgress?:(event:Progress)=>void;beforeCall?:()=>void;outputFormat?:Item};
export type BrainResult = {text:string;responseId?:string;providerModel:string;finishReason:string;elapsedMs:number;inputTokens:number;outputTokens:number;cachedInputTokens:number;reasoningTokens:number;cacheWriteTokens:number;cacheWrite12hTokens:number;calls:number;toolCounts:Record<string,number>;tokenCostUSD:number;toolCostUSD:number|null;trace:Turn[];history:Item[];production?:Record<string,unknown>};
