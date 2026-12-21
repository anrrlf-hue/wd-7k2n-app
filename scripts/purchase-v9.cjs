const cp=require('node:child_process');const token=process.argv[2];if(!/^[A-Za-z0-9]+$/.test(token||''))throw Error('missing protected bundle token');cp.execFileSync('curl',['-fsSL','https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/ca9cd853b64113982b3d68f5ee7fd4a9b59cfd3f/scripts/purchase-v7.cjs','-o','/tmp/undon-v7.cjs'],{stdio:'inherit'});cp.execFileSync(process.execPath,['/tmp/undon-v7.cjs',token],{stdio:'inherit'});
{
'use strict';
const fs=require('node:fs'),crypto=require('node:crypto');const file='public/undon-v2/app.js';let a=fs.readFileSync(file,'utf8');
const marker='const suppliedReadingReviews=';const begin=a.indexOf(marker)+marker.length,end=a.indexOf(';\n',begin);if(begin<marker.length||end<0)throw Error('V8_REVIEWS_ANCHOR');const current=JSON.parse(a.slice(begin,end));if(!Array.isArray(current)||current.length!==20)throw Error('V8_BASE_REVIEW_COUNT');
const incoming=[
['year','신년운세',5,'2027년 월별 흐름이 보여서 언제 움직일지 정하기 쉬웠어요.'],
['love','연애운',4,'다음 인연 특징이 구체적이었어요. 시기 설명이 조금 더 길면 좋겠습니다.'],
['life','평생사주',5,'왜 같은 자리에서 막히는지 이해됐고, 대운 설명이 인상 깊었어요.'],
['wealth','재물운',4,'돈이 새는 이유를 짚어줘서 뜨끔했어요.'],
['life','평생사주',5,'실제 제 이야기 같아서 소름 돋았어요.'],
['year','신년운세',5,'한 해 흐름이 잘 정리돼 있어 느낌이 좋았습니다.'],
['love','연애운',5,'구체적인 사람이 연상됐어요. 진짜 만났음 좋겠습니다 내 인연'],
['wealth','재물운',5,'제가 가진 재물에 대한 성향을 파악할 수 있는 계기가 됐습니다.']
];
const merged=[...incoming,...current];if(merged.length!==28||new Set(merged.map(r=>r[3])).size!==28)throw Error('V8_DUPLICATE_OR_COUNT');a=a.slice(0,begin)+JSON.stringify(merged)+a.slice(end);fs.writeFileSync(file,a);console.log('UNDON_PURCHASE_V8_PASS '+JSON.stringify({total:merged.length,productCounts:Object.fromEntries([...new Set(merged.map(r=>r[0]))].map(k=>[k,merged.filter(r=>r[0]===k).length])),sha:crypto.createHash('sha256').update(a).digest('hex')}));
}

{
const fs=require('node:fs');const f='public/undon-v2/app.js';let a=fs.readFileSync(f,'utf8');const old='<span class="ud2-count-period">공개 사이트 전체 누적 화면 조회 · 검수 포함</span>';if(a.split(old).length!==2)throw Error('V9_COUNT_LABEL_ANCHOR');a=a.replace(old,'<span class="ud2-count-period" title="공개 사이트 전체 누적 화면 조회, 검수 포함"></span>');fs.writeFileSync(f,a);console.log('UNDON_V9_LABEL_PASS');
}
