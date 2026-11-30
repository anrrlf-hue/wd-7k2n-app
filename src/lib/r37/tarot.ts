import {createHmac,randomInt,randomUUID,timingSafeEqual} from 'node:crypto';
import type {ReadingRequest} from './request';
import {sealArtifact,openReport,type Envelope} from './report-access';
import {spreads,type SpreadSize} from './tarot-contract';
const names=['바보','마법사','여사제','여황제','황제','교황','연인','전차','힘','은둔자','운명의 수레바퀴','정의','매달린 사람','죽음','절제','악마','탑','별','달','태양','심판','세계'];
function sign(value:string){const key=process.env.OPENAI_API_KEY;if(!key)throw Error('OPENAI_NOT_CONFIGURED');return createHmac('sha256',key).update('undon-r37-tarot-draw\0'+value).digest('hex');}
export function drawTarot(){const ids=new Set<number>();while(ids.size<3)ids.add(randomInt(22));const drawId=randomUUID(),cards=[...ids].map((id,i)=>({id,reversed:!!randomInt(2),position:String(i+1)}));return{drawId,cards,signature:sign(JSON.stringify({drawId,cards}))};}
type Deck={kind:'tarot-v2';drawId:string;spread:SpreadSize;questionSignature:string;issuedAt:number;cards:{id:number;reversed:boolean}[]};
/** Encrypted deck: the browser sees backs only until its choices reach the reading endpoint. */
export function drawTarotSpread(owner:string,spread:SpreadSize,question:string){
 if(!owner||!spreads[spread]||!question.trim())throw Error('INVALID_TAROT_DRAW');
 const cards=Array.from({length:22},(_,id)=>({id,reversed:!!randomInt(2)}));
 for(let i=cards.length-1;i>0;i--){const j=randomInt(i+1);[cards[i],cards[j]]=[cards[j],cards[i]];}
 const deck:Deck={kind:'tarot-v2',drawId:randomUUID(),spread,questionSignature:sign(question.trim()),issuedAt:Date.now(),cards};
 return{version:2 as const,drawId:deck.drawId,spread,positions:spreads[spread],backs:Array.from({length:22},(_,index)=>index),drawToken:sealArtifact(deck,owner)};
}
export function selectedTarot(draw:NonNullable<ReadingRequest['tarot']>,owner='',question=''){
 if('version' in draw){
  let deck:Deck;try{deck=openReport(draw.drawToken as Envelope,owner) as unknown as Deck;}catch{throw Error('INVALID_TAROT_DRAW');}
  if(deck.kind!=='tarot-v2'||deck.spread!==draw.spread||deck.questionSignature!==sign(question.trim())||Date.now()-deck.issuedAt>86400000||deck.cards.length!==22||new Set(deck.cards.map(c=>c.id)).size!==22||draw.selections.length!==draw.spread||new Set(draw.selections).size!==draw.spread)throw Error('INVALID_TAROT_DRAW');
  return {deck:'Rider–Waite–Smith major arcana, 22 cards',drawId:deck.drawId,spread:draw.spread,cards:draw.selections.map((slot,i)=>{const c=deck.cards[slot];if(!c||!names[c.id])throw Error('INVALID_TAROT_CARD');return{id:c.id,name:names[c.id],orientation:c.reversed?'역방향':'정방향',selectedBack:slot,position:i+1,meaning:spreads[draw.spread][i]};})};
 }
 const expected=sign(JSON.stringify({drawId:draw.drawId,cards:draw.cards}));if(draw.signature.length!==expected.length||!timingSafeEqual(Buffer.from(draw.signature),Buffer.from(expected)))throw Error('INVALID_TAROT_DRAW');const card=draw.cards[draw.selected];if(!card||!names[card.id])throw Error('INVALID_TAROT_CARD');return{deck:'Rider–Waite–Smith major arcana, 22 cards',drawId:draw.drawId,spread:1,cards:[{selectedBack:draw.selected,position:1,meaning:spreads[1][0],id:card.id,name:names[card.id],orientation:card.reversed?'역방향':'정방향'}]};
}
