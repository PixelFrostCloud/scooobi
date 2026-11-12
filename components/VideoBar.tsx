"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Maximize2, Pause, PictureInPicture2, Play, RotateCcw, RotateCw, SkipBack, SkipForward, Volume2, VolumeX, X } from "lucide-react";
import { tracks, videos } from "@/lib/data";
import ModeToggle from "./ModeToggle";
import VideoMirror from "./VideoMirror";
import { useVideo } from "@/store/video";
import { toggleFs } from "@/lib/videoRef";
import Slider from "./Slider";
const fmt=(s:number)=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;
const RATES=[0.5,0.75,1,1.25,1.5,2];
// Replaces the audio controls in the bottom bar while a video is open.
export default function VideoBar(){
 const v=useVideo();const r=useRouter();const path=usePathname();const [speed,setSpeed]=useState(false);
 const vid=videos.find(x=>x.id===v.id);if(!vid)return null;
 const tr=vid.linkedTrack?tracks.find(x=>x.id===vid.linkedTrack):undefined;const i=videos.findIndex(x=>x.id===vid.id);const go=(k:number)=>{const n=videos[(i+k+videos.length)%videos.length];v.open(n.id);if(path.startsWith("/video/"))r.replace("/video/"+n.id)};
 const toggle=()=>{if(v.ended){v.seek(0);v.set({playing:true,ended:false})}else v.set({playing:!v.playing})};
 const ic="text-muted hover:text-white";
 return <footer className="hidden md:grid h-[80px] px-3 grid-cols-[minmax(180px,30%)_minmax(300px,40%)_minmax(180px,30%)] items-center shrink-0 relative">
  <div className="flex items-center gap-3 min-w-0"><Link href={"/video/"+vid.id} title="Open video page" className="shrink-0 w-[120px] aspect-video rounded overflow-hidden bg-card relative"><VideoMirror className="w-full h-full"/></Link>
   <div className="min-w-0"><Link href={"/video/"+vid.id} className="block truncate text-sm hover:underline">{vid.title}</Link><p className="truncate text-xs text-muted">{vid.artist} • Video</p></div></div>
  <div className="flex flex-col items-center gap-1"><div className="flex items-center gap-5">
   <button aria-label="Back 10 seconds" title="Back 10 seconds" onClick={()=>v.skip(-10)} className={ic}><RotateCcw size={18}/></button>
   <button aria-label="Previous video" title="Previous video" onClick={()=>go(-1)} className={ic}><SkipBack size={20} fill="currentColor"/></button>
   <button aria-label={v.playing?"Pause":"Play"} title={v.playing?"Pause":"Play"} onClick={toggle} className="w-8 h-8 rounded-full bg-white text-black grid place-items-center hover:scale-105">{v.playing?<Pause size={16} fill="black"/>:<Play size={16} fill="black"/>}</button>
   <button aria-label="Next video" title="Next video" onClick={()=>go(1)} className={ic}><SkipForward size={20} fill="currentColor"/></button>
   <button aria-label="Forward 10 seconds" title="Forward 10 seconds" onClick={()=>v.skip(10)} className={ic}><RotateCw size={18}/></button></div>
   <div className="flex items-center gap-2 w-full text-xs text-muted"><span className="w-10 text-right">{fmt(v.pos)}</span><Slider label="Seek" value={v.pos} max={v.dur||vid.duration} onChange={t=>v.seek(t)} className="flex-1"/><span className="w-10">{fmt(v.dur||vid.duration)}</span></div></div>
  <div className="flex items-center gap-3 justify-end relative">
   {tr&&<ModeToggle mode="video" track={tr}/>}
   <span className="relative"><button aria-label="Playback speed" title="Playback speed" aria-haspopup="menu" onClick={()=>setSpeed(s=>!s)} className={`text-xs font-bold border rounded-full px-2.5 py-1 ${v.rate!==1?"border-accent text-accent":"border-white/30 text-muted hover:text-white hover:border-white"}`}>{v.rate}x</button>
    {speed&&<><div className="fixed inset-0 z-40" onClick={()=>setSpeed(false)}/><div role="menu" className="absolute bottom-full right-0 mb-3 z-50 w-[120px] bg-[#282828] rounded-md p-1 shadow-2xl">{RATES.map(x=><button key={x} role="menuitem" onClick={()=>{v.set({rate:x});setSpeed(false)}} className={`w-full text-left px-3 py-2 rounded text-sm hover:bg-white/10 ${v.rate===x?"text-accent":""}`}>{x}x</button>)}</div></>}</span>
   <button aria-label={v.muted?"Unmute":"Mute"} title={v.muted?"Unmute":"Mute"} onClick={()=>v.set({muted:!v.muted})} className={ic}>{v.muted||v.volume===0?<VolumeX size={18}/>:<Volume2 size={18}/>}</button>
   <div className="w-[93px]"><Slider label="Volume" value={v.muted?0:v.volume} max={1} step={0.01} onChange={x=>v.set({volume:x,muted:false})}/></div>
   <button aria-label="Miniplayer" title="Miniplayer" onClick={()=>v.set({mini:!v.mini})} className={v.mini?"text-accent":ic}><PictureInPicture2 size={18}/></button>
   <button aria-label="Full screen" title="Full screen" onClick={toggleFs} className={ic}><Maximize2 size={18}/></button>
   <button aria-label="Close video" title="Close video and return to music" onClick={()=>{v.set({prefer:"audio"});v.close()}} className={ic}><X size={18}/></button></div></footer>}
