"use client";
import { useEffect, useRef } from "react";
import { videos } from "@/lib/data";
import { useVideo } from "@/store/video";
import { videoRef } from "@/lib/videoRef";
import { demoFallback } from "@/lib/demoMedia";
// Small live copy of the playing video (muted, kept in time with the main player). Used as the thumbnail in the bottom bar.
export default function VideoMirror({className=""}:{className?:string}){
 const v=useVideo();const vid=videos.find(x=>x.id===v.id);const ref=useRef<HTMLVideoElement>(null);const src=videoRef.el?.currentSrc||vid?.src;
 useEffect(()=>{const el=ref.current;if(!el||!src)return;if(v.playing&&!v.err)el.play().catch(()=>{});else el.pause()},[v.playing,v.err,src]);
 useEffect(()=>{const el=ref.current;if(!el)return;if(Math.abs(el.currentTime-v.pos)>0.4){try{el.currentTime=v.pos}catch{}}},[v.pos,src]);
 if(!src) return null;
 return <video ref={ref} src={src} poster={vid?.poster} muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} className={className+" object-cover"}
  onError={e=>{const el=e.currentTarget;const cur=el.getAttribute("src");if(cur&&!cur.startsWith("blob:"))demoFallback(cur).then(u=>{if(u)el.src=u})}}/>}
