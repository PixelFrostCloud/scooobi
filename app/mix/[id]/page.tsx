import Link from "next/link";
import { MIXES } from "@/lib/homeItems";
import { slug, tracks } from "@/lib/data";
import PageHeader from "@/components/PageHeader";
import PlayAllButton from "@/components/PlayAllButton";
import TrackRow from "@/components/TrackRow";
import TrackListHeader from "@/components/TrackListHeader";
export default async function Mix({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const i=MIXES.findIndex(m=>slug(m[0])===id);
 if(i<0) return <div className="p-10 text-center"><h1 className="text-2xl font-bold">Mix not found</h1><Link href="/" className="underline">Home</Link></div>;
 const list=[...tracks.slice(i),...tracks.slice(0,i)];
 return <div><PageHeader color={MIXES[i][1]} kind="Made for you" title={MIXES[i][0]} meta={`${MIXES[i][2]} and more • ${list.length} songs`}/><div className="p-6"><PlayAllButton firstId={list[0].id}/></div>
  <div className="px-3 pb-8"><TrackListHeader/>{list.map((t,k)=><TrackRow key={t.id} t={t} i={k}/>)}</div></div>}
