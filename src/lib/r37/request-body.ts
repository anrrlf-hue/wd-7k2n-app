/** Bound bytes before parsing, including when Content-Length is absent or false. */
export async function readBody(req:Request,maxBytes:number){
 if(Number(req.headers.get('content-length')??0)>maxBytes)throw Error('REQUEST_TOO_LARGE');
 const reader=req.body?.getReader();if(!reader)return '';
 const chunks:Uint8Array[]=[];let total=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>maxBytes){await reader.cancel();throw Error('REQUEST_TOO_LARGE');}chunks.push(value);}}
 finally{reader.releaseLock();}
 return Buffer.concat(chunks).toString('utf8');
}
