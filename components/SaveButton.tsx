"use client";
import { Check, Plus } from "lucide-react";
import { usePlayer } from "@/store/player";
import { useMounted } from "@/hooks/useMounted";
export default function SaveButton({id,className=""}:{id:string;className?:string}){
 const {liked,toggleLike}=usePlayer();const m=useMounted();const on=m&&liked.includes(id);const t=on?"Remove from Liked Songs":"Save to Liked Songs";
 return <button aria-label={t} title={t} onClick={()=>toggleLike(id)} className={`shrink-0 w-5 h-5 rounded-full grid place-items-center ${on?"bg-accent text-black":"border border-muted text-muted hover:text-white hover:border-white"} ${className}`}>{on?<Check size={13} strokeWidth={3.5}/>:<Plus size={13} strokeWidth={2.5}/>}</button>}
