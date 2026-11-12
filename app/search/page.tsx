"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Play } from "lucide-react";
import { usePlayer } from "@/store/player";
import { artists, albums, genres, tracks, podcasts, audiobooks, videos, slug } from "@/lib/data";
import VideoCard from "@/components/VideoCard";
import CoverCard from "@/components/CoverCard";
import { useLibrary } from "@/store/library";
import { useMounted } from "@/hooks/useMounted";
import TrackRow from "@/components/TrackRow";
import ImagePlaceholder from "@/components/ImagePlaceholder";
function TopResult({title,type,href,color,round,play}:{title:string;type:string;href:string;color:string;round?:boolean;play?:string}){
 const r=useRouter();const {play:go}=usePlayer();
 return <div role="link" tabIndex={0} onClick={()=>r.push(href)} onKeyDown={e=>e.key==="Enter"&&r.push(href)} className="group relative bg-card hover:bg-hover transition-colors rounded-lg p-5 cursor-pointer">
  <ImagePlaceholder color={color} className="w-24" rounded={round?"rounded-full":"rounded-md"}/><p className="text-3xl font-bold mt-5 truncate">{title}</p><p className="mt-2"><span className="bg-black/40 rounded-full px-3 py-1 text-sm font-bold">{type}</span></p>
  {play&&<button aria-label={`Play ${title}`} title="Play" onClick={e=>{e.stopPropagation();go(play)}} className="absolute bottom-5 right-5 w-12 h-12 rounded-full bg-accent text-black grid place-items-center shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 focus-visible:opacity-100 transition"><Play fill="black" size={20}/></button>}</div>}
