import {manuscriptCharacters} from './manuscript-size';
import {storyChapters} from './chapter-layout.mjs';
import {livePreview} from './live-preview';
import {createCipheriv,createDecipheriv,createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import type {ProductReport} from './catalog';
export type Envelope={version:1|2;iv:string;tag:string;data:string};
export type AccessReceipt={sealed:Envelope;grant?:string;previewOnly:true;remainingHeadings:string[];bodyDigest:string};
function key(){const secret=process.env.OPENAI_API_KEY;if(!secret)throw Error('OPENAI_NOT_CONFIGURED');return createHmac('sha256',secret).update('undon/report-envelope/2026-11-23').digest();}
const hmac=(value:string)=>createHmac('sha256',key()).update(value).digest('base64url');
export function sealArtifact(report:unknown,owner:string):Envelope{const raw=Buffer.from(JSON.stringify({owner,report}));if(raw.length>64_000_000)throw Error('ARTIFACT_TOO_LARGE');const version=raw.length>200_000?2:1;const bytes=version===2?gzipSync(raw):raw;const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key(),iv);cipher.setAAD(Buffer.from(version===2?owner+':gzip-v2':owner));const data=Buffer.concat([cipher.update(bytes),cipher.final()]).toString('base64url');if(data.length>2_000_000)throw Error('ARTIFACT_TOO_LARGE');return{version,iv:iv.toString('base64url'),tag:cipher.getAuthTag().toString('base64url'),data};}
export const sealReport=(report:ProductReport,owner:string)=>sealArtifact(report,owner);
export function openReport(x:Envelope,owner:string):ProductReport{try{if(![1,2].includes(x.version)||x.data.length>2_000_000)throw Error();const cipher=createDecipheriv('aes-256-gcm',key(),Buffer.from(x.iv,'base64url'));cipher.setAAD(Buffer.from(x.version===2?owner+':gzip-v2':owner));cipher.setAuthTag(Buffer.from(x.tag,'base64url'));const bytes=Buffer.concat([cipher.update(Buffer.from(x.data,'base64url')),cipher.final()]);const data=JSON.parse((x.version===2?gunzipSync(bytes,{maxOutputLength:64_000_000}):bytes).toString('utf8'));if(data.owner!==owner)throw Error();return data.report;}catch{throw Error('READING_ACCESS_DENIED');}}
export const manuscriptDigest=(report:ProductReport)=>hmac(JSON.stringify(report.manuscript));
export function customerReport(report:ProductReport){
 const {brain,conversation,conversationSubject,evidence,generation,performance,...publicFields}=report;
 void brain;void conversation;void conversationSubject;void evidence;void generation;void performance;
 return publicFields;
}
function originalPreviewReceipt(report:ProductReport,owner:string){const full=['today','tomorrow'].includes(report.product),length=report.manuscript.paragraphs.length;
 const boundary=report.manuscript.previewEnd<length?report.manuscript.previewEnd:report.manuscript.headings.find(h=>h.beforeParagraph>0)?.beforeParagraph??Math.max(0,length-1);
 const count=full?length:boundary;
 const live=(report.edition.includes('v17')||(report.edition.includes('v19-book')||(report.edition.includes('v20-flow')||report.edition.startsWith('luna-entertainment-'))))&&!full?livePreview(report.rawManuscript??'',false,(report.edition.includes('v19-book')||(report.edition.includes('v20-flow')||report.edition.startsWith('luna-entertainment-')))?report.product:undefined).split(/\n\s*\n/).filter(Boolean):null;
 return{report:{...report,brain:undefined,conversation:undefined,conversationSubject:undefined,evidence:undefined,analysis:undefined,deepAnalysis:undefined,rawManuscript:undefined,generation:undefined,manuscript:{...report.manuscript,paragraphs:live??report.manuscript.paragraphs.slice(0,count),headings:report.manuscript.headings.filter(h=>h.beforeParagraph<count),previewEnd:live?.length??count}},access:{sealed:sealReport(report,owner),previewOnly:true as const,remainingHeadings:report.manuscript.headings.filter(h=>h.beforeParagraph>=count).map(h=>h.title),bodyDigest:manuscriptDigest(report)}};}
export function testGrant(report:ProductReport,owner:string){if(process.env.VERCEL_ENV!=='preview'&&process.env.NODE_ENV!=='development')throw Error('TEST_UNLOCK_DISABLED');const value=Buffer.from(JSON.stringify({owner,id:report.id,edition:report.edition,digest:manuscriptDigest(report),kind:'preview-test'})).toString('base64url');return value+'.'+hmac(value);}
export function validGrant(grant:string,report:ProductReport,owner:string){try{const [payload,sig]=grant.split('.'),expected=Buffer.from(hmac(payload)),actual=Buffer.from(sig??'');if(expected.length!==actual.length||!timingSafeEqual(expected,actual))return false;const p=JSON.parse(Buffer.from(payload,'base64url').toString('utf8'));return p.owner===owner&&p.id===report.id&&p.edition===report.edition&&p.digest===manuscriptDigest(report)&&p.kind==='preview-test';}catch{return false;}}

export const ownerJobKey=(owner:string,key:string)=>hmac('job:'+owner+':'+key);
export function openArtifact<T>(x:Envelope,owner:string):T{return openReport(x,owner) as unknown as T;}

export function previewReceipt(report:ProductReport,owner:string){const receipt=originalPreviewReceipt(report,owner);const all=report.manuscript.paragraphs,revealed=receipt.report.manuscript.paragraphs;const chapters=storyChapters(report.manuscript,report.product) as {start:number;end:number;title:string}[];let complete=0;for(let i=0;i<revealed.length&&i<all.length;i++){if(revealed[i].trim()!==all[i].trim())break;complete++;}const free=chapters.filter(c=>c.end<=complete).length;const remaining=chapters.filter(c=>c.end>complete).map(c=>c.title);return {...receipt,access:{...receipt.access,remainingHeadings:remaining,book:{characters:manuscriptCharacters(report.rawManuscript??report.manuscript.paragraphs.join('\n\n')),total:chapters.length,free,started:chapters.filter(c=>c.start<revealed.length).length,remaining:remaining.length}}};}
