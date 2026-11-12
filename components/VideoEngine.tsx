"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Maximize2, Minimize2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { videos } from "@/lib/data";
import { useVideo } from "@/store/video";
import { useSettings } from "@/store/settings";
import { videoRef, toggleFs } from "@/lib/videoRef";
import Slider from "./Slider";
import { usePlayer } from "@/store/player";
import { useProgress } from "@/store/progress";
import { audioRef } from "@/lib/audioRef";
import { meterTick } from "@/lib/meter";
import "@/lib/sync";
import { demoFallback } from "@/lib/demoMedia";
const fmt=(s:number)=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;
// One shared <video> element. It floats (position: fixed) over whichever slot is active:
// the video page stage, or the miniplayer. The controls live in the bottom bar.
export default function VideoEngine(){
 const v=useVideo();const router=useRouter();const path=usePathname();const box=useRef<HTMLDivElement>(null);const vr=useRef<HTMLVideoElement>(null);const [fs,setFs]=useState(false);const tried=useRef(new Set<string>());
 const video=videos.find(x=>x.id===v.id);
 useEffect(()=>{videoRef.el=vr.current;videoRef.box=box.current;return()=>{videoRef.el=null;videoRef.box=null}},[]);
 useEffect(()=>{const h=()=>setFs(document.fullscreenElement===box.current);document.addEventListener("fullscreenchange",h);return()=>document.removeEventListener("fullscreenchange",h)},[]);
 useEffect(()=>{const el=vr.current;if(!el)return;if(video?.src){el.src=video.src;el.load()}else{el.pause();el.removeAttribute("src");el.load()}},[video?.id,video?.src]);
 useEffect(()=>{const el=vr.current;if(!el||!video?.src)return;if(v.playing){el.play().catch(()=>useVideo.getState().set({playing:false,buffering:false}))}else el.pause()},[v.playing,v.id,video?.src]);
 useEffect(()=>{const el=vr.current;if(!el)return;el.volume=v.volume;el.muted=v.muted||v.handoff;el.playbackRate=v.rate},[v.volume,v.muted,v.rate,v.id,v.handoff]);
 useEffect(()=>{let raf=0;const tick=()=>{const b=box.current;const s=useVideo.getState();
  if(b){const slot=s.mini?s.miniSlot:s.pageSlot;
   if(document.fullscreenElement===b){b.style.clipPath="none"}
   else if(!slot||!s.id){b.style.display="none"}
   else{const r=slot.getBoundingClientRect();let clip="none";
    if(!s.mini){const mr=document.getElementById("main")?.getBoundingClientRect();if(mr)clip=`inset(${Math.max(0,mr.top-r.top)}px ${Math.max(0,r.right-mr.right)}px ${Math.max(0,r.bottom-mr.bottom)}px ${Math.max(0,mr.left-r.left)}px round 0px)`}
    Object.assign(b.style,{display:"block",left:r.left+"px",top:r.top+"px",width:r.width+"px",height:r.height+"px",clipPath:clip,zIndex:s.mini?"126":"20"})}}
  raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf)},[]);
 const finishHandoff=()=>{const el=vr.current;if(!el||!video)return;const a=audioRef.el;const target=(a?a.currentTime:0)+(video.offset??0);
  const done=()=>{useVideo.getState().set({handoff:false});usePlayer.getState().set({playing:false})};
  if(a&&!a.paused&&Math.abs(el.currentTime-target)>0.06){el.addEventListener("seeked",()=>setTimeout(done,20),{once:true});el.currentTime=target+0.1}else done()};
 const onEnded=()=>{const s=useVideo.getState();if(video?.linkedTrack){s.close();usePlayer.getState().next();return}s.set({playing:false,ended:true});
  if(useSettings.getState().autoplay){const i=videos.findIndex(x=>x.id===s.id);const n=videos[(i+1)%videos.length];if(n&&n.id!==s.id){s.open(n.id);if(path.startsWith("/video/"))router.replace("/video/"+n.id)}}};
 const toggle=()=>{const s=useVideo.getState();if(s.ended){s.seek(0);s.set({playing:true,ended:false})}else s.set({playing:!s.playing})};
 return <div ref={box} data-video-box className="fixed bg-black overflow-hidden cursor-pointer select-none" style={{display:"none",left:0,top:0}} onClick={toggle} onDoubleClick={toggleFs}>
  <video ref={vr} playsInline preload="auto" className="w-full h-full object-contain bg-black" poster={video?.poster}
   onTimeUpdate={e=>{const tm=e.currentTarget.currentTime;useVideo.getState().set({pos:tm});if(video?.linkedTrack&&!useVideo.getState().handoff){useProgress.getState().set({pos:Math.max(0,tm-(video.offset??0))});if(video.linkedTrack.startsWith("u_"))meterTick(video.linkedTrack.slice(2),tm,"video")}}} onLoadedMetadata={e=>{const s=useVideo.getState();if(s.startAt>0)e.currentTarget.currentTime=s.startAt;s.set({dur:e.currentTarget.duration,buffering:false,startAt:0})}}
   onWaiting={()=>useVideo.getState().set({buffering:true})} onPlaying={()=>{const s=useVideo.getState();s.set({buffering:false});if(s.handoff&&video?.linkedTrack)finishHandoff()}} onCanPlay={()=>useVideo.getState().set({buffering:false})}
   onError={e=>{const el=e.currentTarget;const cur=el.getAttribute("src")||"";const fail=()=>useVideo.getState().set({err:true,playing:false,buffering:false});if(cur&&!cur.startsWith("blob:")&&!tried.current.has(cur)){tried.current.add(cur);demoFallback(cur).then(u=>{if(u){el.src=u;el.load();if(useVideo.getState().playing)el.play().catch(()=>{})}else fail()});return}fail()}} onEnded={onEnded}/>
  {v.err&&<div className="absolute inset-0 grid place-items-center bg-black/80 text-center p-4"><p className="text-sm">This video couldn&apos;t be loaded.<br/><span className="text-muted">Check the file in public/assets/video.</span></p></div>}
  {!v.err&&v.buffering&&v.playing&&<div className="absolute inset-0 grid place-items-center pointer-events-none"><span className="w-10 h-10 rounded-full border-4 border-white/30 border-t-white animate-spin"/></div>}
  {!v.err&&!v.playing&&!v.buffering&&<div className="absolute inset-0 grid place-items-center pointer-events-none"><span className="w-16 h-16 rounded-full bg-black/60 grid place-items-center"><Play size={30} fill="white"/></span></div>}
  {fs&&<div className="absolute inset-x-0 bottom-0 p-4 bg-black/70 flex items-center gap-4 text-sm cursor-default" onClick={e=>e.stopPropagation()} onDoubleClick={e=>e.stopPropagation()}>
   <button aria-label={v.playing?"Pause":"Play"} onClick={toggle}>{v.playing?<Pause fill="white"/>:<Play fill="white"/>}</button><span className="w-12 text-right">{fmt(v.pos)}</span>
   <div className="flex-1"><Slider label="Seek" value={v.pos} max={v.dur||1} onChange={t=>useVideo.getState().seek(t)}/></div><span className="w-12">{fmt(v.dur)}</span>
   <button aria-label={v.muted?"Unmute":"Mute"} onClick={()=>v.set({muted:!v.muted})}>{v.muted||v.volume===0?<VolumeX size={20}/>:<Volume2 size={20}/>}</button><div className="w-24"><Slider label="Volume" value={v.muted?0:v.volume} max={1} step={0.01} onChange={x=>v.set({volume:x,muted:false})}/></div>
   <button aria-label="Exit full screen" onClick={toggleFs}><Minimize2 size={20}/></button></div>}
  {!fs&&<span className="hidden"><Maximize2/></span>}</div>}
