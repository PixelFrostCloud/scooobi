"use client";
import Link from "next/link";
import { useStudio } from "@/store/studio";
import { btnPrimary, card, Chip, CoverThumb, Empty, PageTitle } from "@/components/studio/ui";
export default function LyricsIndex(){
 const songs=useStudio(s=>s.songs);
 return <div><PageTitle title="Lyrics" sub="Match lyrics to the audio so listeners can follow along and tap a line to jump."/>
  <div className={card+" overflow-x-auto"}>{songs.length===0?<Empty title="No songs yet" text="Upload a song, then add and sync its lyrics."/>:<table className="w-full text-sm min-w-[600px]"><thead className="text-xs text-muted"><tr className="text-left border-b border-white/10"><th className="p-3">Song</th><th>Status</th><th>Lines</th><th/></tr></thead>
   <tbody>{songs.map(s=>{const n=s.lyrics.length,t=s.lyrics.filter(l=>l.t!=null).length;return <tr key={s.id} className="border-b border-white/5"><td className="p-3"><Link href={`/studio/song/${s.id}?tab=Lyrics`} className="flex items-center gap-3"><CoverThumb id={s.coverId} size={44}/><span className="font-bold truncate max-w-[260px]">{s.title}</span></Link></td>
    <td><Chip tone={n===0?"gray":t===n?"green":"amber"}>{n===0?"No lyrics":t===n?"Synced":"Partly synced"}</Chip></td><td>{t}/{n}</td><td className="text-right pr-3"><Link href={`/studio/song/${s.id}?tab=Lyrics`} className={btnPrimary+" !h-8"}>{n?"Edit":"Add lyrics"}</Link></td></tr>})}</tbody></table>}</div></div>}
