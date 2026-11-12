"use client";
import { useEffect, useRef, useState } from "react";
import { useStudio } from "@/store/studio";
import type { LyricLine, Song } from "@/lib/studio/types";
import { useAssetUrl } from "@/lib/studio/blob";
import { dur, fromLrc, mmss, parseTime, toLrc, uid } from "@/lib/studio/util";
import { btn, btnPrimary, card, Chip, input } from "../ui";
export default function LyricsTab({song}:{song:Song}){
 const upd=useStudio(s=>s.updateSong);const url=useAssetUrl(song.audioId);const au=useRef<HTMLAudioElement>(null);const file=useRef<HTMLInputElement>(null);
 const [text,setText]=useState(song.lyrics.map(l=>l.l).join("\n"));const [tap,setTap]=useState(false);const [ptr,setPtr]=useState(0);const [now,setNow]=useState(0);const [msg,setMsg]=useState("");
 const lines=song.lyrics;const set=(l:LyricLine[])=>upd(song.id,{lyrics:l});
 useEffect(()=>{let raf=0;const tick=()=>{if(au.current)setNow(au.current.currentTime);raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf)},[]);
 const stamp=()=>{if(!lines.length)return;const t=Math.round((au.current?.currentTime??0)*100)/100;set(lines.map((x,i)=>i===ptr?{...x,t}:x));setPtr(p=>Math.min(lines.length-1,p+1))};
 useEffect(()=>{if(!tap)return;const h=(e:KeyboardEvent)=>{const tag=(e.target as HTMLElement).tagName;if(["INPUT","TEXTAREA","SELECT"].includes(tag))return;if(e.key==="Enter"){e.preventDefault();stamp()}};window.addEventListener("keydown",h);return()=>window.removeEventListener("keydown",h)});
 const create=()=>{const ls=text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);set(ls.map(l=>({id:uid("l"),t:lines.find(x=>x.l===l)?.t??null,l})));setPtr(0);setMsg(`${ls.length} lines created.`)};
 const spread=()=>{const d=song.duration||au.current?.duration||0;if(!d||!lines.length){setMsg("Upload audio first.");return}const step=(d-10)/lines.length;set(lines.map((x,i)=>({...x,t:Math.round((5+i*step)*100)/100})));setMsg("Spread evenly. Fine-tune each line below.")};
 const exportLrc=()=>{const b=new Blob([toLrc(lines)],{type:"text/plain"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=`${song.title||"lyrics"}.lrc`;a.click();URL.revokeObjectURL(a.href)};
 const importLrc=async(f?:File)=>{if(!f)return;const ls=fromLrc(await f.text());set(ls);setText(ls.map(l=>l.l).join("\n"));setMsg(`${ls.length} lines imported.`)};
 const seek=(t:number|null)=>{if(au.current&&t!=null){au.current.currentTime=t}};
 const active=lines.reduce((k,l,i)=>l.t!=null&&now>=l.t?i:k,-1);const synced=lines.filter(l=>l.t!=null).length;
 return <div className="grid xl:grid-cols-[1fr_1.4fr] gap-8"><div>
  <p className="text-xs text-muted mb-3">Only add lyrics you wrote or have the right to use.</p>
  <label className="text-sm font-bold block mb-1.5">Lyrics (one line per row)</label><textarea rows={14} value={text} onChange={e=>setText(e.target.value)} className={input+" resize-y font-mono"} placeholder={"Paste or type your lyrics here"}/>
  <div className="flex flex-wrap gap-2 mt-3"><button onClick={create} className={btnPrimary}>Create timed lines</button><button onClick={()=>file.current?.click()} className={btn}>Import LRC</button><button disabled={!lines.length} onClick={exportLrc} className={btn}>Export LRC</button></div>
  <input ref={file} type="file" accept=".lrc,.txt,text/plain" hidden onChange={e=>{importLrc(e.target.files?.[0]);e.target.value=""}}/>{msg&&<p className="text-sm text-muted mt-3" role="status">{msg}</p>}</div>
  <div><div className={card+" p-4 mb-4"}>{url?<audio ref={au} src={url} controls className="w-full"/>:<p className="text-sm text-muted">Upload the song&apos;s audio on the Media tab to sync lyrics to it.</p>}
   <div className="flex flex-wrap items-center gap-2 mt-3"><button onClick={()=>{setTap(t=>!t);setPtr(Math.max(0,lines.findIndex(l=>l.t==null)))}} aria-pressed={tap} className={tap?btnPrimary:btn}>{tap?"Tap sync: ON":"Tap sync"}</button>
    {tap&&<button onClick={stamp} className={btnPrimary}>Stamp line {ptr+1} (Enter)</button>}<button onClick={spread} className={btn}>Spread evenly</button><button onClick={()=>set(lines.map(l=>({...l,t:null})))} className={btn}>Clear times</button>
    <Chip tone={synced===lines.length&&lines.length>0?"green":"amber"}>{synced}/{lines.length} synced</Chip><span className="text-xs text-muted ml-auto">{dur(now)}</span></div>
   {tap&&<p className="text-xs text-muted mt-2">Play the song. When the highlighted line begins, press Enter (or the button). The next line is selected automatically.</p>}</div>
   {lines.length===0?<p className="text-sm text-muted">Create timed lines to start syncing.</p>
   :<ol className="space-y-1.5">{lines.map((l,i)=><li key={l.id} className={`flex items-center gap-2 rounded-lg px-3 py-2 ${i===active?"bg-accent/15 ring-1 ring-accent/50":i===ptr&&tap?"bg-white/10":"bg-[#161616]"}`}>
    <button onClick={()=>seek(l.t)} disabled={l.t==null} title="Jump to this line" className="flex-1 text-left text-sm truncate disabled:opacity-60">{l.l}</button>
    <input key={l.id+String(l.t)} defaultValue={l.t==null?"":mmss(l.t)} placeholder="mm:ss.xx" aria-label={`Time for line ${i+1}`} onBlur={e=>{const v=e.target.value.trim();set(lines.map(x=>x.id===l.id?{...x,t:v===""?null:parseTime(v)}:x))}} className="w-24 bg-[#1f1f1f] border border-white/15 rounded px-2 py-1 text-xs font-mono"/>
    <button onClick={()=>set(lines.map(x=>x.id===l.id?{...x,t:Math.round((au.current?.currentTime??0)*100)/100}:x))} className="text-xs underline text-muted hover:text-white" title="Set to current time">Now</button>
    <button aria-label="Earlier 0.1 seconds" onClick={()=>set(lines.map(x=>x.id===l.id&&x.t!=null?{...x,t:Math.max(0,Math.round((x.t-0.1)*100)/100)}:x))} className="text-xs text-muted hover:text-white">−.1</button>
    <button aria-label="Later 0.1 seconds" onClick={()=>set(lines.map(x=>x.id===l.id&&x.t!=null?{...x,t:Math.round((x.t+0.1)*100)/100}:x))} className="text-xs text-muted hover:text-white">+.1</button>
    <button aria-label="Delete line" onClick={()=>set(lines.filter(x=>x.id!==l.id))} className="text-xs text-muted hover:text-red-400">×</button></li>)}</ol>}</div></div>}
