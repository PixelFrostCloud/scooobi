"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Mic2 } from "lucide-react";
import { ApiError, getListenerPodcasts, PodcastShow } from "@/lib/api";
import { getMediaUrl } from "@/lib/api";

export default function PodcastCatalog(){
 const [shows,setShows]=useState<PodcastShow[]>([]);
 const [error,setError]=useState("");
 const [loading,setLoading]=useState(true);
 const [attempt,setAttempt]=useState(0);
 useEffect(()=>{let active=true;setLoading(true);setError("");getListenerPodcasts().then(result=>{if(active)setShows(result.shows)}).catch(reason=>{if(active)setError(reason instanceof ApiError?reason.message:"Podcasts could not be loaded.")}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[attempt]);
 return <main className="px-5 py-8 md:px-10 md:py-12">
  <header className="mb-9 max-w-3xl"><h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">Stories worth listening to.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted">Discover conversations, ideas, and new perspectives from creators on Scooobi.</p></header>
  {loading?<p className="py-8 text-sm text-muted">Loading podcasts…</p>:error?<section role="alert" className="py-8"><h2 className="text-lg font-bold">Podcasts aren’t available right now</h2><p className="mt-2 text-sm text-muted">{error} Please try again in a moment.</p><button onClick={()=>setAttempt(value=>value+1)} className="mt-5 rounded-full border border-white/20 px-4 py-2 text-sm font-semibold hover:border-white">Try again</button></section>:shows.length===0?<section className="py-8"><h2 className="text-xl font-bold">No podcasts yet</h2><p className="mt-2 text-sm text-muted">Approved creator shows will appear here as soon as they’re ready to listen to.</p><Link href="/studio/podcasts" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4">Create a podcast in Creator Studio<ArrowRight size={16}/></Link></section>:<section aria-label="Available podcasts" className="max-w-5xl">
   {shows.map(show=><Link key={show.id} href={`/podcasts/${show.id}`} className="group flex gap-4 border-b border-white/10 py-5 transition-colors hover:bg-white/[0.03] md:gap-6 md:py-6">
    {show.coverId?<img src={getMediaUrl(show.coverId)} alt="" className="h-24 w-24 shrink-0 object-cover md:h-32 md:w-32"/>:<div className="grid h-24 w-24 shrink-0 place-items-center bg-[#202020] text-muted md:h-32 md:w-32"><Mic2 size={28}/></div>}
    <span className="flex min-w-0 flex-1 flex-col justify-center">
     <span className="font-serif text-[11px] font-semibold uppercase tracking-[0.16em] text-white/80">{show.category}{show.explicit?" · Explicit":""}</span>
     <span className="mt-1 text-xl font-bold group-hover:underline md:text-2xl">{show.title}</span>
     <span className="mt-1 text-sm text-muted">{show.creatorName} · {show.episodes.length} {show.episodes.length===1?"episode":"episodes"}</span>
     <span className="mt-2 line-clamp-2 max-w-2xl text-sm leading-5 text-white/75">{show.description}</span>
    </span><ArrowRight size={19} className="my-auto shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-white"/>
   </Link>)}
  </section>}
 </main>
}
