"use client";
import {useEffect,useRef,useState} from "react";
import "./undon-entry-scene.css";
const groups=[
 {name:"평생·신년",line:"나를 알아가는 인생 이야기",who:"현담",image:"hyeondam",items:[["life","평생 심층사주"],["year","신년운세"]]},
 {name:"사랑·관계",line:"마음과 마음 사이",who:"나린",image:"narin",items:[["love","연애운"],["marriage","결혼운"],["reunion","이별·재회운"],["compatibility","궁합"]]},
 {name:"돈·직업",line:"기회와 현실의 선택",who:"강율",image:"gangyul",items:[["wealth","재물운"],["job","취업·이직운"],["business","사업·창업운"]]},
 {name:"타로",line:"지금 가장 궁금한 질문",who:"월서",image:"wolseo",items:[["tarot","타로 상담"]]},
 {name:"손금·종합",line:"두 손에 남은 삶의 흔적",who:"월서",image:"wolseo",items:[["palm","정통 손금"],["fusion","사주+손금 종합"]]}
];
const pairs=[["compatibility","연인"],["spouse","부부"],["friend","친구"],["partner","사업 파트너"],["coworker","직장 동료"],["family","가족"]];
const titles:Record<string,string>=Object.fromEntries([...groups.flatMap(g=>g.items),...pairs.map(([id,t])=>[id,t+" 궁합"]),["sajuTarot","사주+타로 고민 상담"],["today","오늘의 운세"],["tomorrow","내일의 운세"]]);
const media="/undon-v2/motion/";
type Stage="gate"|"opening"|"welcome"|"hall"|"products"|"pairs";
export default function EntryScene(){
 const [stage,setStage]=useState<Stage>("gate");const [hall,setHall]=useState(0);const [still,setStill]=useState(false);const [failed,setFailed]=useState(false);const [saved,setSaved]=useState<{id:string;product:string}|null>(null);const video=useRef<HTMLVideoElement>(null);
 useEffect(()=>{const m=window.matchMedia("(prefers-reduced-motion: reduce)");const sync=()=>setStill(m.matches);sync();m.addEventListener("change",sync);try{const list=JSON.parse(localStorage.getItem("undon-r37-readings")||"[]");const x=Array.isArray(list)?list.find(r=>typeof r?.report?.id==="string"&&typeof r?.report?.product==="string"):null;if(x)setSaved({id:x.report.id,product:x.report.product});if(x||sessionStorage.getItem("undon-story-entered-v7")==="true")setStage("welcome")}catch{}return()=>m.removeEventListener("change",sync)},[]);
 const enter=()=>{setFailed(false);if(still){finishDoor()}else setStage("opening")};
 const finishDoor=()=>{setFailed(false);setStage("welcome");try{sessionStorage.setItem("undon-story-entered-v7","true")}catch{}};
 const door=stage==="gate"||stage==="opening";const moving=stage==="opening"||!door;const film=door?"door-ai":"seorin-ai";
 useEffect(()=>{if(stage!=="opening")return;const t=window.setTimeout(finishDoor,8500);return()=>window.clearTimeout(t)},[stage]);
 useEffect(()=>{const v=video.current;if(!v)return;if(still){v.pause();return}if(moving){v.play().catch(()=>{if(door)finishDoor();else setFailed(true)})}},[film,moving,still,door]);
 const goHall=()=>{setStage("hall");try{sessionStorage.setItem("undon-story-entered-v7","true")}catch{}};
 const choose=(i:number)=>{setHall(i);setStage("products")};
 const back=()=>{if(stage==="pairs")setStage("products");else if(stage==="products")setStage("hall");else setStage("welcome")};
 const href=(id:string)=>"/explore/detail?item="+encodeURIComponent(id);const g=groups[hall];
 return <main className="ue-world">
 <header className="ue-top"><a className="ue-logo" href="/" aria-label="운돈 홈">運<span>·</span>돈</a><nav aria-label="빠른 이동"><a href="/explore/all">전체 운세</a><a href="/explore/my">내 사주함</a></nav></header>
 <div className="ue-stage">
 <div className="ue-space" aria-hidden="true"><img className="ue-ambient" src={media+film+"-end.jpg"} alt=""/><img className="ue-poster" src={media+film+(door&&stage==="gate"?"-start.jpg":"-end.jpg")} alt=""/>{moving&&!failed&&!still&&<video key={film} className="ue-video" ref={video} src={media+film+".mp4"} poster={media+film+"-start.jpg"} muted playsInline autoPlay preload="metadata" onEnded={()=>{if(door)finishDoor()}} onError={()=>{if(door)finishDoor();else setFailed(true)}}/>}<div className="ue-vignette"/></div>
 <div className="ue-scene-tag"><span/> {door?"운명의 서재 · 입구":"운명의 서재 · 서린"}</div>
 <section className="ue-dialogue" aria-label={door?"서재 입장":"서린과 대화"} aria-live="polite">
 {stage==="gate"?<><span className="ue-speaker">운·돈</span><h1>당신의 이야기가<br/>기다리고 있어요.</h1><p>나의 운과 인연, 그 흐름을 만나는 곳.</p><button className="ue-primary" onClick={enter}>서재로 들어가기 <span>→</span></button><a className="ue-skip" href="/explore/all">운세 바로 고르기</a></>:stage==="opening"?<><span className="ue-speaker">운·돈</span><h2>서재의 문을 열고 있습니다.</h2><button className="ue-primary" onClick={finishDoor}>바로 입장 <span>→</span></button></>:stage==="welcome"?<><span className="ue-speaker">서린 · 안내인</span><h1>어서 오세요.<br/>어떤 이야기를<br/>들려주실 건가요?</h1><p>당신의 운과 인연을 함께 찾아볼게요.</p>{saved&&<a className="ue-continue" href={"/explore/read?id="+encodeURIComponent(saved.id)}>읽던 {titles[saved.product]||"풀이"} 이어보기 ↗</a>}<button className="ue-primary" onClick={goHall}>서린과 이야기하기 <span>→</span></button><a className="ue-skip" href="/explore/counsel">고민부터 이야기하기 →</a></>:stage==="hall"?<><span className="ue-speaker">서린</span><h2>어떤 이야기가 궁금하세요?</h2><div className="ue-options">{groups.map((x,i)=><button key={x.name} onClick={()=>choose(i)}><strong>{x.name}</strong><small>{x.line}</small><span>›</span></button>)}</div></>:stage==="products"?<><p className="ue-reply">{g.name} 이야기가 궁금해요.</p><span className="ue-speaker">서린</span><h2>이런 이야기를 만나보세요.</h2><div className="ue-reader"><img src={"/undon-v2/"+g.image+".webp"} alt={g.who}/><span><b>{g.who}</b><small>{g.line}</small></span></div><div className="ue-options">{g.items.map(([id,title])=>id==="compatibility"?<button key={id} onClick={()=>setStage("pairs")}><strong>{title}</strong><span>›</span></button>:<a key={id} href={href(id)}><strong>{title}</strong><span>›</span></a>)}</div></>:<><p className="ue-reply">궁합을 보고 싶어요.</p><span className="ue-speaker">서린</span><h2>어떤 관계인가요?</h2><div className="ue-options">{pairs.map(([id,title])=><a key={id} href={href(id)}><strong>{title} 궁합</strong><span>›</span></a>)}</div></>}
 {["hall","products","pairs"].includes(stage)&&<button className="ue-back" onClick={back}>← 이전 이야기</button>}
 </section>
 </div>
 <section className="ue-library"><div className="ue-library-title"><span>YOUR STORY</span><h2>오늘, 어떤 운세를 만나볼까요?</h2></div><div className="ue-shelves">{groups.map((x,i)=><button key={x.name} onClick={()=>{choose(i);window.scrollTo({top:0,behavior:"auto"})}}><img src={"/undon-v2/"+x.image+".webp"} alt=""/><span><b>{x.name}</b><small>{x.who} · {x.line}</small></span><i>↗</i></button>)}</div><div className="ue-shortcuts"><a href="/explore/all">전체 상품 보기 →</a><a href="/explore/today">오늘·내일 무료 운세 →</a><a href="/explore/counsel">사주+타로 고민 상담 →</a></div></section>
 <footer className="ue-footer"><span>運·돈 · 나를 읽고, 내일을 만나는 곳.</span><button onClick={()=>{setStill(s=>!s);if(stage==="opening")finishDoor()}}>{still?"영상 켜기":"영상 멈추기"}</button></footer>
 </main>;
}
