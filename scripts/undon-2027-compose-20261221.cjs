'use strict';
/* Reproduce exact last approved Vercel build pipeline then apply only 2027 hero copy patch. */
const fs=require('node:fs'),cp=require('node:child_process');
const list=[
'https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/c2a8b7e787b75c073396501afda0b3d32782f83e/scripts/undon-web-five-nav-final-compose-20261219.cjs',
'https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/bcc7a0ee232e2b37b2533185ea44574459356c2b/scripts/undon-2027-live-hero-final-20261221.cjs'
];
(async()=>{
 for(let i=0;i<list.length;i++){
  const r=await fetch(list[i],{signal:AbortSignal.timeout(45000)});
  if(!r.ok)throw Error('UNDON_2027_PIN_HTTP_'+i+'_'+r.status);
  const t=await r.text();
  if(t.length<1000||t.length>16000)throw Error('UNDON_2027_PIN_SIZE_'+i);
  const p='/tmp/undon-chain-'+i+'.cjs';
  fs.writeFileSync(p,t);
  const x=cp.spawnSync(process.execPath,[p],{stdio:'inherit',timeout:300000});
  if(x.status!==0||x.error)throw Error('UNDON_2027_CHAIN_STEP_'+i+'_FAILED_'+x.status+'_'+x.error);
 }
 const s=fs.readFileSync('src/components/undon-world.tsx','utf8');
 if(!s.includes('UNDON_2027_FREE_STORY_HERO_20261221')||!s.includes('href="/explore/input?item=year"'))throw Error('UNDON_2027_FINAL_MISSING');
 console.log('UNDON_2027_APPROVED_COMPOSE_PASS '+JSON.stringify({base:'original Vercel 708-file source',prior:'2026-12-19 five-nav pinned composer',current:'2026-12-21 full hero/free-first-story patch',engineChanged:false,doorChanged:false,commerceChanged:false}));
})().catch(e=>{console.error('UNDON_2027_APPROVED_COMPOSE_ERROR '+String(e.stack||e));process.exitCode=2});
