"use client";
import { albums, tracks } from "@/lib/data";
import { useLibrary } from "@/store/library";
import { useMounted } from "@/hooks/useMounted";
import CollectionGrid from "@/components/CollectionGrid";
const toItem=(a:typeof albums[number])=>({id:a.id,title:a.name,sub:a.artist,href:"/album/"+a.id,color:a.color,src:a.image,playId:tracks.find(t=>a.databaseId?t.albumId===a.databaseId:t.album===a.name&&t.artist===a.artist)?.id});
export default function Albums(){const {saved}=useLibrary();const m=useMounted();
 return <CollectionGrid title="Albums" mine={(m?albums.filter(a=>saved.includes(a.id)):[]).map(toItem)} mineLabel="Saved albums" emptyText="Albums you save will appear here." all={albums.map(toItem)} allLabel="Browse all albums"/>}
