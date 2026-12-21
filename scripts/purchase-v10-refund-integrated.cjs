'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
const token=process.argv[2];
if(!/^[A-Za-z0-9]+$/.test(token||''))throw Error('APPROVED_BUNDLE_ACCESS_REQUIRED');
const root='https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/';
function get(url,target){cp.execFileSync('curl',['-fsSL',url,'-o',target],{stdio:'inherit'});}
get(root+'0e57cbcd6037d19b0fb2e4e699fea51de2825c78/scripts/purchase-v8.cjs','/tmp/undon-v8.cjs');
cp.execFileSync(process.execPath,['/tmp/undon-v8.cjs',token],{stdio:'inherit'});
const pin='1aa1235b4379e1c093eb511e25729cd4781e65f0';
const files=['src/lib/commerce/refund-preview.ts','src/lib/commerce/refund-entitlement.ts','src/app/api/shop/refund-qa/route.ts','src/app/api/account/refunds/route.ts','src/app/api/admin/refunds/route.ts','src/app/account/refund-navigation.tsx','src/app/account/refunds/page.tsx','src/app/admin/refunds/page.tsx','public/undon-v2/refund-preview.html'];
for(const f of files){if(fs.existsSync(f))throw Error('UNEXPECTED_EXISTING_FILE '+f);fs.mkdirSync(path.dirname(f),{recursive:true});get(root+pin+'/'+f,f);}
const change=(f,fn)=>{const before=fs.readFileSync(f,'utf8'),after=fn(before);if(before===after)throw Error('UNCHANGED '+f);fs.writeFileSync(f,after);};
const once=(s,x,y)=>{if(s.split(x).length!==2)throw Error('REFUND_PATCH_ANCHOR '+x.slice(0,100));return s.replace(x,()=>y);};
const ts=require(require('node:path').join(process.cwd(),'node_modules/typescript'));
function prependFunctionBody(source,name,statement){
 const file=ts.createSourceFile('refund-target.ts',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS);
 const nodes=file.statements.filter(n=>ts.isFunctionDeclaration(n)&&n.name?.text===name&&n.body);
 if(nodes.length!==1)throw Error('REFUND_FUNCTION_NOT_UNIQUE '+name);
 const fn=nodes[0],params=fn.parameters.map(p=>p.name.getText(file));
 if(!params.includes('owner')||!params.includes('id'))throw Error('REFUND_FUNCTION_PARAMETERS '+name);
 const pos=fn.body.getStart(file)+1;return source.slice(0,pos)+statement+source.slice(pos);
}
// Existing admin allowlist stays unchanged. Only links are added.
change('src/app/account/page.tsx',s=>{
 const anchors=['<Manage/>','<Manage />','<AccountPanel/>','<AccountPanel />'];
 const anchor=anchors.find(a=>s.split(a).length===2);
 if(anchor)return "import RefundNavigation from './refund-navigation';\n"+once(s,anchor,anchor+'<RefundNavigation/>');
 const m=s.match(/export default (async )?function ([A-Za-z_$][\w$]*)\s*\(/);
 if(!m)throw Error('ACCOUNT_NAV_PAGE_EXPORT_SHAPE');
 const name=m[2],renamed=once(s,m[0],(m[1]||'')+'function '+name+'(');
 return "import type {ComponentProps as RefundComponentProps} from 'react';\nimport RefundNavigation from './refund-navigation';\n"+renamed+"\nexport default async function RefundAccountPage(props: RefundComponentProps<typeof "+name+">){return <><"+name+" {...props}/><RefundNavigation/></>;}\n";
});
change('src/app/admin/overview/page.tsx',s=>once(s,' <div className={styles.toolbar}>',' <nav aria-label="주문·환불 관리"><a href="/admin/refunds">주문·환불 관리 →</a></nav>\n <div className={styles.toolbar}>'));
change('src/app/admin/commerce/page.tsx',s=>once(s,'<h2>문의 처리</h2>','<p><a href="/admin/refunds">계정별 주문·환불 관리 →</a></p><h2>문의 처리</h2>'));
// Full account refund restricts this order's reading, with no deletion of grant or original body.
change('src/lib/r37/live-job.ts',s=>{
 s="import {previewRefundRevoked,assertPreviewRefundAccess} from '@/lib/commerce/refund-entitlement';\n"+s;
 const sig='async function unlocked(owner:string,id:string){';
 s=once(s,sig,'async function unlocked(owner:string,id:string){const allowed=await originalRefundAwareUnlocked(owner,id);if(!allowed)return false;return !(await previewRefundRevoked(owner,id));}\nasync function originalRefundAwareUnlocked(owner:string,id:string){');
 s=prependFunctionBody(s,'unlockJob','await assertPreviewRefundAccess(owner,id);');
 s=once(s,"const identity={id,product:j.product,customerName:j.customerName,guestReading:!owner.startsWith('account:')};","const identity={id,product:j.product,customerName:j.customerName,guestReading:!owner.startsWith('account:'),refundRevoked:!approved&&await previewRefundRevoked(owner,id)};");
 return s;
});
change('src/lib/commerce/test-order.ts',s=>"import {assertPreviewRefundAccess} from './refund-entitlement';\n"+prependFunctionBody(s,'testOrder','await assertPreviewRefundAccess(owner,id);'));
// Keep the currently approved V8 book artwork/reviews/funnel; only account access and refund state UI.
change('public/undon-v2/app.js',s=>{
 const old="+'</a></p><div class=\"ud2-shelf-list\">'+summaries";
 const next="+'</a></p>'+((protectedReviewHost||webReview)&&!window.undonAccount?.signedIn?'<p><a class=\"ud2-btn secondary\" href=\"/undon-v2/refund-preview.html?view=qa\">주문·환불 기능 검수 →</a></p>':window.undonAccount?.signedIn?'<p><a class=\"ud2-btn secondary\" href=\"/account/refunds\">주문·환불 내역 →</a></p>':'')+'<div class=\"ud2-shelf-list\">'+summaries";
 s=once(s,old,next);
 s=once(s,"function shelfReadingStatus(r,p){","function shelfReadingStatus(r,p){\n if(r.refundRevoked)return '환불 완료 · 첫 이야기 열람';");
 const read="let snap=await jsonFetch('/api/shop/live?id='+encodeURIComponent(record.access.jobId));";
 const notice="\n if(snap.refundRevoked&&activeRecord?.report.id===record.report.id){stopPaidWait();paidLive=null;paidRecovery=null;activeRecord=saveRecord({...record,unlocked:false,refundRevoked:true,access:{...record.access,grant:undefined}});activeReport=safePreview(activeRecord.report);full=false;screen.name='free';history.replaceState({},'',flowHref('free',activeRecord));err='전액 환불된 본편입니다. 첫 이야기는 다시 읽을 수 있습니다.';render();return;}";
 s=once(s,read,read+notice);
 if(!s.includes('현재까지 운명이 열린 순간')||!s.includes('공개 사이트 전체 누적 화면 조회 · 검수 포함'))throw Error('APPROVED_COUNT_LABEL_CHANGED');
 const m=s.match(/const suppliedReadingReviews=(\[.*?\]);\n/);
 if(!m||JSON.parse(m[1]).length!==28)throw Error('REVIEW_COUNT_CHANGED');
 return s;
});
cp.execFileSync(process.execPath,['--check','public/undon-v2/app.js'],{stdio:'inherit'});
const html=fs.readFileSync('public/undon-v2/refund-preview.html','utf8');const inline=html.match(/<script>([\s\S]*?)<\/script>/);
if(!inline)throw Error('REFUND_PAGE_SCRIPT');new Function(inline[1]);
const story='src/lib/r37/c36-engine/v11-final/products/c36-signature-stories.json';
const digest=crypto.createHash('sha256').update(fs.readFileSync(story)).digest('hex');
if(digest!=='1a13748bd9ead3fda2425c23acb26a704123d8fdc660cd844bb6c1a1fe51a3bd')throw Error('C36_STORIES_CHANGED');
console.log('UNDON_REFUND_INTEGRATION_READY '+JSON.stringify({reviews:28,stories:26,pgConnected:false,accountLinks:true,adminLinks:true,entitlementGate:true,protectedPreviewOnly:true}));
