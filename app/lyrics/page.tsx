"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, LocateFixed, Minus, Play, Plus } from "lucide-react";
import { tracks } from "@/lib/data";
import { lyricsFor } from "@/lib/lyrics";
import { usePlayer } from "@/store/player";
import { useProgress } from "@/store/progress";
import { audioRef } from "@/lib/audioRef";
const SIZES=["text-3xl md:text-4xl","text-4xl md:text-5xl","text-5xl md:text-6xl"];
export default function Lyrics(){
 const r=useRouter();const {current,playing,play}=usePlayer();const {pos}=useProgress();const t=tracks.find(x=>x.id===current);
 const lines=useMemo(()=>t?lyricsFor(t):[],[t]);const [manual,setManual]=useState(0);const [size,setSize]=useState(1);const [follow,setFollow]=useState(true);const refs=useRef<(HTMLButtonElement|null)[]>([]);
 const byPos=lines.reduce((k,l,i)=>pos>=l.t?i:k,0);const idx=t?.src?byPos:manual;
 useEffect(()=>{setManual(0)},[t?.id]);
 useEffect(()=>{if(follow&&t)refs.current[idx]?.scrollIntoView({block:"center",behavior:"smooth"})},[idx,follow,t?.id]);
 const seek=(i:number)=>{if(!lines.length)return;const k=Math.max(0,Math.min(lines.length-1,i));setManual(k);useProgress.getState().set({pos:lines[k].t});if(audioRef.el&&t?.src)audioRef.el.currentTime=lines[k].t};
 useEffect(()=>{const h=(e:KeyboardEvent)=>{const tag=(e.target as HTMLElement)?.tagName;if(["INPUT","TEXTAREA","SELECT"].includes(tag))return;if(e.key==="ArrowDown"){e.preventDefault();seek(idx+1)}else if(e.key==="ArrowUp"){e.preventDefault();seek(idx-1)}};window.addEventListener("keydown",h);return()=>window.removeEventListener("keydown",h)});
 if(!t)return <div className="min-h-full grid place-items-center p-8 text-center text-muted">Nothing is playing. Choose a song to view its lyrics.</div>;
 if(!lines.length)return <div className="min-h-full grid place-items-center p-8 text-center" style={{background:t.color}}><div><p className="font-bold text-lg">Lyrics aren&apos;t available for this release yet.</p><button onClick={()=>r.back()} className="mt-4 rounded-full bg-white/15 px-4 py-2 text-sm font-bold hover:bg-white/25">Go back</button></div></div>;
 const light=`color-mix(in srgb, ${t.color} 30%, white)`;
 return <div className="min-h-full relative" style={{background:`color-mix(in srgb, ${t.color} 55%, black)`}}>
  <div className="sticky top-0 z-10 px-4 py-3 sm:px-6 sm:py-4" style={{background:`color-mix(in srgb, ${t.color} 55%, black)`}}>
   <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
    <div className="flex min-w-0 items-center gap-3">
     <button aria-label="Close lyrics" title="Close lyrics" onClick={()=>r.back()} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-black/25 text-white/80 hover:text-white"><ChevronDown size={24}/></button>
     <div className="min-w-0 flex-1"><p className="font-bold truncate">{t.title}</p><p className="text-sm text-white/70 truncate">{t.artist}</p></div>
     <div className="flex items-center gap-1">
      <button aria-label="Smaller text" title="Smaller text" disabled={size===0} onClick={()=>setSize(s=>s-1)} className="grid h-9 w-9 place-items-center rounded-full bg-black/30 hover:bg-black/50 disabled:opacity-40"><Minus size={16}/></button>
      <button aria-label="Larger text" title="Larger text" disabled={size===2} onClick={()=>setSize(s=>s+1)} className="grid h-9 w-9 place-items-center rounded-full bg-black/30 hover:bg-black/50 disabled:opacity-40"><Plus size={16}/></button>
     </div>
    </div>
    <div className="flex items-center justify-end gap-2 sm:ml-auto">
     <button onClick={()=>setFollow(f=>!f)} aria-label="Toggle lyrics auto-scroll" aria-pressed={follow} title="Keep the current line centered" className={`inline-flex h-9 items-center justify-center gap-2 rounded-full px-3 text-sm font-bold ${follow?"bg-white text-black":"bg-black/30 hover:bg-black/50"}`}><LocateFixed size={16}/><span className="hidden sm:inline">Auto-scroll</span></button>
     <button aria-label="Play from this line" title={playing?"Playing":"Play"} onClick={()=>{seek(idx);play()}} className="inline-flex h-9 items-center justify-center gap-2 rounded-full bg-black/30 px-3 text-sm font-bold hover:bg-black/50"><Play size={16} fill="currentColor"/><span className="hidden sm:inline">{playing?"Playing":"Play"}</span></button>
    </div>
   </div>
  </div>
  <div className="px-4 py-[25vh] space-y-6 sm:px-6 sm:py-[35vh] sm:space-y-8 md:px-16" role="list">{lines.map((l,i)=><button key={i} role="listitem" ref={el=>{refs.current[i]=el}} onClick={()=>seek(i)} aria-current={i===idx?"true":undefined}
   className={`block text-left font-extrabold leading-tight tracking-tight transition-colors duration-300 ${SIZES[size]} hover:underline`} style={{color:i===idx?"#fff":light,opacity:i<idx?0.45:1}}>{l.l}</button>)}</div>
  <p className="px-4 pb-10 text-xs text-white/60 sm:px-6 md:px-16">Tap a line to jump to it, or use the up and down arrow keys.{!t.src&&" This track has no audio source, so lines follow your taps instead of playback."}</p></div>}
