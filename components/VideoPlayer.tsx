"use client";
import { useRef, useState } from "react";
import { Maximize, Pause, Play, Volume2 } from "lucide-react";
import { Video } from "@/lib/data";
import { usePlayer } from "@/store/player";
import VideoPlaceholder from "./VideoPlaceholder";
const fmt=(s:number)=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;
export default function VideoPlayer({v}:{v:Video}){
 const ref=useRef<HTMLVideoElement>(null);const box=useRef<HTMLDivElement>(null);const [playing,setPlaying]=useState(false);const [pos,setPos]=useState(0);const [dur,setDur]=useState(v.duration);const [vol,setVol]=useState(1);const [err,setErr]=useState(false);
 if(!v.src||err) return <div><VideoPlaceholder color={v.color} label={err?"Video failed to load":"No video source set. See lib/data.ts"}/></div>;
 const toggle=()=>{const el=ref.current!;if(el.paused){usePlayer.getState().set({playing:false});el.play()}else el.pause()};
 return <div ref={box} className="relative bg-black rounded-lg overflow-hidden group">
  <video ref={ref} src={v.src} className="w-full aspect-video" onClick={toggle} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setErr(true)} onTimeUpdate={e=>setPos(e.currentTarget.currentTime)} onLoadedMetadata={e=>setDur(e.currentTarget.duration)}/>
  <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 flex items-center gap-3 text-sm">
    <button aria-label={playing?"Pause":"Play"} onClick={toggle}>{playing?<Pause size={20} fill="white"/>:<Play size={20} fill="white"/>}</button><span>{fmt(pos)}</span>
    <input aria-label="Seek" title="Seek" type="range" min={0} max={dur||1} value={pos} onChange={e=>{ref.current!.currentTime=+e.target.value}} className="flex-1 accent-white"/><span>{dur?fmt(dur):"--:--"}</span>
   <Volume2 size={18}/><input aria-label="Volume" title="Volume" type="range" min={0} max={1} step={0.05} value={vol} onChange={e=>{setVol(+e.target.value);ref.current!.volume=+e.target.value}} className="w-20 accent-white"/>
   <button aria-label="Fullscreen" title="Fullscreen" onClick={()=>box.current?.requestFullscreen?.()}><Maximize size={18}/></button></div></div>}
