"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Mic2 } from "lucide-react";
import { ApiError, getListenerPodcast, PodcastEpisode, PodcastShow } from "@/lib/api";
import { getMediaUrl } from "@/lib/api";
import EpisodeAudio from "@/components/EpisodeAudio";
import PodcastLibraryButton from "@/components/PodcastLibraryButton";

export default function PodcastEpisodePage({id,episodeId}:{id:string;episodeId:string}){
 const [show,setShow]=useState<PodcastShow|null>(null);
 const [error,setError]=useState("");
 const [loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;getListenerPodcast(id).then(result=>{if(active)setShow(result.show)}).catch(reason=>{if(active)setError(reason instanceof ApiError?reason.message:"This episode could not be loaded.")}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[id]);
 if(loading)return <p className="p-8 text-sm text-muted">Loading episode…</p>;
 const index=show?.episodes.findIndex(episode=>episode.id===episodeId)??-1;
 const episode:PodcastEpisode|undefined=index>=0?show?.episodes[index]:undefined;
 if(!show||!episode)return <main className="p-8"><p role="alert" className="text-sm text-red-300">{error||"Episode not found."}</p></main>;
 const previous=index>0?show.episodes[index-1]:null;
 const next=index<show.episodes.length-1?show.episodes[index+1]:null;
 return <main className="px-5 py-8 md:px-10 md:py-12">
  <article className="max-w-3xl">
   <div className="flex items-center gap-4">{show.coverId?<img src={getMediaUrl(show.coverId)} alt="" className="h-16 w-16 object-cover"/>:<div className="grid h-16 w-16 place-items-center bg-[#202020] text-muted"><Mic2 size={22}/></div>}<div><p className="font-serif text-[11px] font-semibold uppercase tracking-[0.16em] text-white/80">{show.title}</p><p className="mt-1 text-sm text-muted">{episode.releaseDate||show.creatorName} · {Math.floor(episode.duration/60)} min</p></div></div>
   <h1 className="mt-7 text-3xl font-extrabold tracking-tight md:text-5xl">{episode.title}</h1>
   <div className="mt-7 border-y border-white/10 py-5"><EpisodeAudio src={episode.audioId?getMediaUrl(episode.audioId):undefined} unit="Episode"/></div><div className="mt-4"><PodcastLibraryButton showId={show.id} episodeId={episode.id} initialActive={episode.saved??false} activeLabel="Saved" inactiveLabel="Save episode"/></div>
   <h2 className="mt-8 font-bold">About this episode</h2><p className="mt-2 whitespace-pre-line text-sm leading-6 text-white/75">{episode.description}</p>
   <div className="mt-10 flex justify-between gap-5 border-t border-white/10 pt-5 text-sm">
    <span>{previous&&<Link href={`/podcasts/${show.id}/${previous.id}`} className="inline-flex items-center gap-2 text-muted hover:text-white"><ArrowLeft size={15}/><span className="max-w-40 truncate">{previous.title}</span></Link>}</span>
    <span>{next&&<Link href={`/podcasts/${show.id}/${next.id}`} className="inline-flex items-center gap-2 text-muted hover:text-white"><span className="max-w-40 truncate">{next.title}</span><ArrowRight size={15}/></Link>}</span>
   </div>
  </article>
 </main>
}
