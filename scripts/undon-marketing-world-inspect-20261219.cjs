'use strict';
const fs=require('node:fs');
for(const file of ['src/components/undon-world.tsx','src/components/undon-home-fix.css','src/components/undon-customer-copy.ts','src/app/explore/[section]/page.tsx']){
 if(!fs.existsSync(file)){console.log('INSPECT_MISSING '+file);continue}
 const s=fs.readFileSync(file,'utf8');console.log('INSPECT_FILE '+JSON.stringify({file,len:s.length}));
 if(file.endsWith('undon-world.tsx')){
  const look=['2027년, 새해 복 많이 받으세요!','나와 가장 잘 맞는 연예인은?','운돈 추천','운돈 패키지','팔자는 타고나지만','운명의 비밀을 읽는 네 명의 풀이인','function Card','function Chart','function UndonWorld','export default function UndonWorld','function Package'];
  for(const term of look){const p=s.indexOf(term);console.log('INSPECT_ANCHOR '+JSON.stringify({term,at:p,context:p>=0?s.slice(Math.max(0,p-270),p+550):''}));}
  for(let i=0;i<s.length;i+=7000)console.log('INSPECT_WORLD_CHUNK '+JSON.stringify({start:i,content:s.slice(i,i+7000)}));
 }
 if(file.includes('customer-copy'))console.log('INSPECT_COPY_HEAD '+s.slice(0,500));
 if(file.includes('explore/'))console.log('INSPECT_ROUTE '+s.slice(0,1200));
}
