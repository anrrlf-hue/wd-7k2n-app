'use strict';
const fs=require('node:fs'), cp=require('node:child_process'), assert=require('node:assert/strict'), crypto=require('node:crypto'), ts=require('typescript');
const prior=cp.execFileSync('curl',['-fsSL','https://raw.githubusercontent.com/anrrlf-hue/wd-7k2n-app/cde154964f419eeb9b9d2de9fee0415a5f13cc99/scripts/naver-site-verification-20261226.cjs'],{encoding:'utf8',timeout:120000});
cp.execFileSync(process.execPath,['-'],{input:prior,stdio:['pipe','inherit','inherit'],timeout:240000});
const pageFile='src/app/explore/[section]/page.tsx', sitemapFile='src/app/sitemap.ts';
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
const manifest=[
 ['year','2027년 신년운세 무료 첫 이야기','2027년의 인연, 재물과 일, 한 해를 돌아볼 개인 맞춤 신년운세. 운·돈의 첫 이야기를 먼저 읽어보세요.'],
 ['life','평생사주 풀이','태어난 때를 바탕으로 삶의 흐름, 타고난 성향과 인연, 일과 재물에 관한 평생사주 이야기를 만나보세요.'],
 ['wealth','재물운·금전운 사주','나의 재물운과 돈을 대하는 성향, 일과 기회에 관한 사주 이야기를 만나보세요.'],
 ['love','연애운 사주 풀이','새로운 인연과 사랑, 관계의 흐름이 궁금하다면 나의 연애운 이야기를 만나보세요.'],
 ['compatibility','연인 궁합 사주','두 사람의 생년월일을 바탕으로 서로의 성향과 인연, 연애 관계의 궁합을 살펴보세요.'],
 ['reunion','이별·재회운 사주','지난 인연과 관계의 흐름이 궁금할 때 이별과 재회에 관한 개인 맞춤 사주 이야기를 만나보세요.'],
 ['marriage','결혼운 사주 풀이','나의 인연, 사랑과 결혼에 관한 사주 이야기를 읽어보세요.'],
 ['spouse','부부 궁합 사주','두 사람의 성향과 관계의 이야기를 함께 살펴보는 부부 궁합 풀이입니다.'],
 ['job','취업·이직운 사주','취업과 이직, 직업적 성향과 일의 흐름에 관한 사주 이야기를 만나보세요.'],
 ['business','사업·창업운 사주','사업과 창업, 일의 기회와 나의 성향에 관한 사주 이야기를 만나보세요.'],
 ['tarot','타로 3장 고민 풀이','지금 마음에 걸리는 질문을 떠올리고 타로 카드 세 장으로 이야기를 만나보세요.']
];
const paths=manifest.map(([id])=>'https://undonsaju.com/explore/detail?item='+id).concat(['https://undonsaju.com/explore/all','https://undonsaju.com/prices']);
for(const file of [pageFile,sitemapFile]) assert.ok(fs.existsSync(file),'missing SEO source '+file);
const page=fs.readFileSync(pageFile,'utf8'), sitemap=fs.readFileSync(sitemapFile,'utf8');
const parse=(file,src)=>ts.createSourceFile(file,src,ts.ScriptTarget.Latest,true,file.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
const ps=parse(pageFile,page), ss=parse(sitemapFile,sitemap);
const hasMod=(n,k)=>!!n.modifiers?.some(m=>m.kind===k);
const pageExports=ps.statements.filter(n=>hasMod(n,ts.SyntaxKind.ExportKeyword)).map(n=>n.name?.getText(ps)|| (ts.isVariableStatement(n)?n.declarationList.declarations.map(x=>x.name.getText(ps)).join(',') : ts.SyntaxKind[n.kind]));
const siteExports=ss.statements.filter(n=>hasMod(n,ts.SyntaxKind.ExportKeyword)).map(n=>n.name?.getText(ss)||ts.SyntaxKind[n.kind]);
console.log('UNDON_SEO_SOURCE_SHAPE '+JSON.stringify({pageHash:digest(page),sitemapHash:digest(sitemap),pageExports,siteExports,pageUsesClient:ps.statements.some(n=>ts.isExpressionStatement(n)&&ts.isStringLiteral(n.expression)&&n.expression.text==='use client')}));
assert.ok(!ps.statements.some(n=>ts.isExpressionStatement(n)&&ts.isStringLiteral(n.expression)&&n.expression.text==='use client'),'SEO metadata requires server route');
assert.equal(digest(page),'8244cdc6c43c61f4f2cf702a7c13c1e0ac20667f2041148d4101e1c85a858e54','page baseline changed'); assert.equal(digest(sitemap),'0c5baf6bed3af919cce645fc10f0b19846c658d336afcb8aec67c517f4c21a05','sitemap baseline changed');
const metadataNodes=ps.statements.filter(n=>hasMod(n,ts.SyntaxKind.ExportKeyword)&&((ts.isFunctionDeclaration(n)&&n.name?.getText(ps)==='generateMetadata')||(ts.isVariableStatement(n)&&n.declarationList.declarations.some(d=>d.name.getText(ps)==='generateMetadata'))));
assert.equal(metadataNodes.length,1,'expected existing generateMetadata');
const mn=metadataNodes[0], nm=ts.isFunctionDeclaration(mn)?mn.name:mn.declarationList.declarations.find(d=>d.name.getText(ps)==='generateMetadata').name;
assert.ok(nm); assert.ok(!ts.isVariableStatement(mn)||mn.declarationList.declarations.length===1,'do not change other exports');
const me=mn.modifiers.find(m=>m.kind===ts.SyntaxKind.ExportKeyword);
const pageWithOriginal=page.slice(0,nm.getStart(ps))+'undonExistingGenerateMetadata'+page.slice(nm.end);
const originalPage=pageWithOriginal.slice(0,me.getStart(ps))+pageWithOriginal.slice(me.end);
const defaults=ss.statements.filter(n=>ts.isFunctionDeclaration(n)&&hasMod(n,ts.SyntaxKind.ExportKeyword)&&hasMod(n,ts.SyntaxKind.DefaultKeyword));
assert.equal(defaults.length,1,'sitemap expected default function');
const sm=defaults[0]; assert.ok(sm.name,'sitemap expected named function');
const modifiers=sm.modifiers;
const exp=modifiers.find(m=>m.kind===ts.SyntaxKind.ExportKeyword), def=modifiers.find(m=>m.kind===ts.SyntaxKind.DefaultKeyword);
assert.ok(exp.getStart(ss)<def.end,'sitemap modifier shape');
const newPage=originalPage+'\n\n// Additive, product-specific metadata for public search only; no customer flow changes.\n'+
'import type { Metadata as UndonSearchMetadata, ResolvingMetadata as UndonResolvingMetadata } from "next";\n'+
'const undonSearchManifest = '+JSON.stringify(Object.fromEntries(manifest.map(([id,title,description])=>[id,{title,description}])))+' as const;\n'+
'export async function generateMetadata(props:{params:Promise<{section:string}>,searchParams:Promise<Record<string,string|string[]|undefined>>},parent:UndonResolvingMetadata):Promise<UndonSearchMetadata> {\n'+
'  const base:UndonSearchMetadata=(await Reflect.apply(undonExistingGenerateMetadata,undefined,[props,parent]))??{}; const {section}=await props.params; const qs=await props.searchParams;\n'+
'  if(section==="home") return {...base,alternates:{...base.alternates,canonical:"https://undonsaju.com/"}};\n'+
'  if(section==="all") { const title="사주·운세·궁합 상품 모아보기 | 운·돈"; const description="평생사주, 2027 신년운세, 연애운, 궁합, 재물운, 직업운과 타로를 운·돈에서 만나보세요."; const url="https://undonsaju.com/explore/all";return {...base,title,description,alternates:{...base.alternates,canonical:url},openGraph:{...base.openGraph,title,description,url,siteName:"운·돈",type:"website"}}; }\n'+
'  if(section!=="detail"||typeof qs?.item!=="string"||!Object.prototype.hasOwnProperty.call(undonSearchManifest,qs.item)) return base;\n'+
'  const id=qs.item as keyof typeof undonSearchManifest; const m=undonSearchManifest[id]; const title=m.title+" | 운·돈"; const description=m.description; const url="https://undonsaju.com/explore/detail?item="+id;\n'+
'  return {...base,title,description,alternates:{...base.alternates,canonical:url},openGraph:{...base.openGraph,title,description,url,siteName:"운·돈",type:"website"}};\n'+
'}\n';
const newSitemap=sitemap.slice(0,exp.getStart(ss))+sitemap.slice(def.end)+'\n\n// Extend, rather than replace, the existing public sitemap.\n'+
'export default async function undonProductSearchSitemap() {\n'+
'  const prior = await '+sm.name.getText(ss)+'(); if(!Array.isArray(prior)) throw new Error("unexpected sitemap");\n'+
'  const seen = new Set(prior.map(x=>x.url)); const urls='+JSON.stringify(paths)+';\n'+
'  return [...prior,...urls.filter(url=>!seen.has(url)).map(url=>({url}))];\n'+
'}\n';
assert.equal(parse(pageFile,newPage).parseDiagnostics.length,0); assert.equal(parse(sitemapFile,newSitemap).parseDiagnostics.length,0);
fs.writeFileSync(pageFile,newPage); fs.writeFileSync(sitemapFile,newSitemap);
assert.equal(fs.readFileSync('public/naver87f12145d94f1d8dce8c9cc5fd777e4c.html','ascii'),'naver-site-verification: naver87f12145d94f1d8dce8c9cc5fd777e4c.html');
console.log('UNDON_PRODUCT_SEO_PATCH_READY '+JSON.stringify({changed:[pageFile,sitemapFile],products:manifest.length,added:paths.length,page:digest(newPage),sitemap:digest(newSitemap),naverVerificationRetained:true}));
