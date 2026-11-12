import Link from "next/link";
import { albums, artists, tracks } from "@/lib/data";
import CoverCard from "@/components/CoverCard";
import TrackRow from "@/components/TrackRow";
export default async function Discography({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const a=artists.find(x=>x.id===id);
 if(!a) return <div className="p-10 text-center"><h1 className="text-2xl font-bold">Artist not found</h1></div>;
 const al=albums.filter(x=>x.artist===a.name);const tr=tracks.filter(t=>t.artist===a.name);
 return <div className="p-6"><Link href={`/artist/${a.id}`} className="text-sm text-muted hover:text-white">← {a.name}</Link><h1 className="text-3xl font-bold my-4">Discography</h1>
  <h2 className="font-bold mb-2">Albums</h2>{al.length===0?<p className="text-muted text-sm mb-8">No albums.</p>:<div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-2 mb-8">{al.map(x=><CoverCard key={x.id} href={"/album/"+x.id} title={x.name} sub="Album" color={x.color}/>)}</div>}
  <h2 className="font-bold mb-2">Songs</h2>{tr.length===0&&<p className="text-muted text-sm">No songs.</p>}{tr.map((t,i)=><TrackRow key={t.id} t={t} i={i}/>)}</div>}
