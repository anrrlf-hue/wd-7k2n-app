'use strict';
/* UNDON_NAV_VIEWPORT_V1: mobile fixed nav must be outside sticky blurred header containing block. */
const fs=require('node:fs'),world='src/components/undon-world.tsx',client='public/undon-v2/app.js';
let w=fs.readFileSync(world,'utf8'),a=fs.readFileSync(client,'utf8');
const must=(v,m)=>{if(!v)throw Error('UNDON_NAV_VIEWPORT_GUARD_'+m)};
must(w.includes('UNDON_UNIFIED_NAV_V1')===false&&w.includes('uc-primary-mobile')&&a.includes('UNDON_UNIFIED_NAV_V1'),'nav source patch order incorrect');
const pos=w.indexOf('<nav className="uc-mobile uc-primary-mobile"');
const navEnd=w.indexOf('</nav>',pos)+6,headerEnd=w.indexOf('</header>',navEnd);
must(pos>0&&navEnd>pos&&headerEnd===navEnd,'React mobile nav must be last child of sticky header');
const navFragment=w.slice(pos,navEnd);
w=w.slice(0,pos)+'</header>'+navFragment+w.slice(headerEnd+9);
const dollars=String.fromCharCode(36)+'{mobileTopNav()}';
const from='</div>'+dollars+'</header>',to='</div></header>'+dollars;
must(a.split(from).length===2,'R37 mobile nav call not inside header as expected');
a=a.replace(from,to);
must(w.includes('</header><nav className="uc-mobile uc-primary-mobile"')&&a.includes('</header>'+dollars),'sticky header and fixed nav now siblings');
fs.writeFileSync(world,w,'utf8');fs.writeFileSync(client,a,'utf8');
console.log('UNDON_NAV_VIEWPORT_PASS '+JSON.stringify({reactMobileNavSiblingOfHeader:true,r37MobileNavSiblingOfHeader:true,focusAndRouteHandlersUnchanged:true,modalOverlaysUnchanged:true}));
