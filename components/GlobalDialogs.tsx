"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCreateItem } from "@/hooks/useCreateItem";
import { useUI } from "@/store/ui";
import { usePlayer } from "@/store/player";
import Modal from "./Modal";
import { useVideo } from "@/store/video";
import { toggleFs } from "@/lib/videoRef";
import { tracks } from "@/lib/data";
import CookieSettings from "./CookieSettings";
const KEYS:[string,string][]=[["Space","Play / pause"],["Ctrl + →","Next track"],["Ctrl + ←","Previous track"],["Ctrl + ↑","Volume up"],["Ctrl + ↓","Volume down"],["← / →","Seek 5 seconds (video)"],["M","Mute (video)"],["F","Full screen (video)"],["?","Show this list"]];
export default function GlobalDialogs(){
 const {dialog,shareUrl,pending,creditTrack,close,open}=useUI();const r=useRouter();const create=useCreateItem();const [copied,setCopied]=useState(false);
 useEffect(()=>{const h=(e:KeyboardEvent)=>{const el=e.target as HTMLElement|null;const tag=el?.tagName??"";if(el?.isContentEditable||["INPUT","TEXTAREA","SELECT"].includes(tag))return;
  const p=usePlayer.getState();const vs=useVideo.getState();
  if(vs.id&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
   if(e.key===" "&&!["BUTTON","A"].includes(tag)){e.preventDefault();vs.set({playing:!vs.playing});return}
   if(e.key==="ArrowLeft"){e.preventDefault();vs.skip(-5);return}if(e.key==="ArrowRight"){e.preventDefault();vs.skip(5);return}
   if(e.key==="m"||e.key==="M"){vs.set({muted:!vs.muted});return}if(e.key==="f"||e.key==="F"){toggleFs();return}}
  if(e.key==="?"){open("shortcuts");return}
  if(e.ctrlKey&&!e.metaKey&&!e.altKey){const k=e.key;
   if(k==="ArrowRight"){e.preventDefault();p.next()}else if(k==="ArrowLeft"){e.preventDefault();p.prev()}
   else if(k==="ArrowUp"){e.preventDefault();p.setVolume(Math.min(1,p.volume+0.1))}else if(k==="ArrowDown"){e.preventDefault();p.setVolume(Math.max(0,p.volume-0.1))}}
  else if(e.key===" "&&!["BUTTON","A"].includes(tag)){e.preventDefault();p.playing?p.toggle():p.play()}};
  window.addEventListener("keydown",h);return()=>window.removeEventListener("keydown",h)},[open]);
 useEffect(()=>{const i=setInterval(()=>{const p=usePlayer.getState();if(p.sleepAt&&Date.now()>=p.sleepAt)p.set({playing:false,sleepAt:null})},1000);return()=>clearInterval(i)},[]);
 if(dialog==="embed"){const code=`<iframe src="${shareUrl}" width="300" height="352" frameborder="0" title="Sonora embed"></iframe>`;return <Modal title="Embed" onClose={()=>{close();setCopied(false)}}><textarea readOnly rows={4} value={code} onFocus={e=>e.target.select()} className="w-full bg-white/10 rounded px-3 py-2 text-sm outline-none resize-none"/>
  <div className="flex justify-end mt-4"><button onClick={async()=>{try{await navigator.clipboard.writeText(code);setCopied(true)}catch{}}} className="bg-white text-black font-bold rounded-full px-6 py-2">{copied?"Copied":"Copy code"}</button></div></Modal>}
 if(dialog==="tickets") return <Modal title="Tickets" onClose={close}><p className="text-muted">This is a demo. No tickets are sold and no events are real.</p><div className="flex justify-end mt-8"><button onClick={close} className="bg-white text-black font-bold rounded-full px-8 py-3">Close</button></div></Modal>;
 if(dialog==="credits"){const t=tracks.find(x=>x.id===creditTrack);return <Modal title="Credits" onClose={close}>{t&&<><p className="font-bold">{t.title}</p><p className="text-muted text-sm mb-4">{t.artist}</p>
  <div className="divide-y divide-white/10 text-sm">{[["Performed by",t.artist],["Written by","Demo writer"],["Produced by","Demo producer"],["Source","Sonora demo data"]].map(([a,b])=><div key={a} className="flex justify-between py-2"><span className="text-muted">{a}</span><span>{b}</span></div>)}</div></>}</Modal>}
 if(dialog==="premium") return <Modal title="Download is a Premium feature" onClose={close}><p className="text-muted">Upgrade to listen offline. This is a demo, so nothing is charged.</p>
  <div className="flex justify-end gap-3 mt-8"><button onClick={close} className="font-bold text-muted hover:text-white px-4">Not now</button><button onClick={()=>{close();r.push("/premium")}} className="bg-white text-black font-bold rounded-full px-8 py-3 hover:scale-105 transition">Explore Premium</button></div></Modal>;
 if(dialog==="cookies") return <CookieSettings onClose={close}/>;
 if(dialog==="login") return <Modal title="Create a playlist" onClose={close}><p className="text-muted">Log in to create and share playlists.</p>
  <div className="flex flex-wrap justify-end gap-3 mt-8"><button onClick={close} className="font-bold text-muted hover:text-white px-4">Not now</button>
   <button onClick={()=>{const k=pending;close();if(k)create(k,true)}} className="border border-white/40 hover:border-white rounded-full px-5 py-3 font-bold">Continue as guest (demo)</button>
   <button onClick={()=>{close();r.push("/login")}} className="bg-white text-black font-bold rounded-full px-8 py-3 hover:scale-105 transition">Log in</button></div></Modal>;
 if(dialog==="shortcuts") return <Modal title="Keyboard shortcuts" onClose={close}><div className="divide-y divide-white/10">{KEYS.map(([k,d])=><div key={k} className="flex justify-between py-3"><span>{d}</span><kbd className="border border-muted rounded px-2 py-0.5 text-sm">{k}</kbd></div>)}</div></Modal>;
 if(dialog==="about") return <Modal title="About Sonora" onClose={close}><p className="text-muted">Sonora is a frontend-only music app prototype. It has no backend, no real accounts and no licensed music. Version 0.1 (demo).</p></Modal>;
 if(dialog==="share") return <Modal title="Share" onClose={()=>{close();setCopied(false)}}><div className="flex gap-2"><input readOnly value={shareUrl} onFocus={e=>e.target.select()} className="flex-1 min-w-0 bg-white/10 rounded px-3 py-2 outline-none"/>
  <button onClick={async()=>{try{await navigator.clipboard.writeText(shareUrl);setCopied(true)}catch{}}} className="bg-white text-black font-bold rounded-full px-5">{copied?"Copied":"Copy link"}</button></div></Modal>;
 return null}
