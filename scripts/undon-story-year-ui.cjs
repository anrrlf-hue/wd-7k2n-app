'use strict';
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');

const dir=fs.mkdtempSync(path.join(os.tmpdir(),'undon-story-year-ui-'));
const base=path.join(dir,'release.cjs');
execFileSync('curl',['-fsSL','https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/cae7bc7765447e6b71f9b2d830de0d6dc4b423a2/scripts/undon-story-prod.cjs','-o',base],{timeout:30000,stdio:'inherit'});
execFileSync(process.execPath,[base],{timeout:500000,stdio:'inherit'});
const file='public/undon-v2/app.js';
const source=fs.readFileSync(file,'utf8');
const hash=text=>createHash('sha256').update(text).digest('hex');
assert.equal(hash(source),'3b9866e09c32363a2584f7554e9c57158e0b65f3a333c94168caab1edf83b8be');
const fixes=[
 ["'올해 가장 궁금한 이야기를 알려주세요.'","'2027년에 가장 궁금한 이야기를 알려주세요.'"],
 ["nextEl.textContent='다음 장 · '+next;","nextEl.textContent='다음 장 · '+(screen.item==='year'?yearWording(next):next);"]
];
let edited=source;
for(const [oldText,newText] of fixes){
 assert.equal(edited.split(oldText).length,2);
 edited=edited.replace(oldText,()=>newText);
}
fs.writeFileSync(file,edited);
console.log('UNDON_STORY_YEAR_UI_READY '+JSON.stringify({app:hash(edited),yearOnly:true,storedTextWrites:0}));
