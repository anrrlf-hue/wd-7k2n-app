'use strict';
/* Vercel PREVIEW and production-compatible build step. Pinned, verified source.
   It replays the prior approved 7px/80% UI patch and adds visual book CSS only. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const base='https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/';
const urls={
 previous:base+'d79802f241c292a48fbdf16b436344b06c353c35/scripts/undon-ui-contrast-build-patch.cjs',
 style:base+'d4490c84352b5f82532f27a302327a1ecdfc3495/public/undon-v2/storybook-20261217.css',
 builder:base+'6b66d872c11cef0a73b23b91212d7e57c0f7bd9b/scripts/undon-storybook-build-20261217.cjs'
};
async function read(name,min,max){
 const response=await fetch(urls[name],{signal:AbortSignal.timeout(20000)});
 if(!response.ok)throw Error('PINNED_'+name.toUpperCase()+'_DOWNLOAD_FAILED_'+response.status);
 const text=await response.text();
 if(text.length<min||text.length>max)throw Error('PINNED_'+name.toUpperCase()+'_SIZE_INVALID_'+text.length);
 return text;
}
(async()=>{
 const previous=await read('previous',1000,10000),style=await read('style',10000,24000),builder=await read('builder',800,7000);
 if(!previous.includes('UNDON_CONTRAST_PATCH_VALIDATED')||
    !style.includes('UNDON_STORYBOOK_20261217')||
    !builder.includes('UNDON_STORYBOOK_20261217_PASS'))
  throw Error('PINNED_SOURCE_MARKER_MISSING');
 const p=path.join('/tmp','undon-approved-contrast.cjs'),b=path.join('/tmp','undon-storybook-builder.cjs');
 fs.writeFileSync(p,previous,'utf8');
 fs.writeFileSync('/tmp/undon-storybook-20261217.css',style,'utf8');
 fs.writeFileSync(b,builder,'utf8');
 require(p);
 require(b);
 console.log('UNDON_STORYBOOK_BUILD_READY '+crypto.createHash('sha256').update(style).digest('hex').slice(0,20));
})().catch(e=>{console.error('UNDON_STORYBOOK_BUILD_ABORT '+String(e.message));process.exitCode=2});
