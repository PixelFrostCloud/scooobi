"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Mic2 } from "lucide-react";
import { ApiError, getListenerPodcast, PodcastShow } from "@/lib/api";
import { getMediaUrl } from "@/lib/api";
import PodcastLibraryButton from "@/components/PodcastLibraryButton";

export default function PodcastShowPage({id}:{id:string}){
 const [show,setShow]=useState<PodcastShow|null>(null);
 const [error,setError]=useState("");
 const [loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;getListenerPodcast(id).then(result=>{if(active)setShow(result.show)}).catch(reason=>{if(active)setError(reason instanceof ApiError?reason.message:"This podcast could not be loaded.")}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[id]);
 if(loading)return <p className="p-8 text-sm text-muted">Loading podcast…</p>;
 if(!show)return <main className="p-8"><p role="alert" className="text-sm text-red-300">{error||"Podcast not found."}</p></main>;
 return <main className="px-5 py-8 md:px-10 md:py-12">
  <header className="flex max-w-5xl flex-col gap-6 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
   {show.coverId?<img src={getMediaUrl(show.coverId)} alt="" className="h-40 w-40 shrink-0 object-cover md:h-52 md:w-52"/>:<div className="grid h-40 w-40 shrink-0 place-items-center bg-[#202020] text-muted md:h-52 md:w-52"><Mic2 size={42}/></div>}
   <div className="pb-1"><p className="font-serif text-[11px] font-semibold uppercase tracking-[0.16em] text-white/80">{show.category}{show.explicit?" · Explicit":""}</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-5xl">{show.title}</h1><p className="mt-2 text-sm text-muted">{show.creatorName} · {show.episodes.length} {show.episodes.length===1?"episode":"episodes"} · {show.language}</p><p className="mt-4 max-w-2xl whitespace-pre-line text-sm leading-6 text-white/75">{show.description}</p><div className="mt-4"><PodcastLibraryButton showId={show.id} initialActive={show.following??false} activeLabel="Following" inactiveLabel="Follow show"/></div></div>
  </header>
  <section className="mt-8 max-w-5xl"><h2 className="mb-2 text-lg font-bold">Episodes</h2>
   {show.episodes.length===0?<p className="border-y border-white/10 py-6 text-sm text-muted">New episodes are on the way.</p>:show.episodes.map((episode,index)=><Link key={episode.id} href={`/podcasts/${show.id}/${episode.id}`} className="group flex items-center gap-4 border-b border-white/10 py-4 hover:bg-white/[0.03]">
    <span className="w-8 shrink-0 text-sm tabular-nums text-muted">{String(show.episodes.length-index).padStart(2,"0")}</span><span className="min-w-0 flex-1"><span className="block truncate font-semibold group-hover:underline">{episode.title}</span><span className="mt-1 block line-clamp-1 text-sm text-muted">{episode.description}</span></span><span className="hidden text-xs text-muted sm:block">{episode.releaseDate||"Recently published"}</span><span className="text-xs tabular-nums text-muted">{Math.floor(episode.duration/60)} min</span><ArrowRight size={17} className="shrink-0 text-muted group-hover:text-white"/>
   </Link>)}
  </section>
 </main>
}
