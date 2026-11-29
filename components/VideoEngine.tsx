"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Maximize2, Minimize2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { isCatalogVideoId, tracks, videos } from "@/lib/data";
import { useVideo } from "@/store/video";
import { useSettings } from "@/store/settings";
import { videoRef, toggleFs } from "@/lib/videoRef";
import Slider from "./Slider";
import { usePlayer } from "@/store/player";
import { useProgress } from "@/store/progress";
import { audioRef } from "@/lib/audioRef";
import { meterTick } from "@/lib/meter";
import { hasLinkedAudio, seekLinkedMedia, syncLinkedVideoToAudio } from "@/lib/sync";
import { useCatalog } from "@/store/catalog";
import { demoFallback } from "@/lib/demoMedia";
import { recordListenerVideoPlay } from "@/lib/api";
import { useAuth } from "@/store/auth";
import { useUI } from "@/store/ui";
import { useLibrary } from "@/store/library";
import VideoPreview from "./VideoPreview";
const fmt=(s:number)=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;
// One shared <video> element. It floats (position: fixed) over whichever slot is active:
// the video page stage, or the miniplayer. The controls live in the bottom bar.
export default function VideoEngine(){
 const v=useVideo();const player=usePlayer();const progress=useProgress();const router=useRouter();const path=usePathname();const box=useRef<HTMLDivElement>(null);const vr=useRef<HTMLVideoElement>(null);const [fs,setFs]=useState(false);const [showBuffering,setShowBuffering]=useState(false);const tried=useRef(new Set<string>());
 useCatalog((state)=>state.ver);
 const video=videos.find(x=>x.id===v.id);const recordedVideo=useRef<string|null>(null);
 const linkedTrack=video?.linkedTrack?tracks.find(track=>track.id===video.linkedTrack):undefined;
 const linkedAudio=hasLinkedAudio(video);
 const videoList=video&&isCatalogVideoId(video.id)?videos.filter(item=>isCatalogVideoId(item.id)):videos;
 const queuedNext=videos.find(item=>item.id===v.queue[0]);
 const videoIndex=videoList.findIndex(item=>item.id===v.id);
 const nextVideo=linkedAudio?undefined:(queuedNext??(videoIndex>=0?videoList[videoIndex+1]:undefined));
 const timelinePosition=linkedAudio?progress.pos:v.pos;
 const timelineDuration=linkedAudio?(progress.dur||linkedTrack?.duration||video?.duration||0):(v.dur||video?.duration||0);
 const remaining=Math.max(0,timelineDuration-timelinePosition);
 const [dismissedNextId,setDismissedNextId]=useState<string|null>(null);
 useEffect(()=>setDismissedNextId(null),[v.id]);
 useEffect(()=>{if(!v.playing||!v.buffering){setShowBuffering(false);return}const timer=window.setTimeout(()=>setShowBuffering(true),350);return()=>window.clearTimeout(timer)},[v.buffering,v.playing,v.id]);
 useEffect(()=>{videoRef.el=vr.current;videoRef.box=box.current;return()=>{videoRef.el=null;videoRef.box=null}},[]);
 useEffect(()=>{const h=()=>setFs(document.fullscreenElement===box.current);document.addEventListener("fullscreenchange",h);return()=>document.removeEventListener("fullscreenchange",h)},[]);
 useEffect(()=>{const el=vr.current;if(!el)return;if(video?.src){el.src=video.src;el.load()}else{el.pause();el.removeAttribute("src");el.load()}},[video?.id,video?.src]);
 useEffect(()=>{const el=vr.current;if(!el||!video?.src)return;if(v.playing){el.play().catch(()=>useVideo.getState().set({playing:false,buffering:false}))}else el.pause()},[v.playing,v.id,video?.src]);
 useEffect(()=>{recordedVideo.current=null},[v.id]);
 useEffect(()=>{const el=vr.current;if(!el)return;el.volume=v.volume;el.muted=linkedAudio||v.muted||v.handoff;el.playbackRate=linkedAudio?1:v.rate},[v.volume,v.muted,v.rate,v.id,v.handoff,linkedAudio]);
 useEffect(()=>{let raf=0;const tick=()=>{const b=box.current;const s=useVideo.getState();const activeVideo=videos.find(item=>item.id===s.id);
  if(activeVideo&&hasLinkedAudio(activeVideo)&&s.prefer==="video"&&!s.handoff){const audioTime=audioRef.el?.currentTime;if(audioTime!==undefined){const position=Math.max(0,audioTime+(activeVideo.offset??0));if(Math.abs(s.pos-position)>0.2)s.set({pos:position});syncLinkedVideoToAudio(activeVideo)}}
  if(b){const slot=s.mini?s.miniSlot:s.pageSlot;
   if(document.fullscreenElement===b){b.style.clipPath="none"}
   else if(!slot||!s.id){b.style.display="none"}
   else{const r=slot.getBoundingClientRect();let clip="none";
    if(!s.mini){const mr=document.getElementById("main")?.getBoundingClientRect();if(mr)clip=`inset(${Math.max(0,mr.top-r.top)}px ${Math.max(0,r.right-mr.right)}px ${Math.max(0,r.bottom-mr.bottom)}px ${Math.max(0,mr.left-r.left)}px round 0px)`}
    Object.assign(b.style,{display:"block",left:r.left+"px",top:r.top+"px",width:r.width+"px",height:r.height+"px",clipPath:clip,zIndex:s.mini?"126":"20"})}}
  raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf)},[]);
 const finishHandoff=()=>{const el=vr.current;if(!el||!video)return;const a=audioRef.el;const target=(a?a.currentTime:0)+(video.offset??0);
  const done=()=>useVideo.getState().set({handoff:false});
  if(a&&!a.paused&&Math.abs(el.currentTime-target)>0.06){el.addEventListener("seeked",done,{once:true});el.currentTime=target}else done()};
 const seek=(position:number)=>seekLinkedMedia(linkedAudio?position+(video?.offset??0):position);
 const playUpcoming=()=>{if(!nextVideo)return;const s=useVideo.getState();if(s.queue[0]===nextVideo.id)s.set({queue:s.queue.slice(1)});s.open(nextVideo.id);setDismissedNextId(null);if(path.startsWith("/video/"))router.replace("/video/"+nextVideo.id)};
 const onEnded=()=>{const s=useVideo.getState();if(linkedAudio){s.set({prefer:"audio"});s.close();return}if(nextVideo){playUpcoming();return}s.set({playing:false,ended:true,buffering:false})};
 const toggle=()=>{const s=useVideo.getState();if(s.ended){seekLinkedMedia(0);s.set({playing:true,ended:false})}else s.set({playing:!s.playing})};
 return <div ref={box} data-video-box className="fixed rounded-xl bg-black overflow-hidden cursor-pointer select-none" style={{display:"none",left:0,top:0}} onClick={toggle} onDoubleClick={toggleFs}>
  <video ref={vr} playsInline preload="auto" className="w-full h-full object-contain bg-black" poster={video?.poster}
   onTimeUpdate={e=>{const element=e.currentTarget;const tm=element.currentTime;const state=useVideo.getState();if(state.buffering&&!element.paused)state.set({buffering:false});if(linkedAudio&&video){if(!state.handoff){syncLinkedVideoToAudio(video);const audioTime=audioRef.el?.currentTime??Math.max(0,tm-(video.offset??0));state.set({pos:audioTime+(video.offset??0)});if(linkedTrack?.songId)meterTick(linkedTrack.songId,audioTime,"video")}}else{state.set({pos:tm});if(video?.linkedTrack&&!state.handoff){useProgress.getState().set({pos:Math.max(0,tm-(video.offset??0))});if(video.linkedTrack.startsWith("u_")||video.linkedTrack.startsWith("b_"))meterTick(video.linkedTrack.slice(2),tm,"video")}}}} onLoadedMetadata={e=>{const s=useVideo.getState();if(s.startAt>0)e.currentTarget.currentTime=s.startAt;s.set({dur:e.currentTarget.duration,buffering:false,startAt:0})}}
   onWaiting={e=>{if(!e.currentTarget.paused&&e.currentTarget.readyState<3)useVideo.getState().set({buffering:true})}} onPlaying={()=>{const s=useVideo.getState();s.set({buffering:false});if(video?.linkedTrack&&/^[bu]_[0-9a-f-]{36}$/i.test(video.linkedTrack)&&recordedVideo.current!==video.id&&useAuth.getState().user&&!useSettings.getState().privateSession){recordedVideo.current=video.id;void recordListenerVideoPlay(video.linkedTrack.slice(2)).then(result=>{if(result.recorded)void useLibrary.getState().refreshActivityRemote().catch(error=>useUI.getState().notify(error instanceof Error?error.message:"Could not refresh recent videos."))}).catch(error=>useUI.getState().notify(error instanceof Error?error.message:"Could not save this video to recent activity."))}if(s.handoff&&video?.linkedTrack)finishHandoff()}} onCanPlay={()=>useVideo.getState().set({buffering:false})} onCanPlayThrough={()=>useVideo.getState().set({buffering:false})}
   onError={e=>{const el=e.currentTarget;const cur=el.getAttribute("src")||"";const fail=()=>{if(linkedAudio){useVideo.getState().set({prefer:"audio"});useVideo.getState().close()}else useVideo.getState().set({err:true,playing:false,buffering:false})};if(cur&&!cur.startsWith("blob:")&&!tried.current.has(cur)){tried.current.add(cur);demoFallback(cur).then(u=>{if(u){el.src=u;el.load();if(useVideo.getState().playing)el.play().catch(()=>{})}else fail()});return}fail()}} onEnded={onEnded}/>
  {v.err&&<div className="absolute inset-0 grid place-items-center bg-black/80 text-center p-4"><p className="text-sm">This video couldn&apos;t be loaded.<br/><span className="text-muted">Check the uploaded video file and media URL.</span></p></div>}
  {!v.err&&showBuffering&&v.buffering&&v.playing&&<div className="absolute inset-0 grid place-items-center pointer-events-none" role="status" aria-label="Buffering video"><span className="w-10 h-10 rounded-full border-4 border-white/30 border-t-white animate-spin"/></div>}
  {!v.err&&v.playing&&!v.buffering&&nextVideo&&remaining>0&&remaining<=10&&dismissedNextId!==nextVideo.id&&<div className="absolute bottom-4 right-4 z-30 w-[320px] max-w-[calc(100%-2rem)] rounded-xl border border-white/15 bg-[#111] p-3 shadow-2xl" onClick={e=>e.stopPropagation()} onDoubleClick={e=>e.stopPropagation()}>
   <div className="flex items-center justify-between gap-3"><p className="text-[11px] font-bold uppercase tracking-wider text-white/60">Up next · {Math.ceil(remaining)}s</p><button aria-label="Dismiss next video preview" onClick={()=>setDismissedNextId(nextVideo.id)} className="text-xs font-bold text-white/60 hover:text-white">Dismiss</button></div>
   <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-accent transition-[width]" style={{width:`${Math.max(0,Math.min(100,(10-remaining)*10))}%`}}/></div>
   <div className="mt-3 flex items-center gap-3"><div className="w-24 shrink-0"><VideoPreview v={nextVideo}/></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{nextVideo.title}</p><p className="mt-1 truncate text-xs text-white/60">{nextVideo.artist}</p></div><button aria-label={`Play ${nextVideo.title} now`} onClick={playUpcoming} className="shrink-0 rounded-full bg-white px-3 py-2 text-xs font-bold text-black hover:bg-white/85">Play now</button></div>
  </div>}
  {!v.err&&!v.playing&&!v.buffering&&<div className="absolute inset-0 grid place-items-center pointer-events-none"><span className="w-16 h-16 rounded-full bg-black/60 grid place-items-center"><Play size={30} fill="white"/></span></div>}
  {fs&&<div className="absolute inset-x-0 bottom-0 p-4 bg-black/70 flex items-center gap-4 text-sm cursor-default" onClick={e=>e.stopPropagation()} onDoubleClick={e=>e.stopPropagation()}>
   <button aria-label={v.playing?"Pause":"Play"} onClick={toggle}>{v.playing?<Pause fill="white"/>:<Play fill="white"/>}</button><span className="w-12 text-right">{fmt(timelinePosition)}</span>
   <div className="flex-1"><Slider label="Seek" value={timelinePosition} max={timelineDuration||1} onChange={seek}/></div><span className="w-12">{fmt(timelineDuration)}</span>
   <button aria-label={linkedAudio?(player.volume?"Mute audio track":"Unmute audio track"):(v.muted?"Unmute":"Mute")} onClick={()=>linkedAudio?player.setVolume(player.volume?0:0.8):v.set({muted:!v.muted})}>{linkedAudio?player.volume===0?<VolumeX size={20}/>:<Volume2 size={20}/>:v.muted||v.volume===0?<VolumeX size={20}/>:<Volume2 size={20}/>}</button><div className="w-24"><Slider label={linkedAudio?"Audio volume":"Volume"} value={linkedAudio?player.volume:v.muted?0:v.volume} max={1} step={0.01} onChange={x=>linkedAudio?player.setVolume(x):v.set({volume:x,muted:false})}/></div>
   <button aria-label="Exit full screen" onClick={toggleFs}><Minimize2 size={20}/></button></div>}
  {!fs&&<span className="hidden"><Maximize2/></span>}</div>}
