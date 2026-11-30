export function safeReturnPath(value:unknown,fallback='/explore/my'){
 if(typeof value!=='string'||!value.startsWith('/')||value.startsWith('//')||/[\\\u0000-\u001f]/.test(value))return fallback;
 try{const url=new URL(value,'https://undon.invalid');return url.origin==='https://undon.invalid'?url.pathname+url.search+url.hash:fallback;}catch{return fallback;}
}
