"use client";
import { stations, tracks } from "@/lib/data";
import { usePlayer } from "@/store/player";
export default function Radio(){const {play}=usePlayer();
 return <div className="p-6"><h1 className="text-3xl font-bold mb-4">Radio Stations</h1><div className="grid grid-cols-2 md:grid-cols-4 gap-4">{stations.map(s=><button key={s.n} onClick={()=>play((tracks.find(t=>t.artist===s.n)??tracks[0]).id)} className="text-left p-3 rounded-lg hover:bg-hover">
  <div className="aspect-square rounded-md p-3 flex flex-col justify-between text-black" style={{background:s.c}}><span className="text-xs font-bold self-end">RADIO</span><span className="text-2xl font-bold">{s.n}</span></div><p className="text-sm text-muted mt-3">{s.d}</p></button>)}</div></div>}
