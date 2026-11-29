"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { tracks } from "@/lib/data";
import { useAuth } from "@/store/auth";
import { useMixes } from "@/store/mixes";
import { usePlayer } from "@/store/player";
import { useCatalog } from "@/store/catalog";
import PageHeader from "@/components/PageHeader";
import PlayAllButton from "@/components/PlayAllButton";
import TrackListHeader from "@/components/TrackListHeader";
import TrackRow from "@/components/TrackRow";

export default function MixPage(){
 const {id}=useParams<{id:string}>();
 const user=useAuth(state=>state.user);
 const catalogVersion=useCatalog(state=>state.ver);void catalogVersion;
 const {mixes,loading,error,refreshing,load,setMixes}=useMixes();
 const startPlaylist=usePlayer(state=>state.startPlaylist);
 useEffect(()=>{if(user)void load();else setMixes([]);},[user,load,setMixes]);
 const mix=mixes.find(item=>item.key===id);
 const list=mix?.trackIds.map(trackId=>tracks.find(track=>track.id===trackId)).filter((track):track is (typeof tracks)[number]=>Boolean(track))??[];
 const refresh=()=>void load(true);

 if(!user)return <div className="p-10 text-center"><h1 className="text-2xl font-bold">Sign in to view your mixes</h1><p className="mt-2 text-sm text-muted">Your mixes are personalized from listening signals saved to your account.</p><Link href="/login" className="mt-4 inline-block underline">Sign in</Link></div>;
 if((loading||!error)&&!mix)return <p className="p-10 text-center text-muted">Loading your mix…</p>;
 if(!mix)return <div className="p-10 text-center"><h1 className="text-2xl font-bold">Mix not found</h1>{error&&<p className="mt-2 text-sm text-amber-300">{error}</p>}<Link href="/section/top-mixes" className="mt-4 inline-block underline">Back to your mixes</Link></div>;

 return <div>
  <PageHeader color={mix.color} kind="Personalized mix" title={mix.name} meta={`${mix.artists.join(", ")||mix.genre} and more • ${list.length} songs`} />
  <div className="flex items-center gap-5 px-6 py-5">
   <PlayAllButton firstId={list[0]?.id} trackIds={list.map(track=>track.id)}/>
   <button type="button" onClick={refresh} disabled={refreshing} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold hover:bg-white/15 disabled:opacity-50"><RefreshCw size={16} className={refreshing?"animate-spin":""}/>Refresh mix</button>
   <p className="hidden text-sm text-muted sm:block">{mix.description}</p>
  </div>
  {error&&<p role="status" className="px-6 pb-3 text-sm text-amber-300">{error}</p>}
  <div className="px-3 pb-8">
   <TrackListHeader/>
   {list.map((track,index)=><TrackRow key={track.id} t={track} i={index} onPlay={()=>startPlaylist(list.slice(index).map(item=>item.id))}/>)}
   {list.length===0&&<p className="px-3 py-6 text-sm text-muted">No tracks are currently available in this mix.</p>}
  </div>
 </div>;
}
