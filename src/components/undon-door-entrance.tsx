'use client';
import {useEffect,useRef,useState} from 'react';
import styles from './undon-door-entrance.module.css';
import polish from './undon-door-polish.module.css';
import {entranceState,type EntranceState} from './undon-door-state';
export default function UndonDoorEntrance(){
 const video=useRef<HTMLVideoElement>(null);
 const [state,setState]=useState<EntranceState>('loading');
 const update=(event:Parameters<typeof entranceState>[1])=>setState(s=>entranceState(s,event));
 useEffect(()=>{
   const v=video.current;if(!v)return;
   v.muted=false;v.volume=1;
   if(v.ended){update('ended');return;}
   v.play().catch(()=>{if(!v.ended&&!v.error)update('blocked')});
 },[]);
 function replay(){const v=video.current;if(!v)return;update('retry');v.muted=false;v.volume=1;v.play().catch(()=>{if(!v.ended&&!v.error)update('blocked')});}
 const canEnter=state==='finished'||state==='failed';
 const buttonClass=styles.enter+' '+polish.champagne;
 return <main data-entry-route="door" className={styles.gate} aria-label="운·돈 입장">
 <div className={styles.scene}>
 <video ref={video} className={styles.film} src="/undon-v2/motion/door-entry-final.mp4" autoPlay playsInline preload="auto" onPlay={()=>update('playing')} onEnded={()=>update('ended')} onError={()=>update('failed')} aria-label="서재의 문이 열리는 입장 영상"/>
 <div className={styles.shade} aria-hidden="true"/>
 {state==='blocked'&&<button type="button" className={buttonClass} onClick={replay}>소리와 함께 영상 재생 <span aria-hidden="true">▶</span></button>}
 {canEnter&&<div className={styles.ready} data-entry-ready="true">
 {state==='failed'&&<p className={styles.fallback}>영상을 재생하지 못했습니다. 운돈을 둘러보실 수 있습니다.</p>}
 <a className={buttonClass} href="/explore/home">운돈 둘러보기 <span aria-hidden="true">→</span></a>
 </div>}
 </div>
 </main>;
}
