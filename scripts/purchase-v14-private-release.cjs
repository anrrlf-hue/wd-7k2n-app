'use strict';
/* Protected source read via the existing Preview database's server-side role.
   No credentials in this script, build arguments, or logs. Exact source digests. */
const fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto'),path=require('node:path');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const expected={
 'i.cjs':'fd8a507ae45ef97c6f6c62756bf3e9241a59661d194161fe44ac46abb3d57231',
 'p.cjs':'6f6f2763068817fc1bb0b4bb38790d4b7cf53dc2f8f1016386c949ff4e870fc9',
 'delivery.patch':'2b0662ef5cece54053f5ab61d014b25c2d2573d693fa799b4eae4feb0f3d9ac4',
 'free.patch':'9dc3d8a32e618d646e9cfec3d2f703e041f2bb45489bb37dff49f32cede7a80c',
 'r.cjs':'1f6de967ead2dd3932f4dbee3ec01c79957b3ed606b9add5b224d5991095cd38'
};
const privateDir='/tmp/undon-private-release';
const root='https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/';
const run=(f,args=[])=>cp.execFileSync(process.execPath,[f,...args],{stdio:'inherit',timeout:340000});
async function main(){
 if(process.env.VERCEL_ENV!=='preview')throw Error('PREVIEW_REQUIRED');
 if(!fs.existsSync('public/undon-v2/app.js'))throw Error('APPROVED_708_SOURCE_REQUIRED');
 const host=new URL(process.env.NEXT_PUBLIC_SUPABASE_URL||'https://invalid.invalid');
 if(host.origin!=='https://xuqrvexzoykusyswdroj.supabase.co')throw Error('PREVIEW_DATABASE_REQUIRED');
 const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!key)throw Error('PREVIEW_DATABASE_AUTH_UNAVAILABLE');
 fs.mkdirSync(privateDir,{recursive:true,mode:0o700});
 for(const [name,digest] of Object.entries(expected)){
  const url=new URL('/rest/v1/undon_private_release_inputs',host);
  url.searchParams.set('release_id','eq.c36-v8-approved-20261221');
  url.searchParams.set('file_name','eq.'+name);
  url.searchParams.set('select','part_index,body');
  url.searchParams.set('order','part_index.asc');
  const res=await fetch(url,{headers:{apikey:key,Authorization:'Bearer '+key},signal:AbortSignal.timeout(45000)});
  if(!res.ok)throw Error('PRIVATE_RELEASE_HTTP '+name+' '+res.status);
  const rows=await res.json();
  if(!Array.isArray(rows)||!rows.length||rows.some((r,i)=>r.part_index!==i||typeof r.body!=='string'))throw Error('PRIVATE_RELEASE_PARTS '+name);
  const body=rows.map(r=>r.body).join('');
  if(hash(body)!==digest)throw Error('PRIVATE_RELEASE_DIGEST '+name);
  fs.writeFileSync(path.join(privateDir,name),body,{mode:0o600});
 }
 const r=path.join(privateDir,'r.cjs');
 let s=fs.readFileSync(r,'utf8');
 const x="run('curl',['-fsSL','-b','/tmp/undon-r',root+'/'+name,'-o',target]);",y="run('curl',['-fsSL','-b','/tmp/undon-r',root+'/free.patch','-o',editorialPatch]);";
 if(s.split(x).length!==2||s.split(y).length!==2)throw Error('PRIVATE_RELEASE_RUNNER_ANCHOR');
 s=s.replace(x,"fs.copyFileSync('/tmp/undon-private-release/'+name,target);").replace(y,"fs.copyFileSync('/tmp/undon-private-release/free.patch',editorialPatch);");
 fs.writeFileSync(r,s);
 run(r,['https://saju-603rb4mwi-anrrlf-6100.vercel.app']);
 const stages=[['0ce2d194b820b9c8270aaf0f5e2d6a423461ad6a','purchase-v6.cjs'],['ca9cd853b64113982b3d68f5ee7fd4a9b59cfd3f','purchase-v7.cjs'],['0e57cbcd6037d19b0fb2e4e699fea51de2825c78','purchase-v8.cjs'],['37c9894cf91c3f1352de98df0b76b938437f283e','purchase-v10-refund-integrated.cjs']];
 for(let i=0;i<stages.length;i++){
  const [rev,file]=stages[i],p='/tmp/undon-private-stage-'+i+'.cjs';
  cp.execFileSync('curl',['-fsSL',root+rev+'/scripts/'+file,'-o',p],{stdio:'inherit'});
  let code=fs.readFileSync(p,'utf8');
  if(i<3){const at=code.indexOf('\n{\n');if(at<0)throw Error('PURCHASE_STAGE_ANCHOR');code=code.slice(at);}
  else {const at=code.indexOf("const pin='");if(at<0)throw Error('REFUND_STAGE_ANCHOR');code="'use strict';\nconst fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');\nconst root="+JSON.stringify(root)+";\nfunction get(url,target){cp.execFileSync('curl',['-fsSL',url,'-o',target],{stdio:'inherit'});}\n"+code.slice(at);}
  fs.writeFileSync(p,code);run(p);
 }
 const launch='/tmp/undon-launch-review-v11.cjs';
 cp.execFileSync('curl',['-fsSL',root+'e89b1d18567ddbf8f4dedb2f73514490065484c7/scripts/purchase-v11-launch-review.cjs','-o',launch],{stdio:'inherit'});run(launch);
 const entry='/tmp/undon-v12-direct-home.cjs';
 cp.execFileSync('curl',['-fsSL',root+'be05466c4991702a43cf47a5ea57f293cbcc4688/scripts/purchase-v12-direct-home.cjs','-o',entry],{stdio:'inherit'});run(entry);
 const clock='/tmp/undon-v13-clock.cjs';
 cp.execFileSync('curl',['-fsSL',root+'7474dbb42b0445d98625648f50c51b7db7837429/scripts/purchase-v13-approved-clock.cjs','-o',clock],{stdio:'inherit'});run(clock);
 const member='/tmp/undon-v13-member.cjs';
 cp.execFileSync('curl',['-fsSL',root+'b526788323084493465da81116dda603ec69c5b2/scripts/purchase-v13-member-experience.cjs','-o',member],{stdio:'inherit'});run(member);
 const v14='/tmp/undon-v14-reader.cjs';
 cp.execFileSync('curl',['-fsSL',root+'f057035d6814c18cd52fbb8b28ed2af2f54179ad/scripts/purchase-v14-reader-split.cjs','-o',v14],{stdio:'inherit'});run(v14);
 console.log('UNDON_PRIVATE_V14_RELEASE_READY');
}
main().catch(e=>{console.error('UNDON_PRIVATE_RELEASE_FAILED '+String(e.message));process.exitCode=2});
