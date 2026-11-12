"use client";
import { useState } from "react";
import { ChevronDown, Heart, Pause, Play, Repeat, Shuffle, SkipBack, SkipForward } from "lucide-react";
import { tracks } from "@/lib/data";
import { usePlayer } from "@/store/player";
import { useProgress } from "@/store/progress";
import { audioRef } from "@/lib/audioRef";
import ImagePlaceholder from "./ImagePlaceholder";
import MobileVideoBar from "./MobileVideoBar";
import { useVideo } from "@/store/video";
function AudioMobilePlayer(){
 const p=usePlayer();const {pos,dur}=useProgress();const [open,setOpen]=useState(false);const t=tracks.find(x=>x.id===p.current)!;const liked=p.liked.includes(t.id);
 const PP=<button aria-label="Play/Pause" title="Play/Pause" onClick={()=>p.playing?p.toggle():p.play()} className="w-12 h-12 rounded-full bg-white text-black grid place-items-center">{p.playing?<Pause fill="black"/>:<Play fill="black"/>}</button>;
 if(open) return <div className="md:hidden fixed inset-0 z-[90] flex flex-col p-6" style={{background:`linear-gradient(${t.color},#000 70%)`}}>
  <button aria-label="Collapse player" title="Collapse player" onClick={()=>setOpen(false)}><ChevronDown/></button>
  <div className="flex-1 grid place-items-center"><ImagePlaceholder src={t.cover} color={t.color} className="w-full max-w-[340px]" rounded="rounded-lg"/></div>
  <div className="flex justify-between items-center"><div className="min-w-0"><h2 className="text-2xl font-bold truncate">{t.title}</h2><p className="text-muted">{t.artist}</p></div><button aria-label="Like" title="Like" onClick={()=>p.toggleLike(t.id)}><Heart fill={liked?"#1ed760":"none"} className={liked?"text-accent":""}/></button></div>
  <input aria-label="Seek" title="Seek" type="range" min={0} max={dur||1} value={pos} disabled={!t.src} onChange={e=>{if(audioRef.el)audioRef.el.currentTime=+e.target.value;useProgress.getState().set({pos:+e.target.value})}} className="w-full accent-white mt-4"/>
  <div className="flex justify-between text-xs text-muted"><span>{Math.floor(pos/60)}:{String(Math.floor(pos%60)).padStart(2,"0")}</span><span>{Math.floor((dur||t.duration)/60)}:{String(Math.floor((dur||t.duration)%60)).padStart(2,"0")}</span></div>
  <div className="flex justify-between items-center my-6"><button aria-label="Shuffle" title="Shuffle" onClick={()=>p.set({shuffle:!p.shuffle})} className={p.shuffle?"text-accent":"text-muted"}><Shuffle/></button><button aria-label="Previous" title="Previous" onClick={p.prev}><SkipBack fill="white"/></button>{PP}<button aria-label="Next" title="Next" onClick={p.next}><SkipForward fill="white"/></button><button aria-label="Repeat" title="Repeat" onClick={()=>p.set({repeat:!p.repeat})} className={p.repeat?"text-accent":"text-muted"}><Repeat/></button></div></div>;
 return <div className="md:hidden mx-2 mb-1 rounded-lg flex items-center gap-3 p-2" style={{background:t.color}}><button onClick={()=>setOpen(true)} aria-label="Expand player" title="Expand player" className="flex items-center gap-3 flex-1 min-w-0 text-left"><ImagePlaceholder src={t.cover} color={t.color} className="w-10"/><span className="min-w-0"><span className="block text-sm font-bold truncate">{t.title}</span><span className="block text-xs opacity-80 truncate">{t.artist}</span></span></button>
  <button aria-label="Like" title="Like" onClick={()=>p.toggleLike(t.id)}><Heart size={20} fill={liked?"#fff":"none"}/></button>{PP}</div>}

export default function MobilePlayer(){const v=useVideo();return v.id?<MobileVideoBar/>:<AudioMobilePlayer/>}
