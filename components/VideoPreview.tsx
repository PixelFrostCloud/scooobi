"use client";
import { useEffect, useRef, useState } from "react";
import { Video } from "@/lib/data";
import VideoPlaceholder from "./VideoPlaceholder";
import { demoFallback } from "@/lib/demoMedia";
const START=0,END=6;
// Muted looping preview of the first seconds of a video. Plays while visible (or on hover when the user prefers reduced motion).
export default function VideoPreview({v,className=""}:{v:Video;className?:string}){
 const wrap=useRef<HTMLDivElement>(null);const el=useRef<HTMLVideoElement>(null);const [inView,setInView]=useState(false);const [hover,setHover]=useState(false);const [err,setErr]=useState(false);const [reduce,setReduce]=useState(false);const [on,setOn]=useState(false);const tried=useRef(new Set<string>());const wantRef=useRef(false);
 useEffect(()=>{setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches)},[]);
 useEffect(()=>{const w=wrap.current;if(!w)return;const io=new IntersectionObserver(([e])=>setInView(e.isIntersecting&&e.intersectionRatio>=0.6),{threshold:[0,0.6,1]});io.observe(w);return()=>io.disconnect()},[]);
 const want=reduce?hover:(inView||hover);wantRef.current=want;
 useEffect(()=>{const x=el.current;if(!x||err)return;if(want){x.play().then(()=>setOn(true)).catch(()=>{})}else{x.pause();setOn(false)}},[want,err]);
 if(!v.src||err) return <VideoPlaceholder color={v.color} label="Preview unavailable"/>;
 return <div ref={wrap} className={`relative w-full aspect-video overflow-hidden rounded-lg bg-black ${className}`} onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} onFocus={()=>setHover(true)} onBlur={()=>setHover(false)}>
  <video ref={el} src={v.src} poster={v.poster} muted loop={false} playsInline preload="metadata" tabIndex={-1} aria-hidden="true" className="w-full h-full object-cover" onError={e=>{const x=e.currentTarget;const cur=x.getAttribute("src")||"";if(cur&&!cur.startsWith("blob:")&&!tried.current.has(cur)){tried.current.add(cur);demoFallback(cur).then(u=>{if(u){x.src=u;x.load()}else setErr(true)})}else setErr(true)}} onCanPlay={e=>{if(wantRef.current)e.currentTarget.play().catch(()=>{})}}
   onLoadedMetadata={e=>{e.currentTarget.currentTime=START}} onTimeUpdate={e=>{const t=e.currentTarget;if(t.currentTime>=END){t.currentTime=START;if(want)t.play().catch(()=>{})}}}/>
  {on&&<span className="absolute top-2 left-2 text-[10px] font-bold tracking-wide bg-black/60 rounded px-1.5 py-0.5">PREVIEW</span>}</div>}
