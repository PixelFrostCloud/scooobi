"use client";
import Link from "next/link";
import { useStudio } from "@/store/studio";
import { card, Chip, Empty, PageTitle } from "@/components/studio/ui";
export default function Rights(){
 const songs=useStudio(s=>s.songs);
 const people=new Map<string,{roles:Set<string>;songs:number;share:number}>();songs.forEach(s=>s.splits.forEach(p=>{const k=p.name.trim()||"(unnamed)";const e=people.get(k)??{roles:new Set<string>(),songs:0,share:0};e.roles.add(p.role);e.songs+=1;e.share+=p.pct;people.set(k,e)}));
 return <div><PageTitle title="Rights & splits" sub="Ownership, licensing and how each song's earnings are shared."/>
  <div className={card+" overflow-x-auto mb-8"}>{songs.length===0?<Empty title="No songs yet" text="Rights and splits appear once you upload a song."/>:<table className="w-full text-sm min-w-[760px]"><thead className="text-xs text-muted"><tr className="text-left border-b border-white/10"><th className="p-3">Song</th><th>Master owner</th><th>License</th><th>ISRC</th><th>Splits</th><th>Rights</th></tr></thead>
   <tbody>{songs.map(s=>{const t=s.splits.reduce((a,b)=>a+b.pct,0);return <tr key={s.id} className="border-b border-white/5 hover:bg-white/5"><td className="p-3"><Link href={`/studio/song/${s.id}?tab=Splits%20%26%20rights`} className="font-bold hover:underline truncate block max-w-[220px]">{s.title}</Link></td><td className="truncate max-w-[160px]">{s.owner||"-"}</td><td>{s.license}</td><td className="font-mono text-xs">{s.isrc}</td>
    <td><Chip tone={t===100?"green":"red"}>{t}%</Chip></td><td><Chip tone={s.rightsConfirmed?"green":"amber"}>{s.rightsConfirmed?"Confirmed":"Not confirmed"}</Chip></td></tr>})}</tbody></table>}</div>
  <h2 className="font-bold mb-3">Collaborators</h2><div className={card+" overflow-x-auto"}>{people.size===0?<p className="p-5 text-sm text-muted">No collaborators yet.</p>:<table className="w-full text-sm"><thead className="text-xs text-muted"><tr className="text-left border-b border-white/10"><th className="p-3">Name</th><th>Roles</th><th>Songs</th><th className="text-right pr-3">Total share points</th></tr></thead>
   <tbody>{[...people.entries()].map(([n,e])=><tr key={n} className="border-b border-white/5"><td className="p-3">{n}</td><td>{[...e.roles].join(", ")}</td><td>{e.songs}</td><td className="text-right pr-3">{e.share}</td></tr>)}</tbody></table>}</div></div>}
