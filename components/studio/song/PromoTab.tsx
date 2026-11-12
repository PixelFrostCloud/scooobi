"use client";
import { useState } from "react";
import { useStudio } from "@/store/studio";
import type { Song } from "@/lib/studio/types";
import { btn, card, Switch } from "../ui";
export default function PromoTab({song}:{song:Song}){
 const upd=useStudio(s=>s.updateSong);const profile=useStudio(s=>s.profile);const events=useStudio(s=>s.events);const [copied,setCopied]=useState(false);
 const url=typeof location!=="undefined"?`${location.origin}/track/u_${song.id}`:"";const live=song.visibility==="public";const recent=events.filter(e=>e.s===song.id&&e.k==="stream"&&e.t>Date.now()-48*3600000).length;
 return <div className="max-w-[760px] space-y-6"><div className={card+" p-5"}><h3 className="font-bold mb-1">Artist radio</h3><p className="text-sm text-muted mb-2">Radio plays your songs to listeners who enjoy similar music.</p>
   <Switch on={song.radio} onChange={v=>upd(song.id,{radio:v})} label="Include this song in my artist radio"/>{!profile.radioOn&&<p className="text-xs text-amber-300">Your artist radio is switched off in <a className="underline" href="/studio/radio">Radio settings</a>.</p>}
   <p className="text-sm mt-2">Streams in the last 48 hours: <b>{recent}</b></p></div>
  <div className={card+" p-5"}><h3 className="font-bold mb-1">Share link</h3><p className="text-sm text-muted mb-3">{live?"Anyone can open this link.":"The link works once the song is public."}</p>
   <div className="flex gap-2"><input readOnly value={url} aria-label="Share link" className="flex-1 bg-[#1f1f1f] border border-white/15 rounded-lg px-3 py-2 text-sm"/><button disabled={!live} onClick={async()=>{try{await navigator.clipboard.writeText(url);setCopied(true)}catch{}}} className={btn}>{copied?"Copied":"Copy link"}</button></div></div></div>}
