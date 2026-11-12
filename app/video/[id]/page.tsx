"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Download, Share2 } from "lucide-react";
import { slug, tracks, videos } from "@/lib/data";
import { useVideo } from "@/store/video";
import { usePlayer } from "@/store/player";
import { useUI } from "@/store/ui";
import { useLibrary } from "@/store/library";
import { useMounted } from "@/hooks/useMounted";
import { switchToVideo } from "@/lib/sync";
import VideoCard from "@/components/VideoCard";
import Toggle from "@/components/Toggle";
import ModeToggle from "@/components/ModeToggle";
import MobileVideoControls from "@/components/MobileVideoControls";
// Layout: the video is pinned at the top (theatre band) and never scrolls away; details and "Up next" scroll underneath.
export default function VideoPage(){
 const {id}=useParams<{id:string}>();const v=videos.find(x=>x.id===id);const vs=useVideo();const ui=useUI();const lib=useLibrary();const m=useMounted();const [more,setMore]=useState(false);
 const setSlot=useCallback((el:HTMLDivElement|null)=>useVideo.getState().set({pageSlot:el}),[]);
 useEffect(()=>{if(v)useVideo.getState().open(v.id)},[v?.id]);
 useEffect(()=>()=>{setTimeout(()=>{const s=useVideo.getState();if(s.pageSlot)return;if(!s.id)return;if(s.playing&&window.innerWidth>=768)s.set({mini:true});else s.set({playing:false})},0)},[]);
 if(!v) return <div className="p-10 text-center"><h1 className="text-2xl font-bold">Video not found</h1><Link href="/video" className="underline">Browse videos</Link></div>;
 const tr=v.linkedTrack?tracks.find(x=>x.id===v.linkedTrack):undefined;const up=videos.filter(x=>x.id!==v.id);const saved=m&&lib.saved.includes("vid-"+v.id);const active=vs.id===v.id;const inMini=vs.mini&&active;
 const watch=()=>{const p=usePlayer.getState();if(tr&&p.playing&&p.current===tr.id)switchToVideo(tr);else vs.open(v.id)};
 const act="flex items-center gap-2 bg-white/10 hover:bg-white/20 rounded-full px-4 h-9 text-sm font-bold";
 return <div>
  <div className="sticky top-0 z-20 bg-black border-b border-white/10">
   <div className="mx-auto" style={{width:"min(100%, max(320px, calc((100vh - 240px) * 16 / 9)))"}}>
    <div ref={setSlot} className="relative aspect-video bg-black overflow-hidden">
     {!active&&<div className="absolute inset-0 grid place-items-center text-center p-4"><div><p className="font-bold mb-1">Not playing as video</p><p className="text-sm text-muted mb-4">{tr?"This song is playing as audio.":"Press play to start."}</p><button onClick={watch} className="bg-white text-black font-bold rounded-full px-6 py-2.5 text-sm hover:scale-105 transition">Watch video</button></div></div>}
     {inMini&&<div className="absolute inset-0 grid place-items-center text-center p-4"><div><p className="font-bold">Playing in the miniplayer</p><button onClick={()=>vs.set({mini:false})} className="mt-3 bg-white text-black font-bold rounded-full px-5 py-2 text-sm">Bring it back</button></div></div>}</div>
    {active&&<MobileVideoControls track={tr} dur={v.duration}/>}</div></div>
  <div className="px-4 md:px-8 pb-12 max-w-[1280px] mx-auto">
   <h1 className="text-xl md:text-3xl font-extrabold mt-5 break-words">{v.title}</h1>
   <div className="flex flex-wrap items-center gap-x-4 gap-y-3 mt-3"><Link href={`/artist/${slug(v.artist)}`} className="font-bold hover:underline">{v.artist}</Link><span className="text-sm text-muted">Video • {Math.floor(v.duration/60)}:{String(Math.floor(v.duration%60)).padStart(2,"0")}</span>
    {tr&&<span className="flex items-center gap-2 text-sm text-muted">Playing as<ModeToggle mode={active?"video":"audio"} track={tr}/></span>}
    <div className="sm:ml-auto flex flex-wrap gap-2"><button onClick={()=>lib.toggleSave("vid-"+v.id)} aria-pressed={saved} className={act}>{saved?"Saved":"Save"}</button><button onClick={()=>ui.share(location.href)} className={act}><Share2 size={16}/>Share</button><button onClick={()=>ui.open("premium")} className={act}><Download size={16}/>Download</button></div></div>
   <div className="mt-4 bg-card rounded-lg p-4 max-w-[900px]"><p className={`text-sm text-muted ${more?"":"line-clamp-2"}`}>{v.desc}</p><button onClick={()=>setMore(x=>!x)} className="text-sm font-bold mt-2 hover:underline">{more?"Show less":"Show more"}</button></div>
   <p className="hidden md:block text-xs text-muted mt-3">Keyboard: Space play/pause, ← → seek 5 seconds, M mute, F full screen. Double-click the video for full screen.</p>
   <section className="mt-8" aria-label="Up next"><div className="flex flex-wrap items-center justify-between gap-3 mb-3"><h2 className="text-xl font-bold">Up next</h2><div className="w-full sm:w-[280px] [&>div]:py-1"><Toggle k="autoplay" title="Autoplay next video"/></div></div>
    <div className="grid gap-2 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 -mx-3">{up.map(x=><VideoCard key={x.id} v={x}/>)}</div></section></div></div>}
