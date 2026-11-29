"use client";
import { useEffect } from "react";
import Link from "next/link";
import { Music2, Play, RefreshCw } from "lucide-react";
import { ListenerMix } from "@/lib/api";
import { tracks } from "@/lib/data";
import { useAuth } from "@/store/auth";
import { useMixes } from "@/store/mixes";
import { usePlayer } from "@/store/player";
import { useCatalog } from "@/store/catalog";
import { Shelf } from "@/components/Shelf";
import ImagePlaceholder from "@/components/ImagePlaceholder";

function mixTitleColor(color:string){
 const hex=color.replace(/^#/,"");
 if(!/^[\da-f]{6}$/i.test(hex))return "#fff";
 const red=parseInt(hex.slice(0,2),16);const green=parseInt(hex.slice(2,4),16);const blue=parseInt(hex.slice(4,6),16);
 return (red*299+green*587+blue*114)/1000>155?"#111":"#fff";
}

function MixCard({ mix, fluid = false }: { mix: ListenerMix; fluid?: boolean }) {
 const startPlaylist=usePlayer(state=>state.startPlaylist);
 const songs=mix.trackIds.map(id=>tracks.find(track=>track.id===id)).filter((track):track is (typeof tracks)[number]=>Boolean(track));
 const artwork=songs.slice(0,4);
 const artistsLabel=mix.artists.length>4?`${mix.artists.slice(0,4).join(", ")} and more`:mix.artists.join(", ");
 const labelColor=mixTitleColor(mix.color);
 return <article className={`group ${fluid?"w-full":"w-[128px] shrink-0 sm:w-[144px] md:w-[160px] lg:w-[176px] xl:w-[192px] 2xl:w-[208px]"} rounded-md p-2 sm:p-2.5 md:p-3 transition-colors hover:bg-[#1f1f1f]`}>
  <div className="relative">
   <Link href={`/mix/${mix.key}`} aria-label={`Open ${mix.name}`} className="block">
    <div className="relative aspect-square overflow-hidden rounded-md" style={{background:mix.color}}>
    {artwork.length>1?<div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
     {artwork.map((song,artIndex)=><ImagePlaceholder key={`${song.id}-${artIndex}`} src={song.cover} color={song.color} className="h-full w-full" rounded="rounded-none"/>)}
     {artwork.length===2&&<div className="h-full" style={{background:mix.color}}/>}
     {artwork.length===3&&<div className="h-full" style={{background:mix.color}}/>}
    </div>:artwork.length===1?<ImagePlaceholder src={artwork[0].cover} color={artwork[0].color} className="h-full w-full" rounded="rounded-none"/>:
     <div className="absolute inset-0 grid place-items-center text-5xl font-black uppercase" style={{background:mix.color,color:labelColor}}>
      {mix.genre}
     </div>}
    <span aria-hidden="true" className="absolute left-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-accent text-black"><Music2 size={15}/></span>
    <div className="absolute inset-x-0 bottom-0 flex min-h-10 items-center px-3" style={{background:mix.color,color:labelColor}}>
     <p className="line-clamp-1 text-sm font-extrabold leading-tight">{mix.name}</p>
    </div>
    </div>
   </Link>
   <button type="button" aria-label={`Play ${mix.name}`} title={`Play ${mix.name}`} disabled={!songs.length}
   onClick={()=>startPlaylist(mix.trackIds)} className="absolute bottom-12 right-3 grid h-12 w-12 translate-y-2 place-items-center rounded-full bg-accent text-black opacity-0 shadow-md transition-all group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 disabled:cursor-not-allowed disabled:opacity-40">
   <Play size={18} fill="currentColor"/>
  </button>
  </div>
  <p className="mt-3 line-clamp-2 text-sm text-muted">{artistsLabel||mix.description}</p>
 </article>
}

function MixGrid({ fullPage = false }: { fullPage?: boolean }) {
 const user=useAuth(state=>state.user);
 const authReady=useAuth(state=>state.ready);
 const catalogVersion=useCatalog(state=>state.ver);void catalogVersion;
 const {mixes,loading,refreshing,error,load,setMixes}=useMixes();
 useEffect(()=>{if(user)void load();else setMixes([]);},[user,load,setMixes]);
 const refresh=()=>void load(true);

 if(!authReady)return null;
 if(!user)return <div className="p-3">
  <p className="font-bold">Mixes made for your taste</p>
  <p className="mt-1 text-sm text-muted">Sign in to build mixes from your listening and likes. Private sessions won&apos;t be used to update them.</p>
  <Link href="/login" className="mt-4 inline-flex h-9 items-center rounded-full bg-white px-4 text-sm font-bold text-black hover:scale-105">Sign in</Link>
 </div>;

 return <div>
  {fullPage&&<div className="mb-5 flex flex-wrap items-end justify-between gap-3">
   <div><h1 className="text-3xl font-bold">Your top mixes</h1><p className="mt-1 text-sm text-muted">Familiar favorites and fresh discoveries, shaped by your listening.</p></div>
   <button type="button" onClick={refresh} disabled={refreshing} className="inline-flex h-9 items-center gap-2 rounded-full bg-white/10 px-4 text-sm font-bold hover:bg-white/15 disabled:opacity-50"><RefreshCw size={16} className={refreshing?"animate-spin":""}/>Refresh mixes</button>
  </div>}
  {error&&<p role="status" className="mb-4 text-sm text-amber-300">{error}</p>}
  {loading&&mixes.length===0?<p className="py-6 text-sm text-muted">Building mixes from your listening…</p>
   :mixes.length===0?<p className="py-6 text-sm text-muted">Mixes will appear when released music is available.</p>
   :<div className={fullPage?"grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5":"-ml-3 -mr-4 flex overflow-x-auto no-sb"}>
    {mixes.map(mix=><MixCard key={mix.id} mix={mix} fluid={fullPage}/>)}
   </div>}
 </div>
}

export function TopMixesShelf(){
 return <Shelf title="Your top mixes" href="/section/top-mixes" kicker="A familiar sound, with new discoveries."><MixGrid/></Shelf>;
}

export function TopMixesPage(){return <div className="p-6"><MixGrid fullPage/></div>}
