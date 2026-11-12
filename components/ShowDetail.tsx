import Link from "next/link";
import PageHeader from "./PageHeader";
import FollowButton from "./FollowButton";
import { Show } from "@/lib/data";
export default function ShowDetail({s,kind,unit,base}:{s:Show;kind:string;unit:string;base:string}){
 return <div><PageHeader color={s.color} kind={kind} title={s.title} meta={s.by}/><div className="p-6 max-w-[760px]"><div className="mb-4"><FollowButton id={`show-${s.id}`} on="Following" off="Follow"/></div><p className="text-muted mb-6">{s.desc}</p>
  <h2 className="font-bold mb-2">{unit}s</h2>{s.items.map((e,i)=><Link key={e} href={`/${base}/${s.id}/${i}`} className="flex justify-between p-3 rounded hover:bg-white/10"><span>{e}</span><span className="text-sm text-muted">No audio source</span></Link>)}</div></div>}
