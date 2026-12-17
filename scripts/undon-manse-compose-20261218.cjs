'use strict';
/**
 * Vercel staging integration orchestrator.
 * First applies the already approved 13-product visual release exactly once,
 * then adds ONLY the manse display adapter. Fails on all source drift.
 */
const fs=require('node:fs'),cp=require('node:child_process');
const BASE='https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/';
const pins={
 prior:BASE+'502fd5f4522513a734fe2350a0fe686801ea618f/scripts/undon-storybook-run-20261217.cjs',
 manse:BASE+'ebeef09e4bb197014de43c349fde3c57faeeff17/scripts/undon-manse-build-20261218.cjs',
 test:BASE+'dcaca89b97e2e79b7f9a669465e71e328328162a/scripts/test-undon-manse-view.mjs',
};
const exec=(command,args)=>{
 const child=cp.spawnSync(command,args,{cwd:process.cwd(),stdio:'inherit',env:process.env,timeout:180000});
 if(child.error||child.status!==0)throw Error('UNDON_MANSE_STAGE_'+command+'_FAILED_'+(child.status??child.error?.message));
};
async function fetchPinned(url,min,max,dest){
 const r=await fetch(url,{signal:AbortSignal.timeout(25000)});
 if(!r.ok)throw Error('UNDON_MANSE_STAGE_SOURCE_DOWNLOAD_'+r.status);
 const txt=await r.text();
 if(txt.length<min||txt.length>max)throw Error('UNDON_MANSE_STAGE_SOURCE_SIZE_'+txt.length);
 fs.writeFileSync(dest,txt,'utf8');
}
(async()=>{
 await fetchPinned(pins.prior,900,7000,'/tmp/undon-book-existing.cjs');
 exec(process.execPath,['/tmp/undon-book-existing.cjs']);
 await fetchPinned(pins.manse,5000,10000,'/tmp/undon-manse-add.cjs');
 exec(process.execPath,['/tmp/undon-manse-add.cjs']);
 await fetchPinned(pins.test,2000,5000,'/tmp/undon-manse-test.mjs');
 exec(process.execPath,['--import','./scripts/register-test-typescript.mjs','/tmp/undon-manse-test.mjs']);
 console.log('UNDON_MANSE_BUILD_READY existing 13-product storybook retained + manse added');
})().catch(e=>{console.error(String(e.stack||e).slice(0,1300));process.exitCode=2;});
