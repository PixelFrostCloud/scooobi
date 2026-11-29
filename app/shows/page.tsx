"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getListenerPodcasts, PodcastShow } from "@/lib/api";
import { getMediaUrl } from "@/lib/api";
import { useLibrary } from "@/store/library";
export default function Shows(){
 const {saved}=useLibrary();const [shows,setShows]=useState<PodcastShow[]>([]);const [error,setError]=useState("");const [loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;getListenerPodcasts().then(result=>{if(active)setShows(result.shows)}).catch(reason=>{if(active)setError(reason instanceof Error?reason.message:"Your shows could not be loaded.")}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
 const mine=shows.filter(show=>saved.includes(`show-${show.id}`));
 return <main className="p-6 md:p-10"><h1 className="text-3xl font-bold">Your Shows</h1><p className="mt-2 text-sm text-muted">Podcasts you follow.</p>{error&&<p role="alert" className="mt-5 text-sm text-red-300">{error}</p>}{loading?<p className="py-8 text-sm text-muted">Loading shows…</p>:mine.length===0?<p className="mt-6 border-y border-white/10 py-6 text-sm text-muted">Follow a podcast and it will appear here. <Link href="/podcasts" className="ml-1 underline">Explore podcasts</Link></p>:<div className="mt-5 max-w-4xl">{mine.map(show=><Link key={show.id} href={`/podcasts/${show.id}`} className="flex items-center gap-4 border-b border-white/10 py-4 hover:bg-white/[0.03]">{show.coverId?<img src={getMediaUrl(show.coverId)} alt="" className="h-16 w-16 object-cover"/>:<span className="h-16 w-16 bg-[#202020]"/>}<span><b className="block">{show.title}</b><span className="text-sm text-muted">{show.creatorName}</span></span></Link>)}</div>}</main>
}
