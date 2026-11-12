"use client";
import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Laptop, Monitor, User, X } from "lucide-react";
import { friends, tracks } from "@/lib/data";
import { usePlayer } from "@/store/player";
import { usePlan } from "@/store/plan";
import { useSettings } from "@/store/settings";
import { useUI } from "@/store/ui";
import { useMounted } from "@/hooks/useMounted";
import ImagePlaceholder from "./ImagePlaceholder";
import SaveButton from "./SaveButton";
export default function NowPlayingPanel(){
 const {current,rightOpen,rightView,queue,play,set}=usePlayer();const {plan}=usePlan();const {showActivity}=useSettings();const ui=useUI();const m=useMounted();const [promo,setPromo]=useState(true);
 const t=tracks.find(x=>x.id===current)!;
 if(!rightOpen) return null;
 const title=rightView==="queue"?"Queue":rightView==="friends"?"Listening activity":rightView==="connect"?"Connect":t.title;
 const q=(m?queue:[]).map(id=>tracks.find(x=>x.id===id)!).filter(Boolean);const up=tracks.filter(x=>x.id!==current&&!queue.includes(x.id));
 const row=(x:typeof tracks[number],k:string)=><button key={k} onClick={()=>play(x.id)} className="w-full flex items-center gap-3 p-2 rounded hover:bg-white/10 text-left"><ImagePlaceholder color={x.color} className="w-10"/><span className="min-w-0"><span className="block text-sm truncate">{x.title}</span><span className="block text-xs text-muted truncate">{x.artist}</span></span></button>;
 return <aside className="w-[280px] bg-panel rounded-lg p-4 scroll overflow-y-auto shrink-0 hidden lg:flex flex-col">
  <div className="flex justify-between mb-4"><h2 className="font-bold truncate">{title}</h2><button aria-label="Close" title="Close" onClick={()=>set({rightOpen:false})} className="text-muted hover:text-white"><X size={18}/></button></div>
  {rightView==="now"&&<>
   <ImagePlaceholder src={t.cover} color={t.color} label="Album artwork" className="w-full" rounded="rounded-lg"/>
   <div className="flex justify-between items-center mt-4"><div className="min-w-0"><h3 className="text-2xl font-bold truncate">{t.title}</h3><p className="text-muted truncate">{t.artist}</p></div><SaveButton id={t.id}/></div>
   <div className="mt-6 bg-card rounded-lg p-4"><h4 className="font-bold mb-3">About the artist</h4><ImagePlaceholder src={t.cover} color={t.color} className="w-28" rounded="rounded-full"/><p className="font-bold mt-3">{t.artist}</p><p className="text-sm text-muted mt-1">Demo artist profile. Replace with your own content.</p></div>
   <div className="mt-4 rounded-lg p-4" style={{background:t.color}}><h4 className="font-bold text-sm mb-3">Lyrics preview</h4><p className="text-xl font-bold leading-snug">{(t.lyrics??["Placeholder verse one","Replace with licensed lyrics"]).slice(0,2).map((l,i)=><span key={i} className="block">{l}</span>)}</p><Link href="/lyrics" className="inline-block mt-4 text-xs font-bold border border-white/60 rounded-full px-3 py-1 hover:border-white">Show lyrics</Link></div>
   {m&&plan==="Free"&&promo&&<div className="mt-4 rounded-lg bg-[#c9a7ff] text-black p-4 relative"><button aria-label="Dismiss" title="Dismiss" onClick={()=>setPromo(false)} className="absolute top-2 right-2"><X size={16}/></button><p className="text-xl font-extrabold leading-tight pr-4">Better sounds, better vibes.</p><p className="text-xs mt-2">Demo promo. Set the tone for your day with Premium.</p><Link href="/premium" className="inline-block mt-3 bg-black text-white text-xs font-bold rounded-full px-4 py-2">Upgrade to Premium</Link></div>}</>}
  {rightView==="queue"&&<><p className="text-xs text-muted mb-1">Now playing</p>{row(t,"now")}<div className="flex justify-between items-center mt-4 mb-1"><p className="text-xs text-muted">Next in queue</p>{q.length>0&&<button onClick={()=>set({queue:[]})} className="text-xs text-muted hover:text-white">Clear</button>}</div>
   {q.map((x,i)=>row(x,"q"+i))}{up.map(x=>row(x,x.id))}<Link href="/queue" className="block mt-4 text-xs text-muted hover:text-white underline">Open full queue</Link></>}
  {rightView==="friends"&&(m&&showActivity?<><p className="text-xs text-muted mb-3">Demo data. No real friends are connected.</p>{friends.map((f,i)=>{const x=tracks[(i+2)%tracks.length];return <Link key={f.id} href={"/user/"+f.id} className="flex items-center gap-3 p-2 rounded hover:bg-white/10"><ImagePlaceholder color={f.color} className="w-10" rounded="rounded-full"/><span className="min-w-0"><span className="block text-sm font-bold">{f.name}</span><span className="block text-xs text-muted truncate">{x.title} • {x.artist}</span></span></Link>})}</>
   :<div className="flex-1 flex flex-col px-2 pt-6"><p className="text-xl font-bold leading-snug text-white/80">Let friends and followers on Sonora see what you&apos;re listening to.</p>
    <div className="mt-6 space-y-5" aria-hidden="true">{[0,1,2].map(i=><div key={i} className="flex items-center gap-3"><span className="relative w-12 h-12 rounded-full bg-[#2a2a2a] grid place-items-center text-muted"><User size={22}/>{i<2&&<span className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full bg-[#2e77d0]"/>}</span><span className="space-y-1.5"><span className="block h-2 w-24 rounded bg-[#2a2a2a]"/><span className="block h-2 w-16 rounded bg-[#2a2a2a]"/><span className="block h-2 w-20 rounded bg-[#2a2a2a]"/></span></div>)}</div>
    <p className="mt-8 text-lg font-bold leading-snug text-white/80">Go to Settings &gt; Listening activity and turn on Listening activity. You can turn this off at any time.</p>
    <Link href="/settings" className="self-center mt-6 bg-white text-black font-bold rounded-full px-8 py-3 hover:scale-105 transition">Settings</Link></div>)}
  {rightView==="connect"&&<div className="flex-1 flex flex-col"><div className="rounded-lg bg-card p-4 flex items-center gap-3 text-accent"><Laptop size={24}/><span className="font-bold">This computer</span></div>
   <button onClick={()=>ui.notify("Demo only: playback always stays on this computer")} className="mt-6 flex items-center gap-3 p-2 rounded hover:bg-white/10 text-left"><Monitor size={26}/><span><span className="block font-bold">Living Room TV</span><span className="block text-sm text-muted">Cast (demo)</span></span></button>
   <div className="mt-auto pt-10 space-y-5"><Link href="/help/playing" className="flex items-center justify-between font-bold hover:underline">Don&apos;t see your device?<ExternalLink size={18}/></Link><Link href="/help" className="flex items-center justify-between font-bold hover:underline">What can I connect to?<ExternalLink size={18}/></Link></div></div>}</aside>}
