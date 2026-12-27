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
const build='scripts/undon-package-build-20261223.cjs';
const verifyScript="'use strict';\nconst fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');\nconst cards="+JSON.stringify(cards)+";\nconst verify="+verify.toString()+";\nverify();\nconst expected={'public/undon-v2/app.js':'a08cdbc8615ff7c4a87da31da254eb5ffbfea7ab9a52371d9426201f95bff020','public/undon-v2/app.css':'889f841e5bf0feb9042c42859afca844d2271c192437e52b202a8475664b75c7'};for(const [file,hash] of Object.entries(expected))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),hash,'Last approved website UI must be retained: '+file);\nconsole.log('UNDON_LATEST_SHARE_AND_PRIOR_WEB_VERIFIED');\n";
fs.writeFileSync('scripts/undon-search-share-verify-20261227.cjs',verifyScript);
fs.appendFileSync(build,"\nrequire('node:child_process').execFileSync(process.execPath,['scripts/undon-search-share-verify-20261227.cjs'],{stdio:'inherit',timeout:60000});\n");
