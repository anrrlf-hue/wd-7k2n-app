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
   let cancelled=false;
   const fail=()=>{if(cancelled||v.ended)return;v.pause();update('failed');};
   if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){v.pause();update('ended');return;}
   // Keep the original soundtrack whenever the browser permits audible autoplay.
   // If it requires a gesture, start the exact same film silently instead of
   // interrupting the entrance with a second play button.
   const start=async()=>{
     try{v.muted=false;v.volume=1;await v.play();}
     catch{if(cancelled||v.ended)return;try{v.muted=true;await v.play();}catch{fail();}}
   };
   void start();
   let lastTime=-1,stalledFor=0;
   const watchdog=window.setInterval(()=>{
     if(v.ended||cancelled)return;
     if(v.currentTime>lastTime+0.025){lastTime=v.currentTime;stalledFor=0;}else stalledFor+=1000;
     if(stalledFor>=12000)fail();
   },1000);
   return()=>{cancelled=true;window.clearInterval(watchdog);};
 },[]);
 const canEnter=state==='finished'||state==='failed';
 return <main data-entry-route="door" className={styles.gate} aria-label="운·돈 입장">
 <div className={styles.scene}>
 <video ref={video} className={styles.film} src="/undon-v2/motion/door-entry-final.mp4" playsInline preload="auto" onPlay={()=>update('playing')} onEnded={()=>update('ended')} onError={()=>update('failed')} aria-label="서재의 문이 열리는 입장 영상"/>
 <div className={styles.shade} aria-hidden="true"/>
 {canEnter&&<div className={styles.ready} data-entry-ready="true">
 <a className={styles.enter+' '+polish.champagne} href="/explore/home">운·돈 둘러보기 <span aria-hidden="true">→</span></a>
 </div>}
 </div>
 </main>;
}
