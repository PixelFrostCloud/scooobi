"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shuffle, SkipBack, SkipForward, Play, Pause, Repeat, Volume2, VolumeX, ListMusic, Mic2, PictureInPicture2, Maximize2, Music2 } from "lucide-react";
import { tracks } from "@/lib/data";
import { usePlayer } from "@/store/player";
import { useUI } from "@/store/ui";
import { useProgress } from "@/store/progress";
import { audioRef } from "@/lib/audioRef";
import ImagePlaceholder from "./ImagePlaceholder";
import SaveButton from "./SaveButton";
import Slider from "./Slider";
import VideoBar from "./VideoBar";
import ModeToggle from "./ModeToggle";
import { useVideo } from "@/store/video";
const fmt=(s:number)=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;
function AudioBar(){
 const p=usePlayer();const {pos,dur}=useProgress();const t=tracks.find(x=>x.id===p.current);const ui=useUI();const router=useRouter();
 if(!t)return <footer className="hidden lg:flex h-[80px] px-4 items-center gap-3 shrink-0 border-t border-white/5"><div className="w-12 h-12 rounded-md bg-card text-muted grid place-items-center"><Music2 size={20}/></div><div><p className="text-sm font-semibold">Nothing playing</p><p className="text-xs text-muted">Choose a song to start listening.</p></div></footer>;
 const seek=(v:number)=>{if(audioRef.el)audioRef.el.currentTime=v;useProgress.getState().set({pos:v})};
 const ic="text-muted hover:text-white";
 return <footer className="hidden lg:grid h-[80px] px-3 grid-cols-[minmax(160px,24%)_minmax(220px,40%)_minmax(220px,36%)] items-center shrink-0 relative">
  <div className="flex items-center gap-3 min-w-0"><ImagePlaceholder src={t.cover} color={t.color} className="w-14"/><div className="min-w-0"><Link href={"/track/"+t.id} className="block truncate text-sm hover:underline">{t.title}</Link><p className="truncate text-xs text-muted">{t.artist}</p></div><SaveButton id={t.id} className="ml-2"/></div>
  <div className="flex flex-col items-center gap-1"><div className="flex items-center gap-5">
   <button aria-label="Shuffle" title="Enable shuffle" onClick={()=>p.set({shuffle:!p.shuffle})} className={p.shuffle?"text-accent":ic}><Shuffle size={18}/></button>
   <button aria-label="Previous" title="Previous" onClick={p.prev} className={ic}><SkipBack size={20} fill="currentColor"/></button>
   <button aria-label="Play/Pause" title={p.playing?"Pause":"Play"} onClick={()=>p.playing?p.toggle():p.play()} className="w-8 h-8 rounded-full bg-white text-black grid place-items-center hover:scale-105">{p.playing?<Pause size={16} fill="black"/>:<Play size={16} fill="black"/>}</button>
   <button aria-label="Next" title="Next" onClick={p.next} className={ic}><SkipForward size={20} fill="currentColor"/></button>
   <button aria-label="Repeat" title="Enable repeat" onClick={()=>p.set({repeat:!p.repeat})} className={p.repeat?"text-accent":ic}><Repeat size={18}/></button></div>
   <div className="flex items-center gap-2 w-full text-xs text-muted"><span className="w-10 text-right">{fmt(pos)}</span>
    <Slider label="Seek" value={pos} max={dur||t.duration} disabled={!t.src} onChange={seek} className="flex-1"/><span className="w-10">{fmt(dur||t.duration)}</span></div>
   {!t.src&&p.playing&&<p className="absolute bottom-0 text-[10px] text-amber-400">No audio source set for this track. See lib/audioConfig.ts</p>}</div>
  <div className="flex items-center gap-3 justify-end">
  <ModeToggle mode="audio" track={t}/>{t.mediaType!=="video"&&<Link href="/lyrics" aria-label="Lyrics" title="Lyrics" className={ic}><Mic2 size={18}/></Link>}<button aria-label="Queue" title="Queue" onClick={()=>window.innerWidth<1024?router.push("/queue"):p.set(p.rightOpen&&p.rightView==="queue"?{rightOpen:false}:{rightOpen:true,rightView:"queue"})} className={p.rightOpen&&p.rightView==="queue"?"text-accent":ic}><ListMusic size={18}/></button>
   <button aria-label="Now playing view" title="Now playing view" onClick={()=>p.set(p.rightOpen&&p.rightView==="now"?{rightOpen:false}:{rightOpen:true,rightView:"now"})} className={p.rightOpen&&p.rightView==="now"?"text-accent":ic}><Music2 size={18}/></button>
   <button aria-label="Mute" title={p.volume?"Mute":"Unmute"} onClick={()=>p.setVolume(p.volume?0:0.8)} className={ic}>{p.volume?<Volume2 size={18}/>:<VolumeX size={18}/>}</button>
   <div className="w-[93px]"><Slider label="Volume" value={p.volume} max={1} step={0.01} onChange={p.setVolume}/></div>
   <button aria-label="Miniplayer" title="Miniplayer" onClick={()=>ui.setMini(!ui.mini)} className={ui.mini?"text-accent":ic}><PictureInPicture2 size={18}/></button>
   <button aria-label="Full screen" title="Full screen" onClick={()=>ui.setFs(true)} className={ic}><Maximize2 size={18}/></button>
   </div></footer>}

export default function BottomMusicPlayer(){const v=useVideo();return v.id?<VideoBar/>:<AudioBar/>}
