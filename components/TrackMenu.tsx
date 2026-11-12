"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Track, slug } from "@/lib/data";
import { usePlayer } from "@/store/player";
import { useLibrary } from "@/store/library";
import { useUI } from "@/store/ui";
import { useMounted } from "@/hooks/useMounted";
export default function TrackMenu({t,x,y,onClose,onRemove}:{t:Track;x:number;y:number;onClose:()=>void;onRemove?:()=>void}){
 const r=useRouter();const p=usePlayer();const lib=useLibrary();const ui=useUI();const m=useMounted();const [sub,setSub]=useState(false);
 const liked=m&&p.liked.includes(t.id);const lists=m?lib.playlists.filter(x=>x.kind!=="Folder"):[];
 const left=Math.max(8,Math.min(x,(typeof window!=="undefined"?window.innerWidth:1200)-272));const top=Math.max(8,Math.min(y,(typeof window!=="undefined"?window.innerHeight:800)-380));
 const go=(h:string)=>{onClose();r.push(h)};const cls="w-full flex items-center justify-between text-left px-3 py-2.5 rounded text-sm hover:bg-white/10";
 return <><div className="fixed inset-0 z-[110]" onClick={onClose} onContextMenu={e=>{e.preventDefault();onClose()}}/>
  <div role="menu" className="fixed z-[111] w-[264px] bg-[#282828] rounded-md p-1 shadow-2xl" style={{left,top}}>
   <button role="menuitem" className={cls} onClick={()=>{p.addToQueue(t.id);onClose()}}>Add to queue</button>
   <button role="menuitem" className={cls} onClick={()=>{p.playNext(t.id);onClose()}}>Play next</button>
   <button role="menuitem" className={cls} onClick={()=>{p.toggleLike(t.id);onClose()}}>{liked?"Remove from Liked Songs":"Save to Liked Songs"}</button>
   <button role="menuitem" className={cls} onClick={()=>setSub(s=>!s)}>Add to playlist{sub?<ChevronDown size={16}/>:<ChevronRight size={16}/>}</button>
   {sub&&<div className="pl-3 max-h-40 overflow-y-auto scroll">{lists.length===0&&<p className="px-3 py-2 text-xs text-muted">No playlists yet. Create one from Your Library.</p>}
    {lists.map(l=><button key={l.id} role="menuitem" className={cls} onClick={()=>{lib.addTrack(l.id,t.id);onClose()}}>{l.name}</button>)}</div>}
   <div className="h-px bg-white/10 my-1"/>
   <button role="menuitem" className={cls} onClick={()=>go("/track/"+t.id)}>Go to song</button>
   <button role="menuitem" className={cls} onClick={()=>go("/artist/"+slug(t.artist))}>Go to artist</button>
   <button role="menuitem" className={cls} onClick={()=>go("/album/"+slug(t.album))}>Go to album</button>
   <button role="menuitem" className={cls} onClick={()=>{onClose();ui.openCredits(t.id)}}>Show credits</button>
   <button role="menuitem" className={cls} onClick={()=>{onClose();ui.share(location.origin+"/track/"+t.id)}}>Share</button>
   {onRemove&&<><div className="h-px bg-white/10 my-1"/><button role="menuitem" className={cls} onClick={()=>{onRemove();onClose()}}>Remove from this playlist</button></>}</div></>}
