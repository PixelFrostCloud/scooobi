"use client";
import { audiobooks, podcasts } from "@/lib/data";
import { useLibrary } from "@/store/library";
import { useMounted } from "@/hooks/useMounted";
import CollectionGrid from "@/components/CollectionGrid";
export default function Shows(){const {saved}=useLibrary();const m=useMounted();
 const mine=(m?[...podcasts.map(s=>({s,b:"podcasts"})),...audiobooks.map(s=>({s,b:"audiobooks"}))].filter(x=>saved.includes("show-"+x.s.id)):[]).map(({s,b})=>({id:s.id,title:s.title,sub:s.by,href:`/${b}/${s.id}`,color:s.color}));
 return <CollectionGrid title="Your Shows" mine={mine} mineLabel="Following" emptyText="Follow a podcast or audiobook and it will appear here."/>}
