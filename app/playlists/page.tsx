"use client";
import { useLibrary } from "@/store/library";
import { useMounted } from "@/hooks/useMounted";
import { useCreateItem } from "@/hooks/useCreateItem";
import CollectionGrid from "@/components/CollectionGrid";
export default function Playlists(){const {playlists}=useLibrary();const m=useMounted();const create=useCreateItem();
 const mine=(m?playlists:[]).map(p=>({id:p.id,title:p.name,sub:p.kind==="Folder"?"Folder":"Playlist",href:"/playlist/"+p.id,color:p.color,src:p.image}));
 return <CollectionGrid title="Playlists" mine={mine} mineLabel="Your playlists" emptyText="You haven't created any playlists yet." action={<button onClick={()=>create("Playlist")} className="bg-white text-black font-bold rounded-full px-5 py-2 text-sm hover:scale-105 transition">Create playlist</button>}/>}
