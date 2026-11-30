/** Transport only: neither edits the manuscript nor starts/restarts generation. */
export function liveStream(){
 const encoder=new TextEncoder();let controller:ReadableStreamDefaultController<Uint8Array>,closed=false;
 const stream=new ReadableStream<Uint8Array>({start(c){controller=c;},cancel(){closed=true;}});
 return {stream,send(event:string,data:unknown){if(!closed)try{controller.enqueue(encoder.encode('event: '+event+'\ndata: '+JSON.stringify(data)+'\n\n'));}catch{closed=true;}},close(){if(!closed){closed=true;controller.close();}}};
}
export async function consumeLiveStream(response:Response,receive:(event:string,data:any)=>void){
 if(!response.body)throw Error('LIVE_STREAM_UNAVAILABLE');
 const reader=response.body.getReader(),decoder=new TextDecoder();let buffer='';
 try{for(;;){const {done,value}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});let end:number;
  while((end=buffer.indexOf('\n\n'))>=0){const block=buffer.slice(0,end);buffer=buffer.slice(end+2);const lines=block.split('\n'),event=lines.find(l=>l.startsWith('event:'))?.slice(6).trim()??'message';const data=lines.filter(l=>l.startsWith('data:')).map(l=>l.slice(5).trim()).join('\n');if(data)receive(event,JSON.parse(data));}
 }}finally{reader.releaseLock();}
}
