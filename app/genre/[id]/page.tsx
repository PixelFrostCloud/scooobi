"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { artists, genres, isDatabaseTrackId, slug, tracks } from "@/lib/data";
import TrackRow from "@/components/TrackRow";
import CoverCard from "@/components/CoverCard";
import { syncListenerCatalog } from "@/lib/catalog";
import { useCatalog } from "@/store/catalog";

export default function Genre(){
 const {id}=useParams<{id:string}>();const catalogVersion=useCatalog(state=>state.ver);
 const [loading,setLoading]=useState(false);const [error,setError]=useState("");
 useEffect(()=>{let live=true;setLoading(true);setError("");void syncListenerCatalog().catch(cause=>{if(live)setError(cause instanceof Error?cause.message:"The catalog could not be loaded.")}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[id]);
 const g=useMemo(()=>genres.find(x=>slug(x[0])===id),[id]);
 const genreTracks=useMemo(()=>g?[...tracks]
  .filter(track=>isDatabaseTrackId(track.id))
  .filter(track=>(track.genre??"").trim().toLowerCase()===g[0].trim().toLowerCase())
  .sort((a,b)=>(b.plays??b.listeners??0)-(a.plays??a.listeners??0)):[],[g,catalogVersion]);
 const featuredTracks=genreTracks.slice(0,8);
 const featuredArtists=useMemo(()=>artists.filter(artist=>featuredTracks.some(track=>track.artist===artist.name)).slice(0,6),[featuredTracks,catalogVersion]);
 const artistImages=featuredTracks.map(track=>track.cover||artists.find(artist=>artist.name===track.artist)?.image).filter((image):image is string=>Boolean(image)).slice(0,4);
 const headerImage=artistImages[0];
 if(!g) return <div className="p-10 text-center"><h1 className="text-2xl font-bold">Genre not found</h1><Link href="/genres" className="underline">Browse all</Link></div>;
 return <div>
  <header className="relative isolate min-h-[260px] overflow-hidden px-6 pb-8 pt-20 md:min-h-[320px] md:px-10" style={{background:g[1]}}>
   {headerImage&&<img src={headerImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />}
   <div className="absolute inset-0 bg-black/60" />
   <div className="relative z-10 max-w-3xl"><p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-white/70">Genre</p><h1 className="text-5xl font-extrabold tracking-tight md:text-7xl">{g[0]}</h1></div>
   {artistImages.length>1&&<div className="absolute bottom-5 right-5 hidden items-end gap-2 md:flex">{artistImages.slice(1,4).map((image,index)=><img key={image} src={image} alt="" className="h-20 w-20 rounded-lg border-2 border-white/20 object-cover shadow-xl" style={{transform:`translateY(${index*8}px)`}} />)}</div>}
  </header>
  <div className="relative -mt-2 px-4 pb-10 md:px-8">
   {error&&<p role="alert" className="mb-5 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}
   {loading&&<p className="py-10 text-center text-sm text-muted">Loading releases…</p>}
   {featuredTracks.length>0&&<>
    <section><div className="mb-4"><h2 className="mt-1 text-2xl font-extrabold">Popular tracks</h2></div><div className="overflow-hidden rounded-xl border border-white/10 bg-[#121212]">{featuredTracks.map((t,i)=><TrackRow key={t.id} t={t} i={i}/>)}</div></section>
    {featuredArtists.length>0&&<section className="mt-10"><div className="mb-4"><h2 className="mt-1 text-2xl font-extrabold">Popular artists</h2></div><div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-6">{featuredArtists.map(a=><CoverCard key={a.id} href={"/artist/"+a.id} title={a.name} sub="Artist" color={a.color} src={a.image} round/>)}</div></section>}
   </>}
   {featuredTracks.length===0&&!loading&&<section className="mt-16 rounded-xl border border-white/10 bg-[#121212] px-6 py-16 text-center"><h2 className="text-xl font-extrabold">No songs for this genre yet</h2><p className="mt-2 text-sm text-muted">New {g[0]} releases from Scooobi artists will appear here.</p></section>}
  </div>
 </div>}
