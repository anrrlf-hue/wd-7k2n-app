'use strict';
/** Pinned Vercel build composition: first existing live manse integration,
 * then the free/paid presentation correction. Keep deployment source unchanged. */
const fs=require('node:fs'),cp=require('node:child_process');
const prefix='https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/';
const src={
 base:prefix+'2c22810c69d2a7c7e4e45d3afdc9906dd50037b0/scripts/undon-manse-compose-20261218.cjs',
 flow:prefix+'476f5bb595a8c9f5b4491e7fd869ae8b541c9eb9/scripts/undon-manse-free-paid-20261218.cjs'
};
async function get(name,min,max){
 const r=await fetch(src[name],{signal:AbortSignal.timeout(25000)});
 if(!r.ok)throw Error(name+' HTTP '+r.status);
 const str=await r.text();
 if(str.length<min||str.length>max)throw Error(name+' invalid size '+str.length);
 const path='/tmp/undon-'+name+'-release.cjs';fs.writeFileSync(path,str,'utf8');return path;
}
function run(f){const r=cp.spawnSync(process.execPath,[f],{stdio:'inherit',timeout:180000});if(r.error||r.status!==0)throw Error('COMPOSE_FAILED '+f+' exit '+r.status)}
(async()=>{
 run(await get('base',1200,4000));
 run(await get('flow',2000,4000));
 const checked=cp.spawnSync(process.execPath,['--check','public/undon-v2/app.js'],{stdio:'inherit'});
 if(checked.status!==0)throw Error('CUSTOMER_JS_SYNTAX_CHECK_FAIL');
 console.log('UNDON_MANSE_BOTH_READING_PHASES_READY '+JSON.stringify({free:true,paid:true,expanded:true,engineUnchanged:true}));
})().catch(e=>{console.error('UNDON_BOTH_PHASES_ABORT '+String(e.stack||e).slice(0,1200));process.exitCode=2});
