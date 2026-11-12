"use client";
import { useState } from "react";
import Link from "next/link";
import { EVENTS } from "@/lib/events";
import { useLibrary } from "@/store/library";
import { useMounted } from "@/hooks/useMounted";
export default function Concerts(){const {saved,toggleSave}=useLibrary();const m=useMounted();const [f,setF]=useState("All");
 const list=EVENTS.filter(e=>f==="All"||e.mo===f);
 return <div className="p-6 max-w-[900px]"><h1 className="text-3xl font-bold mb-2">Live events</h1><p className="text-sm text-muted mb-4">Demo listings. No real events or tickets.</p>
  <div className="flex gap-2 mb-6">{["All","Dec","Jan","Feb"].map(x=><button key={x} onClick={()=>setF(x)} className={`px-3 h-8 rounded-full text-sm ${f===x?"bg-white text-black":"bg-white/10 hover:bg-white/20"}`}>{x}</button>)}</div>
  {list.length===0&&<p className="text-muted">No events this month.</p>}
  {list.map(e=>{const on=m&&saved.includes("ev-"+e.id);return <div key={e.id} className="flex items-center gap-4 p-3 rounded hover:bg-white/10"><div className="w-14 text-center"><p className="text-xs text-muted uppercase">{e.mo}</p><p className="text-2xl font-bold">{e.d}</p></div>
   <Link href={"/concerts/"+e.id} className="flex-1 min-w-0"><p className="font-bold truncate hover:underline">{e.name}</p><p className="text-sm text-muted truncate">{e.venue} • {e.time}</p></Link>
   <button onClick={()=>toggleSave("ev-"+e.id)} className={`text-sm font-bold rounded-full px-4 py-1.5 border ${on?"bg-white text-black border-white":"border-white/40 hover:border-white"}`}>{on?"Interested":"I'm interested"}</button></div>})}</div>}
