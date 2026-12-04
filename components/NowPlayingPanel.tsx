"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { BadgeCheck, MoreHorizontal, X } from "lucide-react";
import { isDatabaseTrackId, tracks, type Track } from "@/lib/data";
import { usePlayer } from "@/store/player";
import { useUI } from "@/store/ui";
import { useCatalog } from "@/store/catalog";
import { useLibrary } from "@/store/library";
import { useMounted } from "@/hooks/useMounted";
import { followListenerArtist } from "@/lib/api";
import ImagePlaceholder from "./ImagePlaceholder";
import SaveButton from "./SaveButton";
import TrackMenu from "./TrackMenu";
import FriendActivityView from "./FriendActivityView";
export default function NowPlayingPanel(){
 const {current,rightOpen,rightView,queue,recent,play,set}=usePlayer();const ui=useUI();const m=useMounted();
 useCatalog((state)=>state.ver);
 const [menu,setMenu]=useState<{track:Track;x:number;y:number;onRemove?:()=>void}|null>(null);
 const [showCredits,setShowCredits]=useState(false);const [showLyrics,setShowLyrics]=useState(false);const [following,setFollowing]=useState(false);const [followBusy,setFollowBusy]=useState(false);
 useEffect(()=>{if(rightView==="connect")set({rightView:"now"})},[rightView,set]);
 const t=tracks.find(x=>x.id===current);
 const artist=t?.artistInfo;
 const credits=[...(t?.credits??[]),...(t?.albumCredits??[])].filter((credit,index,all)=>credit.name?.trim()&&all.findIndex(item=>item.name===credit.name&&item.role===credit.role)===index);
 const lyrics=(t?.lyrics?.length?t.lyrics:t?.timed?.map(line=>line.l)??[]).filter(line=>line.trim());
 const queuedTracks=queue.filter(isDatabaseTrackId).map(id=>tracks.find(track=>track.id===id)).filter((track):track is Track=>Boolean(track));
 const next=queuedTracks[0];
 useEffect(()=>{setFollowing(Boolean(artist?.isFollowing));setShowCredits(false);setShowLyrics(false)},[artist?.id,artist?.isFollowing,t?.id]);
 if(!rightOpen) return null;
 const inQueue=rightView==="queue"||rightView==="recent";
 const title=rightView==="friends"?"Listening activity":t?.title??"Now playing";
 const q=m?queuedTracks:[];const up=tracks.filter(x=>isDatabaseTrackId(x.id)&&x.id!==current&&!queue.includes(x.id));
 const row=(x:Track,k:string,onRemove?:()=>void)=><div key={k} className="group flex items-center gap-1 rounded-md px-1.5 py-1 hover:bg-white/[0.08]">
  <button onClick={()=>play(x.id)} className="min-w-0 flex-1 flex items-center gap-3 text-left"><ImagePlaceholder src={x.cover} color={x.color} className={inQueue?"w-12":"w-10"} rounded="rounded-md"/><span className="min-w-0"><span className={`block truncate ${inQueue?"text-base font-semibold":"text-sm"}`}>{x.title}</span><span className={`flex items-center gap-1.5 min-w-0 text-muted truncate ${inQueue?"text-sm mt-0.5":"text-xs"}`}>{x.explicit&&<span aria-label="Explicit content" title="Explicit content" className="shrink-0 bg-[#515151] text-white text-[10px] font-bold leading-4 px-1 rounded-sm">E</span>}<span className="truncate">{x.artist}</span></span></span></button>
  {inQueue&&<button aria-label={`More options for ${x.title}`} title="More options" onClick={e=>{e.stopPropagation();const b=e.currentTarget.getBoundingClientRect();setMenu({track:x,x:b.right-260,y:b.bottom,onRemove})}} className="shrink-0 w-8 h-8 grid place-items-center rounded-full text-muted opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:text-white hover:bg-white/10 transition"><MoreHorizontal size={19}/></button>}
 </div>;
 const toggleFollow=async()=>{if(!artist||followBusy)return;setFollowBusy(true);try{const result=await followListenerArtist(artist.id,!following);tracks.filter(track=>track.artistInfo?.id===artist.id).forEach(track=>{if(track.artistInfo)track.artistInfo={...track.artistInfo,isFollowing:result.following,followers:result.followers}});setFollowing(result.following);useCatalog.getState().bump();void useLibrary.getState().refreshRemote().catch(error=>ui.notify(error instanceof Error?error.message:"Artist follow updated, but Your Library could not refresh."))}catch(error){ui.notify(error instanceof Error?error.message:"Could not update artist follow.")}finally{setFollowBusy(false)}};
 return <aside className={`${inQueue?"w-[336px] p-0":rightView==="friends"?"w-[280px] p-0":"w-[280px] p-4"} bg-panel rounded-lg overflow-hidden shrink-0 hidden lg:flex flex-col min-h-0`}>
  <div className={`flex items-center justify-between shrink-0 bg-[#111] ${inQueue?"px-6 pt-5":rightView==="friends"?"mb-3 px-3 pt-3":"mb-4"}`}>
   {inQueue?<div className="flex gap-8" role="tablist" aria-label="Queue panel">
    <button role="tab" aria-selected={rightView==="queue"} onClick={()=>set({rightView:"queue"})} className={`relative pb-4 text-base font-bold ${rightView==="queue"?"text-white":"text-muted hover:text-white"}`}>Queue{rightView==="queue"&&<span className="absolute bottom-0 inset-x-0 h-[3px] bg-accent"/>}</button>
    <button role="tab" aria-selected={rightView==="recent"} onClick={()=>set({rightView:"recent"})} className={`relative pb-4 text-base font-bold ${rightView==="recent"?"text-white":"text-muted hover:text-white"}`}>Recently played{rightView==="recent"&&<span className="absolute bottom-0 inset-x-0 h-[3px] bg-accent"/>}</button>
   </div>:<h2 className="font-bold truncate">{title}</h2>}
   <button aria-label="Close" title="Close" onClick={()=>set({rightOpen:false})} className="text-muted hover:text-white p-1"><X size={22}/></button>
  </div>
  {rightView==="now"&&<div className="flex-1 min-h-0 overflow-y-auto scroll">
   {!t?<div className="h-full grid place-items-center p-6 text-center text-sm text-muted">This track is no longer in the catalog. Choose a song to continue listening.</div>:<>
   <ImagePlaceholder src={t.cover} color={t.color} label="Album artwork" className="w-full" rounded="rounded-lg"/>
   <div className="flex justify-between items-center mt-4"><div className="min-w-0"><h3 className="text-2xl font-bold truncate">{t.title}</h3><p className="text-muted truncate">{t.artist}</p></div><SaveButton id={t.id}/></div>
   {t.mediaType!=="video"&&lyrics.length>0&&<div className="mt-6 rounded-lg p-4" style={{background:t.color}}>
    <h4 className="font-bold text-lg mb-3">Lyrics</h4>
    <p className="text-xl font-bold leading-snug">{(showLyrics?lyrics:lyrics.slice(0,4)).map((line,i)=><span key={i} className="block">{line}</span>)}</p>
    {lyrics.length>4&&<button onClick={()=>setShowLyrics(value=>!value)} className="mt-4 text-sm font-bold underline">{showLyrics?"Show less":"Show more"}</button>}
   </div>}
   {artist&&<div className="mt-4 overflow-hidden rounded-lg bg-card">
    {artist.banner&&<img src={artist.banner} alt="" className="h-36 w-full object-cover"/>}
    <div className="p-4"><h4 className="font-bold mb-3">About the artist</h4><div className="flex items-center gap-3">
     <ImagePlaceholder src={artist.avatar??t.cover} color={t.color} className="w-14 shrink-0" rounded="rounded-full"/>
     <div className="min-w-0 flex-1"><p className="flex min-w-0 items-center gap-1 font-bold"><span className="truncate">{t.artist}</span>{artist.verified&&<BadgeCheck size={17} className="shrink-0 text-emerald-300" aria-label="Verified artist"/>}</p>
      <p className="text-sm leading-5 text-muted">{new Intl.NumberFormat().format(artist.monthlyListeners)} monthly listener{artist.monthlyListeners===1?"":"s"}</p></div>
    </div>
    <button onClick={()=>void toggleFollow()} disabled={followBusy} aria-pressed={following} className="mt-4 w-full rounded-full border border-white/40 px-4 py-1.5 text-sm font-bold hover:border-white disabled:opacity-50">{following?"Following":"Follow"}</button>
    {artist.bio&&<p className="mt-4 text-sm leading-relaxed text-white/70">{artist.bio}</p>}
    <div className="mt-3 flex flex-wrap gap-3">{Object.entries(artist.links).filter(([,url])=>/^https?:\/\//i.test(url)).map(([site,url])=><a key={site} href={url} target="_blank" rel="noreferrer" className="text-xs text-muted underline hover:text-white">{site==="x"?"X":site[0].toUpperCase()+site.slice(1)}</a>)}</div>
    </div></div>}
   {credits.length>0&&<section className="mt-4 rounded-lg bg-card p-4">
    <div className="mb-3 flex items-center justify-between"><h4 className="font-bold">Credits</h4>{credits.length>4&&<button onClick={()=>setShowCredits(value=>!value)} className="text-sm font-bold text-muted hover:text-white">{showCredits?"Show less":"Show all"}</button>}</div>
    <div className="space-y-3">{(showCredits?credits:credits.slice(0,4)).map((credit,index)=><div key={`${credit.name}-${credit.role}-${index}`} className="flex justify-between gap-3"><div className="min-w-0"><p className="truncate">{credit.name}</p><p className="text-sm text-muted">{credit.role}</p></div></div>)}</div>
   </section>}
   {next&&<section className="mt-4 rounded-lg bg-card p-4"><div className="mb-3 flex items-center justify-between"><h4 className="font-bold">Next in queue</h4><button onClick={()=>set({rightView:"queue"})} className="text-sm font-bold text-muted hover:text-white">Open queue</button></div>{row(next,"next-in-queue")}</section>}
   </>}
  </div>}
  {rightView==="queue"&&<div className="flex-1 overflow-y-auto scroll px-2 py-2">{q.length>0&&<div className="flex justify-end px-2 pb-1"><button onClick={()=>set({queue:[]})} className="text-xs text-muted hover:text-white">Clear queue</button></div>}
   {t&&row(t,"now")}{q.map((x,i)=>row(x,"q"+i,()=>usePlayer.getState().removeFromQueue(i)))}{up.map(x=>row(x,x.id))}<Link href="/queue" className="block px-2 mt-3 mb-2 text-xs text-muted hover:text-white underline">Open full queue</Link></div>}
  {rightView==="recent"&&<div className="flex-1 overflow-y-auto scroll px-3 py-3">{m&&recent.length===0?<p className="text-sm text-muted p-2">Nothing played yet.</p>:recent.map((id,i)=>{const x=tracks.find(track=>track.id===id);return x?row(x,"recent"+i):null})}</div>}
  {rightView==="friends"&&<FriendActivityView compact/>}
  {menu&&<TrackMenu t={menu.track} x={menu.x} y={menu.y} onClose={()=>setMenu(null)} onRemove={menu.onRemove} removeLabel={menu.onRemove?"Remove from queue":undefined}/>}</aside>}
