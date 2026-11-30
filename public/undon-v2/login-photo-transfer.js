// One-use, tab-bound encrypted transfer across OAuth. Never sent to analytics.
const DB='undon-login-photo-transfer',KEY='undon-login-photo-key',TTL=15*60*1000;
function open(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('pending');r.onerror=()=>reject(r.error);r.onsuccess=()=>resolve(r.result);});}
async function transaction(mode,run){const db=await open();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('pending',mode),store=tx.objectStore('pending');let value;run(store,v=>{value=v;});tx.oncomplete=()=>resolve(value);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}finally{db.close();}}
export async function stageLoginPhotos(draft,step){
 if(!draft?.consent||!draft.photos?.left||!draft.photos?.right)return;
 const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt','decrypt']);
 const id=crypto.randomUUID(),iv=crypto.getRandomValues(new Uint8Array(12));
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify({product:draft.product,photos:draft.photos,consent:true,step})));
 const jwk=await crypto.subtle.exportKey('jwk',key);
 await transaction('readwrite',(s)=>{s.clear();s.put({cipher,iv,expires:Date.now()+TTL},id);});
 sessionStorage.setItem(KEY,JSON.stringify({id,jwk}));
}
export async function takeLoginPhotos(product){
 const raw=sessionStorage.getItem(KEY);if(!raw)return null;
 const {id,jwk}=JSON.parse(raw);const stored=await transaction('readonly',(s,done)=>{const r=s.get(id);r.onsuccess=()=>done(r.result);});
 if(!stored||stored.expires<Date.now()){await clearLoginPhotos();return null;}
 try{const key=await crypto.subtle.importKey('jwk',jwk,{name:'AES-GCM'},false,['decrypt']);
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:stored.iv},key,stored.cipher),value=JSON.parse(new TextDecoder().decode(plain));
  if(value.product!==product)return null;await clearLoginPhotos();return value;
 }catch{await clearLoginPhotos();return null;}
}
export async function clearLoginPhotos(){sessionStorage.removeItem(KEY);await transaction('readwrite',s=>s.clear());}
export async function pruneLoginPhotos(){await transaction('readwrite',s=>{const r=s.openCursor();r.onsuccess=()=>{const c=r.result;if(c){if(c.value.expires<Date.now())c.delete();c.continue();}};});}
