"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Heart, Pause, Play, Repeat, Shuffle, SkipBack, SkipForward, Music2 } from "lucide-react";
import { tracks } from "@/lib/data";
import { usePlayer } from "@/store/player";
import { useProgress } from "@/store/progress";
import { audioRef } from "@/lib/audioRef";
import { lyricsFor } from "@/lib/lyrics";
import ImagePlaceholder from "./ImagePlaceholder";
import MobileVideoBar from "./MobileVideoBar";
import { useVideo } from "@/store/video";
import ModeToggle from "./ModeToggle";
import Slider from "./Slider";
function AudioMobilePlayer(){
 const p=usePlayer();const {pos,dur}=useProgress();const [open,setOpen]=useState(false);const router=useRouter();const t=tracks.find(x=>x.id===p.current);const lines=useMemo(()=>t?lyricsFor(t):[],[t]);const lyricIndex=lines.reduce((index,line,i)=>pos>=line.t?i:index,0);if(!t)return <div className="lg:hidden mx-2 mb-1 rounded-lg flex items-center gap-3 p-3 bg-card text-muted"><Music2 size={20}/><span><span className="block text-sm font-semibold text-white">Nothing playing</span><span className="block text-xs">Choose a song to get started.</span></span></div>;const liked=p.liked.includes(t.id);
 const PP=<button aria-label="Play/Pause" title="Play/Pause" onClick={()=>p.playing?p.toggle():p.play()} className="w-12 h-12 rounded-full bg-white text-black grid place-items-center">{p.playing?<Pause fill="black"/>:<Play fill="black"/>}</button>;
 const seekToLine=(time:number)=>{if(audioRef.el&&t.src)audioRef.el.currentTime=time;useProgress.getState().set({pos:time})};
 const openLyrics=()=>{setOpen(false);router.push("/lyrics")};
 if(open) return <div className="lg:hidden fixed inset-0 z-[90] flex flex-col overflow-y-auto overscroll-contain px-4" style={{paddingTop:"max(1rem, env(safe-area-inset-top))",paddingBottom:"max(1rem, env(safe-area-inset-bottom))",background:`linear-gradient(180deg, color-mix(in srgb, ${t.color} 62%, #101010) 0%, #080808 68%)`}}>
  <div className="flex items-center justify-between gap-3 py-2"><button aria-label="Collapse player" title="Collapse player" onClick={()=>setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full bg-black/20 text-white/80 hover:text-white"><ChevronDown/></button><span className="text-xs font-bold uppercase tracking-[0.18em] text-white/65">Now playing</span><ModeToggle mode="audio" track={t}/></div>
  <div className="grid place-items-center py-2"><div style={{width:"min(72vw, 320px, 30vh)"}}><ImagePlaceholder src={t.cover} color={t.color} className="w-full shadow-2xl" rounded="rounded-xl"/></div></div>
  <div className="flex justify-between items-center"><div className="min-w-0"><h2 className="text-2xl font-bold truncate">{t.title}</h2><p className="text-muted">{t.artist}</p></div><button aria-label="Like" title="Like" onClick={()=>p.toggleLike(t.id)}><Heart fill={liked?"#1ed760":"none"} className={liked?"text-accent":""}/></button></div>
  <Slider label="Seek" value={pos} max={dur||t.duration} disabled={!t.src} onChange={value=>{if(audioRef.el)audioRef.el.currentTime=value;useProgress.getState().set({pos:value})}} className="mt-4 mobile-range"/>
  <div className="flex justify-between text-xs tabular-nums text-muted"><span>{Math.floor(pos/60)}:{String(Math.floor(pos%60)).padStart(2,"0")}</span><span>{Math.floor((dur||t.duration)/60)}:{String(Math.floor((dur||t.duration)%60)).padStart(2,"0")}</span></div>
  <div className="flex justify-between items-center my-5"><button aria-label="Shuffle" title="Shuffle" onClick={()=>p.set({shuffle:!p.shuffle})} className={p.shuffle?"text-accent":"text-muted"}><Shuffle/></button><button aria-label="Previous" title="Previous" onClick={p.prev}><SkipBack fill="white"/></button>{PP}<button aria-label="Next" title="Next" onClick={p.next}><SkipForward fill="white"/></button><button aria-label="Repeat" title="Repeat" onClick={()=>p.set({repeat:!p.repeat})} className={p.repeat?"text-accent":"text-muted"}><Repeat/></button></div>
  <section aria-label="Lyrics preview" className="mb-2 pt-3">
   <div className="mb-3 flex items-center justify-between gap-3"><h3 className="text-sm font-bold tracking-wide">Lyrics</h3>{lines.length>0&&<button onClick={openLyrics} className="shrink-0 text-xs font-bold text-white/75 hover:text-white">View full lyrics</button>}</div>
   {lines.length>0?<div className="space-y-2">{lines.slice(lyricIndex,lyricIndex+2).map((line,index)=><button key={`${line.t}-${index}`} onClick={()=>seekToLine(line.t)} className={`block w-full text-left text-lg font-bold leading-snug ${index===0?"text-white":"text-white/45"}`}>{line.l}</button>)}</div>:<p className="text-sm text-white/60">Lyrics aren&apos;t available for this release yet.</p>}
  </section></div>;
 return <div className="lg:hidden mx-2 mb-1 rounded-lg flex items-center gap-3 p-2" style={{background:t.color}}><button onClick={()=>setOpen(true)} aria-label="Expand player" title="Expand player" className="flex items-center gap-3 flex-1 min-w-0 text-left"><ImagePlaceholder src={t.cover} color={t.color} className="w-10"/><span className="min-w-0"><span className="block text-sm font-bold truncate">{t.title}</span><span className="block text-xs opacity-80 truncate">{t.artist}</span></span></button>
  <ModeToggle mode="audio" track={t}/><button aria-label="Like" title="Like" onClick={()=>p.toggleLike(t.id)}><Heart size={20} fill={liked?"#fff":"none"}/></button>{PP}</div>}

export default function MobilePlayer(){const v=useVideo();return v.id?<MobileVideoBar/>:<AudioMobilePlayer/>}
