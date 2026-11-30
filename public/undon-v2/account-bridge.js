// Account transport only. Never generates or edits a manuscript.
(function(){
 const STORE='undon-r37-readings',DRAFT='undon-v2-drafts',POS='undon-v2-positions';
 let account=null,timer;
 const read=(storage,key,fallback)=>{try{return JSON.parse(storage.getItem(key))??fallback;}catch{return fallback;}};
 async function api(url,body){const r=await fetch(url,{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(8000),...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});if(r.status===204)return {};const x=await r.json();if(!r.ok)throw Error(x.error);return x;}
 window.undonAccount={
  async ready(){
   try{account=await api('/api/account');}catch{return null;}
   const previous=localStorage.getItem('undon-account-owner');
   if(previous&&previous!==account.accountId){localStorage.removeItem(STORE);localStorage.removeItem(POS);sessionStorage.removeItem(DRAFT);localStorage.removeItem('undon-v18-active-v1');for(const k of Object.keys(localStorage))if(k.startsWith('undon-live-'))localStorage.removeItem(k);}
   localStorage.setItem('undon-account-owner',account.accountId);
   const drafts=read(sessionStorage,DRAFT,{}),positions=read(localStorage,POS,{});
   for(const s of account.saved||[]){if(s.kind==='draft'&&!drafts[s.item_id])drafts[s.item_id]=s.value;if(s.kind==='position'&&!positions[s.item_id])positions[s.item_id]={paragraph:s.value};}
   sessionStorage.setItem(DRAFT,JSON.stringify(drafts));localStorage.setItem(POS,JSON.stringify(positions));
   return account;
  },
  track(event,product){const u=new URL(location.href),medium=u.searchParams.get('utm_medium');const channel=medium==='cpc'||medium==='paid'?'ad':medium==='social'?'sns':medium==='organic'?'search':'direct';void api('/api/shop/events',{event,product,channel}).catch(()=>{});},
  saveDraft(id,value){if(!account)return;clearTimeout(timer);timer=setTimeout(()=>api('/api/account',{action:'draft',id,value}).catch(()=>{}),700);},
  savePosition(id,value){if(account)void api('/api/account',{action:'position',id,value}).catch(()=>{});},
  get profiles(){return account?.profiles||[];},
  async consent(){
   // Guest QA is not a registered customer's acceptance of commercial terms.
   // The server decides this mode; the client never manufactures an account.
   const v=await api('/api/shop/visitor');
   if(v.previewReview===true&&v.accountAuthenticated===false)return true;
   const a=await api('/api/account');return !!a.consent;
  },
 };
})();
