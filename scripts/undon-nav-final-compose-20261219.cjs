'use strict';
/* Build from the exact previously approved 708-file source snapshot; no other changes. */
const fs=require('node:fs'),cp=require('node:child_process');
const src=[
'https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/ba90d9f0fd952c065dc48f9fd90e781d4ab01f4e/scripts/undon-marketing-compose-20261219.cjs',
'https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/cd5688827b8d042fcadb08b2da9030170fd1e9a8/scripts/undon-unified-nav-20261219.cjs',
'https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/adea70aeb8cbe83919876b90b74c30a62f7f9bd9/scripts/undon-nav-viewport-20261219.cjs',
'https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/a4d1d7e783e90c057734e146826a639673e6b7ac/scripts/undon-r37-final-three-links-20261219.cjs'
];
(async()=>{for(let i=0;i<src.length;i++){
 const r=await fetch(src[i],{signal:AbortSignal.timeout(35000)});
 if(!r.ok)throw Error('PINNED_FETCH_'+i+'_'+r.status);
 const t=await r.text();if(t.length<1200||t.length>15000)throw Error('PINNED_SCRIPT_SIZE_'+i);
 const p='/tmp/undon-nav-'+i+'.cjs';fs.writeFileSync(p,t);
 const x=cp.spawnSync(process.execPath,[p],{stdio:'inherit',timeout:240000});
 if(x.error||x.status!==0)throw Error('UNDON_NAV_STAGE_'+i+'_FAIL_'+x.status);
}
const ck=cp.spawnSync(process.execPath,['--check','public/undon-v2/app.js'],{stdio:'inherit'});
if(ck.status)throw Error('UNDON_NAV_RENDER_JS_SYNTAX');
console.log('UNDON_NAV_WEB_INTEGRATION_READY '+JSON.stringify({frontendVersion:'web-nav-20261219-v1',baseSource:'approved staging snapshot',engineRecalculated:false,memberAndPaymentCodeChanged:false}));
})().catch(e=>{console.error('UNDON_NAV_COMPOSE_ABORT '+String(e.stack||e));process.exitCode=2});
