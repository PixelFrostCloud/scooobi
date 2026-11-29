"use client";
import { Maximize2, Pause, Play, RotateCcw, RotateCw, Volume2, VolumeX } from "lucide-react";
import { Track } from "@/lib/data";
import { useVideo } from "@/store/video";
import { seekLinkedMedia } from "@/lib/sync";
import { toggleFs } from "@/lib/videoRef";
import ModeToggle from "./ModeToggle";
import Slider from "./Slider";
const fmt=(s:number)=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;
// Controls pinned under the video on phones (the bottom bar is desktop/tablet only).
export default function MobileVideoControls({track,dur}:{track?:Track;dur:number}){
 const v=useVideo();const toggle=()=>{if(v.ended){seekLinkedMedia(0);v.set({playing:true,ended:false})}else v.set({playing:!v.playing})};const ic="text-white/80 hover:text-white p-1.5";
 return <div className="md:hidden px-3 pt-2 pb-2 bg-black"><div className="flex items-center gap-2 text-xs text-muted"><span className="w-9 text-right">{fmt(v.pos)}</span><div className="flex-1"><Slider label="Seek" value={v.pos} max={v.dur||dur} onChange={seekLinkedMedia}/></div><span className="w-9">{fmt(v.dur||dur)}</span></div>
  <div className="flex items-center justify-between mt-1"><div className="flex items-center gap-1"><button aria-label="Back 10 seconds" onClick={()=>v.skip(-10)} className={ic}><RotateCcw size={20}/></button>
   <button aria-label={v.playing?"Pause":"Play"} onClick={toggle} className="w-10 h-10 rounded-full bg-white text-black grid place-items-center">{v.playing?<Pause size={18} fill="black"/>:<Play size={18} fill="black"/>}</button>
   <button aria-label="Forward 10 seconds" onClick={()=>v.skip(10)} className={ic}><RotateCw size={20}/></button></div>
   <div className="flex items-center gap-2">{track&&<ModeToggle mode="video" track={track}/>}<button aria-label={v.muted?"Unmute":"Mute"} onClick={()=>v.set({muted:!v.muted})} className={ic}>{v.muted||v.volume===0?<VolumeX size={20}/>:<Volume2 size={20}/>}</button><button aria-label="Full screen" onClick={toggleFs} className={ic}><Maximize2 size={20}/></button></div></div></div>}
