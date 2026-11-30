import assert from 'node:assert/strict';
import {liveStream,consumeLiveStream} from '../src/lib/r37/live-stream.ts';
import {followLive} from '../src/lib/r37/live-client.ts';
const channel=liveStream(),events=[];
const consuming=consumeLiveStream(new Response(channel.stream),(e,d)=>events.push({e,d}));
channel.send('accepted',{id:'job'});channel.send('snapshot',{text:'첫 문장입니다. AI 사업도 이야기합니다.'});
await new Promise(r=>setTimeout(r,0));assert.equal(events.length,2); // visible before final save/close
channel.close();await consuming;
const cancelled=liveStream();await cancelled.stream.cancel();assert.doesNotThrow(()=>cancelled.send('snapshot',{text:'계속 생성'}));cancelled.close();
const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
let posts=0,gets=0;const seen=[];
globalThis.fetch=async(url,init)=>{if(init?.method==='POST'){posts++;assert.equal(init.headers.Accept,'text/event-stream');return new Response('event: accepted\ndata: {"id":"durable"}\n\nevent: snapshot\ndata: {"id":"durable","state":"running","text":"풀이 본문입니다.","metrics":{},"unlocked":false}\n\n',{headers:{'content-type':'text/event-stream'}});}gets++;return Response.json({id:'durable',state:'complete',text:'풀이 본문입니다.',receipt:{saved:true}});};
assert.deepEqual(await followLive('case',{product:'life'},s=>seen.push(s)),{saved:true});
assert.equal(posts,1);assert.equal(gets,1);assert(seen.some(s=>s.text==='풀이 본문입니다.'));
await followLive('case',null,()=>{});assert.equal(posts,1); // reconnect never regenerates
console.log(JSON.stringify({incrementalBeforeClose:true,disconnectSafe:true,durableReconnect:true,apiCalls:0}));
