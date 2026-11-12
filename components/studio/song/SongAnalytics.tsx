"use client";
import { useState } from "react";
import { useStudio, RATE_UGX } from "@/store/studio";
import type { Song } from "@/lib/studio/types";
import { hours, lastDays, num, ugx } from "@/lib/studio/util";
import { series, sumB } from "@/lib/studio/agg";
import { LineChart } from "../charts";
import { card, Stat } from "../ui";
export default function SongAnalytics({song}:{song:Song}){
 const stats=useStudio(s=>s.stats);const [n,setN]=useState(28);const days=lastDays(n);const s=series(stats,[song.id],days);const t=sumB(s);const all=sumB(series(stats,[song.id],lastDays(365)));
 return <div><div className="flex gap-2 mb-4">{[7,28,90].map(d=><button key={d} onClick={()=>setN(d)} className={`px-3 h-8 rounded-full text-sm ${n===d?"bg-white text-black":"bg-white/10"}`}>Last {d} days</button>)}</div>
  <div className={card+" mb-5 grid grid-cols-2 md:grid-cols-5 divide-x divide-white/10"}><Stat label="Streams" value={num(t.streams)}/><Stat label="Watch hours" value={hours(t.watchSec)}/><Stat label="Shares" value={num(t.shares)}/><Stat label="Likes" value={num(t.likes)}/><Stat label="Earned" value={ugx(t.streams*RATE_UGX)}/></div>
  <div className={card+" p-5"}><p className="font-bold mb-3">Streams</p><LineChart values={s.map(x=>x.streams)} labels={days.map(d=>d.slice(5))}/></div>
  <p className="text-sm text-muted mt-4">All time: {num(all.streams)} streams, {ugx(all.streams*RATE_UGX)} earned.</p></div>}
