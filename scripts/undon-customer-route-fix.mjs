import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const appPath=new URL('../public/undon-v2/app.js',import.meta.url);
let app=await fs.readFile(appPath,'utf8');
function edit(from,to){assert(app.includes(from),'missing route anchor '+from.slice(0,70));app=app.split(from).join(to)}
// Preserve the old mock's fallback path; real browser navigation now retains the destination.
edit("window.location.assign('/');return;","window.location.assign(url==='/'?'/explore/home':url);return;");
edit("all|classic|career|tarot|palm|popular|scenario|home","all|classic|career|tarot|palm|popular|scenario|home|love|loveHub|money|tarotHub|special|choose");
edit('class="ud2-brand" href="/"','class="ud2-brand" href="/explore/home"');
edit("link('/','홈',","link('/explore/home','홈',");
edit("['/','⌂','홈','home']","['/explore/home','⌂','홈','home']");
edit("link('/explore/counsel','고민 상담',","link('/explore/popular','인기차트','')+link('/explore/counsel','고민 상담',");
edit("['/explore/counsel','✧','고민 상담','counsel']","['/explore/popular','♛','인기차트','popular'],['/explore/counsel','✧','고민 상담','counsel']");
assert(!/\bp\.range\b/.test(app),'customer word count still rendered');
app=app.replace(/('[\d,]+~[\d,]+자')/g,"''");
edit("=>({name,hall,who,range,hook,description,features,questions,...extra})","=>({name,hall,who,hook,description,features,questions,...extra})");
assert(!/권장 전체 원고|권장 글자 ?수|[\d,]+~[\d,]+자/.test(app),'word count still present in customer JS');
await fs.writeFile(appPath,app);
const world=await fs.readFile(new URL('../src/components/undon-world.tsx',import.meta.url),'utf8');
const entry=await fs.readFile(new URL('../src/components/undon-entrance.tsx',import.meta.url),'utf8');
const route=await fs.readFile(new URL('../src/app/explore/[section]/page.tsx',import.meta.url),'utf8');
assert(!/seorin\.webp|uc-entry|UndonEntrance|서린/.test(world),'guide leaked into home');
assert(entry.includes('data-entry-route')&&entry.includes('window.location.assign(to)')&&entry.includes('go("/explore/home")'),'entrance navigation missing');
assert(world.includes('id="uc-chart"')&&world.includes('인기차트')&&world.includes('data-chart-item')&&world.includes('chart&&')&&world.includes('href="/explore/popular"'),'chart route missing');
assert(route.includes('popular:"popular"')&&route.includes('home:"home"'),'home/ chart route wrong');
assert(app.includes("window.location.assign(url==='/'?'/explore/home':url)")&&app.includes("link('/explore/popular','인기차트'"),'legacy navigation wrong');
// Record any separate archived UI count references without changing the engine.
const ui=new URL('../src/components/',import.meta.url);
for(const name of await fs.readdir(ui)){if(!name.endsWith('.tsx'))continue;const t=await fs.readFile(new URL(name,ui),'utf8');const found=t.split('\n').map((s,i)=>({s,i})).filter(v=>/권장.{0,35}(글자|분량|원고)|글자 ?수|[\d,]+~[\d,]+자/.test(v.s));if(found.length)console.log('UNDON_ARCHIVED_UI_WORDCOUNT',name,found.slice(0,5).map(x=>x.i+1+':'+x.s.trim().slice(0,180)).join(' | '));}
console.log('UNDON_CUSTOMER_ROUTE_CONTRACT_PASS entry separated, home has no guide, popular independent, legacy destinations preserved, word-count data removed');
