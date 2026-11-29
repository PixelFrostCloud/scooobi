"use client";
import { useState } from "react";
import Link from "next/link";
import { MoreHorizontal, Pause, Play } from "lucide-react";
import { Track } from "@/lib/data";
import { usePlayer } from "@/store/player";
import SaveButton from "./SaveButton";
import ImagePlaceholder from "./ImagePlaceholder";
import TrackMenu from "./TrackMenu";
const fmt=(s:number)=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
export default function TrackRow({t,i,children,onRemove,onPlay,onSelect}:{t:Track;i:number;children?:React.ReactNode;onRemove?:()=>void;onPlay?:()=>void;onSelect?:()=>void}){
 const {current,playing,play,toggle,liked}=usePlayer();const on=current===t.id;const l=liked.includes(t.id);const [menu,setMenu]=useState<{x:number;y:number}|null>(null);
 const playRow=()=>onPlay?onPlay():play(t.id);
 return <div className="group grid grid-cols-[32px_minmax(0,1fr)_auto] gap-2 items-center px-2 py-2 rounded hover:bg-white/10 sm:grid-cols-[32px_1fr_auto] sm:gap-4 md:grid-cols-[32px_4fr_3fr_auto]" onDoubleClick={playRow} onContextMenu={e=>{e.preventDefault();setMenu({x:e.clientX,y:e.clientY})}}>
  <button aria-label={on&&playing?"Pause":"Play"} title={on&&playing?"Pause":"Play"} onClick={()=>on&&playing?toggle():playRow()} className="grid h-8 w-8 place-items-center text-muted">
   <span className={`group-hover:hidden ${on?"text-accent":""}`}>{i+1}</span><span className="hidden group-hover:inline text-white">{on&&playing?<Pause size={16} fill="white"/>:<Play size={16} fill="white"/>}</span></button>
  <div className="flex items-center gap-3 min-w-0"><ImagePlaceholder src={t.cover} color={t.color} className="w-10"/><div className="min-w-0"><Link href={"/track/"+t.id} onClick={onSelect} className={`block truncate hover:underline ${on?"text-accent":""}`}>{t.title}</Link><p className="truncate text-sm text-muted">{t.artist}</p></div></div>
  <p className="hidden md:block text-sm text-muted truncate">{t.album}</p>
  <div className="track-row-actions flex items-center gap-1 text-muted sm:gap-3"><SaveButton id={t.id} className={l?"":"track-action-hover"}/><span className="w-9 text-right text-xs sm:w-10 sm:text-sm">{fmt(t.duration)}</span>
   <button aria-label={`More options for ${t.title}`} title="More options" onClick={e=>{const b=e.currentTarget.getBoundingClientRect();setMenu({x:b.left-230,y:b.bottom})}} className="track-action-hover hover:text-white"><MoreHorizontal size={18}/></button>{children}</div>
  {menu&&<TrackMenu t={t} x={menu.x} y={menu.y} onClose={()=>setMenu(null)} onRemove={onRemove}/>}</div>}
