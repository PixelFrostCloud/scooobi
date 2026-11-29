"use client";
import Link from "next/link";
import { ArrowDown, ArrowUp } from "lucide-react";
import { isDatabaseTrackId, tracks } from "@/lib/data";
import { usePlayer } from "@/store/player";
import { useMounted } from "@/hooks/useMounted";
import TrackRow from "@/components/TrackRow";
export default function Queue(){const {current,queue,removeFromQueue,moveQueue,set,addToQueue}=usePlayer();const m=useMounted();
 const now=tracks.find(t=>t.id===current);const q=m?queue.filter(isDatabaseTrackId).map(id=>tracks.find(t=>t.id===id)!).filter(Boolean):[];
 const up=tracks.filter(t=>isDatabaseTrackId(t.id)&&t.id!==current&&!queue.includes(t.id));
 return <div className="p-6"><h1 className="text-3xl font-bold mb-4">Queue</h1><div className="flex gap-6 mb-6 text-sm font-bold"><span className="border-b-2 border-white pb-1">Queue</span><Link href="/recently-played" className="text-muted hover:text-white">Recently played</Link></div>
  <h2 className="font-bold text-muted mb-2">Now playing</h2>{now?<TrackRow t={now} i={0}/>:<p className="text-sm text-muted px-3">Nothing is playing. Choose a song from the catalog to get started.</p>}
  <div className="flex justify-between mt-8 mb-2"><h2 className="font-bold text-muted">Next in queue</h2>{q.length>0&&<button onClick={()=>set({queue:[]})} className="text-sm text-muted hover:text-white">Clear queue</button>}</div>
  {q.length===0&&<p className="text-muted text-sm px-3">Your queue is empty. Add songs below.</p>}
  {q.map((t,i)=><TrackRow key={t.id+i} t={t} i={i}><button aria-label="Move up" title="Move up" onClick={()=>moveQueue(i,i-1)} className="opacity-60 hover:opacity-100"><ArrowUp size={14}/></button><button aria-label="Move down" title="Move down" onClick={()=>moveQueue(i,i+1)} className="opacity-60 hover:opacity-100"><ArrowDown size={14}/></button><button onClick={()=>removeFromQueue(i)} className="text-xs hover:text-white">Remove</button></TrackRow>)}
  <h2 className="font-bold text-muted mt-8 mb-2">Add to queue</h2>{up.map((t,i)=><TrackRow key={t.id} t={t} i={i}><button onClick={()=>addToQueue(t.id)} className="text-xs border border-white/40 rounded-full px-3 py-1 hover:border-white">Add</button></TrackRow>)}</div>}
