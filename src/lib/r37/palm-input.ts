import sharp from 'sharp';
import {createHash} from 'node:crypto';
import {palmSchema,type ReadingRequest} from './request';
export type PalmImage={side:'left'|'right';dataUrl:string;sha256:string;width:number;height:number};
export type PreparedPalm={images:PalmImage[];evidence:{dominantHand:'left'|'right'|'both';consentVersion:string;images:Array<Omit<PalmImage,'dataUrl'>>;source:'customer-images';observationStatus:'requires-independent-photo-review'}};
/** No remote URLs, original filenames, EXIF, stored pixels, or invented line observations. */
export async function preparePalm(input:ReadingRequest['palm']):Promise<PreparedPalm>{
 const parsed=palmSchema.safeParse(input);if(!parsed.success)throw Error('PALM_IMAGES_AND_CONSENT_REQUIRED');
 const images:PalmImage[]=[];
 for(const side of ['left','right'] as const){
  const m=/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(parsed.data[side]);
  if(!m)throw Error('INVALID_PALM_IMAGE');
  const bytes=Buffer.from(m[2],'base64');if(bytes.length>1_400_000||bytes.toString('base64')!==m[2])throw Error('INVALID_PALM_IMAGE');
  try{
   const image=sharp(bytes,{limitInputPixels:12_000_000,failOn:'error'}),meta=await image.metadata();
   if(meta.format!==m[1]||!meta.width||!meta.height||Math.min(meta.width,meta.height)<256||(meta.pages??1)>1)throw Error();
   // Blank/dark input fails before a paid call. This does not prove that a hand is visible.
   const stats=await image.stats();if(stats.channels.slice(0,3).every(c=>c.stdev<2)||stats.channels.slice(0,3).every(c=>c.mean<8))throw Error();
   const normalized=await image.rotate().resize({width:1600,height:1600,fit:'inside',withoutEnlargement:true}).jpeg({quality:90}).toBuffer({resolveWithObject:true});
   images.push({side,dataUrl:'data:image/jpeg;base64,'+normalized.data.toString('base64'),sha256:createHash('sha256').update(normalized.data).digest('hex'),width:normalized.info.width,height:normalized.info.height});
  }catch{throw Error('PALM_PHOTO_RETAKE_REQUIRED');}
 }
 if(images[0].sha256===images[1].sha256)throw Error('PALM_DISTINCT_HAND_PHOTOS_REQUIRED');
 return{images,evidence:{dominantHand:parsed.data.dominantHand,consentVersion:parsed.data.consent.version,images:images.map(({dataUrl,...meta})=>meta),source:'customer-images',observationStatus:'requires-independent-photo-review'}};
}
