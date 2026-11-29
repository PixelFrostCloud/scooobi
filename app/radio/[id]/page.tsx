"use client";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { Clock, Download, MoreHorizontal, Search, Share2, Shuffle } from "lucide-react";
import { stations, tracks } from "@/lib/data";
import { useCatalog } from "@/store/catalog";
import { useLibrary } from "@/store/library";
import { usePlayer } from "@/store/player";
import { useUI } from "@/store/ui";
import { useMounted } from "@/hooks/useMounted";
import { syncListenerStations } from "@/lib/catalog";
import ImagePlaceholder from "@/components/ImagePlaceholder";
import PlayAllButton from "@/components/PlayAllButton";
import TrackListHeader from "@/components/TrackListHeader";
import TrackRow from "@/components/TrackRow";

export default function RadioStationPage(){
 const {id}=useParams<{id:string}>();
 const catalogVersion=useCatalog(state=>state.ver);void catalogVersion;
 const station=stations.find(item=>item.id===id);
 const [loading,setLoading]=useState(true);
 const [query,setQuery]=useState("");
 const [menu,setMenu]=useState(false);
 const startPlaylist=usePlayer(state=>state.startPlaylist);
 const savedIds=useLibrary(state=>state.saved);
 const toggleSave=useLibrary(state=>state.toggleSave);
 const notify=useUI(state=>state.notify);
 const share=useUI(state=>state.share);
 const openDialog=useUI(state=>state.open);
 const mounted=useMounted();
 const saved=mounted&&savedIds.includes(`radio-${id}`);
 const list=useMemo(()=>station?.trackIds.map(trackId=>tracks.find(track=>track.id===trackId)).filter((track):track is (typeof tracks)[number]=>Boolean(track))??[],[station,catalogVersion]);
 const duration=list.reduce((total,track)=>total+track.duration,0);
 const filtered=list.map((track,index)=>({track,index})).filter(({track})=>`${track.title} ${track.artist} ${track.album}`.toLowerCase().includes(query.toLowerCase()));

 useEffect(()=>{
  let active=true;
  if(stations.some(item=>item.id===id)){setLoading(false);return()=>{active=false}}
  setLoading(true);
  syncListenerStations().then(()=>{if(active)setLoading(false)}).catch(error=>{
   if(active){setLoading(false);notify(`Couldn't load radio station: ${error instanceof Error?error.message:"Please try again."}`)}
  });
  return()=>{active=false};
 },[id,notify]);

 if(!station)return <p className="p-10 text-center text-muted">{loading?"Loading radio station…":"Radio station not found."}</p>;
 const startShuffle=()=>{if(list.length)startPlaylist([...list].sort(()=>Math.random()-.5).map(track=>track.id))};
 const addAllToQueue=()=>{if(list.length){const state=usePlayer.getState();state.set({queue:[...state.queue,...list.map(track=>track.id)]});notify("Added station songs to queue")}setMenu(false)};
 const shareStation=()=>{share(location.href);setMenu(false)};

 return <div className="pb-8">
  <header className="relative isolate overflow-hidden min-h-[280px] px-6 py-10 md:px-10 md:py-12 flex items-end gap-6 bg-[#171717]">
   {station.image&&<img src={station.image} alt="" className="absolute inset-0 z-0 h-full w-full object-cover opacity-20 blur-2xl scale-110"/>}
   <div className="absolute inset-0 z-[1] bg-black/35"/>
   <ImagePlaceholder src={station.image} label={`${station.artistName} profile picture`} color={station.color} className="relative z-10 hidden sm:flex w-[160px] md:w-[220px] shadow-2xl" rounded="rounded-full"/>
   <div className="relative z-10 min-w-0">
    <p className="text-sm font-bold">Creator radio</p>
    <h1 className="my-3 text-4xl md:text-7xl font-extrabold leading-none tracking-tight break-words">{station.name}</h1>
    {station.description&&<p className="mb-3 max-w-2xl text-sm text-white/80">{station.description}</p>}
    <p className="text-sm"><span className="text-white/70">Made for</span> <b>{station.artistName}</b><span className="text-white/70"> • {list.length} songs, {Math.floor(duration/60)} min</span></p>
   </div>
  </header>

  <div className="relative flex flex-wrap items-center gap-5 bg-black/25 px-6 py-5 md:px-8">
   <PlayAllButton firstId={list[0]?.id} trackIds={list.map(track=>track.id)}/>
   <button type="button" aria-label="Shuffle play" title="Shuffle play" disabled={!list.length} onClick={startShuffle} className="text-muted hover:text-white disabled:opacity-40"><Shuffle size={30} strokeWidth={1.6}/></button>
   <button type="button" onClick={()=>toggleSave(`radio-${id}`)} className="rounded-full border border-white/40 px-4 py-1.5 text-sm font-bold hover:border-white">{saved?"Saved to library":"Save to library"}</button>
   <button type="button" aria-label="Download" title="Download" onClick={()=>openDialog("premium")} className="text-muted hover:text-white"><Download size={24} strokeWidth={1.6}/></button>
   <div className="relative">
    <button type="button" aria-label="More radio options" title="More options" onClick={()=>setMenu(value=>!value)} className="text-muted hover:text-white"><MoreHorizontal size={30}/></button>
    {menu&&<><button type="button" aria-label="Close options" className="fixed inset-0 z-40 cursor-default" onClick={()=>setMenu(false)}/><div className="absolute left-0 top-10 z-50 w-[220px] rounded-lg bg-[#282828] p-1 shadow-2xl">
     <button type="button" onClick={addAllToQueue} className="w-full rounded p-3 text-left text-sm hover:bg-white/10">Add all to queue</button>
     <button type="button" onClick={shareStation} className="w-full rounded p-3 text-left text-sm hover:bg-white/10"><span className="inline-flex items-center gap-2"><Share2 size={16}/>Share</span></button>
    </div></>}
   </div>
  </div>

  <section className="px-3 pt-4 md:px-6">
   <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-3">
    <h2 className="text-2xl font-bold">Songs</h2>
    <label className="flex h-9 w-full max-w-[280px] items-center gap-2 rounded-full bg-white/10 px-3 focus-within:ring-1 focus-within:ring-white">
     <Search size={16} className="text-muted"/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Find in this radio" aria-label="Find songs in this radio" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"/>
    </label>
   </div>
   <TrackListHeader/>
   {filtered.map(({track,index})=><TrackRow key={track.id} t={track} i={index} onPlay={()=>startPlaylist(list.slice(index).map(item=>item.id))}/>)}
   {filtered.length===0&&<p className="px-3 py-6 text-sm text-muted">{list.length?"No songs match your search.":"No available songs in this radio yet."}</p>}
   <p className="mt-4 flex items-center justify-end gap-2 px-3 text-xs text-muted"><Clock size={14}/>{Math.floor(duration/60)} min total</p>
  </section>
 </div>
}
