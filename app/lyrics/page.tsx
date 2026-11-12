"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Minus, Plus, X } from "lucide-react";
import { tracks } from "@/lib/data";
import { lyricsFor } from "@/lib/lyrics";
import { usePlayer } from "@/store/player";
import { useProgress } from "@/store/progress";
import { audioRef } from "@/lib/audioRef";
const SIZES=["text-3xl md:text-4xl","text-4xl md:text-5xl","text-5xl md:text-6xl"];
export default function Lyrics(){
 const r=useRouter();const {current,playing,play}=usePlayer();const {pos}=useProgress();const t=tracks.find(x=>x.id===current)!;
 const lines=useMemo(()=>lyricsFor(t),[t]);const [manual,setManual]=useState(0);const [size,setSize]=useState(1);const [follow,setFollow]=useState(true);const refs=useRef<(HTMLButtonElement|null)[]>([]);
 const byPos=lines.reduce((k,l,i)=>pos>=l.t?i:k,0);const idx=t.src?byPos:manual;
 useEffect(()=>{setManual(0)},[t.id]);
 useEffect(()=>{if(follow)refs.current[idx]?.scrollIntoView({block:"center",behavior:"smooth"})},[idx,follow,t.id]);
 const seek=(i:number)=>{const k=Math.max(0,Math.min(lines.length-1,i));setManual(k);useProgress.getState().set({pos:lines[k].t});if(audioRef.el&&t.src)audioRef.el.currentTime=lines[k].t};
 useEffect(()=>{const h=(e:KeyboardEvent)=>{const tag=(e.target as HTMLElement)?.tagName;if(["INPUT","TEXTAREA","SELECT"].includes(tag))return;if(e.key==="ArrowDown"){e.preventDefault();seek(idx+1)}else if(e.key==="ArrowUp"){e.preventDefault();seek(idx-1)}};window.addEventListener("keydown",h);return()=>window.removeEventListener("keydown",h)});
 const light=`color-mix(in srgb, ${t.color} 30%, white)`;
 return <div className="min-h-full relative" style={{background:`color-mix(in srgb, ${t.color} 55%, black)`}}>
  <div className="sticky top-0 z-10 flex items-center gap-3 px-6 py-4" style={{background:`color-mix(in srgb, ${t.color} 55%, black)`}}>
   <button aria-label="Close lyrics" title="Close lyrics" onClick={()=>r.back()} className="text-white/80 hover:text-white"><ChevronDown size={26}/></button>
   <div className="min-w-0 flex-1"><p className="font-bold truncate">{t.title}</p><p className="text-sm text-white/70 truncate">{t.artist}</p></div>
   <button aria-label="Smaller text" title="Smaller text" disabled={size===0} onClick={()=>setSize(s=>s-1)} className="w-9 h-9 rounded-full bg-black/30 hover:bg-black/50 disabled:opacity-40 grid place-items-center"><Minus size={16}/></button>
   <button aria-label="Larger text" title="Larger text" disabled={size===2} onClick={()=>setSize(s=>s+1)} className="w-9 h-9 rounded-full bg-black/30 hover:bg-black/50 disabled:opacity-40 grid place-items-center"><Plus size={16}/></button>
   <button onClick={()=>setFollow(f=>!f)} aria-pressed={follow} title="Keep the current line centered" className={`px-4 h-9 rounded-full text-sm font-bold ${follow?"bg-white text-black":"bg-black/30 hover:bg-black/50"}`}>Auto-scroll</button>
   <button aria-label="Play from this line" title={playing?"Playing":"Play"} onClick={()=>{seek(idx);play()}} className="px-4 h-9 rounded-full text-sm font-bold bg-black/30 hover:bg-black/50">{playing?"Playing":"Play"}</button></div>
  <div className="px-6 md:px-16 py-[35vh] space-y-8" role="list">{lines.map((l,i)=><button key={i} role="listitem" ref={el=>{refs.current[i]=el}} onClick={()=>seek(i)} aria-current={i===idx?"true":undefined}
   className={`block text-left font-extrabold leading-tight tracking-tight transition-colors duration-300 ${SIZES[size]} hover:underline`} style={{color:i===idx?"#fff":light,opacity:i<idx?0.45:1}}>{l.l}</button>)}</div>
  <p className="px-6 md:px-16 pb-10 text-xs text-white/60">Demo lyrics written for this prototype. Click a line to jump to it, or use the up and down arrow keys.{!t.src&&" This track has no audio source, so lines follow your clicks instead of playback."}</p></div>}
