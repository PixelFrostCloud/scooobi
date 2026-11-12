"use client";
import Link from "next/link";
import { audiobooks, podcasts } from "@/lib/data";
import { useLibrary } from "@/store/library";
import { useMounted } from "@/hooks/useMounted";
export default function Episodes(){const {saved}=useLibrary();const m=useMounted();
 const rows=m?[["podcasts",podcasts],["audiobooks",audiobooks]].flatMap(([b,l])=>(l as typeof podcasts).flatMap(s=>s.items.map((t,i)=>({b:b as string,s,t,i})))).filter(x=>saved.includes(`ep-${x.b}-${x.s.id}-${x.i}`)):[];
 return <div className="p-6 max-w-[760px]"><h1 className="text-3xl font-bold mb-4">Your Episodes</h1>{m&&rows.length===0&&<p className="text-muted">Save an episode or chapter and it will appear here.</p>}
  {rows.map(x=><Link key={x.b+x.s.id+x.i} href={`/${x.b}/${x.s.id}/${x.i}`} className="block p-3 rounded hover:bg-white/10"><p>{x.t}</p><p className="text-sm text-muted">{x.s.title} • {x.s.by}</p></Link>)}</div>}
