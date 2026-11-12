"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { artists } from "@/lib/data";
import { useLibrary } from "@/store/library";
import ImagePlaceholder from "@/components/ImagePlaceholder";
export default function Onboarding(){
 const r=useRouter();const {followed,toggleFollow}=useLibrary();const [sel,setSel]=useState<string[]>([]);
 const tog=(id:string)=>setSel(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]);
 const done=()=>{sel.forEach(id=>{if(!followed.includes(id))toggleFollow(id)});r.push("/")};
 return <div className="min-h-full max-w-[900px] mx-auto px-6 py-12"><h1 className="text-4xl font-extrabold mb-2">Choose 3 or more artists you like.</h1><p className="text-muted mb-8">Demo only. This just follows them in your browser.</p>
  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">{artists.map(a=>{const on=sel.includes(a.id);return <button key={a.id} onClick={()=>tog(a.id)} aria-pressed={on} className="text-center group">
   <div className="relative"><ImagePlaceholder color={a.color} rounded="rounded-full" className="w-full"/>{on&&<span className="absolute inset-0 rounded-full bg-black/50 grid place-items-center"><span className="w-12 h-12 rounded-full bg-accent text-black grid place-items-center"><Check/></span></span>}</div><p className="font-bold mt-3 truncate">{a.name}</p></button>})}</div>
  <div className="flex items-center gap-4 mt-10"><button onClick={done} disabled={sel.length<3} className="bg-accent text-black font-bold rounded-full px-10 py-3 disabled:opacity-40 hover:enabled:scale-105 transition">Done</button><button onClick={()=>r.push("/")} className="text-muted hover:text-white underline text-sm">Skip</button><span className="text-sm text-muted">{sel.length} selected</span></div></div>}
