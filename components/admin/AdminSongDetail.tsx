"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAdmin } from "@/store/admin";
import { ApiError, AdminStudioSong, getAdminSong, getMediaUrl, reviewAdminSong, setAdminSongStatus } from "@/lib/api";
import { refreshAdminCatalog } from "@/lib/admin/catalog";
import { useCan } from "@/lib/admin/rbac";
import { card } from "@/components/studio/ui";

type Mode="song"|"video"|"lyrics";
const statusOf=(song:AdminStudioSong)=>song.takedown?"takedown":song.review==="pending"?"pending":song.review==="rejected"?"rejected":song.review==="approved"&&(song.visibility==="public"||song.visibility==="scheduled")?"live":"draft";
const timeLabel=(value:number)=>`${Math.floor(value/60)}:${String(Math.floor(value%60)).padStart(2,"0")}`;
const lineText=(line:AdminStudioSong["lyrics"][number])=>typeof line==="string"?line:line.text??"";
const lineTime=(line:AdminStudioSong["lyrics"][number])=>typeof line==="string"?null:line.time??line.t??line.start??null;
const dateLabel=(value:string|number|null|undefined)=>value?new Date(typeof value==="number"&&value<10_000_000_000?value*1000:value).toLocaleString():"—";

function SyncPreview({song}:{song:AdminStudioSong}){
 const audioRef=useRef<HTMLAudioElement>(null);const videoRef=useRef<HTMLVideoElement>(null);
 const [playing,setPlaying]=useState(false);const [position,setPosition]=useState(0);const [hear,setHear]=useState<"audio"|"video">("audio");const [error,setError]=useState("");
 const audioUrl=song.audioId?getMediaUrl(song.audioId):"";const videoUrl=song.videoId?getMediaUrl(song.videoId):"";
 useEffect(()=>{const audio=audioRef.current;const video=videoRef.current;if(!audio||!video)return;audio.muted=hear!=="audio";video.muted=hear!=="video"},[hear]);
 useEffect(()=>()=>{audioRef.current?.pause();videoRef.current?.pause()},[audioUrl,videoUrl]);
 const syncVideo=()=>{const audio=audioRef.current;const video=videoRef.current;if(!audio||!video||!Number.isFinite(audio.currentTime))return;const target=Math.max(0,audio.currentTime+song.offset);const bounded=Number.isFinite(video.duration)?Math.min(target,video.duration):target;if(Math.abs(video.currentTime-bounded)>0.12)video.currentTime=bounded};
 const toggle=async()=>{const audio=audioRef.current;const video=videoRef.current;if(!audio||!video)return;setError("");if(playing){audio.pause();video.pause();setPlaying(false);return}
  syncVideo();const results=await Promise.allSettled([audio.play(),video.play()]);const failed=results.find(result=>result.status==="rejected");if(failed){audio.pause();video.pause();setPlaying(false);setError("A media file could not be played. Check that the uploaded file is available.");return}setPlaying(true)};
 const seek=(value:number)=>{const audio=audioRef.current;if(!audio)return;audio.currentTime=value;setPosition(value);syncVideo()};
 const duration=audioRef.current?.duration&&Number.isFinite(audioRef.current.duration)?audioRef.current.duration:song.duration;
 if(audioUrl&&videoUrl)return <section className={card+" p-5 space-y-4"}>
  <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold">Audio/video sync preview</h2><p className="text-xs text-muted mt-1">Both files play together; the video offset is applied automatically.</p></div><div className="text-sm"><span className="text-muted">Saved offset </span><b>{song.offset>=0?"+":""}{song.offset.toFixed(2)}s</b><span className="ml-3 text-xs">{song.aligned?"Alignment confirmed":"Not confirmed"}</span></div></div>
  <video ref={videoRef} src={videoUrl} playsInline preload="metadata" onTimeUpdate={()=>{const audio=audioRef.current;if(audio){setPosition(audio.currentTime);if(!audio.paused)syncVideo()}}} onLoadedMetadata={syncVideo} onEnded={()=>{audioRef.current?.pause();setPlaying(false)}} onError={()=>setError("The uploaded video could not be loaded.")} className="w-full aspect-video rounded-lg bg-black object-contain"/>
  <audio ref={audioRef} src={audioUrl} preload="metadata" onTimeUpdate={e=>{setPosition(e.currentTarget.currentTime);if(playing)syncVideo()}} onLoadedMetadata={()=>setPosition(audioRef.current?.currentTime??0)} onError={()=>setError("The uploaded audio could not be loaded.")}/>
  <div className="flex flex-wrap items-center gap-3"><button onClick={()=>void toggle()} className="rounded-full bg-white px-5 h-10 text-sm font-bold text-black">{playing?"Pause sync preview":"Play sync preview"}</button><div className="inline-flex rounded-full border border-white/15 p-1 text-xs"><button aria-pressed={hear==="audio"} onClick={()=>setHear("audio")} className={`rounded-full px-3 py-1.5 ${hear==="audio"?"bg-white text-black":"text-white/70"}`}>Hear audio</button><button aria-pressed={hear==="video"} onClick={()=>setHear("video")} className={`rounded-full px-3 py-1.5 ${hear==="video"?"bg-white text-black":"text-white/70"}`}>Hear video</button></div><span className="ml-auto text-xs text-muted">{timeLabel(position)} / {timeLabel(duration)}</span></div>
  <input aria-label="Seek synced preview" type="range" min={0} max={Math.max(duration,1)} step={0.1} value={Math.min(position,duration||0)} onChange={e=>seek(Number(e.target.value))} className="w-full accent-white"/>
  {error&&<p role="alert" className="text-sm text-red-300">{error}</p>}
 </section>;
 if(audioUrl)return <section className={card+" p-5"}><h2 className="font-bold mb-3">Audio preview</h2><audio controls preload="metadata" src={audioUrl} className="w-full"/></section>;
 if(videoUrl)return <section className={card+" p-5"}><h2 className="font-bold mb-3">Video preview</h2><video controls playsInline preload="metadata" src={videoUrl} className="w-full aspect-video rounded-lg bg-black object-contain"/></section>;
 return <section className={card+" p-5"}><h2 className="font-bold">Media preview unavailable</h2><p className="text-sm text-muted mt-2">No audio or video file is attached to this release.</p></section>;
}

