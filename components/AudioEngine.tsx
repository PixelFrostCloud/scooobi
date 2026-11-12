"use client";
import { useEffect, useRef } from "react";
import { tracks } from "@/lib/data";
import { usePlayer } from "@/store/player";
import { useSettings } from "@/store/settings";
import { useProgress } from "@/store/progress";
import { audioRef } from "@/lib/audioRef";
import { meterTick } from "@/lib/meter";
import { demoFallback } from "@/lib/demoMedia";
// Single shared <audio> element for desktop and mobile players.
export default function AudioEngine(){
 const p=usePlayer();const a=useRef<HTMLAudioElement>(null);const t=tracks.find(x=>x.id===p.current)!;const prog=useProgress.getState();
 useEffect(()=>{audioRef.el=a.current;return()=>{audioRef.el=null}},[]);
 useEffect(()=>{if(a.current)a.current.volume=p.volume},[p.volume]);
 useEffect(()=>{const el=a.current;if(!el)return;prog.set({pos:0,dur:t.duration});if(t.src){el.src=t.src;prog.set({dur:0});p.playing?el.play().catch(()=>p.set({playing:false})):el.pause()}else el.removeAttribute("src")},[p.current]);
 useEffect(()=>{const el=a.current;if(!el||!t.src)return;p.playing?el.play().catch(()=>p.set({playing:false})):el.pause()},[p.playing]);
 return <audio ref={a} onTimeUpdate={e=>{useProgress.getState().set({pos:e.currentTarget.currentTime});if(t.songId)meterTick(t.songId,e.currentTarget.currentTime,"audio")}} onLoadedMetadata={e=>useProgress.getState().set({dur:e.currentTarget.duration})}
  onError={e=>{const el=e.currentTarget;demoFallback(el.getAttribute("src")).then(u=>{if(u){el.src=u;el.load();if(usePlayer.getState().playing)el.play().catch(()=>{})}})}} onEnded={()=>{const el=a.current!;if(p.repeat){el.currentTime=0;el.play()}else if(useSettings.getState().autoplay||usePlayer.getState().queue.length)p.next();else p.set({playing:false})}}/>}
