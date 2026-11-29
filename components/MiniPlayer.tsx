"use client";
import { useCallback, useRef, useState } from "react";
import { Maximize2, Pause, Play, SkipBack, SkipForward, X } from "lucide-react";
import { tracks, videos } from "@/lib/data";
import ModeToggle from "./ModeToggle";
import { usePlayer } from "@/store/player";
import { useProgress } from "@/store/progress";
import { useUI } from "@/store/ui";
import { useVideo } from "@/store/video";
import { hasLinkedAudio, seekLinkedMedia } from "@/lib/sync";
import { toggleFs } from "@/lib/videoRef";
import ImagePlaceholder from "./ImagePlaceholder";
import Slider from "./Slider";
const fmt=(s:number)=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;
function AudioMini(){
 const {setMini}=useUI();const p=usePlayer();const t=tracks.find(x=>x.id===p.current);if(!t)return null;
 return <div role="dialog" aria-label="Miniplayer" className="hidden md:block fixed bottom-24 right-4 z-[125] w-[300px] bg-[#282828] rounded-lg p-3 shadow-2xl">
  <div className="flex items-center gap-3"><ImagePlaceholder src={t.cover} color={t.color} className="w-12"/><div className="min-w-0 flex-1"><p className="text-sm font-bold truncate">{t.title}</p><p className="text-xs text-muted truncate">{t.artist}</p></div><button aria-label="Close miniplayer" title="Close miniplayer" onClick={()=>setMini(false)} className="text-muted hover:text-white self-start"><X size={16}/></button></div>
  <div className="flex items-center justify-center gap-5 mt-3"><button aria-label="Previous" title="Previous" onClick={p.prev} className="text-muted hover:text-white"><SkipBack size={18} fill="currentColor"/></button>
   <button aria-label="Play/Pause" title={p.playing?"Pause":"Play"} onClick={()=>p.playing?p.toggle():p.play()} className="w-8 h-8 rounded-full bg-white text-black grid place-items-center">{p.playing?<Pause size={16} fill="black"/>:<Play size={16} fill="black"/>}</button>
   <button aria-label="Next" title="Next" onClick={p.next} className="text-muted hover:text-white"><SkipForward size={18} fill="currentColor"/></button></div></div>}
function VideoMini(){
 const v=useVideo();const progress=useProgress();const vid=videos.find(x=>x.id===v.id);const [pos,setPos]=useState<{x:number;y:number}|null>(null);const card=useRef<HTMLDivElement>(null);
 const setSlot=useCallback((el:HTMLDivElement|null)=>useVideo.getState().set({miniSlot:el}),[]);
 if(!vid)return null;
 const linkedAudio=hasLinkedAudio(vid);const timelinePosition=linkedAudio?progress.pos:v.pos;const track=tracks.find(item=>item.id===vid.linkedTrack);
 const timelineDuration=linkedAudio?(progress.dur||track?.duration||vid.duration):(v.dur||vid.duration);
 const seek=(time:number)=>seekLinkedMedia(linkedAudio?time+(vid.offset??0):time);
 const start=(e:React.PointerEvent)=>{if((e.target as HTMLElement).closest("button"))return;const c=card.current;if(!c)return;const b=c.getBoundingClientRect();const dx=e.clientX-b.left,dy=e.clientY-b.top;
  const mv=(ev:PointerEvent)=>setPos({x:Math.max(0,Math.min(window.innerWidth-b.width,ev.clientX-dx)),y:Math.max(0,Math.min(window.innerHeight-b.height,ev.clientY-dy))});
  const up=()=>{window.removeEventListener("pointermove",mv);window.removeEventListener("pointerup",up)};window.addEventListener("pointermove",mv);window.addEventListener("pointerup",up)};
 return <div ref={card} role="dialog" aria-label="Video miniplayer" className="fixed z-[125] w-[calc(100vw-16px)] max-w-[360px] md:w-[360px] bg-[#181818] rounded-lg shadow-2xl overflow-hidden right-2 bottom-16 md:right-4 md:bottom-24" style={pos?{left:pos.x,top:pos.y}:undefined}>
  <div onPointerDown={start} className="flex items-center gap-2 px-3 py-2 cursor-move select-none"><p className="text-sm font-bold truncate flex-1">{vid.title} <span className="text-muted font-normal">• {vid.artist}</span></p>
   {track&&<ModeToggle mode="video" track={track}/>}
   <button aria-label="Full screen" title="Full screen" onClick={toggleFs} className="text-muted hover:text-white"><Maximize2 size={16}/></button><button aria-label="Close video" title="Close video" onClick={()=>{v.set({prefer:"audio"});v.close()}} className="text-muted hover:text-white"><X size={18}/></button></div>
  <div ref={setSlot} className="aspect-video bg-black"/>
  <div className="flex items-center gap-3 px-3 py-2"><button aria-label={v.playing?"Pause":"Play"} title={v.playing?"Pause":"Play"} onClick={()=>v.set({playing:!v.playing})} className="w-8 h-8 rounded-full bg-white text-black grid place-items-center shrink-0">{v.playing?<Pause size={16} fill="black"/>:<Play size={16} fill="black"/>}</button>
   <span className="text-xs text-muted w-9 text-right">{fmt(timelinePosition)}</span><div className="flex-1"><Slider label="Seek" value={timelinePosition} max={timelineDuration||1} onChange={seek}/></div><span className="text-xs text-muted w-9">{fmt(timelineDuration)}</span></div></div>}
export default function MiniPlayer(){
 const {mini}=useUI();const v=useVideo();
 if(v.id&&v.mini) return <VideoMini/>;
 if(!mini) return null;
 return <AudioMini/>}
