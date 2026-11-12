"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { slug, tracks } from "@/lib/data";
import { switchToVideo, videoFor } from "@/lib/sync";
import { usePlayer } from "@/store/player";
import PageHeader from "@/components/PageHeader";
import PlayAllButton from "@/components/PlayAllButton";
export default function TrackPage(){const {id}=useParams<{id:string}>();const t=tracks.find(x=>x.id===id);const {liked,toggleLike,addToQueue}=usePlayer();
 if(!t) return <p className="p-10 text-center text-xl font-bold">Track not found</p>;
 return <div><PageHeader color={t.color} kind="Song" title={t.title} meta={`${t.artist} • ${t.album} • ${Math.floor(t.duration/60)}:${String(t.duration%60).padStart(2,"0")}`}/>
  <div className="p-6 flex items-center gap-4 flex-wrap"><PlayAllButton firstId={t.id}/><button onClick={()=>toggleLike(t.id)} className="border border-white/40 hover:border-white rounded-full px-4 py-1.5 text-sm font-bold">{liked.includes(t.id)?"Liked":"Like"}</button>
   <button onClick={()=>addToQueue(t.id)} className="border border-white/40 hover:border-white rounded-full px-4 py-1.5 text-sm font-bold">Add to queue</button>{videoFor(t)&&<button onClick={()=>{usePlayer.getState().play(t.id);switchToVideo(t)}} className="border border-white/40 hover:border-white rounded-full px-4 py-1.5 text-sm font-bold">Watch video</button>}
   <Link href={"/artist/"+slug(t.artist)} className="underline text-muted">Artist</Link><Link href={"/album/"+slug(t.album)} className="underline text-muted">Album</Link></div></div>}