function Inner(){
 const q=(useSearchParams().get("q")??"").trim();const ql=q.toLowerCase();const [f,setF]=useState("All");
 const {playlists,history,addHistory,clearHistory}=useLibrary();const m=useMounted();
 useEffect(()=>{if(q)addHistory(q)},[q]);
 const r=useMemo(()=>({songs:tracks.filter(t=>(t.title+t.artist+t.album).toLowerCase().includes(ql)),artists:artists.filter(a=>a.name.toLowerCase().includes(ql)),albums:albums.filter(a=>(a.name+a.artist).toLowerCase().includes(ql)),playlists:playlists.filter(p=>p.name.toLowerCase().includes(ql)),podcasts:podcasts.filter(x=>(x.title+x.by).toLowerCase().includes(ql)),audiobooks:audiobooks.filter(x=>(x.title+x.by).toLowerCase().includes(ql)),videos:videos.filter(x=>(x.title+x.artist).toLowerCase().includes(ql)),genres:genres.filter(g=>g[0].toLowerCase().includes(ql))}),[ql,playlists]);
 if(!q) return <div className="p-6">
  {m&&history.length>0&&<section className="mb-8"><div className="flex justify-between mb-3"><h2 className="text-2xl font-bold">Recent searches</h2><button onClick={clearHistory} className="text-sm text-muted hover:underline">Clear</button></div>
   <div className="flex gap-2 flex-wrap">{history.map(h=><Link key={h} href={`/search?q=${encodeURIComponent(h)}`} className="bg-white/10 hover:bg-white/20 rounded-full px-4 py-1.5 text-sm">{h}</Link>)}</div></section>}
  <h2 className="text-2xl font-bold mb-4">Browse all</h2>
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{genres.map(([n,c])=><Link key={n} href={`/genre/${slug(n)}`} className="relative h-[140px] rounded-lg p-4 font-bold text-2xl overflow-hidden" style={{background:c}}>{n}<div className="absolute -right-4 bottom-0 w-20 rotate-[25deg]"><ImagePlaceholder color="#000" rounded="rounded"/></div></Link>)}</div></div>;
 const none=!r.songs.length&&!r.artists.length&&!r.albums.length&&!r.playlists.length&&!r.podcasts.length&&!r.audiobooks.length&&!r.videos.length&&!r.genres.length;
 const show=(k:string)=>f==="All"||f===k;
 return <div className="p-6 space-y-8">
  <div className="flex gap-2">{["All","Artists","Playlists","Songs","Albums","Podcasts","Audiobooks","Videos"].map(x=><button key={x} onClick={()=>setF(x)} className={`px-4 py-1.5 rounded-full text-sm ${f===x?"bg-white text-black":"bg-white/10 hover:bg-white/20"}`}>{x}</button>)}</div>
  {f==="All"&&!none&&(()=>{const a=r.artists[0],s=r.songs[0],al=r.albums[0];
   const top=a?{title:a.name,type:"Artist",href:"/artist/"+a.id,color:a.color,round:true,play:tracks.find(t=>t.artist===a.name)?.id}:s?{title:s.title,type:"Song",href:"/track/"+s.id,color:s.color,round:false,play:s.id}:al?{title:al.name,type:"Album",href:"/album/"+al.id,color:al.color,round:false,play:tracks.find(t=>t.album===al.name)?.id}:null;
   return top?<div className="grid lg:grid-cols-[minmax(0,2fr)_3fr] gap-6"><section><h2 className="text-2xl font-bold mb-3">Top result</h2><TopResult {...top}/></section>{r.songs.length>0&&<section><h2 className="text-2xl font-bold mb-3">Songs</h2>{r.songs.slice(0,4).map((t,i)=><TrackRow key={t.id} t={t} i={i}/>)}</section>}</div>:null})()}
  {none&&<div className="text-center py-20"><h2 className="text-2xl font-bold">No results found for "{q}"</h2><p className="text-muted mt-2">Check your spelling, or try fewer or different keywords.</p></div>}
  {f!=="All"&&show("Songs")&&r.songs.length>0&&<section><h2 className="text-2xl font-bold mb-2">Songs</h2>{r.songs.map((t,i)=><TrackRow key={t.id} t={t} i={i}/>)}</section>}
  {show("Artists")&&r.artists.length>0&&<section><h2 className="text-2xl font-bold mb-3">Artists</h2><div className="flex gap-4 flex-wrap">{r.artists.map(a=><Link key={a.id} href={`/artist/${a.id}`} className="w-[170px] p-3 rounded-lg hover:bg-hover"><ImagePlaceholder color={a.color} rounded="rounded-full"/><p className="font-bold mt-3 truncate">{a.name}</p><p className="text-sm text-muted">Artist</p></Link>)}</div></section>}
  {show("Albums")&&r.albums.length>0&&<section><h2 className="text-2xl font-bold mb-3">Albums</h2><div className="flex gap-4 flex-wrap">{r.albums.map(a=><Link key={a.id} href={`/album/${a.id}`} className="w-[170px] p-3 rounded-lg hover:bg-hover"><ImagePlaceholder color={a.color}/><p className="font-bold mt-3 truncate">{a.name}</p><p className="text-sm text-muted truncate">{a.artist}</p></Link>)}</div></section>}
  {show("Playlists")&&r.playlists.length>0&&<section><h2 className="text-2xl font-bold mb-3">Playlists</h2><div className="flex gap-4 flex-wrap">{r.playlists.map(p=><Link key={p.id} href={`/playlist/${p.id}`} className="w-[170px] p-3 rounded-lg hover:bg-hover"><ImagePlaceholder src={p.image} color={p.color}/><p className="font-bold mt-3 truncate">{p.name}</p><p className="text-sm text-muted">Playlist</p></Link>)}</div></section>}  {show("Podcasts")&&r.podcasts.length>0&&<section><h2 className="text-2xl font-bold mb-3">Podcasts</h2><div className="flex gap-4 flex-wrap">{r.podcasts.map(x=><div key={x.id} className="w-[170px]"><CoverCard href={"/podcasts/"+x.id} title={x.title} sub={x.by} color={x.color}/></div>)}</div></section>}
  {show("Audiobooks")&&r.audiobooks.length>0&&<section><h2 className="text-2xl font-bold mb-3">Audiobooks</h2><div className="flex gap-4 flex-wrap">{r.audiobooks.map(x=><div key={x.id} className="w-[170px]"><CoverCard href={"/audiobooks/"+x.id} title={x.title} sub={x.by} color={x.color}/></div>)}</div></section>}
  {show("Videos")&&r.videos.length>0&&<section><h2 className="text-2xl font-bold mb-3">Videos</h2><div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-2">{r.videos.map(v=><VideoCard key={v.id} v={v}/>)}</div></section>}
  {f==="All"&&r.genres.length>0&&<section><h2 className="text-2xl font-bold mb-3">Genres</h2><div className="flex gap-2 flex-wrap">{r.genres.map(([n,c])=><span key={n} className="rounded-full px-4 py-1.5 font-bold" style={{background:c}}>{n}</span>)}</div></section>}
</div>}
export default function Page(){return <Suspense fallback={<p className="p-6 text-muted">Loading…</p>}><Inner/></Suspense>}
