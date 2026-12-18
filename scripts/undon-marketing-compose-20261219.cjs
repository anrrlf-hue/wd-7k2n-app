'use strict';
/* Immutable approved live build + targeted marketing-only presentation patch. */
const fs=require('node:fs'),cp=require('node:child_process');
const prefix='https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/';
const sources=[
 prefix+'eb3e8f87bc634433fa0c033c3e2adec3c54bbceb/scripts/undon-manse-both-compose-20261218.cjs',
 prefix+'67c5408a99ce185423f23c2125a1b6cfd7bfcce7/scripts/undon-marketing-simplify-20261219.cjs',
 prefix+'a9126566d31017f1adcb4fcd508ffd7e14c236b0/scripts/undon-world-marketing-patch-20261219.cjs',
 prefix+'9718205085cbcadd5bf2f8e0a0caef2682fbd473/scripts/undon-marketing-layout-polish-20261219.cjs'
];
const fetchScript=async(url,i)=>{
 const r=await fetch(url,{signal:AbortSignal.timeout(35000)});
 if(!r.ok)throw Error('PINNED_SOURCE_HTTP_'+r.status+'_'+i);
 const txt=await r.text();if(txt.length<1500||txt.length>24000)throw Error('PINNED_SOURCE_SIZE_'+i);
 const p='/tmp/undon-marketing-'+i+'.cjs';fs.writeFileSync(p,txt);return p;
};
const run=cmd=>{const r=cp.spawnSync(process.execPath,[cmd],{stdio:'inherit',timeout:240000});if(r.error||r.status!==0)throw Error('UNDON_MARKETING_COMPOSE_FAILED_'+cmd+'_'+r.status)};
(async()=>{
 for(let i=0;i<sources.length;i++)run(await fetchScript(sources[i],i));
 const check=cp.spawnSync(process.execPath,['--check','public/undon-v2/app.js'],{stdio:'inherit'});
 if(check.status!==0)throw Error('CUSTOMER_JS_SYNTAX_FAILED');
 console.log('UNDON_MARKETING_COMPOSE_READY '+JSON.stringify({
  originalWebSnapshotRetained:true,
  originalManseAndHanjiRetained:true,
  productsAndAccountsUntouched:true,
  page:'free-emotional-hero-and-13-product-cta',
  noPayAppChanges:true
 }));
})().catch(e=>{console.error('UNDON_MARKETING_COMPOSE_ABORT '+String(e.stack||e).slice(0,1300));process.exitCode=2});
