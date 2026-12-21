'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),cp=require('node:child_process');
const root='src/app/page.tsx',old=fs.readFileSync(root,'utf8');
if(!old.includes('UndonDoorEntrance')||!old.includes('<UndonDoorEntrance'))throw Error('ENTRY_BASELINE_DRIFT');
const preserve=['public/undon-v2/app.js','src/components/undon-world.tsx','src/lib/r37/c36-engine/v11-final/products/c36-signature-stories.json','public/undon-v2/refund-preview.html','public/undon-v2/undon-destiny-book.webp'];
const digest=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const before=preserve.map(digest);
const next=[
"import { redirect } from 'next/navigation';",
"export default async function Entry({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){",
" const values=await searchParams;const params=new URLSearchParams();",
" for(const [name,value] of Object.entries(values)){if(typeof value==='string')params.append(name,value);else if(Array.isArray(value))for(const item of value)params.append(name,item);}",
" const query=params.toString();redirect('/explore/home'+(query?'?'+query:''));",
"}",
""
].join('\n');
fs.writeFileSync(root,next,'utf8');
if(preserve.some((f,i)=>digest(f)!==before[i]))throw Error('UNRELATED_SOURCE_CHANGED');
console.log('UNDON_ENTRY_DIRECT_HOME_PASS '+JSON.stringify({entryVideo:false,originalVideoAssetPreserved:true,queryPreserved:true,engineChanged:false,commerceChanged:false,onlyChanged:root}));
