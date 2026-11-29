"use client";
import Link from "next/link";
import { usePlayer } from "@/store/player";
import { useUI } from "@/store/ui";
const H=({children}:{children:string})=><p className="px-3 pt-3 pb-1 text-xs uppercase tracking-wide text-muted">{children}</p>;
export default function AppMenu({onClose}:{onClose:()=>void}){
 const p=usePlayer();const ui=useUI();const b="block w-full text-left px-3 py-2 rounded text-sm hover:bg-white/10";
 const run=(f:()=>void)=>()=>{f();onClose()};
 const toggleFullscreen=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else throw new Error("Full screen is not available in this browser.")}catch{ui.notify("Could not toggle full screen.")}};
 return <div className="max-h-[70vh] overflow-y-auto scroll">
  <H>View</H>
  <button className={b} onClick={run(()=>p.set({rightOpen:!p.rightOpen}))}>{p.rightOpen?"Hide":"Show"} now playing view</button>
  <button className={b} onClick={run(()=>p.set({libCollapsed:!p.libCollapsed}))}>{p.libCollapsed?"Expand":"Collapse"} Your Library</button>
  <button className={b} onClick={run(toggleFullscreen)}>Toggle full screen</button>
  <H>Playback</H>
  <button className={b} onClick={run(()=>p.playing?p.toggle():p.play())}>{p.playing?"Pause":"Play"}</button>
  <button className={b} onClick={run(p.next)}>Next</button><button className={b} onClick={run(p.prev)}>Previous</button>
  <button className={b} onClick={run(()=>p.set({shuffle:!p.shuffle}))}>Shuffle: {p.shuffle?"on":"off"}</button>
  <button className={b} onClick={run(()=>p.set({repeat:!p.repeat}))}>Repeat: {p.repeat?"on":"off"}</button>
  <H>Sleep timer</H>
  {p.sleepAt&&<p className="px-3 py-1 text-xs text-accent">Stops in about {Math.max(1,Math.ceil((p.sleepAt-Date.now())/60000))} min</p>}
  {([[null,"Off"],[5,"5 minutes"],[15,"15 minutes"],[30,"30 minutes"]] as [number|null,string][]).map(([m,l])=><button key={l} className={b} onClick={run(()=>p.setSleep(m))}>{l}</button>)}
  <H>Account</H>
  <Link href="/account" onClick={onClose} className={b}>Account</Link><Link href="/settings" onClick={onClose} className={b}>Settings</Link>
  <H>Help</H>
  <button className={b} onClick={run(()=>ui.open("shortcuts"))}>Keyboard shortcuts</button><button className={b} onClick={run(()=>ui.open("about"))}>About Scooobi</button>
  <Link href="/help" onClick={onClose} className={b}>Support</Link><Link href="/legal" onClick={onClose} className={b}>Legal</Link><Link href="/admin" onClick={onClose} className={b}>Admin console (demo)</Link></div>}
