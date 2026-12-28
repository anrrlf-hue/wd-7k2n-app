'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),cp=require('node:child_process');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
function addCrawlableCardLinks(){
 const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),ts=require('typescript');
 const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
 const file='src/components/undon-celebrity-hall.tsx';
 const before=fs.readFileSync(file,'utf8');
 const manifest=JSON.parse(fs.readFileSync('scripts/undon-share-merged-hashes.json','utf8'));
 assert.equal(hash(before),manifest[file],'latest verified share and saved-person overlay must be preserved');
 const tree=ts.createSourceFile(file,before,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
 assert.equal(tree.parseDiagnostics.length,0);
 const edits=[];let count=0;
 function visit(n){
  if(ts.isJsxElement(n)&&n.openingElement.tagName.getText(tree)==='button'){
   const attrs=n.openingElement.attributes.properties.filter(ts.isJsxAttribute);
   const cls=attrs.find(a=>a.name.getText(tree)==='className');
   if(cls?.initializer&&ts.isStringLiteral(cls.initializer)&&cls.initializer.text==='celeb-card-main'){
    const click=attrs.filter(a=>a.name.getText(tree)==='onClick');
    assert.equal(click.length,1);
    assert.match(click[0].getText(tree),/^onClick\s*=\s*\{\s*\(\s*\)\s*=>\s*show\(p\)\s*\}$/,'preserve exact existing selection');
    assert.ok(!attrs.some(a=>['href','style','onKeyDown','disabled','type'].includes(a.name.getText(tree))),'unexpected profile button attributes');
    const handler='href={"/celebrities/"+encodeURIComponent(p.id)} onClick={e=>{if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();show(p)}} onKeyDown={e=>{if(e.key===" "&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey){e.preventDefault();show(p)}}} style={{textDecoration:"none"}}';
    for(const tag of [n.openingElement.tagName,n.closingElement.tagName])edits.push([tag.getStart(tree),tag.end,'a']);
    edits.push([click[0].getStart(tree),click[0].end,handler]);
    count++;
   }
  }
  ts.forEachChild(n,visit);
 }
 visit(tree);assert.equal(count,2,'expected existing spotlight and directory card patterns only');
 let changed=before;for(const [start,end,value] of edits.sort((a,b)=>b[0]-a[0]))changed=changed.slice(0,start)+value+changed.slice(end);
 const next=ts.createSourceFile(file,changed,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);assert.equal(next.parseDiagnostics.length,0,'TSX syntax');
 let newCount=0;function verify(n){if(ts.isJsxElement(n)&&n.openingElement.tagName.getText(next)==='a'){const attrs=n.openingElement.attributes.properties.filter(ts.isJsxAttribute);if(attrs.some(a=>a.name.getText(next)==='className'&&a.initializer?.getText(next)==='"celeb-card-main"')){assert.equal(attrs.filter(a=>a.name.getText(next)==='href'&&a.initializer?.getText(next)==='{"/celebrities/"+encodeURIComponent(p.id)}').length,1);newCount++;}}ts.forEachChild(n,verify);}
 verify(next);assert.equal(newCount,2);
 fs.writeFileSync(file,changed);
 manifest[file]=hash(changed); fs.writeFileSync('scripts/undon-share-merged-hashes.json',JSON.stringify(manifest));
 console.log('UNDON_CELEBRITY_CRAWLABLE_CARDS_READY '+JSON.stringify({cardTemplates:count,changed:[file],before:hash(before),after:hash(changed),defaultClick:'show(p)',modifiedClick:'direct public person URL',noSeparateButton:true}));
}
if(require.main===module){
 const prior=cp.execFileSync('curl',['-fsSL','https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/544efbffe0cfea37b53ebfaf98517c763faad5a1/scripts/undon-free-three-install.cjs'],{encoding:'utf8',timeout:120000});
 assert.equal(hash(prior),'47fae5f6d678292c89ae2b47e336a8b0c0ff1306460fa1eed43f16b7db56a5f3');
 cp.execFileSync(process.execPath,['-'],{input:prior,stdio:['pipe','inherit','inherit'],timeout:300000});
 const build='scripts/undon-package-build-20261223.cjs';
 const base=fs.readFileSync(build,'utf8');
 assert.ok(base.includes('undon-search-share-verify-20261227.cjs')&&base.includes('undon-checkout-customer-20261228.cjs')&&base.includes('undon-free-three-update.cjs'),'must keep full prior web/search/checkout chain');
 const dest='scripts/undon-celebrity-crawlable-links-20261228.cjs';assert.ok(!fs.existsSync(dest));
 fs.writeFileSync(dest,"'use strict';\n("+addCrawlableCardLinks.toString()+")();\n");
 const anchor='"'+'+end+';assert.equal(base.split(anchor).length,2,'inject before existing Next build');
 const step="\\ncp.execFileSync(process.execPath,['"+dest+"'],{stdio:'inherit',timeout:60000});\\n";
 fs.writeFileSync(build,base.replace(anchor,()=>step+anchor));
 new (require('node:vm').Script)(fs.readFileSync(build,'utf8'));
 console.log('UNDON_CELEBRITY_CRAWLABLE_LINK_CHAIN_ATTACHED');
}
module.exports=addCrawlableCardLinks;
