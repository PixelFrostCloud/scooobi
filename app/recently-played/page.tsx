"use client";
import Link from "next/link";
import { tracks } from "@/lib/data";
import { usePlayer } from "@/store/player";
import { useMounted } from "@/hooks/useMounted";
import TrackRow from "@/components/TrackRow";
export default function Recent(){const {recent,set}=usePlayer();const m=useMounted();const l=m?recent.map(id=>tracks.find(t=>t.id===id)!).filter(Boolean):[];
 return <div className="p-6"><h1 className="text-3xl font-bold mb-4">Recently Played</h1><div className="flex gap-6 mb-6 text-sm font-bold"><Link href="/queue" className="text-muted hover:text-white">Queue</Link><span className="border-b-2 border-white pb-1">Recently played</span></div>{m&&l.length>0&&<button onClick={()=>set({recent:[]})} className="mb-4 text-sm text-muted hover:text-white underline">Clear history</button>}{m&&l.length===0&&<p className="text-muted">Nothing played yet. Start a track and it will show up here.</p>}{l.map((t,i)=><TrackRow key={t.id} t={t} i={i}/>)}</div>}
