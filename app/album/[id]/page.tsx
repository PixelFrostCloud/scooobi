"use client";
import { useParams } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { MoreHorizontal } from "lucide-react";
import { usePlayer } from "@/store/player";
import { albums, slug, tracks } from "@/lib/data";
import { useUI } from "@/store/ui";
import CoverCard from "@/components/CoverCard";
import { useLibrary } from "@/store/library";
import { useMounted } from "@/hooks/useMounted";
import PageHeader from "@/components/PageHeader";import PlayAllButton from "@/components/PlayAllButton";import TrackRow from "@/components/TrackRow";import TrackListHeader from "@/components/TrackListHeader";
export default function Album(){const {id}=useParams<{id:string}>();const a=albums.find(x=>x.id===id);const {saved,toggleSave}=useLibrary();const m=useMounted();const [menu,setMenu]=useState(false);
 if(!a) return <p className="p-10 text-center text-xl font-bold">Album not found</p>;
 const l=tracks.filter(t=>t.album===a.name);const s=m&&saved.includes(a.id);
 return <div><PageHeader color={a.color} kind="Album" title={a.name} meta={`${a.artist} • ${l.length} songs`}/>
  <div className="p-6 flex items-center gap-4"><PlayAllButton firstId={l[0]?.id}/><button onClick={()=>toggleSave(a.id)} className="border border-white/40 hover:border-white rounded-full px-4 py-1.5 text-sm font-bold">{s?"Saved":"Save to library"}</button><button onClick={()=>useUI.getState().open("premium")} className="text-sm text-muted hover:text-white">Download</button><div className="relative"><button aria-label="More options" title="More options" onClick={()=>setMenu(x=>!x)} className="text-muted hover:text-white"><MoreHorizontal size={28}/></button>{menu&&<><div className="fixed inset-0 z-40" onClick={()=>setMenu(false)}/><div className="absolute left-0 top-10 z-50 w-[220px] bg-[#282828] rounded-lg p-1 shadow-2xl"><button className="w-full text-left p-3 rounded hover:bg-white/10 text-sm" onClick={()=>{const pl=usePlayer.getState();pl.set({queue:[...pl.queue,...l.map(t=>t.id)]});useUI.getState().notify("Added to queue");setMenu(false)}}>Add to queue</button><button className="w-full text-left p-3 rounded hover:bg-white/10 text-sm" onClick={()=>{setMenu(false);useUI.getState().share()}}>Share</button><Link href={`/artist/${slug(a.artist)}`} onClick={()=>setMenu(false)} className="block p-3 rounded hover:bg-white/10 text-sm">Go to artist</Link></div></>}</div></div>
  <div className="px-3"><TrackListHeader/>{l.map((t,i)=><TrackRow key={t.id} t={t} i={i}/>)}</div><div className="px-6 pb-8 mt-8"><p className="text-xs text-muted mb-8">© 2026 Sonora demo. Placeholder release information.</p><h2 className="text-2xl font-bold mb-3">You might also like</h2><div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-2">{albums.filter(x=>x.id!==a.id).slice(0,5).map(x=><CoverCard key={x.id} href={"/album/"+x.id} title={x.name} sub={x.artist} color={x.color}/>)}</div></div></div>}
