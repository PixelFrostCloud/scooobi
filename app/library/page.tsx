"use client";
import Link from "next/link";
import { Plus } from "lucide-react";
import { libraryItems, slug } from "@/lib/data";
import { useLibrary } from "@/store/library";
import { useCreateItem } from "@/hooks/useCreateItem";
import { useMounted } from "@/hooks/useMounted";
import ImagePlaceholder from "@/components/ImagePlaceholder";
export default function LibraryPage(){const {playlists}=useLibrary();const create=useCreateItem();const m=useMounted();
 const items=[...(m?playlists.map(p=>({id:p.id,name:p.name,kind:"Playlist",sub:"Playlist • You",color:p.color})):[]),...libraryItems];
 const href=(i:{id:string;name:string;kind:string})=>i.id==="liked"?"/liked-songs":i.id.startsWith("pl")?"/playlist/"+i.id:i.kind==="Artist"?"/artist/"+slug(i.name):"/album/"+slug(i.name);
 return <div className="p-4"><div className="flex justify-between items-center mb-4"><h1 className="text-2xl font-bold">Your Library</h1><button aria-label="Create playlist" onClick={()=>create("Playlist")} className="w-9 h-9 rounded-full bg-white/10 grid place-items-center"><Plus/></button></div>
  {items.map(i=><Link key={i.id} href={href(i)} className="flex gap-3 items-center p-2 rounded hover:bg-hover"><ImagePlaceholder color={i.color} className="w-14" rounded={i.kind==="Artist"?"rounded-full":"rounded-md"}/><span><span className="block">{i.name}</span><span className="block text-sm text-muted">{i.sub}</span></span></Link>)}</div>}
