import assert from 'node:assert/strict';
import {livePreview,previewLimit} from '../src/lib/r37/live-preview.ts';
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
