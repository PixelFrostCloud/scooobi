"use client";
import { Music, Video } from "lucide-react";
import { Track } from "@/lib/data";
import { switchToAudio, switchToVideo, videoFor } from "@/lib/sync";
// Audio | Video switch. Only shown when the song has a linked video. Switching keeps the song position and never restarts it.
export default function ModeToggle({mode,track}:{mode:"audio"|"video";track:Track}){
 if(!videoFor(track))return null;
 const on="bg-white text-black",off="text-muted hover:text-white";
 return <div role="group" aria-label="Playback mode" className="flex rounded-full bg-white/10 p-0.5 text-xs font-bold">
  <button aria-pressed={mode==="audio"} title="Listen (audio)" onClick={()=>mode==="video"&&switchToAudio()} className={`flex items-center gap-1 px-2.5 py-1 rounded-full ${mode==="audio"?on:off}`}><Music size={12}/>Audio</button>
  <button aria-pressed={mode==="video"} title="Watch (video)" onClick={()=>mode==="audio"&&switchToVideo(track)} className={`flex items-center gap-1 px-2.5 py-1 rounded-full ${mode==="video"?on:off}`}><Video size={12}/>Video</button></div>}
