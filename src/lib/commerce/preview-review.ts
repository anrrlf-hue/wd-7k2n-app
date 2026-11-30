import {randomUUID} from 'node:crypto';
// Guest review is confined to protected Preview deployments and the single review alias.
// No guest session is ever an account session, an admin, or a real purchaser.
export function reviewMode(req:Request,env:Record<string,string|undefined>=process.env){
 const host=env.VERCEL_URL?.trim().toLowerCase();
 const requestHost=new URL(req.url).hostname.toLowerCase();
 return env.VERCEL_ENV==='preview'&&!!host&&host.endsWith('.vercel.app')&&new URL(req.url).protocol==='https:'&&(requestHost===host||requestHost==='saju-product-preview-anrrlf-6100.vercel.app');
}
export function guestOwner(req:Request){return req.headers.get('cookie')?.match(/(?:^|;\s*)undon_r37_guest=([a-f0-9-]{36})(?:;|$)/)?.[1];}
export function reviewGuest(req:Request){if(!reviewMode(req))return undefined;return guestOwner(req);}
export function newReviewGuest(){return randomUUID();}
export function reviewCookie(owner:string){return 'undon_r37_guest='+owner+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=2592000; Secure';}
export function reviewOrigin(req:Request){return req.headers.get('origin')===new URL(req.url).origin;}
