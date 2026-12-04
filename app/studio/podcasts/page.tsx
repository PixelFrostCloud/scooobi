"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { Mic2 } from "lucide-react";
import { ApiError, getStudioPodcasts, PodcastEpisode, PodcastShow, saveStudioPodcastEpisode, saveStudioPodcastShow, submitStudioPodcastEpisode, submitStudioPodcastShow } from "@/lib/api";
import { getMediaUrl } from "@/lib/api";
import { btn, btnPrimary, PageTitle } from "@/components/studio/ui";

const categories=["Arts","Business","Comedy","Education","Fiction","Health & Fitness","History","Kids & Family","Leisure","Music","News","Religion & Spirituality","Science","Society & Culture","Sports","Technology","True Crime","TV & Film"];
const inputClass="mt-1 h-11 w-full rounded-none border-b border-white/20 bg-[#171717] px-3 text-sm text-white outline-none focus:border-accent";
const textClass="mt-1 w-full rounded-none border-b border-white/20 bg-[#171717] px-3 py-3 text-sm text-white outline-none focus:border-accent";
const statusLabel=(status?:string)=>status==="approved"?"Published":status==="pending"?"In review":status==="rejected"?"Changes requested":"Draft";
const statusClass=(status?:string)=>status==="approved"?"text-emerald-300":status==="pending"?"text-amber-200":status==="rejected"?"text-red-300":"text-muted";

