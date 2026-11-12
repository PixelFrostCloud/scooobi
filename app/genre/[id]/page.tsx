import Link from "next/link";
import { artists, genres, slug, tracks } from "@/lib/data";
import TrackRow from "@/components/TrackRow";
import CoverCard from "@/components/CoverCard";
export default async function Genre({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const g=genres.find(x=>slug(x[0])===id);
 if(!g) return <div className="p-10 text-center"><h1 className="text-2xl font-bold">Genre not found</h1><Link href="/genres" className="underline">Browse all</Link></div>;
 return <div><div className="px-6 pt-16 pb-8" style={{background:g[1]}}><p className="text-sm font-bold">Genre</p><h1 className="text-6xl md:text-8xl font-extrabold">{g[0]}</h1></div>
  <div className="p-6"><h2 className="text-2xl font-bold mb-3">Popular tracks</h2>{tracks.slice(0,6).map((t,i)=><TrackRow key={t.id} t={t} i={i}/>)}
   <h2 className="text-2xl font-bold mt-10 mb-3">Popular artists</h2><div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-2">{artists.slice(0,6).map(a=><CoverCard key={a.id} href={"/artist/"+a.id} title={a.name} sub="Artist" color={a.color} round/>)}</div></div></div>}
