import Link from "next/link";
import { Show } from "@/lib/data";
import PageHeader from "./PageHeader";
import EpisodeAudio from "./EpisodeAudio";
import FollowButton from "./FollowButton";
export default function EpisodeView({s,ep,base,unit}:{s:Show;ep:number;base:string;unit:string}){
 const title=s.items[ep];const prev=ep>0?ep-1:null;const next=ep<s.items.length-1?ep+1:null;
 return <div><PageHeader color={s.color} kind={unit} title={title} meta={`${s.title} • ${s.by} • ${20+ep*7} min`}/>
  <div className="p-6 max-w-[760px]"><EpisodeAudio src={s.audio?.[ep]} unit={unit}/><div className="mb-6"><FollowButton id={`ep-${base}-${s.id}-${ep}`} on="Saved" off={`Save ${unit.toLowerCase()}`}/></div>
   <h2 className="font-bold mb-2">About this {unit.toLowerCase()}</h2><p className="text-muted mb-8">{s.desc}</p>
   <div className="flex justify-between text-sm"><span>{prev!==null&&<Link href={`/${base}/${s.id}/${prev}`} className="underline">← {s.items[prev]}</Link>}</span><span>{next!==null&&<Link href={`/${base}/${s.id}/${next}`} className="underline">{s.items[next]} →</Link>}</span></div>
   <Link href={`/${base}/${s.id}`} className="block mt-8 text-sm text-muted hover:text-white">All {unit.toLowerCase()}s</Link></div></div>}