export default function AdminSongDetail({id,mode="song"}:{id:string;mode?:Mode}){
 const can=useCan();const [song,setSong]=useState<AdminStudioSong|null>(null);const [loading,setLoading]=useState(true);const [error,setError]=useState("");const [busy,setBusy]=useState(false);
 const refresh=async()=>{setLoading(true);setError("");try{const result=await getAdminSong(id);setSong(result.song)}catch(e){setError(e instanceof ApiError?e.message:e instanceof Error?e.message:"Could not load this release.")}finally{setLoading(false)}};
 useEffect(()=>{void refresh()},[id]);
 const act=async(action:"approve"|"reject"|"takedown"|"restore")=>{if(!song)return;let note="";if(action==="reject"||action==="takedown"){const response=window.prompt(action==="reject"?"Reason for rejection:":"Reason for taking this release down:");if(response===null)return;note=response.trim();if(!note)return}
  setBusy(true);setError("");try{if(action==="approve"||action==="reject")await reviewAdminSong(song.id,action,note);else await setAdminSongStatus(song.id,action,note);await refreshAdminCatalog();await refresh()}catch(e){setError(e instanceof Error?e.message:"Could not update this release.")}finally{setBusy(false)}};
 const back=mode==="video"?"/admin/videos":mode==="lyrics"?"/admin/lyrics":"/admin/songs";
 const status=song?statusOf(song):"";
 const actions=song?[
  ...(status==="pending"?[{label:"Approve release",action:"approve" as const,perm:"approvals.write"},{label:"Reject release",action:"reject" as const,perm:"approvals.write"}]:[]),
  ...(status==="live"?[{label:"Take down",action:"takedown" as const,perm:"content.write"}]:[]),
  ...(status==="takedown"?[{label:"Restore",action:"restore" as const,perm:"content.write"}]:[]),
 ]:[];
 return <div className="space-y-5"><Link href={back} className="text-sm text-muted underline">Back to {mode==="video"?"videos":mode==="lyrics"?"lyrics":"songs"}</Link>
  {loading?<p className="text-sm text-muted">Loading release…</p>:error&&!song?<p role="alert" className="rounded-lg border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-300">{error}</p>:song&&<>
   <header className="flex flex-wrap items-start gap-4"><div className="min-w-0 flex-1"><p className="text-xs uppercase tracking-widest text-muted">Live Django record</p><h1 className="mt-1 text-3xl font-extrabold break-words">{song.title}</h1><p className="mt-2 text-sm text-muted">{song.artist} · {song.genre} · <span className="capitalize">{status}</span></p></div>
    <div className="flex flex-wrap gap-2">{actions.map(item=><button key={item.action} disabled={busy||!can(item.perm)||(item.action==="approve"&&(song.reviewIssues?.length??0)>0)} onClick={()=>void act(item.action)} className="rounded-full bg-white/10 hover:bg-white/20 px-4 h-10 text-sm font-bold disabled:opacity-40">{busy?"Saving…":item.label}</button>)}</div></header>
   {error&&<p role="alert" className="rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">{error}</p>}
   <SyncPreview key={song.id} song={song}/>
   {status==="pending"&&<section className={card+" p-5"}><h2 className="font-bold">Release readiness</h2>{(song.reviewIssues?.length??0)>0?<ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-amber-200">{song.reviewIssues?.map(issue=><li key={issue}>{issue}</li>)}</ul>:<p className="mt-2 text-sm text-accent">All automated release checks pass. Confirm the submitted media and rights details before approval.</p>}</section>}
   <section className={card+" p-5 space-y-4"}><div><h2 className="font-bold">Submitted release details</h2><p className="mt-1 text-xs text-muted">Metadata and rights information from the creator&apos;s Studio record.</p></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 text-sm">
    {[["Description",song.desc||"—"],["Background",song.background||"—"],["Genre",song.genre||"—"],["Language",song.language||"—"],["Release date",song.releaseDate||"—"],["Requested visibility",song.requestedVisibility||"—"],["Explicit content",song.explicit?"Yes":"No"],["Rights confirmed",song.rightsConfirmed?"Yes":"No"],["ISRC",song.isrc||"Not supplied"],["P-line",song.pline||"Not supplied"],["License",song.license||"—"],["Tags",song.tags?.join(", ")||"None"]].map(([label,value])=><div key={label} className="min-w-0"><p className="text-xs text-muted">{label}</p><p className="mt-1 break-words">{value}</p></div>)}
   </div></section>
   <section className={card+" p-5 space-y-5"}><div><h2 className="font-bold">Credits and rights holders</h2><p className="mt-1 text-xs text-muted">Agreement history is authoritative for earnings and ownership splits.</p></div>
    <div><h3 className="text-sm font-semibold">Credits</h3>{song.credits.length===0?<p className="mt-2 text-sm text-muted">No credits supplied.</p>:<div className="mt-2 space-y-2">{song.credits.map((credit,index)=><p key={`${credit.name}-${index}`} className="text-sm">{credit.name||"Unnamed contributor"} <span className="text-muted">· {credit.role||"Role not specified"}</span></p>)}</div>}</div>
    <div><h3 className="text-sm font-semibold">Current split entries</h3>{song.splits.length===0?<p className="mt-2 text-sm text-muted">No split entries supplied.</p>:<div className="mt-2 overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-xs text-muted"><tr><th className="py-2 pr-4">Rights holder</th><th className="py-2 pr-4">Role</th><th className="py-2 pr-4">Share</th><th className="py-2">Status</th></tr></thead><tbody>{song.splits.map((split,index)=><tr key={`${split.email}-${index}`} className="border-t border-white/5"><td className="py-2 pr-4">{split.name||"Unnamed"}{split.email&&<span className="block text-xs text-muted">{split.email}</span>}</td><td className="py-2 pr-4">{split.role||"—"}</td><td className="py-2 pr-4">{split.pct??0}%</td><td className="py-2">{split.status||"Unverified"}</td></tr>)}</tbody></table></div>}</div>
    <div><h3 className="text-sm font-semibold">Split agreement history</h3>{song.splitAgreementHistory.length===0?<p className="mt-2 text-sm text-muted">No split agreements recorded.</p>:<div className="mt-2 space-y-3">{song.splitAgreementHistory.map(agreement=><article key={agreement.version} className="rounded-lg border border-white/10 p-3"><div className="flex flex-wrap justify-between gap-2 text-sm"><b>Version {agreement.version} · {agreement.status}</b><span>{agreement.percentageTotal}% total</span></div><p className="mt-1 text-xs text-muted">Effective {agreement.effectiveFrom||"date not set"}{agreement.effectiveUntil?` through ${agreement.effectiveUntil}`:""} · {agreement.allAccepted?"All holders accepted":"Acceptance incomplete"}</p><div className="mt-3 space-y-1">{agreement.shares.map(share=><p key={share.id} className="text-xs text-white/80">{share.name} · {share.role} · {share.percentage}% · {share.acceptedAt?`Accepted ${dateLabel(share.acceptedAt)}`:"Not accepted"}{share.isOwner?" · owner":""} · {share.payoutConfigured?"payout profile set":"payout profile missing"}</p>)}</div></article>)}</div>}</div>
   </section>
   {(song.lyrics.length>0||mode==="lyrics")&&<section className={card+" p-5"}><div className="flex flex-wrap justify-between gap-2 mb-4"><div><h2 className="font-bold">Submitted lyrics</h2><p className="text-xs text-muted mt-1">{song.lyrics.length} lines · {song.language}</p></div><p className="text-xs text-muted">Lyrics are reviewed with this release.</p></div>{song.lyrics.length===0?<p className="text-sm text-muted">No lyrics are attached to this release.</p>:<ol className="divide-y divide-white/5">{song.lyrics.map((line,index)=><li key={index} className="flex gap-4 py-2.5 text-sm"><span className="w-12 shrink-0 text-right text-xs text-muted">{lineTime(line)===null?"":timeLabel(Number(lineTime(line)))}</span><span>{lineText(line)}</span></li>)}</ol>}</section>}
   <section className={card+" grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-white/10"}>
    {[["Album",song.album||"Single"],["Submitted",dateLabel(song.submittedAt??song.createdAt)],["Last reviewed",dateLabel(song.reviewedAt)],["Streams",String(song.streams)],["Video plays",String(song.videoPlays)],["Audio duration",`${song.duration}s`],["Video duration",song.videoDuration?`${song.videoDuration}s`:"Not attached"],["Video offset",`${song.offset>=0?"+":""}${song.offset.toFixed(2)}s`],["Review note",song.reviewNote||"None"]].map(([label,value])=><div key={label} className="p-4 min-w-0"><p className="text-xs text-muted">{label}</p><p className="mt-1 text-sm break-words">{value}</p></div>)}
   </section>
  </>}
 </div>
}
