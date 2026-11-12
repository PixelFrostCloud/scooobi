import Link from "next/link";
import { artists, friends, tracks } from "@/lib/data";
import PageHeader from "@/components/PageHeader";
import TrackRow from "@/components/TrackRow";
import CoverCard from "@/components/CoverCard";
export default async function User({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const f=friends.find(x=>x.id===id);
 if(!f) return <div className="p-10 text-center"><h1 className="text-2xl font-bold">User not found</h1><Link href="/friend-activity" className="underline">Friend activity</Link></div>;
 const i=friends.indexOf(f);
 return <div><PageHeader color={f.color} kind="Profile" title={f.name} round meta="Demo profile. No real user."/>
  <div className="p-6"><h2 className="text-2xl font-bold mb-3">Recently played</h2>{tracks.slice(i,i+3).map((t,k)=><TrackRow key={t.id} t={t} i={k}/>)}
   <h2 className="text-2xl font-bold mt-10 mb-3">Following</h2><div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-2">{artists.slice(i,i+3).map(a=><CoverCard key={a.id} href={"/artist/"+a.id} title={a.name} sub="Artist" color={a.color} round/>)}</div></div></div>}
