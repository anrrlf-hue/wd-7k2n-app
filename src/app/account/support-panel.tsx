'use client';
import {useEffect,useState} from 'react';
const categories={reading:'풀이 이용',profile:'회원정보',payment:'결제·환불',other:'기타'} as const;
type Category=keyof typeof categories;
type Ticket={id:string;category:Category;subject:string;message:string;state:string;created_at:string;replies:{id:string;reply:string;created_at:string}[]};
const date=(value:string)=>new Date(value).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'});
export default function SupportPanel({admin=false}:{admin?:boolean}){
 const [tickets,setTickets]=useState<Ticket[]>([]),[category,setCategory]=useState<Category|null>(null),[subject,setSubject]=useState(''),[message,setMessage]=useState(''),[phase,setPhase]=useState('loading'),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false),[drafts,setDrafts]=useState<Record<string,string>>({});
 const endpoint=admin?'/api/admin/support':'/api/account/support';
 async function load(){setPhase('loading');try{const r=await fetch(endpoint,{cache:'no-store',credentials:'same-origin'});if(!r.ok)throw Error();const x=await r.json();setTickets(Array.isArray(x.tickets)?x.tickets:[]);setPhase('ready');}catch{setPhase('error');}}
 useEffect(()=>{void load();},[endpoint]);
 async function submit(body:unknown){const r=await fetch(endpoint,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});if(!r.ok)throw Error();return r.json();}
 return <div className="uc-member-support">
 {!admin&&<form onSubmit={async e=>{e.preventDefault();if(busy||!category){if(!category)setNotice('문의 유형을 선택해 주세요.');return;}setBusy(true);setNotice('');try{const x=await submit({category,subject,message});setTickets(old=>[x.ticket,...old.filter(t=>t.id!==x.ticket.id)]);setCategory(null);setSubject('');setMessage('');setNotice('문의가 접수됐습니다. 아래 내 문의에서 답변을 확인하세요.');await load();}catch{setNotice('문의를 접수하지 못했습니다. 입력 내용은 유지됩니다. 다시 시도해 주세요.');}finally{setBusy(false);}}}>
 <fieldset><legend>무엇이 궁금하신가요?</legend><div className="uc-support-categories">{(Object.entries(categories) as [Category,string][]).map(([key,label])=><button key={key} type="button" aria-pressed={category===key} onClick={()=>setCategory(key)}>{label}</button>)}</div></fieldset>
 <label>문의 제목<input required maxLength={120} value={subject} onChange={e=>setSubject(e.target.value)}/></label>
 <label>문의 내용<textarea required maxLength={4000} rows={5} value={message} onChange={e=>setMessage(e.target.value)} placeholder="어떤 화면에서 어떤 문제가 있었는지 알려주세요."/></label>
 <p>답변 받을 곳: <strong>내 문의</strong> (현재 로그인한 계정에서 확인)</p><p><small>문의 처리에 필요한 내용만 입력해 주세요. <a href="/legal/privacy">개인정보 처리방침</a></small></p>
 <button type="submit" disabled={busy}>{busy?'접수 중…':'문의 접수'}</button></form>}
 <p role="status" aria-live="polite">{notice}</p>
 <div className="uc-support-history"><h3>{admin?'고객 문의':'내 문의'}</h3><button type="button" onClick={()=>void load()} disabled={phase==='loading'}>새로고침</button>
 {phase==='loading'?<p role="status">문의 내역을 불러오고 있습니다.</p>:phase==='error'?<p role="alert">문의 내역을 불러오지 못했습니다. 다시 확인해 주세요.</p>:!tickets.length?<p>아직 접수된 문의가 없습니다.</p>:<p><small>최근 100건의 문의를 표시합니다.</small></p>}
 {tickets.map(t=><article className="uc-support-ticket" key={t.id}><h4>{t.subject}</h4><small>{categories[t.category]||'기타'} · {date(t.created_at)} · {t.replies.length?'답변 등록':t.state==='resolved'?'처리 완료':'접수 완료'}</small><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{t.message}</p>
 {t.replies.map(r=><div className="uc-support-reply" key={r.id}><strong>운·돈 답변</strong><small>{date(r.created_at)}</small><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{r.reply}</p></div>)}
 {admin&&<form onSubmit={async e=>{e.preventDefault();if(busy)return;setBusy(true);try{await submit({ticketId:t.id,reply:drafts[t.id]||''});setDrafts(old=>({...old,[t.id]:''}));setNotice('답변을 등록했습니다.');await load();}catch{setNotice('답변을 저장하지 못했습니다. 다시 시도해 주세요.');}finally{setBusy(false);}}}><label>고객에게 보낼 답변<textarea required maxLength={4000} rows={4} value={drafts[t.id]||''} onChange={e=>setDrafts(old=>({...old,[t.id]:e.target.value}))}/></label><button disabled={busy}>답변 등록</button></form>}</article>)}</div>
 </div>
}
