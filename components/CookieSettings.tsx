"use client";
import { useState } from "react";
import Modal from "./Modal";
export default function CookieSettings({onClose}:{onClose:()=>void}){
 const [fn,setFn]=useState(true);const [an,setAn]=useState(false);
 const save=()=>{try{localStorage.setItem("sonora-consent",JSON.stringify({functional:fn,analytics:an}))}catch{}onClose()};
 const row=(t:string,d:string,on:boolean,set?:(v:boolean)=>void)=><div className="flex justify-between items-center gap-4 py-3"><div><p className="font-bold">{t}</p><p className="text-sm text-muted">{d}</p></div>
  <button role="switch" aria-checked={on} aria-label={t} disabled={!set} onClick={()=>set?.(!on)} className={`w-11 h-6 shrink-0 rounded-full relative transition-colors ${on?"bg-accent":"bg-white/30"} ${set?"":"opacity-60"}`}><span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all ${on?"left-[22px]":"left-0.5"}`}/></button></div>;
 return <Modal title="Storage settings" onClose={onClose}><div className="divide-y divide-white/10">{row("Essential","Needed for the app to work. Always on.",true)}{row("Functional","Remember playlists, likes and settings in this browser.",fn,setFn)}{row("Analytics","This demo has no analytics. Nothing is collected.",an,setAn)}</div>
  <div className="flex justify-end mt-6"><button onClick={save} className="bg-white text-black font-bold rounded-full px-8 py-3 hover:scale-105 transition">Save</button></div></Modal>}
