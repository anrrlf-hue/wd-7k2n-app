"use client";
import {useEffect} from "react";
import {followLive,unlockLive} from "@/lib/r37/live-client";
export default function UndonLiveBridge(){useEffect(()=>{const w=window as Window&{undonV18?:{followLive:typeof followLive;unlockLive:typeof unlockLive}};w.undonV18={followLive,unlockLive};window.dispatchEvent(new Event("undon-v18-ready"));return()=>{delete w.undonV18}},[]);return null;}
