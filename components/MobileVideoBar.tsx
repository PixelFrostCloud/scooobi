"use client";
import Link from "next/link";
import { Pause, Play, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { videos } from "@/lib/data";
import PosterImg from "./PosterImg";
import { useVideo } from "@/store/video";
export default function MobileVideoBar(){
 const v=useVideo();const path=usePathname();const vid=videos.find(x=>x.id===v.id);if(!vid||path.startsWith("/video/"))return null;
 return <div className="md:hidden mx-2 mb-1 rounded-lg flex items-center gap-3 p-2 bg-[#282828]"><Link href={"/video/"+vid.id} className="flex items-center gap-3 flex-1 min-w-0"><PosterImg src={vid.poster} className="w-16 aspect-video rounded object-cover"/><span className="min-w-0"><span className="block text-sm font-bold truncate">{vid.title}</span><span className="block text-xs text-muted truncate">{vid.artist} • Video</span></span></Link>
  <button aria-label={v.playing?"Pause":"Play"} onClick={()=>v.set({playing:!v.playing})} className="w-10 h-10 rounded-full bg-white text-black grid place-items-center">{v.playing?<Pause fill="black" size={18}/>:<Play fill="black" size={18}/>}</button>
  <button aria-label="Close video" onClick={()=>v.close()} className="text-muted p-1"><X size={20}/></button></div>}
