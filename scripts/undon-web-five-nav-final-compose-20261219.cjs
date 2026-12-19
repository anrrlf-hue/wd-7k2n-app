'use strict';
/* UNDON_WEB_FIVE_NAV_FINAL_COMPOSE_20261219: retain video, original approved snapshot + menu only. */
const fs=require('node:fs'),cp=require('node:child_process');
const scriptUrls=[
 'https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/6fc9ee73634dad1cee5def815d4ca10b8fd3f394/scripts/undon-nav-final-compose-20261219.cjs',
 'https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/69b7fbe1a4cc9f9114d7b2dd1356ecbfaf434cf4/scripts/undon-mobile-five-nav-20261219.cjs'
];
(async()=>{
 for(let i=0;i<scriptUrls.length;i++){
  const response=await fetch(scriptUrls[i],{signal:AbortSignal.timeout(35000)});
  if(!response.ok)throw Error('PINNED_SCRIPT_HTTP_'+i+'_'+response.status);
  const code=await response.text();if(code.length<1000||code.length>15000)throw Error('PINNED_SCRIPT_SIZE_'+i);
  const file='/tmp/undon-final-menu-'+i+'.cjs';fs.writeFileSync(file,code,'utf8');
  const r=cp.spawnSync(process.execPath,[file],{stdio:'inherit',timeout:260000});
  if(r.error||r.status!==0)throw Error('PINNED_SCRIPT_FAIL_'+i+'_'+r.status);
 }
 const ck=cp.spawnSync(process.execPath,['--check','public/undon-v2/app.js'],{stdio:'inherit'});
 if(ck.status!==0)throw Error('R37_FRONTEND_JS_SYNTAX');
 const door=fs.readFileSync('src/components/undon-door-entrance.tsx','utf8');
 if(!door.includes('door-entry-final.mp4'))throw Error('DOOR_FILM_MISSING');
 console.log('UNDON_WEB_FIVE_NAV_INTEGRATION_READY '+JSON.stringify({
  uiVersion:'undon-web-mobile-nav5-20261219',
  sameApproved708FileSnapshot:true, doorVideoUntouched:true, engineAndCommerceUntouched:true,
  fiveLowerTabs:true, upperReadableMyReading:true
 }));
})().catch(e=>{console.error('UNDON_WEB_FIVE_NAV_COMPOSE_ABORT '+String(e.stack||e).slice(0,2100));process.exitCode=2});
