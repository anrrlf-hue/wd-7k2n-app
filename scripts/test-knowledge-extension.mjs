import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {withResources} from '../src/lib/r37/brain/resources.ts';
import sources from '../src/lib/r37/brain/knowledge-sources.json' with {type:'json'};
import {CREATIVE_SYSTEM} from '../src/lib/r37/brain/input.ts';
const c=withResources({tools:[{type:'web_search'},{type:'code_interpreter'},{type:'tool_search'}],execute:async()=>({original:true})});
const inventory=await c.execute('list_undon_resources',{});
assert.equal(inventory.skills.length,6);
assert.equal(inventory.knowledge.length,8);
for(const s of sources)assert.equal(createHash('sha256').update(s.text).digest('hex'),s.sha256,s.id);
for(const query of ['조후 갑목','천을귀인','재물','배우자','대운','타로']){
 const r=await c.execute('search_undon_knowledge',{query});assert.ok(r.matches.length,query);
 for(const m of r.matches){const s=sources.find(s=>s.id===m.id);assert.equal(s.text.slice(m.offset,m.offset+m.text.length),m.text);}
}
for(const s of sources){const r=await c.execute('read_undon_knowledge',{id:s.id,offset:0});assert.equal(r.text,s.text.slice(0,16000));assert.equal(r.url,s.url);}
for(const skill of inventory.skills)assert.ok((await c.execute('read_undon_skill',{id:skill.id,offset:0})).text.length);
for(const query of ['甲木','庚','未']){const result=await c.execute('search_undon_knowledge',{query});const ends=new Map();for(const m of result.matches){assert.ok(m.offset>=(ends.get(m.id)??0),'Overlapping source excerpts');ends.set(m.id,m.offset+m.text.length);}}
await assert.rejects(()=>c.execute('read_undon_skill',{id:'../../secret',offset:0}));
await assert.rejects(()=>c.execute('read_undon_knowledge',{id:'ditian',offset:9999999}));
assert.deepEqual(await c.execute('calculate_saju',{}),{original:true});
assert.ok(CREATIVE_SYSTEM.includes('고객의 팔자와 운을 읽어'));
console.log(JSON.stringify({passed:true,sources:sources.length,skills:inventory.skills.length,checks:'hashes, literal excerpts, Korean aliases, pagination, path isolation, delegation, role'}));
