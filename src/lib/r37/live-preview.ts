/** Customer delivery only. The provider manuscript is never rewritten. */
export const FREE_PREVIEW_LIMIT=1800;
export function previewLimit(product?:string){
 if(product==='life')return 4800;
 if(['year','fusion','business','wealth'].includes(product??''))return 3800;
 if(['love','marriage','reunion','job','compatibility','spouse','friend','family','coworker','partner','palm'].includes(product??''))return 3200;
 if(product==='tarot')return 2200;
 if(product==='sajuTarot')return 3000;
 return FREE_PREVIEW_LIMIT;
}
/** Honor an explicit author-written free/paid chapter transition; otherwise retain the existing delivery cap. */
export function authoredPreviewEnd(text:string){
 let freeLevel:number|undefined;
 for(const m of text.matchAll(/^(#{1,3})[ \t]+([^\r\n]+)\r?$/gm)){
  const title=m[2].trim(),level=m[1].length;
  if(/^(?:무료[ \t]*)?미리보기(?:[ \t]*(?:[—–:：-].*)?)$/.test(title)){freeLevel=level;continue;}
  if(freeLevel!==undefined&&level<=freeLevel&&/^(?:.*[ \t])?본편(?:[ \t]*(?:[—–:：-].*)?)$/.test(title))return text.slice(0,m.index).trimEnd().length;
 }
 return undefined;
}
export function livePreview(text:string,free=false,product?:string){
 if(free)return text;
 // A delivery boundary, not a writing target: preserve a substantial paid
 // remainder even when the author freely chooses a shorter manuscript.
 const limit=Math.min(previewLimit(product),Math.floor(text.length/2));
 const authored=authoredPreviewEnd(text);
 if(authored!==undefined&&authored<=limit)return text.slice(0,authored);
 const head=text.slice(0,limit),paragraph=head.lastIndexOf('\n\n');
 if(paragraph>=400)return head.slice(0,paragraph);
 const end=[...head.matchAll(/[.!?。！？](?:["”’]?)(?=\s|$)/g)].at(-1);
 if(end)return head.slice(0,end.index!+end[0].length);
 return paragraph>0?head.slice(0,paragraph):'';
}
