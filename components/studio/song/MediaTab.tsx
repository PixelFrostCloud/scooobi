"use client";
import { useEffect, useRef, useState } from "react";
import { Film, Music } from "lucide-react";
import { useStudio } from "@/store/studio";
import type { Song } from "@/lib/studio/types";
import { delBlob, getBlob, putBlob, useAssetUrl } from "@/lib/studio/blob";
import { autoAlign, dur, extractVideoThumbnail, probe, readProgress, uid } from "@/lib/studio/util";
import { btn, btnPrimary, card, Chip, Progress } from "../ui";
import FilePick from "../FilePick";
import Slider from "@/components/Slider";
import { ApiError, attachStudioMedia, getMediaUrl, removeStudioMedia } from "@/lib/api";
function SyncPreview({audio,video,offset,duration}:{audio:string;video:string;offset:number;duration:number}){
 const a=useRef<HTMLAudioElement>(null);const v=useRef<HTMLVideoElement>(null);const [playing,setPlaying]=useState(false);const [pos,setPos]=useState(0);const [hear,setHear]=useState<"audio"|"video">("audio");
 const vt=(t:number)=>Math.max(0,t+offset);
 useEffect(()=>{const A=a.current,V=v.current;if(!A||!V)return;A.muted=hear!=="audio";V.muted=hear!=="video"},[hear]);
 useEffect(()=>{const i=setInterval(()=>{const A=a.current,V=v.current;if(!A||!V)return;setPos(A.currentTime);if(!A.paused&&Math.abs(V.currentTime-vt(A.currentTime))>0.12)V.currentTime=vt(A.currentTime)},300);return()=>clearInterval(i)});
 const toggle=()=>{const A=a.current,V=v.current;if(!A||!V)return;if(A.paused){V.currentTime=vt(A.currentTime);Promise.all([A.play(),V.play()]).then(()=>setPlaying(true)).catch(()=>{})}else{A.pause();V.pause();setPlaying(false)}};
 const seek=(t:number)=>{const A=a.current,V=v.current;if(!A||!V)return;A.currentTime=t;V.currentTime=vt(t);setPos(t)};
 return <div><div className="aspect-video max-w-[520px] bg-black rounded-lg overflow-hidden"><video ref={v} src={video} muted playsInline className="w-full h-full object-contain"/></div><audio ref={a} src={audio} onEnded={()=>{setPlaying(false);v.current?.pause()}}/>
  <div className="flex items-center gap-3 mt-3 max-w-[520px]"><button onClick={toggle} className={btnPrimary}>{playing?"Pause":"Play preview"}</button><span className="text-xs text-muted w-10">{dur(pos)}</span><div className="flex-1"><Slider label="Seek preview" value={pos} max={duration||1} onChange={seek}/></div></div>
  <div className="flex items-center gap-3 mt-3 text-sm"><span className="text-muted">Listen to:</span><div className="flex rounded-full bg-white/10 p-0.5 text-xs font-bold">{(["audio","video"] as const).map(m=><button key={m} aria-pressed={hear===m} onClick={()=>setHear(m)} className={`px-3 py-1 rounded-full ${hear===m?"bg-white text-black":"text-muted"}`}>{m==="audio"?"Audio file":"Video soundtrack"}</button>)}</div></div>
  <p className="text-xs text-muted mt-2">Both play together. Switch the sound source while playing: if the switch is seamless, the files are in sync.</p></div>}
