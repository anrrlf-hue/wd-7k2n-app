'use client';
import {useEffect} from 'react';
import type {PalmLocalResult} from '@/lib/undon-palm-local';
declare global {interface Window{undonPalmInspect?:(dataUrl:string)=>Promise<PalmLocalResult>}}
export default function UndonPalmBridge(){
 useEffect(()=>{const fn=async(dataUrl:string)=>(await import('@/lib/undon-palm-local')).inspectPalm(dataUrl);window.undonPalmInspect=fn;return()=>{if(window.undonPalmInspect===fn)delete window.undonPalmInspect;}},[]);
 return null;
}
