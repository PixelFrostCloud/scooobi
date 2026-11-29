"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Ban, ChevronRight, Code, Copy, Disc3, Radio, Share2, UserCheck, UserPlus } from "lucide-react";
import { isDatabaseTrackId, tracks } from "@/lib/data";
import { useLibrary } from "@/store/library";
import { usePlayer } from "@/store/player";
import { useUI } from "@/store/ui";
import { useMounted } from "@/hooks/useMounted";
export default function ArtistMenu({a,onClose}:{a:{id:string;name:string};onClose:()=>void}){
 const r=useRouter();const lib=useLibrary();const p=usePlayer();const ui=useUI();const m=useMounted();const [sub,setSub]=useState(false);
 const following=m&&lib.followed.includes(a.id);const blocked=m&&p.blocked.includes(a.name);const url=()=>location.origin+"/artist/"+a.id;
 const row="w-full flex items-center gap-3 px-3 py-2.5 rounded text-[15px] hover:bg-white/10 text-left";const ic="text-muted shrink-0";const run=(f:()=>void)=>()=>{f();onClose()};
 return <><div className="fixed inset-0 z-40" onClick={onClose}/><div role="menu" className="absolute left-0 top-14 z-50 w-[272px] bg-[#282828] rounded-md p-2 shadow-2xl">
  <button role="menuitem" className={row} onClick={run(()=>lib.toggleFollow(a.id))}>{following?<UserCheck size={20} className={ic}/>:<UserPlus size={20} className={ic}/>}{following?"Unfollow":"Follow"}</button>
  <button role="menuitem" className={row} onClick={run(()=>p.toggleBlock(a.name))}><Ban size={20} className={ic}/>{blocked?"Play this artist again":"Don't play this artist"}</button>
  <button role="menuitem" className={row} onClick={run(()=>{const ids=tracks.filter(x=>x.artist===a.name&&isDatabaseTrackId(x.id)).map(x=>x.id);if(!ids.length){ui.notify(`No published tracks are available for ${a.name} yet.`);return}for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}p.set({shuffle:true});p.startPlaylist(ids);ui.notify(`Starting ${a.name} radio`)})}><Radio size={20} className={ic}/>Go to artist radio</button>
  <button role="menuitem" className={row} onClick={run(()=>r.push(`/artist/${a.id}/discography`))}><Disc3 size={20} className={ic}/>View discography</button>
  <div className="relative"><button role="menuitem" aria-expanded={sub} className={row+" justify-between "+(sub?"bg-white/10":"")} onClick={()=>setSub(s=>!s)}><span className="flex items-center gap-3"><Share2 size={20} className={ic}/>Share</span><ChevronRight size={18} className={ic}/></button>
   {sub&&<div role="menu" className="absolute left-0 top-full mt-1 w-[calc(100vw-48px)] max-w-[240px] rounded-md bg-[#282828] p-2 shadow-2xl sm:left-full sm:top-0 sm:mt-0 sm:ml-1 sm:w-[240px] sm:max-w-none">
    <button role="menuitem" className={row} onClick={run(async()=>{try{await navigator.clipboard.writeText(url());ui.notify("Link copied")}catch{ui.share(url())}})}><Copy size={20} className={ic}/>Copy link to artist</button>
    <button role="menuitem" className={row} onClick={run(()=>ui.embed(url()))}><Code size={20} className={ic}/>Embed artist</button></div>}</div></div></>}