export default function MediaTab({song}:{song:Song}){
 const upd=useStudio(s=>s.updateSong);const au=useAssetUrl(song.audioId);const vu=useAssetUrl(song.videoId);const [prog,setProg]=useState<{k:string;p:number}|null>(null);const [align,setAlign]=useState<{busy:boolean;msg:string;conf?:number}>({busy:false,msg:""});const [err,setErr]=useState("");
 const set=(p:Partial<Song>)=>upd(song.id,p);
 const runAlign=async(aId:string,vId:string)=>{setAlign({busy:true,msg:"Analysing audio fingerprints…"});
  try{const load=async(id:string)=>{const local=await getBlob(id);if(local)return local;const response=await fetch(getMediaUrl(id));if(!response.ok)throw new Error("missing");return response.blob()};const [A,V]=await Promise.all([load(aId),load(vId)]);const r=await autoAlign(A,V);
   set({offset:Math.round(r.offset*100)/100,aligned:r.confidence>=0.35});setAlign({busy:false,conf:r.confidence,msg:r.confidence>=0.35?`Aligned. The video is ${r.offset>=0?"ahead of":"behind"} the audio by ${Math.abs(r.offset).toFixed(2)}s.`:"Low confidence. The soundtrack may differ from the audio. Adjust the offset manually and check the preview."})}
  catch{setAlign({busy:false,msg:"Could not analyse these files in this browser. Adjust the offset manually."})}};
 const upload=async(kind:"audio"|"video",f:File)=>{setErr("");if(!f.type.startsWith(kind+"/")){setErr(`Choose an ${kind} file.`);return}
  try{await readProgress(f,p=>setProg({k:kind,p:p*0.35}));const d=await probe(f,kind);const result=await attachStudioMedia(song.id,{file:f,kind,duration:d});const remote=result.song;useStudio.setState(s=>({songs:s.songs.map(x=>x.id===song.id?{...x,...remote,review:remote.review??"none"}:x)}));setProg(null);
   const other=kind==="audio"?remote.videoId:remote.audioId;if(other)runAlign(kind==="audio"?remote.audioId:other,kind==="video"?remote.videoId:other);
   if(kind==="video"){try{const thumbnail=await extractVideoThumbnail(f);if(thumbnail){const coverResult=await attachStudioMedia(song.id,{file:thumbnail,kind:"cover"});useStudio.setState(s=>({songs:s.songs.map(x=>x.id===song.id?{...x,...coverResult.song}:x)}))}}catch(error){setErr(error instanceof ApiError?`Thumbnail upload failed: ${error.message}`:"Thumbnail upload failed. The video can still be published.")}}}catch(e){setErr(e instanceof ApiError?e.message:"Upload failed. Check the connection and file format.");setProg(null)}};
 const remove=async(kind:"audio"|"video")=>{try{const result=await removeStudioMedia(song.id,kind);useStudio.setState(s=>({songs:s.songs.map(x=>x.id===song.id?{...x,...result.song}:x)}))}catch(e){setErr(e instanceof ApiError?e.message:"Could not remove this media file.")}};
 const both=!!(song.audioId&&song.videoId);const diff=Math.abs(song.duration-song.videoDuration);
 const media=(kind:"audio"|"video")=>{const id=kind==="audio"?song.audioId:song.videoId;const name=kind==="audio"?song.audioName:song.videoName;const d=kind==="audio"?song.duration:song.videoDuration;const url=kind==="audio"?au:vu;const Icon=kind==="audio"?Music:Film;
  return <div className={card+" p-5"}><div className="flex items-center gap-3 mb-4"><Icon className="text-accent"/><h3 className="font-bold capitalize">{kind}</h3>{id&&<Chip tone="green">Ready</Chip>}</div>
   {id?<><p className="text-sm truncate">{name}</p><p className="text-xs text-muted mb-3">{dur(d)}</p>{url&&(kind==="audio"?<audio src={url} controls className="w-full"/>:<video src={url} controls className="w-full rounded-lg bg-black max-h-[260px]"/>)}
    <div className="flex gap-2 mt-3"><FilePick accept={kind+"/*"} label="Replace" compact onFile={f=>upload(kind,f)} busy={!!prog}/><button onClick={()=>remove(kind)} className={btn+" !h-9"}>Remove</button></div></>
   :<>{(kind==="audio"?song.videoId:song.audioId)&&<p className="text-sm text-muted mb-3">Add this {kind} file to the existing release to link its audio and video.</p>}<FilePick accept={kind+"/*"} label={kind==="audio"?"Upload audio track (MP3, WAV, M4A)":"Upload matching video (MP4, WebM)"} onFile={f=>upload(kind,f)} busy={!!prog}/></>}
   {prog?.k===kind&&<div className="mt-3"><Progress value={prog.p}/></div>}</div>};
 return <div className="space-y-6">{err&&<p className="text-sm text-red-400">{err}</p>}
  <div className="grid lg:grid-cols-2 gap-6">{media("audio")}{media("video")}</div>
  {song.mediaType==="video"&&<div className={card+" p-5"}><h3 className="font-bold">Video-only release</h3><p className="mt-1 text-sm text-muted">This release plays as a standalone video. Add an audio track above to link both versions and enable audio/video switching.</p></div>}
  {song.mediaType==="audio"&&<div className={card+" p-5"}><h3 className="font-bold">Audio release</h3><p className="mt-1 text-sm text-muted">Add a matching video above to link both versions and let listeners switch between audio and video.</p></div>}
  {song.mediaType==="audio_video"&&<>
  <div className={card+" p-5"}><div className="flex items-center gap-3 mb-1"><h3 className="font-bold">Audio and video sync</h3>{both?<Chip tone={song.aligned?"green":"amber"}>{song.aligned?"In sync":"Needs checking"}</Chip>:<Chip>Waiting for both files</Chip>}</div>
   <p className="text-sm text-muted mb-4">Link the audio and video of this song so listeners can switch between them without the song restarting or breaking. Upload the video any time after the audio: it is aligned automatically.</p>
   {!both?<p className="text-sm text-muted">Upload {song.audioId?"a video":"an audio file"} to enable linking.</p>
   :<div className="grid lg:grid-cols-[1fr_1fr] gap-8"><div>
    <div className="flex flex-wrap items-center gap-3 mb-3"><button disabled={align.busy} onClick={()=>runAlign(song.audioId!,song.videoId!)} className={btnPrimary}>{align.busy?"Analysing…":"Auto-align"}</button><button onClick={()=>set({offset:0,aligned:false})} className={btn}>Reset offset</button></div>
    {align.msg&&<p className={`text-sm mb-3 ${align.conf!==undefined&&align.conf<0.35?"text-amber-300":"text-muted"}`} role="status">{align.msg}{align.conf!==undefined&&` (match ${Math.round(align.conf*100)}%)`}</p>}
    <p className="text-sm font-bold mb-2">Offset: {song.offset>=0?"+":""}{song.offset.toFixed(2)}s</p>
    <div className="flex flex-wrap gap-2 mb-3">{[-1,-0.1,0.1,1].map(n=><button key={n} onClick={()=>set({offset:Math.round((song.offset+n)*100)/100,aligned:false})} className={btn+" !h-8 !px-3"}>{n>0?"+":""}{n}s</button>)}</div>
    <label className="text-xs text-muted block mb-1">Exact offset (seconds)</label><input type="number" step="0.01" value={song.offset} onChange={e=>set({offset:parseFloat(e.target.value)||0,aligned:false})} placeholder="e.g. 0.25" className="bg-[#1f1f1f] border border-white/15 rounded-lg px-3 py-2 text-sm w-32"/>
    <p className="text-xs text-muted mt-3">Audio {dur(song.duration)} • Video {dur(song.videoDuration)}{diff>2&&<span className="text-amber-300"> • Lengths differ by {diff.toFixed(1)}s (an intro or outro is fine if the offset is right)</span>}</p>
    <button onClick={()=>set({aligned:true})} disabled={song.aligned} className={btn+" mt-4"}>Confirm sync is correct</button></div>
    {au&&vu&&<SyncPreview audio={au} video={vu} offset={song.offset} duration={song.duration}/>}
   </div>}</div>
  </>}
 </div>}
