"use client";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { useLibrary, Playlist } from "@/store/library";
import PageHeader from "./PageHeader";
import CoverCard from "./CoverCard";
import { playlistCoverImages, playlistPlayId } from "@/lib/homeItems";
// Folders reuse Playlist.tracks to hold playlist ids.
export default function FolderView({p}:{p:Playlist}){
 const {playlists,setFolder,remove}=useLibrary();const r=useRouter();
 const inside=p.tracks.map(id=>playlists.find(x=>x.id===id)).filter(Boolean) as Playlist[];
 const others=playlists.filter(x=>x.kind!=="Folder"&&!p.tracks.includes(x.id));
 return <div><PageHeader color={p.color} kind="Folder" title={p.name} meta={`${inside.length} playlists`}/>
  <div className="p-6"><button aria-label="Delete folder" title="Delete folder" onClick={()=>{if(confirm("Delete this folder? Playlists inside are kept.")){remove(p.id);r.push("/")}}} className="text-muted hover:text-red-400 mb-6"><Trash2 size={18}/></button>
   {inside.length===0&&<p className="text-muted mb-6">This folder is empty. Add playlists below.</p>}
   <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-2 mb-8">{inside.map(x=><div key={x.id}><CoverCard href={"/playlist/"+x.id} title={x.name} sub="Playlist" color={x.color} src={x.image} images={playlistCoverImages(x.tracks)} playId={playlistPlayId(x.tracks)}/><button onClick={()=>setFolder(x.id,null)} className="text-xs text-muted hover:text-white px-3">Remove</button></div>)}</div>
   <h2 className="font-bold mb-2">Add playlists</h2>{others.length===0&&<p className="text-sm text-muted">No other playlists available. Create one from the + menu.</p>}
   {others.map(x=><div key={x.id} className="flex justify-between items-center p-2 rounded hover:bg-white/10"><span>{x.name}</span><button onClick={()=>setFolder(x.id,p.id)} className="text-xs border border-white/40 rounded-full px-3 py-1 hover:border-white">Add</button></div>)}</div></div>}
