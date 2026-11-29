"use client";
import { useEffect } from "react";
import { Minimize2, Pause, Play, Repeat, Shuffle, SkipBack, SkipForward } from "lucide-react";
import { tracks } from "@/lib/data";
import { usePlayer } from "@/store/player";
import { useProgress } from "@/store/progress";
import { useUI } from "@/store/ui";
import { audioRef } from "@/lib/audioRef";
import ImagePlaceholder from "./ImagePlaceholder";
import SaveButton from "./SaveButton";
import Slider from "./Slider";
const fmt=(s:number)=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;
export default function FullscreenPlayer(){
 const {fs,setFs}=useUI();const p=usePlayer();const {pos,dur}=useProgress();const t=tracks.find(x=>x.id===p.current);
 useEffect(()=>{if(!fs||!t)return;const h=(e:KeyboardEvent)=>e.key==="Escape"&&setFs(false);window.addEventListener("keydown",h);
  document.documentElement.requestFullscreen?.().catch(()=>{});
  return()=>{window.removeEventListener("keydown",h);if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}},[fs,setFs,t]);
 if(!fs||!t) return null;
 const seek=(v:number)=>{if(audioRef.el)audioRef.el.currentTime=v;useProgress.getState().set({pos:v})};
 const ic="text-white/70 hover:text-white";
 return <div role="dialog" aria-modal="true" aria-label="Full screen player" className="fixed inset-0 z-[140] flex flex-col" style={{background:t.color}}><div className="absolute inset-0 bg-black/55"/>
  <button aria-label="Exit full screen" title="Exit full screen" onClick={()=>setFs(false)} className="absolute top-5 right-5 z-10 text-white/80 hover:text-white"><Minimize2 size={26}/></button>
  <div className="relative flex-1 flex flex-col md:flex-row items-center justify-center gap-10 p-8 min-h-0">
   <ImagePlaceholder src={t.cover} color={t.color} className="w-[min(55vh,70vw)] shadow-2xl" rounded="rounded-lg"/>
   <div className="w-full max-w-[520px]"><div className="flex items-center gap-4"><div className="min-w-0 flex-1"><h2 className="text-4xl font-extrabold truncate">{t.title}</h2><p className="text-lg text-white/70 truncate">{t.artist}</p></div><SaveButton id={t.id}/></div>
    <div className="flex items-center gap-2 text-xs text-white/70 mt-8"><span className="w-10 text-right">{fmt(pos)}</span><div className="flex-1"><Slider label="Seek" value={pos} max={dur||t.duration} disabled={!t.src} onChange={seek}/></div><span className="w-10">{fmt(dur||t.duration)}</span></div>
    <div className="flex items-center justify-center gap-7 mt-6"><button aria-label="Shuffle" title="Shuffle" onClick={()=>p.set({shuffle:!p.shuffle})} className={p.shuffle?"text-accent":ic}><Shuffle/></button>
     <button aria-label="Previous" title="Previous" onClick={p.prev} className={ic}><SkipBack fill="currentColor"/></button>
     <button aria-label="Play/Pause" title={p.playing?"Pause":"Play"} onClick={()=>p.playing?p.toggle():p.play()} className="w-14 h-14 rounded-full bg-white text-black grid place-items-center hover:scale-105 transition">{p.playing?<Pause fill="black"/>:<Play fill="black"/>}</button>
     <button aria-label="Next" title="Next" onClick={p.next} className={ic}><SkipForward fill="currentColor"/></button>
     <button aria-label="Repeat" title="Repeat" onClick={()=>p.set({repeat:!p.repeat})} className={p.repeat?"text-accent":ic}><Repeat/></button></div>
    {!t.src&&<p className="text-xs text-amber-300 text-center mt-4">No audio source set for this track.</p>}</div></div></div>}
