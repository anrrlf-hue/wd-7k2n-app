'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const pin='0f6750e991d13efa42c2efd2598dc3bd55ac0844', sha='02f16666c2d20dd652b3ea8784a1ce6751367d7b58d206d933c95f804193cd56';
const base='/tmp/undon-v14-integrated.cjs';
cp.execFileSync('curl',['-fsSL','https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/'+pin+'/scripts/undon-clock-member-v14-release.cjs','-o',base],{stdio:'inherit'});
if(crypto.createHash('sha256').update(fs.readFileSync(base)).digest('hex')!==sha)throw Error('BASE_RELEASE_HASH');
cp.execFileSync(process.execPath,[base],{stdio:'inherit',timeout:400000});
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(path.join(d,x.name)):[path.join(d,x.name)]);
const files=walk('src').filter(f=>/\.(ts|tsx|mjs)$/.test(f));
const keyNames=new Set(), gateFiles=[];
for(const f of files){
 const s=fs.readFileSync(f,'utf8');
 for(const m of s.matchAll(/process\.env\.([A-Z][A-Z0-9_]+)/g))keyNames.add(m[1]);
 if(!/VERCEL_ENV|previewOnly|paymentMode|payapp/i.test(s))continue;
 if(/VERCEL_ENV|previewOnly/.test(s))gateFiles.push(f);
 const selected=/payapp|payment-orders|report-access|commerce\/(session|admin|refund|test-order)|shop\/prices|shop\/live|proxy\.ts|live-job|payment\/result/i.test(f);
 if(!selected)continue;
 const lines=s.split('\n').flatMap((line,i)=>/VERCEL_ENV|process\.env\.|paymentMode|payapp|feedback|assert.*(Payment|Payapp)|function (key|hmac|previewOnly|enabled|paymentMode|paymentConfig)|export (async )?function (GET|POST)/i.test(line)?[[(i+1),line.slice(0,750)]]:[]);
 if(lines.length)console.log('UNDON_ENV_SOURCE '+JSON.stringify({file:f,lines:lines.slice(0,25)}));
}
console.log('UNDON_GATE_FILES '+JSON.stringify(gateFiles));
console.log('UNDON_ENV_NAMES '+JSON.stringify([...keyNames].sort().map(key=>({key,present:!!process.env[key]}))));
console.log('UNDON_PAYMENT_AUDIT_READONLY no provider calls, no data writes, no env values');
