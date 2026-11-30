import assert from 'node:assert/strict';
import {previewReceipt,openArtifact} from '../src/lib/r37/report-access.ts';
import {livePreview,previewLimit} from '../src/lib/r37/live-preview.ts';
process.env.OPENAI_API_KEY='unit-test-not-real';
const raw=Array.from({length:12},(_,i)=>'## 장 '+i+'\n\n'+('각자 다른 실제 풀이의 문단입니다. '.repeat(40))).join('\n\n');
const p=raw.trim().split(/\n\s*\n/);const owner='test-owner';
for(const product of ['life','business','love','tarot']){
 const report={id:'test-'+product,edition:'luna-brain-2026-11-27-v19-book',product,createdAt:'2026-11-27',inputKey:'test',rawManuscript:raw,manuscript:{title:'실제 제목',paragraphs:p,headings:[],previewEnd:3}};
 const receipt=previewReceipt(report,owner),free=livePreview(raw,false,product);
 assert.equal(receipt.report.manuscript.paragraphs.join('\n\n'),free,product+' SSE and final prefix');
 assert.equal(receipt.report.rawManuscript,undefined);assert.equal(receipt.access.book.total,12);assert(receipt.access.book.remaining>0);assert.equal(receipt.access.book.remaining,receipt.access.book.total-receipt.access.book.free);assert(free.length<=previewLimit(product));assert.equal(openArtifact(receipt.access.sealed,owner).rawManuscript,raw);
 assert.throws(()=>openArtifact(receipt.access.sealed,'other-owner'));
}
console.log('UNDON_BOOK_RECEIPT_PASS all four product boundary lengths, same SSE prefix, exact original encrypted, real chapter count and owner protection');
