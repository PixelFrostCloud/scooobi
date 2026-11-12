"use client";
import { useState } from "react";
import Link from "next/link";
import { useStudio, RATE_UGX } from "@/store/studio";
import { hours, lastDays, num, ugx } from "@/lib/studio/util";
import { pct, prevDays, series, sumB } from "@/lib/studio/agg";
import { LineChart, Bars } from "@/components/studio/charts";
import { card, Empty, PageTitle, Tabs } from "@/components/studio/ui";
const METRICS=["Streams","Watch hours","Shares","Likes","Earnings"] as const;type M=typeof METRICS[number];
export default function Analytics(){
 const {songs,stats}=useStudio();const [tab,setTab]=useState("Overview");const [n,setN]=useState(28);const [m,setM]=useState<M>("Streams");
 const ids=songs.map(s=>s.id);const days=lastDays(n);const s=series(stats,ids,days);const t=sumB(s);const p=sumB(series(stats,ids,prevDays(days)));
 const val=(b:{streams:number;watchSec:number;shares:number;likes:number},k:M)=>k==="Streams"?b.streams:k==="Watch hours"?b.watchSec/3600:k==="Shares"?b.shares:k==="Likes"?b.likes:b.streams*RATE_UGX;
 const fmt=(k:M,v:number)=>k==="Earnings"?ugx(v):k==="Watch hours"?v.toFixed(1):num(v);
 const per=songs.map(x=>({x,b:sumB(series(stats,[x.id],days))})).sort((a,b)=>b.b.streams-a.b.streams);
 const wk=[0,0,0,0,0,0,0];days.forEach((d,i)=>{wk[(new Date(d).getDay()+6)%7]+=s[i].streams});
 if(!songs.length) return <div><PageTitle title="Analytics"/><div className={card}><Empty title="No data yet" text="Upload and publish a song to see analytics."/></div></div>;
 return <div><PageTitle title="Analytics" right={<select value={n} onChange={e=>setN(+e.target.value)} aria-label="Date range" className="bg-[#1f1f1f] rounded-full px-4 h-10 text-sm font-bold">{[7,28,90,365].map(d=><option key={d} value={d}>Last {d} days</option>)}</select>}/>
  <Tabs tabs={["Overview","Content","Audience"]} value={tab} onChange={setTab}/>
  {tab==="Overview"&&<><h2 className="text-xl font-bold text-center mb-5">Your music got {num(t.streams)} streams in the last {n} days</h2>
   <div className={card+" overflow-hidden"}><div className="grid grid-cols-2 md:grid-cols-5">{METRICS.map(k=><button key={k} onClick={()=>setM(k)} aria-pressed={m===k} className={`text-left p-4 border-b md:border-b-0 md:border-r border-white/10 ${m===k?"bg-white/10":"hover:bg-white/5"}`}><p className="text-xs text-muted">{k}</p><p className="text-2xl font-extrabold mt-1">{fmt(k,val(t,k))}</p><p className={`text-xs mt-1 ${val(t,k)>=val(p,k)?"text-accent":"text-red-400"}`}>{pct(val(t,k),val(p,k))}% vs previous period</p></button>)}</div>
    <div className="p-5"><LineChart values={s.map(b=>val(b,m))} labels={days.map(d=>d.slice(5))} format={v=>m==="Watch hours"?v.toFixed(1):m==="Earnings"?num(v):String(Math.round(v))}/></div></div>
   <h3 className="font-bold mt-8 mb-3">Your top songs in this period</h3><div className={card+" divide-y divide-white/10"}>{per.slice(0,5).map(r=><Link key={r.x.id} href={"/studio/song/"+r.x.id+"?tab=Analytics"} className="flex justify-between p-4 hover:bg-white/5 text-sm"><span className="truncate pr-4">{r.x.title}</span><span className="font-bold">{num(r.b.streams)}</span></Link>)}</div></>}
  {tab==="Content"&&<div className={card+" overflow-x-auto"}><table className="w-full text-sm min-w-[640px]"><thead className="text-xs text-muted"><tr className="text-left border-b border-white/10"><th className="p-3">Song</th><th className="text-right">Streams</th><th className="text-right">Watch hours</th><th className="text-right">Shares</th><th className="text-right">Likes</th><th className="text-right pr-3">Earned</th></tr></thead>
   <tbody>{per.map(r=><tr key={r.x.id} className="border-b border-white/5"><td className="p-3 truncate max-w-[240px]">{r.x.title}</td><td className="text-right">{num(r.b.streams)}</td><td className="text-right">{hours(r.b.watchSec)}</td><td className="text-right">{num(r.b.shares)}</td><td className="text-right">{num(r.b.likes)}</td><td className="text-right pr-3">{ugx(r.b.streams*RATE_UGX)}</td></tr>)}</tbody></table></div>}
  {tab==="Audience"&&<div className="grid md:grid-cols-2 gap-5"><div className={card+" p-5"}><h3 className="font-bold mb-1">Streams by day of week</h3><p className="text-xs text-muted mb-4">Mon to Sun, from your real activity.</p><Bars values={wk} height={120}/><div className="flex justify-between text-[11px] text-muted mt-2">{["M","T","W","T","F","S","S"].map((d,i)=><span key={i} className="flex-1 text-center">{d}</span>)}</div></div>
   <div className={card+" p-5"}><h3 className="font-bold mb-1">Where listeners find you</h3><p className="text-xs text-muted mb-4">Estimated split (demo). Real source tracking needs a server.</p>{[["Search",38],["Artist radio",27],["Playlists",21],["Direct links",14]].map(([k,v])=><div key={k as string} className="mb-3"><div className="flex justify-between text-sm mb-1"><span>{k}</span><span>{v}%</span></div><div className="h-1.5 rounded bg-white/15"><div className="h-full rounded bg-accent" style={{width:`${v}%`}}/></div></div>)}</div></div>}</div>}
