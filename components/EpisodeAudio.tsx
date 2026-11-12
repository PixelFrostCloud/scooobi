"use client";
import { useRef, useState } from "react";
import { Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import { usePlayer } from "@/store/player";
import Slider from "./Slider";
const fmt=(s:number)=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;
export default function EpisodeAudio({src,unit}:{src?:string;unit:string}){
 const ref=useRef<HTMLAudioElement>(null);const [playing,setPlaying]=useState(false);const [pos,setPos]=useState(0);const [dur,setDur]=useState(0);const [err,setErr]=useState(false);const [rate,setRate]=useState(1);
 if(!src||err) return <div className="mb-6"><button disabled aria-label="Play (no audio source)" title="No audio source" className="w-14 h-14 rounded-full bg-accent text-black grid place-items-center opacity-40"><Play fill="black"/></button>
  <p className="text-xs text-muted mt-2">{err?"The audio file could not be loaded.":`No audio source for this ${unit.toLowerCase()}. Set it in lib/data.ts (audio list).`}</p></div>;
 const toggle=()=>{const el=ref.current!;if(el.paused){usePlayer.getState().set({playing:false});el.play()}else el.pause()};
 return <div className="mb-6 flex items-center gap-4"><audio ref={ref} src={src} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setErr(true)} onTimeUpdate={e=>setPos(e.currentTarget.currentTime)} onLoadedMetadata={e=>setDur(e.currentTarget.duration)}/>
  <button aria-label={playing?"Pause":"Play"} title={playing?"Pause":"Play"} onClick={toggle} className="w-14 h-14 shrink-0 rounded-full bg-accent text-black grid place-items-center hover:scale-105 transition">{playing?<Pause fill="black"/>:<Play fill="black"/>}</button>
  <button aria-label="Back 15 seconds" title="Back 15 seconds" onClick={()=>{ref.current!.currentTime=Math.max(0,ref.current!.currentTime-15)}} className="text-muted hover:text-white"><RotateCcw size={20}/></button><span className="text-xs text-muted w-10 text-right">{fmt(pos)}</span><div className="flex-1"><Slider label="Seek" value={pos} max={dur||1} onChange={v=>{ref.current!.currentTime=v;setPos(v)}}/></div><span className="text-xs text-muted w-10">{fmt(dur)}</span><button aria-label="Forward 15 seconds" title="Forward 15 seconds" onClick={()=>{ref.current!.currentTime=Math.min(dur||Infinity,ref.current!.currentTime+15)}} className="text-muted hover:text-white"><RotateCw size={20}/></button><button aria-label="Playback speed" title="Playback speed" onClick={()=>{const n=[1,1.25,1.5,2][([1,1.25,1.5,2].indexOf(rate)+1)%4];ref.current!.playbackRate=n;setRate(n)}} className="text-sm font-bold border border-white/40 hover:border-white rounded-full px-3 py-1">{rate}x</button></div>}
