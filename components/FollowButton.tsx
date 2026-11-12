"use client";
import { useLibrary } from "@/store/library";
import { useMounted } from "@/hooks/useMounted";
export default function FollowButton({id,on,off}:{id:string;on:string;off:string}){
 const {saved,toggleSave}=useLibrary();const m=useMounted();const s=m&&saved.includes(id);
 return <button onClick={()=>toggleSave(id)} className="border border-white/40 hover:border-white rounded-full px-4 py-1.5 text-sm font-bold">{s?on:off}</button>}
