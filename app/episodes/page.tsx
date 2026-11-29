"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLibrary } from "@/store/library";
import { getListenerPodcasts, PodcastEpisode, PodcastShow } from "@/lib/api";
type SavedEpisode={show:PodcastShow;episode:PodcastEpisode};
export default function Episodes(){const {saved,savedPodcastEpisodeIds}=useLibrary();const [episodes,setEpisodes]=useState<SavedEpisode[]>([]);const [error,setError]=useState("");const [loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;getListenerPodcasts().then(result=>{if(active)setEpisodes(result.shows.flatMap(show=>show.episodes.map(episode=>({show,episode}))))}).catch(reason=>{if(active)setError(reason instanceof Error?reason.message:"Your episodes could not be loaded.")}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
 const rows=episodes.filter(({show,episode})=>saved.includes(`ep-podcasts-${show.id}-${episode.id}`)||savedPodcastEpisodeIds.includes(episode.id));
 return <main className="max-w-4xl p-6 md:p-10"><h1 className="text-3xl font-bold">Your Episodes</h1><p className="mt-2 text-sm text-muted">Episodes you have saved to come back to.</p>{error&&<p role="alert" className="mt-5 text-sm text-red-300">{error}</p>}{loading?<p className="py-8 text-sm text-muted">Loading episodes…</p>:rows.length===0?<p className="mt-6 border-y border-white/10 py-6 text-sm text-muted">Save an episode and it will appear here. <Link href="/podcasts" className="ml-1 underline">Explore podcasts</Link></p>:<div className="mt-5">{rows.map(({show,episode})=><Link key={episode.id} href={`/podcasts/${show.id}/${episode.id}`} className="block border-b border-white/10 py-4 hover:bg-white/[0.03]"><p className="font-semibold">{episode.title}</p><p className="mt-1 text-sm text-muted">{show.title} · {show.creatorName}</p></Link>)}</div>}</main>}
