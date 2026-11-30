'use client';
import {clearBrowserAccount} from '@/lib/commerce/clear-browser-account';
import {useEffect,useState} from 'react';
type Entry={id:string;product:string;createdAt:number;state:string;unlocked:boolean};
export default function AccountPanel(){const [items,setItems]=useState<Entry[]>([]),[error,setError]=useState(''),[content,setContent]=useState(''),[selected,setSelected]=useState('');
 async function api(url:string,body?:unknown){const r=await fetch(url,{cache:'no-store',...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});const d=await r.json();if(!r.ok)throw Error(d.error);return d;}
 useEffect(()=>{api('/api/account/readings').then(x=>setItems(x.readings)).catch(e=>setError(e.message));},[]);
 async function open(id:string){try{const s=await api('/api/account/readings?id='+encodeURIComponent(id));
 if(s.receipt){const receipt=s.receipt,report=receipt.report;let old=[];try{old=JSON.parse(localStorage.getItem('undon-r37-readings')||'[]');}catch{}
 // Only this authenticated owner's server receipt enters the existing reader.
 localStorage.setItem('undon-r37-readings',JSON.stringify([{report,requestKey:id,unlocked:!!s.unlocked,access:receipt.access},...old.filter((r:{report?:{id:string}})=>r.report?.id!==report.id)]));
 location.href='/explore/'+(s.unlocked?'full':'free')+'?id='+encodeURIComponent(report.id);return;}
 setSelected(id);setContent(s.text);setError(s.state==='failed'?'생성이 중단됐습니다. 문의에서 복구를 요청해 주세요.':'생성 중입니다. 다시 확인하면 같은 원고의 진행 내용을 불러옵니다.');}catch(e){setError((e as Error).message);}}
 async function importOld(){try{const old=JSON.parse(localStorage.getItem('undon-r37-readings')||'[]');let imported=0;for(const r of old){if(!r.access?.sealed)continue;try{await api('/api/account/import',{sealed:r.access.sealed,grant:r.access.grant});imported++;}catch{}}
 const x=await api('/api/account/readings');setItems(x.readings);setError(imported+'편을 확인했습니다. 소유권을 확인하지 못한 원고는 기존 브라우저에 그대로 보존합니다.');}catch(e){setError((e as Error).message);}}
 async function unlock(){try{const s=await api('/api/shop/live',{action:'test-unlock',id:selected});setContent(s.text);setError('');}catch(e){setError((e as Error).message);}}
 return <><h1>계정 보관함</h1><p>같은 계정으로 저장한 풀이를 다른 기기에서도 확인합니다.</p><a href="/explore/my">기존 브라우저 보관함</a><button onClick={importOld}>이 브라우저의 이전 원고 가져오기</button><p role="alert">{error}</p>{error==='LOGIN_REQUIRED'&&<a href="/login?next=%2Faccount">카카오 로그인</a>}<ul>{items.map(x=><li key={x.id}><button onClick={()=>open(x.id)}>{x.product} · {new Date(x.createdAt).toLocaleDateString('ko-KR')} · {x.state}</button></li>)}</ul>{selected&&<><button onClick={()=>open(selected)}>생성 상태 다시 확인</button><button onClick={unlock}>테스트 본편 열람 — 실제 청구 없음</button><article style={{whiteSpace:'pre-wrap',lineHeight:1.9}}>{content}</article></>}<button onClick={()=>api('/api/account',{action:'logout'}).then(()=>{clearBrowserAccount();setItems([]);setContent('');location.href='/explore/home';}).catch(e=>setError(e.message))}>로그아웃</button></>;
}
