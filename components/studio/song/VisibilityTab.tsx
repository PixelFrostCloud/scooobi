"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { useStudio } from "@/store/studio";
import type { Song, Vis } from "@/lib/studio/types";
import { btn, btnPrimary, card, input } from "../ui";
import ConfirmModal from "@/components/ConfirmModal";
import { ApiError, submitStudioSong } from "@/lib/api";
export default function VisibilityTab({song}:{song:Song}){
 const {updateSong,deleteSong,publish}=useStudio();const [note,setNote]=useState("");const [busy,setBusy]=useState(false);const r=useRouter();const [del,setDel]=useState(false);const set=(p:Partial<Song>)=>updateSong(song.id,p);const submit=(v:Vis)=>{if(v==="public"||v==="scheduled"){if(/^[0-9a-f-]{36}$/i.test(song.id)){setBusy(true);setNote("");void submitStudioSong(song.id,v,song.publishAt).then(({song:remote})=>{useStudio.setState(s=>({songs:s.songs.map(x=>x.id===song.id?{...x,...remote,review:remote.review??"none"}:x)}));setNote(remote.review==="pending"?"Submitted for Scooobi review. You will be notified when it is decided.":"Release is live in the listener catalog.")}).catch(e=>setNote(e instanceof ApiError?e.message:"Could not submit this release.")).finally(()=>setBusy(false));return}setNote(publish(song.id,v)==="pending"?"Submitted for review. You will be notified when it is decided.":"")}else set({visibility:v})};
 const total=song.splits.reduce((a,b)=>a+(b.pct||0),0);
 const checks:[string,boolean][]=[
  ["Title added",song.title.trim().length>0&&song.title!=="Untitled song"],
  [song.mediaType==="video"?"Video uploaded":"Audio uploaded",song.mediaType==="video"?!!song.videoId:!!song.audioId],
  ...(song.mediaType==="video"?[]:[[ "Cover art uploaded",!!song.coverId ] as [string,boolean]]),
  ["Splits total 100%",total===100],
  ["Rights confirmed",song.rightsConfirmed],
  ["Video in sync (if added)",!song.videoId||song.mediaType==="video"||song.aligned]
 ];
 const ok=checks.every(c=>c[1]);const options:[Vis,string,string][]=[["draft","Draft","Only you can see it, still being worked on."],["private","Private","Only you and your team can listen."],["public","Public","Everyone on Scooobi can listen."],["scheduled","Scheduled","Becomes public at the date and time you choose."]];
 return <div className="max-w-[760px]"><div className={card+" p-5 mb-6"}><h3 className="font-bold mb-3">Before you publish</h3><ul className="space-y-2">{checks.map(([l,v])=><li key={l} className="flex items-center gap-2 text-sm">{v?<Check size={16} className="text-accent"/>:<X size={16} className="text-red-400"/>}<span className={v?"":"text-white/80"}>{l}</span></li>)}</ul></div>
  {(song.review==="pending"||note)&&<p className="text-sm bg-amber-400/15 text-amber-300 rounded-lg px-4 py-2 mb-4" role="status">{note||"Waiting for review by the Scooobi team."}</p>}{song.review==="rejected"&&<p className="text-sm bg-red-500/15 text-red-300 rounded-lg px-4 py-2 mb-4">Rejected: {song.reviewNote||"no reason given"}. Fix the issue and publish again.</p>}{song.takedown&&<p className="text-sm bg-red-500/15 text-red-300 rounded-lg px-4 py-2 mb-4">This song was taken down: {song.reviewNote}</p>}<div className="space-y-2 mb-4">{options.map(([v,t,d])=>{const need=(v==="public"||v==="scheduled")&&!ok;return <label key={v} className={`flex gap-3 items-start rounded-xl border p-4 ${song.visibility===v?"border-white":"border-white/10"} ${need?"opacity-50":"cursor-pointer"}`}><input type="radio" name="vis" checked={song.visibility===v} disabled={need} onChange={()=>submit(v)} className="mt-1"/><span><span className="block font-bold text-sm">{t}</span><span className="block text-xs text-muted">{d}{need&&" Finish the checklist first."}</span></span></label>})}</div>
  {song.visibility==="scheduled"&&<div className="mb-4"><label className="text-sm font-bold block mb-1.5">Publish at</label><input type="datetime-local" value={song.publishAt} onChange={e=>set({publishAt:e.target.value})} className={input+" max-w-[260px]"}/></div>}
  <div className="flex gap-3"><button disabled={!ok||busy||song.visibility==="public"||song.review==="pending"} onClick={()=>submit("public")} className={btnPrimary}>{busy?"Submitting…":"Publish now"}</button>{song.visibility==="public"&&<button onClick={()=>set({visibility:"private"})} className={btn}>Unpublish</button>}</div>
  <div className="border-t border-white/10 mt-10 pt-6"><h3 className="font-bold mb-2 text-red-400">Danger zone</h3><button onClick={()=>setDel(true)} className={btn+" text-red-400"}>Delete song</button></div>
  {del&&<ConfirmModal title="Delete this song?" body="This permanently deletes the song, its audio, video and cover from this browser." confirm="Delete" onConfirm={()=>{deleteSong(song.id);r.push("/studio/content")}} onClose={()=>setDel(false)}/>}</div>}
