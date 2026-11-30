'use client';
import {consumeLiveStream} from './live-stream';
export type LiveSnapshot={id:string;state:string;text:string;unlocked:boolean;error?:string;metrics:Record<string,number>;receipt?:unknown};
const jobs=new Map<string,Promise<unknown>>();
const connections=new Map<string,AbortController>();
export async function followLive(key:string,input:unknown,onSnapshot:(s:LiveSnapshot)=>void){
 // One browser request; refresh uses the durable server id, never regenerates.
 const storageKey='undon-live-'+key;let id=localStorage.getItem(storageKey);
 if(!id){if(!input)throw Error('LIVE_RECONNECT_REQUIRED');let start=jobs.get(key);if(!start){start=(async()=>{
  const controller=new AbortController();
  const r=await fetch('/api/shop/live',{method:'POST',headers:{'Content-Type':'application/json','Accept':'text/event-stream'},body:JSON.stringify(input),signal:controller.signal});
  if(!r.ok)throw Error((await r.json()).error);
  let accepted:string|undefined,receipt:unknown;
  if(r.headers.get('content-type')?.includes('text/event-stream')){
   try{await consumeLiveStream(r,(event,d)=>{if(event==='accepted'){accepted=d.id;connections.set(d.id,controller);localStorage.setItem(storageKey,d.id);}if(event==='snapshot'){onSnapshot(d);if(d.receipt)receipt=d.receipt;}});}catch(e){if(!accepted)throw e;}finally{if(accepted)connections.delete(accepted);}
  }else{const d=await r.json();accepted=d.id;localStorage.setItem(storageKey,d.id);}
  if(!accepted)throw Error('LIVE_RECONNECT_REQUIRED');return{id:accepted,receipt};
 })().finally(()=>jobs.delete(key));jobs.set(key,start);}const d=await start as {id:string;receipt?:unknown};id=d.id;if(d.receipt)return d.receipt;}
 for(;;){
  const r=await fetch('/api/shop/live?id='+encodeURIComponent(id!),{cache:'no-store'});if(!r.ok)throw Error('LIVE_RECONNECT_REQUIRED');const d:LiveSnapshot=await r.json();onSnapshot(d);
  if(d.receipt)return d.receipt;
  if(d.state==='failed')throw Error(d.error??'GENERATION_INTERRUPTED');
  await new Promise(resolve=>setTimeout(resolve,750));
 }
}
export async function unlockLive(id:string){const r=await fetch('/api/shop/live',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'test-unlock',id})});const d=await r.json();if(!r.ok)throw Error(d.error);connections.get(id)?.abort();return d as LiveSnapshot;}
