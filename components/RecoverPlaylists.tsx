"use client";
import { useLibrary } from "@/store/library";
import { useMounted } from "@/hooks/useMounted";
import ImagePlaceholder from "./ImagePlaceholder";
export default function RecoverPlaylists(){
 const {deleted,restore,purge}=useLibrary();const m=useMounted();const l=m?deleted:[];
 return <div><p className="text-muted text-sm mb-4">Deleted playlists and folders can be restored from here.</p>{l.length===0&&<p className="text-muted">Nothing to recover.</p>}
  {l.map(p=><div key={p.id} className="flex items-center gap-3 p-2 rounded hover:bg-white/10"><ImagePlaceholder color={p.color} src={p.image} className="w-12"/><div className="flex-1 min-w-0"><p className="truncate">{p.name}</p><p className="text-sm text-muted">{p.kind==="Folder"?"Folder":`${p.tracks.length} songs`}</p></div>
   <button onClick={()=>restore(p.id)} className="text-sm font-bold border border-white/40 hover:border-white rounded-full px-4 py-1">Restore</button><button onClick={()=>purge(p.id)} className="text-sm text-muted hover:text-red-400 px-2">Delete forever</button></div>)}</div>}
