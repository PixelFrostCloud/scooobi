"use client";
import { Film, Music } from "lucide-react";
import { Track } from "@/lib/data";
import { switchToAudio, switchToVideo, videoFor } from "@/lib/sync";
// Audio | Video switch. Only shown when the song has a linked video. Switching keeps the song position and never restarts it.
export default function ModeToggle({mode,track,mini=true}:{mode:"audio"|"video";track:Track;mini?:boolean}){
 if(track.mediaType==="video"||!track.src||!videoFor(track))return null;
 const active="bg-white text-black",inactive="bg-[#242424] text-muted hover:text-white";
 const button="grid h-7 w-7 place-items-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white";
 return <div role="group" aria-label="Playback mode" className="inline-flex items-center gap-1">
  <button type="button" aria-label="Audio" aria-pressed={mode==="audio"} title="Listen to audio" onClick={()=>mode==="video"&&switchToAudio()} className={`${button} ${mode==="audio"?active:inactive}`}><Music size={14}/></button>
  <button type="button" aria-label="Video" aria-pressed={mode==="video"} title="Watch video" onClick={()=>mode==="audio"&&switchToVideo(track,undefined,mini)} className={`${button} ${mode==="video"?active:inactive}`}><Film size={14}/></button></div>}
