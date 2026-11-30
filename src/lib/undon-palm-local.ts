import type {HandLandmarker} from '@mediapipe/tasks-vision';
type P={x:number;y:number};
type Mark={label:string;color:string;pixels:number};
export type PalmLocalResult={status:'observed'|'retake'|'unavailable';reason:string;image?:string;marks?:Mark[]};
let hand:Promise<HandLandmarker>|null=null;
let model:Promise<{segment:(source:CanvasImageSource)=>Promise<{mask:Uint8Array;width:number;height:number}>}>|null=null;
async function landmarks(){
 if(!hand)hand=import('@mediapipe/tasks-vision').then(async({FilesetResolver,HandLandmarker})=>HandLandmarker.createFromOptions(await FilesetResolver.forVisionTasks('/mediapipe/wasm'),{baseOptions:{modelAssetPath:'/models/hand_landmarker.task'},runningMode:'IMAGE',numHands:1,minHandDetectionConfidence:0.5,minHandPresenceConfidence:0.5})).catch(e=>{hand=null;throw e});
 return hand;
}
async function segmenter(){
 if(!model)model=(async()=>{const ort=await import('onnxruntime-web');const {PalmLineSegmenter}=await import('@/lib/vendor/palm-line-reader/palmLines.js');ort.env.wasm.wasmPaths='/ort/';ort.env.wasm.numThreads=1;return PalmLineSegmenter.create(ort,{modelUrl:'/models/palm_line_student_fp16.onnx',executionProviders:['wasm']});})().catch(e=>{model=null;throw e});
 return model;
}
function crop(source:HTMLCanvasElement,points:P[],left:boolean){
 const wrist=points[0],middle=points[9],v={x:middle.x-wrist.x,y:middle.y-wrist.y},angle=Math.atan2(-v.x,-v.y),cos=Math.cos(angle),sin=Math.sin(angle);
 const cx=points.reduce((s,p)=>s+p.x,0)/points.length,cy=points.reduce((s,p)=>s+p.y,0)/points.length;
 const rotated=points.map(p=>({x:(p.x-cx)*cos-(p.y-cy)*sin,y:(p.x-cx)*sin+(p.y-cy)*cos}));
 const minX=Math.min(...rotated.map(p=>p.x))-100,minY=Math.min(...rotated.map(p=>p.y))-100,maxX=Math.max(...rotated.map(p=>p.x))+100,maxY=Math.max(...rotated.map(p=>p.y))+100;
 const out=document.createElement('canvas');out.width=Math.max(1,Math.round(maxX-minX));out.height=Math.max(1,Math.round(maxY-minY));
 const ctx=out.getContext('2d')!;if(!left){ctx.translate(out.width,0);ctx.scale(-1,1);}ctx.translate(-minX,-minY);ctx.rotate(angle);ctx.translate(-cx,-cy);ctx.drawImage(source,0,0);return out;
}
export async function inspectPalm(dataUrl:string):Promise<PalmLocalResult>{
 try{
  const img=new Image();img.src=dataUrl;await img.decode();const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
  if(Math.min(c.width,c.height)<256)return{status:'retake',reason:'사진 해상도가 너무 낮습니다. 손 전체가 보이는 선명한 사진을 선택해 주세요.'};
  const ctx=c.getContext('2d')!;ctx.drawImage(img,0,0);
  const pix=ctx.getImageData(0,0,c.width,c.height).data;let sum=0,n=0;for(let i=0;i<pix.length;i+=64){sum+=.299*pix[i]+.587*pix[i+1]+.114*pix[i+2];n++;}if(sum/Math.max(1,n)<45)return{status:'retake',reason:'사진이 너무 어둡습니다. 손바닥에 빛이 고르게 비치게 다시 촬영해 주세요.'};
  const handResult=(await landmarks()).detect(c);const pts=handResult.landmarks?.[0];
  if(!pts||pts.length<21)return{status:'retake',reason:'손을 찾지 못했습니다. 손바닥 전체가 정면으로 보이게 다시 촬영해 주세요.'};
  if([0,1,4,5,8,9,12,13,16,17,20].some(i=>pts[i].x<.015||pts[i].x>.985||pts[i].y<.015||pts[i].y>.985))return{status:'retake',reason:'손이 사진 가장자리에서 잘렸습니다. 손가락 끝부터 손목까지 포함해 주세요.'};
  const palm=crop(c,pts.map(p=>({x:p.x*c.width,y:p.y*c.height})),handResult.handedness?.[0]?.[0]?.categoryName==='Left');
  const result=await (await segmenter()).segment(palm);
  if(!result.mask||result.width*result.height!==result.mask.length||result.width<1||result.height<1||result.width>1024||result.height>1024)throw Error('INVALID_MASK');
  const labels=['','감정선','두뇌선','생명선'],colors=['','#ef686d','#64ceec','#8fdb8f'],rgb=[[0,0,0],[239,104,109],[100,206,236],[143,219,143]],counts=[0,0,0,0];
  for(const k of result.mask)if(k>=1&&k<=3)counts[k]++;
  const marks=counts.flatMap((pixels,i)=>i&&pixels>=60?[{label:labels[i],color:colors[i],pixels}]:[]);
  if(!marks.length)return{status:'retake',reason:'손은 확인했지만 모델이 주요 손금선을 충분히 구분하지 못했습니다. 초점을 맞춰 다시 촬영해 주세요.'};
  const mask=document.createElement('canvas');mask.width=result.width;mask.height=result.height;const mctx=mask.getContext('2d')!,rgba=mctx.createImageData(result.width,result.height);
  result.mask.forEach((k,i)=>{if(k>=1&&k<=3&&counts[k]>=60){rgba.data[i*4]=rgb[k][0];rgba.data[i*4+1]=rgb[k][1];rgba.data[i*4+2]=rgb[k][2];rgba.data[i*4+3]=185;}});mctx.putImageData(rgba,0,0);
  const output=document.createElement('canvas');const scale=Math.min(1,720/Math.max(palm.width,palm.height));output.width=Math.max(1,Math.round(palm.width*scale));output.height=Math.max(1,Math.round(palm.height*scale));const o=output.getContext('2d')!;o.drawImage(palm,0,0,output.width,output.height);o.drawImage(mask,0,0,output.width,output.height);
  return{status:'observed',reason:'기기 내 손금선 분할 모델의 실제 후보 위치입니다. GPT 풀이와는 별도이며 관측 정확도 검증 전입니다.',image:output.toDataURL('image/jpeg',.85),marks};
 }catch{return{status:'unavailable',reason:'이 기기에서 손금 위치 분석을 실행하지 못했습니다. 사진 입력은 유지되며 기존 GPT 사진 판독을 이용할 수 있습니다.'};}
}
