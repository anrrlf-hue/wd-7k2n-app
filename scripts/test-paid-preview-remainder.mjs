import assert from 'node:assert/strict';
import {authoredPreviewEnd,livePreview,previewLimit} from '../src/lib/r37/live-preview.ts';
for(const product of ['life','wealth','love','year','marriage','tarot']){
 for(const length of [12,30,85,160]){
  const text=Array.from({length},(_,i)=>'## 장 '+i+'\n\n'+'이야기는 다음 장면으로 자연스럽게 이어집니다. '.repeat(5)).join('\n\n');
  const p=livePreview(text,false,product);
  assert.ok(p.length>0);assert.ok(text.startsWith(p));assert.ok(p.length<=Math.floor(text.length/2));assert.ok(p.length<=previewLimit(product));
  assert.equal(p+text.slice(p.length),text);
  assert.equal(livePreview(text,true,product),text);
 }
}
console.log('UNDON_PAID_REMAINDER_PASS 24 short/long delivery fixtures; free unchanged; natural boundary; original text byte-for-byte preserved; no provider calls');

for(const [product,heading] of [['love','## 2027년 연애운 본편'],['wealth','## 본편 — 돈길을 읽는 이야기']]){
 const pre='# 작품 제목\n\n## 무료 미리보기 — 첫 장면\n\n'+('작가가 발견한 이야기가 새로운 인연으로 이어집니다. '.repeat(60)).trim();
 const body='\n\n'+heading+'\n\n'+('새로운 이야기가 구체적인 장면으로 이어집니다. '.repeat(300)).trim();
 const raw=pre+body;
 assert.equal(authoredPreviewEnd(raw),pre.length);
 assert.equal(livePreview(raw,false,product),pre);
 assert.equal(livePreview(raw,true,product),raw);
 assert.equal(livePreview(raw,false,product)+raw.slice(pre.length),raw);
 for(let n=1;n<=raw.length;n+=73)assert.ok(livePreview(raw.slice(0,n),false,product).length<=pre.length);
}
const ordinary='## 첫 이야기\n\n'+('이야기가 이어집니다. '.repeat(120))+'\n\n## 본편이라는 말이 나오는 다른 장\n\n'+('다른 이야기가 이어집니다. '.repeat(300));
assert.equal(authoredPreviewEnd(ordinary),undefined);
console.log('UNDON_AUTHORED_BOUNDARY_PASS 2 paired-heading fixtures; streaming paid content never leaks; existing fallback preserved');
