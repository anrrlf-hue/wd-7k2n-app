'use client';
import {useEffect,useRef,useState} from 'react';
import {products,type ProductId,type ProductReport} from '@/lib/r37/catalog';
import type {ReadingRequest} from '@/lib/r37/request';
import type {AccessReceipt} from '@/lib/r37/report-access';
import {browserKey,savedReadings,saveReading,type SavedReading} from '@/lib/r37/browser-store';
import {recordReadingEvent} from '@/lib/r37/reading-events';
import styles from './fortune-shop.module.css';
import ReadingMarkdown from './reading-markdown';
import {followLive,unlockLive,type LiveSnapshot} from '@/lib/r37/live-client';
type Delivery={report:ProductReport;access?:AccessReceipt};

const errors:Record<string,string>={PALM_OBSERVATION_UNVERIFIED:'실제 양손 판독을 검증 중이에요. 확인되지 않은 손금풀이를 만들지 않아요.',CALCULATION_REVIEW_REQUIRED:'입력하신 출생 조건의 계산을 더 확인해야 해요.',OPENAI_RATE_LIMITED:'작성 요청이 몰렸어요. 잠시 후 다시 확인해 주세요.',OPENAI_INCOMPLETE_RESPONSE:'원고 작성이 끝나지 않았어요. 미완성 글은 본편으로 제공하지 않아요.',READING_ACCESS_DENIED:'이 브라우저의 열람 권한을 확인하지 못했어요. 원고를 저장한 브라우저에서 다시 열어 주세요.',PREVIEW_GENERATION_LIMIT:'이 Preview의 생성 시험 한도에 도달했어요. 저장한 원고는 다시 읽을 수 있어요.'};
async function access(record:SavedReading,action:'read'|'test-unlock'){
 if(!record.access)return{report:record.report,grant:undefined};
 const response=await fetch('/api/shop/reading/access',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,sealed:record.access.sealed,grant:record.access.grant})});const d=await response.json();if(!response.ok)throw Error(d.error);return d as {report:ProductReport;grant:string};
}
export default function ShopReading({productId,input,mode,onInput,onMode,onLibrary,onTarot}:{productId:ProductId;input:ReadingRequest|null;mode:'free'|'paywall'|'full';onInput:()=>void;onMode:(m:'free'|'paywall'|'full')=>void;onLibrary:()=>void;onTarot?:(question:string)=>void}){
 const [report,setReport]=useState<ProductReport|null>(null),[record,setRecord]=useState<SavedReading|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[saveError,setSaveError]=useState(false),[unlocked,setUnlocked]=useState(false),[attempt,setAttempt]=useState(0),[resume,setResume]=useState<number|null>(null);
 const [live,setLive]=useState<LiveSnapshot|null>(null);
 const endRef=useRef<HTMLDivElement>(null);
 const whole=mode==='full'&&unlocked||productId==='today'||productId==='tomorrow';
 function persist(value:SavedReading){setRecord(value);try{saveReading(value);setSaveError(false);}catch{setSaveError(true);}}
 useEffect(()=>{let cancelled=false;setReport(null);setRecord(null);setLive(null);setError('');setBusy(true);setUnlocked(false);
 (async()=>{const key=input?await browserKey(input):new URL(location.href).searchParams.get('jobKey'),id=new URL(location.href).searchParams.get('reading');const found=key?savedReadings().find(x=>x.requestKey===key&&x.report.product===productId):savedReadings().find(x=>x.report.product===productId&&(!id||x.report.id===id));
 if(found){if(cancelled)return;setRecord(found);setReport(found.report);if(found.unlocked){const restored=await access(found,'read');if(cancelled)return;setReport(restored.report);setUnlocked(true);}recordReadingEvent('reopen',productId,found.report.id);return;}
 if(!key)return;
 const result=await followLive(key!,input,snapshot=>{if(!cancelled){const u=new URL(location.href);u.searchParams.set('jobKey',key!);history.replaceState(history.state,'',u);setLive(snapshot);if(snapshot.text)requestAnimationFrame(()=>{performance.mark('undon-preview-painted');});}}) as Delivery&{unlocked?:boolean};if(cancelled)return;setReport(result.report);setUnlocked(!!result.unlocked);persist({report:result.report,access:result.access,requestKey:key!,unlocked:!!result.unlocked});recordReadingEvent('preview_open',productId,result.report.id);
 const url=new URL(location.href);url.searchParams.set('reading',result.report.id);history.replaceState(history.state,'',url);
 })().catch(e=>{if(!cancelled)setError(errors[e.message]??'원고를 완성하지 못했어요. 저장한 결과가 있는지 먼저 확인해 주세요. ('+e.message+')');}).finally(()=>{if(!cancelled)setBusy(false);});return()=>{cancelled=true;};},[input,productId,attempt]);
 useEffect(()=>{if(!report)return;try{const value=localStorage.getItem('undon-position-'+report.id);setResume(value===null?null:Number(value));}catch{}const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){const index=(e.target as HTMLElement).dataset.paragraphIndex;if(index!==undefined)try{localStorage.setItem('undon-position-'+report.id,index);}catch{}}},{threshold:0.5});document.querySelectorAll('[data-paragraph-index]').forEach(p=>observer.observe(p));return()=>observer.disconnect();},[report,whole]);
 useEffect(()=>{if(!report||!endRef.current)return;const observer=new IntersectionObserver(entries=>{if(entries.some(x=>x.isIntersecting))recordReadingEvent(whole?'full_complete':'preview_complete',productId,report.id);});observer.observe(endRef.current);return()=>observer.disconnect();},[report,whole,productId]);
 async function unlock(){if(live&&!report){try{const snapshot=await unlockLive(live.id);setLive(snapshot);onMode('full');}catch{setError('본편 열람 권한을 확인하지 못했어요.');}return;}if(!record||busy)return;setBusy(true);setError('');try{const d=await access(record,'test-unlock');setReport(d.report);setUnlocked(true);persist({...record,unlocked:true,access:record.access?{...record.access,grant:d.grant}:undefined});recordReadingEvent('test_unlock',productId,d.report.id);onMode('full');const url=new URL(location.href);url.searchParams.set('reading',d.report.id);history.replaceState(history.state,'',url);}catch(e){setError(errors[(e as Error).message]??'본편 열람 권한을 확인하지 못했어요.');}finally{setBusy(false);}}
 const count=report?(whole?report.manuscript.paragraphs.length:report.manuscript.previewEnd):0;
 const futureTitles=record?.access?.remainingHeadings??report?.manuscript.headings.filter(h=>h.beforeParagraph>=count).map(h=>h.title)??[];
 return <main className={styles.reader} data-reading-product={productId}>
 <div className={styles.readerTop}><span>{products[productId].name} · {whole?'본편':'무료 미리보기'}</span><span>삶의 결을 읽는 서재</span></div>
 {busy&&(!live?.text||report)&&<div className={styles.paper} role="status"><h1>{report?'저장된 본편을 열고 있어요':'당신의 이야기를 쓰고 있어요'}</h1><p>{report?'같은 원고를 불러오며 GPT를 다시 호출하지 않아요.':'명식과 질문을 깊이 살펴 전체 원고를 완성하고 있어요. 잠시만 기다려 주세요.'}</p></div>}
 {live?.text&&!report&&<><article className={styles.paper} data-live-id={live.id} data-live-state={live.state}><ReadingMarkdown text={live.text}/></article>{!live.unlocked&&<button className={styles.goldButton} onClick={unlock}>테스트로 본편 이어 읽기 · 실제 결제 없음</button>}</>}
 {error&&<div className={styles.paper} role="alert"><p>{error}</p>{!report&&!['palm','fusion'].includes(productId)&&<button className={styles.outlineButton} onClick={()=>setAttempt(x=>x+1)}>다시 시도</button>}<button className={styles.outlineButton} onClick={onInput}>입력 다시 확인</button></div>}
 {!busy&&!error&&!report&&<div className={styles.paper}><h1>{products[productId].name}</h1><p>풀이에 필요한 정보를 먼저 알려 주세요.</p><button className={styles.goldButton} onClick={onInput}>이야기 시작하기</button></div>}
 {report&&<>{resume!==null&&resume<count&&resume>0&&<button className={styles.outlineButton} onClick={()=>document.querySelector(`[data-paragraph-index="${resume}"]`)?.scrollIntoView({behavior:'smooth',block:'center'})}>읽던 곳으로 이어보기</button>}
 <article className={styles.paper} data-report-id={report.id} data-model={report.model}><h1>{report.manuscript.title}</h1>{report.manuscript.paragraphs.slice(0,count).map((p,i)=><div key={i}>{report.manuscript.headings.filter(h=>h.beforeParagraph===i).map(h=><h2 key={h.beforeParagraph}>{h.title}</h2>)}<div data-paragraph-index={i}>{report.format==='markdown'?<ReadingMarkdown text={p}/>:<p>{p}</p>}</div></div>)}</article><div ref={endRef} aria-hidden="true"/>
 {!whole&&<div className={styles.paper}><h2>이어서 읽을 당신의 이야기</h2>{futureTitles.map((title,i)=><p key={i}>{title}</p>)}<p>이미 완성된 같은 원고에서 남은 이야기를 이어 읽으세요.</p><button disabled={busy} className={styles.goldButton} onClick={unlock}>테스트로 본편 열기 · 실제 결제 없음</button></div>}
 {whole&&['love','reunion','job','business','wealth'].includes(productId)&&onTarot&&<div className={styles.paper}><h2>지금의 선택이 더 궁금하다면</h2><p>원하시면 같은 고민을 타로의 다른 시선으로 살펴볼 수 있어요. 이 원고를 읽는 데 타로 이용은 필요하지 않아요.</p><button className={styles.outlineButton} onClick={()=>{recordReadingEvent('optional_tarot',productId,report.id);onTarot(input?.question||'이 풀이를 읽고 떠오른 나의 고민은 ');}}>내 질문으로 타로 살펴보기</button></div>}
 <div className={styles.demoNote}>{saveError?'이 브라우저에 저장하지 못했어요. 창을 닫기 전에 결과를 내려받아 주세요.':record?.access?'본편은 암호화해 이 브라우저에 보관했어요. 재열람 시 서버에서 이 브라우저의 권한을 확인하며 GPT를 다시 호출하지 않아요.':'이전 판본의 저장 결과를 읽고 있어요. 새 원고로 다시 생성하지 않아요.'} 다른 기기·계정 동기화는 연결 전이에요. 판본: {report.edition}</div>
 <div className={styles.readerBottom}><button className={styles.outlineButton} onClick={onLibrary}>저장 원고 보기</button><button className={styles.outlineButton} onClick={()=>{const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(whole?report:record,null,2)],{type:'application/json'}));a.href=url;a.download=report.product+'-'+report.id+'.json';a.click();URL.revokeObjectURL(url);}}>{whole?'전체 원고 내려받기':'저장 자료 내려받기'}</button><button className={styles.outlineButton} onClick={onInput}>다른 입력으로 보기</button></div>
 </>}
 </main>;
}
