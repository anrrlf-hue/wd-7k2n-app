'use strict';
const fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const cards={
 'src/components/undon-celebrity-hall.css':'89498cf0cf74804ed8666a1a11f594215726be2a',
 'src/components/undon-celebrity-hall.tsx':'8159421cb5c2ad7c4da21557e78ad995dad75006',
 'src/components/undon-celebrity-story-card.ts':'fc3b39e6a26581b2bde6ab7c680cc54402069370'
};
const verify=()=>{for(const [file,expected] of Object.entries(cards)){const buf=fs.readFileSync(file);const raw=crypto.createHash('sha1').update(buf).digest('hex');const blob=crypto.createHash('sha1').update('blob '+buf.length+'\0').update(buf).digest('hex');assert.ok([raw,blob].includes(expected),'Latest approved card source required: '+file+' raw='+raw+' blob='+blob);}};
verify();
const prior=cp.execFileSync('curl',['-fsSL','https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/6f4ee6cc849e7454040eecc41b354ff3353fe640/scripts/undon-product-seo-install-20261227.cjs'],{encoding:'utf8',timeout:120000});
cp.execFileSync(process.execPath,['-'],{input:prior,stdio:['pipe','inherit','inherit'],timeout:300000});
verify();
console.log('UNDON_SEARCH_AND_SHARE_INSTALL_PASS');

const customer='scripts/undon-customer-convenience-v2-20261226.cjs';
const source=fs.readFileSync(customer,'utf8');
const anchor="const allowed=new Set";
assert.equal(source.split(anchor).length,2,'customer script source shape');
const mergeCustomer=()=>{
 const css='src/components/undon-celebrity-hall.css',tsx='src/components/undon-celebrity-hall.tsx';
 const expectedRaw={};
 const sha1=s=>crypto.createHash('sha1').update(s).digest('hex');
 const matches=(text,uid)=>[sha1(text),sha1(Buffer.concat([Buffer.from('blob '+Buffer.byteLength(text)+'\0'),Buffer.from(text)]))].includes(uid);
 const once=(s,a,b)=>{assert.equal(s.split(a).length,2,'Unique merge anchor: '+a.slice(0,100));return s.replace(a,()=>b)};
 const merged={};
 for(const f of files.filter(x=>x.file===css||x.file===tsx)){
  const raw=fs.readFileSync(f.file,'utf8');
  assert.ok(matches(raw,cards[f.file]),'Current card source must match the newest release: '+f.file);
  let reverse,updated;
  if(f.file===css){
   const m=f.text.match(/\n\n\.celeb-saved-person[^\n]+\n?$/);assert.ok(m,'approved style addition');
   reverse=f.text.slice(0,m.index)+'\n';
   const addition=f.text.slice(reverse.length);
   assert.equal(reverse+addition,f.text);
   updated=raw+addition;
   assert.equal(updated.slice(0,-addition.length),raw);
  } else {
   const lines=f.text.split(/(?<=\n)/);
   const take=k=>{const found=lines.filter(l=>l.includes(k));assert.equal(found.length,1,k);return found[0]};
   const imp=take('import {loadBrowserAccount,type SavedPerson}');
   const state=take('const [profiles,setProfiles]');
   const apply=take('function applyPerson(p?');
   const effect=take('loadBrowserAccount().then');
   const form=' onChangeCapture={()=>{profileEdited.current=true}}';
   const select=f.text.match(/\{profiles\.length>0&&<label className="celeb-saved-person">.*?<\/label>\}/)?.[0];assert.ok(select);
   reverse=f.text;for(const l of [imp,state,apply,effect,form,select])reverse=once(reverse,l,'');
   assert.equal(hash(reverse),f.before,'Exact historical customer patch base reconstructed');
   const add=(s,anchor,addition)=>{assert.equal(s.split(anchor).length,2,'Unique rebase anchor '+anchor);return s.replace(anchor,()=>addition+anchor)};
   updated=raw;
   updated=add(updated,'import "./undon-celebrity-hall.css";',imp);
   updated=add(updated,' const [date,setDate]=useState',state);
   updated=add(updated,' const resultRef=useRef',apply+effect);
   updated=once(updated,'<form onSubmit={calculate}>','<form onSubmit={calculate}'+form+'>'+select);
   let check=updated;for(const l of [imp,state,apply,effect,form,select])check=once(check,l,'');
   assert.equal(check,raw,'Latest card TSX exactly retained except approved saved-person additions');
  }
  assert.equal(hash(reverse),f.before,'Exact previous customer convenience patch source');
  f.before=hash(raw);f.text=updated;merged[f.file]=hash(updated);
 }
 assert.equal(Object.keys(merged).length,2);
 fs.writeFileSync('scripts/undon-share-merged-hashes.json',JSON.stringify(merged));
 console.log('UNDON_SHARE_CUSTOMER_REBASE_PASS '+JSON.stringify(merged));
};
const injected="const cards="+JSON.stringify(cards)+";\n("+mergeCustomer.toString()+")();\n";
fs.writeFileSync(customer,source.replace(anchor,injected+anchor));

const build='scripts/undon-package-build-20261223.cjs';
const verifyScript="'use strict';\nconst fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');\nconst cards="+JSON.stringify(cards)+";\nconst verify="+verify.toString()+";\nconst merged=JSON.parse(fs.readFileSync('scripts/undon-share-merged-hashes.json','utf8')); for(const [file,h] of Object.entries(merged))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),h,'Merged share/customer source retained: '+file); const story='src/components/undon-celebrity-story-card.ts';const b=fs.readFileSync(story);assert.ok([crypto.createHash('sha1').update(b).digest('hex'),crypto.createHash('sha1').update('blob '+b.length+String.fromCharCode(0)).update(b).digest('hex')].includes(cards[story]));\nconst expected={'public/undon-v2/app.js':'a08cdbc8615ff7c4a87da31da254eb5ffbfea7ab9a52371d9426201f95bff020','public/undon-v2/app.css':'889f841e5bf0feb9042c42859afca844d2271c192437e52b202a8475664b75c7'};for(const [file,hash] of Object.entries(expected))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),hash,'Last approved website UI must be retained: '+file);\nconsole.log('UNDON_LATEST_SHARE_AND_PRIOR_WEB_VERIFIED');\n";
fs.writeFileSync('scripts/undon-search-share-verify-20261227.cjs',verifyScript);
fs.appendFileSync(build,"\nrequire('node:child_process').execFileSync(process.execPath,['scripts/undon-search-share-verify-20261227.cjs'],{stdio:'inherit',timeout:60000});\n");
