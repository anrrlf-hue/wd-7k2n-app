import assert from 'node:assert/strict';import fs from 'node:fs';
import {livePreview,previewLimit} from '../src/lib/r37/live-preview.ts';
const raw=Array.from({length:14},(_,i)=>'## 실제 제목 '+i+'\n\n'+('고객의 실제 이야기가 이어집니다. '.repeat(45))).join('\n\n');
assert(previewLimit('life')===4800);assert(previewLimit('business')===3800);assert(previewLimit('tarot')===2200);
for(const product of ['life','business','love','tarot']){const f=livePreview(raw,false,product);assert(raw.startsWith(f));assert(f.length<=previewLimit(product));assert(f===livePreview(raw+'나중 이야기',false,product));}
assert.equal(livePreview(raw,true,'today'),raw);
const app=fs.readFileSync('public/undon-v2/app.js','utf8');
const code=app.slice(app.indexOf('function chapterIndex('),app.indexOf('function bookExcerpt('));
const f=new Function('reportHeadings','paraText','cleanDisplay','sourceHeading',code+'\nreturn {chapterIndex,chapterAt}')((m)=>m.paragraphs.flatMap((p,i)=>{const h=p.match(/^#{1,6}\s+([^\n]+)/);return h?[{index:i,title:h[1]}]:[]}),x=>x,x=>x,x=>x==='출처');
const m={title:'제목',paragraphs:['# 제목','첫 내용','## 두번째','두번째 내용','## 세번째','셋째 내용'],headings:[]};
const chapters=f.chapterIndex(m);assert.equal(chapters.length,3);assert.equal(f.chapterAt(m,4),2);assert.equal(chapters.reduce((n,c)=>n+c.end-c.start,0),m.paragraphs.length);
assert(app.includes('renderManuscriptScenes(m,c.start,c.end)'));assert(app.includes('시험 결제 · 실제 과금 없음'));assert(app.includes('startsWith(preview.map(paraText)'));
console.log('UNDON_BOOK_UNIT_PASS variable limits, stable prefix, actual titles, all paragraph coverage; zero model calls');