export default function PodcastsStudioPage(){
 const [shows,setShows]=useState<PodcastShow[]>([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 const [success,setSuccess]=useState("");
 const [saving,setSaving]=useState("");
 const refresh=useCallback(()=>getStudioPodcasts().then(result=>setShows(result.shows)).catch(reason=>setError(reason instanceof ApiError?reason.message:"Your podcast shows could not be loaded." )).finally(()=>setLoading(false)),[]);
 useEffect(()=>{void refresh()},[refresh]);
 const saveShow=async(input:{id?:string;title:string;description:string;category:string;language:string;explicit:boolean;cover?:File})=>{
  setSaving(input.id??"new-show");setError("");setSuccess("");
  try{const result=await saveStudioPodcastShow(input);setShows(current=>input.id?current.map(show=>show.id===result.show.id?result.show:show):[result.show,...current]);setSuccess("Show details saved.");return result.show}
  catch(reason){setError(reason instanceof Error?reason.message:"Show details could not be saved.");return null}
  finally{setSaving("")}
 };
 const submitShow=async(show:PodcastShow)=>{
  setSaving(show.id);setError("");setSuccess("");
  try{const result=await submitStudioPodcastShow(show.id);setShows(current=>current.map(item=>item.id===show.id?result.show:item));setSuccess("Show submitted for admin review.");}
  catch(reason){setError(reason instanceof Error?reason.message:"The show could not be submitted.")}
  finally{setSaving("")}
 };
 const saveEpisode=async(showId:string,input:{id?:string;title:string;description:string;duration:number;releaseDate:string;audio?:File})=>{
  setSaving(input.id??`new-episode-${showId}`);setError("");setSuccess("");
  try{const result=await saveStudioPodcastEpisode(showId,input);setShows(current=>current.map(show=>show.id===showId?{...show,episodes:input.id?show.episodes.map(episode=>episode.id===result.episode.id?result.episode:episode):[result.episode,...show.episodes]}:show));setSuccess("Episode details saved.");return result.episode}
  catch(reason){setError(reason instanceof Error?reason.message:"The episode could not be saved.");return null}
  finally{setSaving("")}
 };
 const submitEpisode=async(showId:string,episode:PodcastEpisode)=>{
  setSaving(episode.id);setError("");setSuccess("");
  try{const result=await submitStudioPodcastEpisode(showId,episode.id);setShows(current=>current.map(show=>show.id===showId?{...show,episodes:show.episodes.map(item=>item.id===episode.id?result.episode:item)}:show));setSuccess("Episode submitted for admin review.");}
  catch(reason){setError(reason instanceof Error?reason.message:"The episode could not be submitted.")}
  finally{setSaving("")}
 };
 return <main>
  <PageTitle title="Podcasts" sub="Create and manage your podcast shows and episodes." right={<span className="inline-flex items-center gap-2 text-sm text-muted"><Mic2 size={17}/>Creator Studio</span>}/>
  <div className="mb-8 max-w-4xl border-l-2 border-accent py-1 pl-4 text-sm leading-6 text-white/75">Every show and every episode is reviewed by Scooobi before listeners can find or play it. Keep your artwork, descriptions, and audio rights-ready; a review decision and any requested changes will appear here.</div>
  {error&&<p role="alert" className="mb-5 text-sm text-red-300">{error}</p>}{success&&<p role="status" className="mb-5 text-sm text-emerald-300">{success}</p>}
  <section className="max-w-4xl border-y border-white/10 py-7">
   <h2 className="text-xl font-bold">Start a show</h2><p className="mt-1 text-sm text-muted">Create a show profile first. Once approved, you can submit individual episodes.</p>
   <ShowForm onSave={saveShow} saving={saving==="new-show"} primary/>
  </section>
  <section className="mt-8 max-w-4xl">
   <h2 className="mb-2 text-xl font-bold">Your shows <span className="text-base font-normal text-muted">({shows.length})</span></h2>
   {loading?<p className="py-6 text-sm text-muted">Loading your shows…</p>:shows.length===0?<p className="border-y border-white/10 py-6 text-sm text-muted">Your saved shows will appear here. Drafts are visible only to you.</p>:shows.map(show=><article key={show.id} className="border-t border-white/10 py-7">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
     {show.coverId?<img crossOrigin="use-credentials" src={getMediaUrl(show.coverId)} alt="" className="h-20 w-20 shrink-0 object-cover"/>:<div className="grid h-20 w-20 shrink-0 place-items-center bg-[#202020] text-muted"><Mic2 size={25}/></div>}
     <div className="min-w-0 flex-1"><div className="flex flex-wrap items-baseline gap-x-3 gap-y-1"><h3 className="text-lg font-bold">{show.title}</h3><span className={`text-xs font-semibold uppercase tracking-wider ${statusClass(show.reviewStatus)}`}>{statusLabel(show.reviewStatus)}</span></div><p className="mt-1 text-sm text-muted">{show.category} · {show.language}{show.explicit?" · Explicit":""} · {show.episodes.length} {show.episodes.length===1?"episode":"episodes"}</p>{show.reviewNote&&<p className="mt-2 text-sm text-amber-200">Review note: {show.reviewNote}</p>}</div>
     {show.reviewStatus!=="pending"&&show.reviewStatus!=="approved"&&<button disabled={saving===show.id} onClick={()=>void submitShow(show)} className={btnPrimary+" shrink-0"}>{saving===show.id?"Submitting…":"Submit show for review"}</button>}
    </div>
    <details className="mt-5">
     <summary className="w-fit cursor-pointer text-sm font-semibold text-muted hover:text-white">Edit show details</summary>
     <ShowForm show={show} onSave={saveShow} saving={saving===show.id}/>
    </details>
    <div className="ml-0 mt-8 border-l border-white/10 pl-4 sm:ml-4 sm:pl-6">
     <h4 className="text-base font-bold">Episodes</h4>
     {show.episodes.map(episode=><EpisodeForm key={episode.id} show={show} episode={episode} onSave={saveEpisode} onSubmit={submitEpisode} saving={saving===episode.id}/>)}
     <EpisodeForm key={`new-${show.id}`} show={show} onSave={saveEpisode} onSubmit={submitEpisode} saving={saving===`new-episode-${show.id}`}/>
    </div>
   </article>)}
  </section>
 </main>
}

function ShowForm({show,onSave,saving,primary=false}:{show?:PodcastShow;onSave:(input:{id?:string;title:string;description:string;category:string;language:string;explicit:boolean;cover?:File})=>Promise<PodcastShow|null>;saving:boolean;primary?:boolean}){
 const [title,setTitle]=useState(show?.title??"");
 const [description,setDescription]=useState(show?.description??"");
 const [category,setCategory]=useState(show?.category??"Music");
 const [language,setLanguage]=useState(show?.language??"English");
 const [explicit,setExplicit]=useState(show?.explicit??false);
 const [cover,setCover]=useState<File>();
 const [fileInputKey,setFileInputKey]=useState(0);
 const submit=(event:FormEvent<HTMLFormElement>)=>{event.preventDefault();void onSave({id:show?.id,title,description,category,language,explicit,cover}).then(saved=>{if(saved&&!show){setTitle("");setDescription("");setCategory("Music");setLanguage("English");setExplicit(false);setCover(undefined);setFileInputKey(value=>value+1)}})};
 return <form onSubmit={submit} className={`grid gap-4 sm:grid-cols-2 ${primary?"mt-5":"mt-4"}`}>
  <label className="text-sm">Show title<input value={title} onChange={event=>setTitle(event.target.value)} placeholder="e.g. The Daily Mix" required maxLength={120} className={inputClass}/></label>
  <label className="text-sm">Category<select value={category} onChange={event=>setCategory(event.target.value)} className={inputClass}>{categories.map(item=><option key={item}>{item}</option>)}</select></label>
  <label className="text-sm">Language<input value={language} onChange={event=>setLanguage(event.target.value)} placeholder="e.g. English" required maxLength={64} className={inputClass}/></label>
  <label className="text-sm">Square cover art<input key={fileInputKey} type="file" accept="image/jpeg,image/png,image/webp" onChange={event=>setCover(event.target.files?.[0])} className="mt-2 block w-full text-sm text-muted file:mr-3 file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-white"/></label>
  <label className="text-sm sm:col-span-2">Show description<textarea value={description} onChange={event=>setDescription(event.target.value)} placeholder="Introduce your show and what listeners can expect." rows={4} maxLength={1200} required minLength={20} className={textClass}/><span className="mt-1 block text-xs text-muted">Tell listeners what the show is about. At least 20 characters.</span></label>
  <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={explicit} onChange={event=>setExplicit(event.target.checked)}/>This show contains explicit content</label>
  <div className="flex justify-end"><button disabled={saving} className={primary?btnPrimary:btn}>{saving?"Saving…":show?"Save show details":"Save show draft"}</button></div>
 </form>
}

function EpisodeForm({show,episode,onSave,onSubmit,saving}:{show:PodcastShow;episode?:PodcastEpisode;onSave:(showId:string,input:{id?:string;title:string;description:string;duration:number;releaseDate:string;audio?:File})=>Promise<PodcastEpisode|null>;onSubmit:(showId:string,episode:PodcastEpisode)=>Promise<void>;saving:boolean}){
 const [title,setTitle]=useState(episode?.title??"");
 const [description,setDescription]=useState(episode?.description??"");
 const [minutes,setMinutes]=useState(episode?.duration?String(Math.round(episode.duration/6)/10):"");
 const [releaseDate,setReleaseDate]=useState(episode?.releaseDate??new Date().toISOString().slice(0,10));
 const [audio,setAudio]=useState<File>();
 const [editing,setEditing]=useState(!episode);
 const submit=(event:FormEvent<HTMLFormElement>)=>{event.preventDefault();const duration=Math.round(Number(minutes)*60);if(!Number.isFinite(duration)||duration<1)return;void onSave(show.id,{id:episode?.id,title,description,duration,releaseDate,audio}).then(saved=>{if(saved)setEditing(false)})};
 return <section className="border-b border-white/10 py-5">
  {episode&&!editing?<div className="flex flex-wrap items-center gap-x-3 gap-y-2">
   <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{episode.title}</span><span className="mt-1 block text-xs text-muted">{episode.releaseDate||"No release date"} · {Math.round(episode.duration/60)} min</span>{episode.reviewNote&&<span className="mt-1 block text-xs text-amber-200">Review note: {episode.reviewNote}</span>}</span>
   <span className={`text-xs font-semibold uppercase tracking-wider ${statusClass(episode.reviewStatus)}`}>{statusLabel(episode.reviewStatus)}</span>
   <button onClick={()=>setEditing(true)} className="text-sm text-muted underline underline-offset-4 hover:text-white">Edit</button>
   {episode.reviewStatus!=="pending"&&episode.reviewStatus!=="approved"&&<button disabled={saving||show.reviewStatus!=="approved"} onClick={()=>void onSubmit(show.id,episode)} className={btnPrimary+" !h-9"}>{show.reviewStatus!=="approved"?"Waiting for show approval":saving?"Submitting…":"Submit for review"}</button>}
  </div>:<form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
   <div className="sm:col-span-2"><p className="mb-3 text-sm font-semibold">{episode?"Edit episode":"Add an episode"}</p></div>
   <label className="text-sm">Episode title<input value={title} onChange={event=>setTitle(event.target.value)} placeholder="e.g. Episode 1: New Beginnings" required maxLength={120} className={inputClass}/></label>
   <label className="text-sm">Length (minutes)<input type="number" min="0.1" max="1440" step="0.1" value={minutes} onChange={event=>setMinutes(event.target.value)} placeholder="e.g. 32" required className={inputClass}/></label>
   <label className="text-sm">Release date<input type="date" value={releaseDate} onChange={event=>setReleaseDate(event.target.value)} className={inputClass}/></label>
   <label className="text-sm">Audio file {episode?.audioId&&<span className="text-xs text-muted">(replace only if needed)</span>}<input type="file" accept="audio/mpeg,audio/mp4,audio/aac,audio/wav,audio/ogg,audio/opus" onChange={event=>setAudio(event.target.files?.[0])} className="mt-2 block w-full text-sm text-muted file:mr-3 file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-white" required={!episode?.audioId}/></label>
   <label className="text-sm sm:col-span-2">Episode description<textarea value={description} onChange={event=>setDescription(event.target.value)} placeholder="Summarize the main topics in this episode." rows={3} maxLength={1200} required minLength={10} className={textClass}/></label>
   <div className="flex justify-end gap-3 sm:col-span-2">{episode&&<button type="button" onClick={()=>setEditing(false)} className="text-sm text-muted">Cancel</button>}<button disabled={saving} className={btn}>{saving?"Saving…":episode?"Save episode":"Save episode draft"}</button></div>
  </form>}
 </section>
}
