"use client";
import { artists } from "@/lib/data";
import { useLibrary } from "@/store/library";
import { useMounted } from "@/hooks/useMounted";
import CollectionGrid from "@/components/CollectionGrid";
const toItem=(a:typeof artists[number])=>({id:a.id,title:a.name,sub:"Artist",href:"/artist/"+a.id,color:a.color,round:true});
export default function Artists(){const {followed}=useLibrary();const m=useMounted();
 return <CollectionGrid title="Artists" mine={(m?artists.filter(a=>followed.includes(a.id)):[]).map(toItem)} mineLabel="Following" emptyText="Artists you follow will appear here." all={artists.map(toItem)} allLabel="Browse all artists"/>}
