"use client";
import Link from "next/link";
import { useState } from "react";
import { useStudio, RATE_UGX, songStats } from "@/store/studio";
import { lastDays, hours, num, ugx } from "@/lib/studio/util";
import { pct, prevDays, series, sumB } from "@/lib/studio/agg";
import { Bars } from "@/components/studio/charts";
import { btn, btnPrimary, card, CoverThumb, Empty, PageTitle } from "@/components/studio/ui";
import UploadDialog from "@/components/studio/UploadDialog";
export default function Dashboard(){
 const {songs,stats,events,profile,simulate}=useStudio();const [up,setUp]=useState(false);
 const days=lastDays(28);const ids=songs.map(s=>s.id);const cur=sumB(series(stats,ids,days));const prev=sumB(series(stats,ids,prevDays(days)));
 const latest=songs.find(s=>s.visibility==="public")??songs[0];const ls=latest?songStats(stats,latest.id):null;
 const top=[...songs].map(s=>({s,n:songStats(stats,s.id).streams})).sort((a,b)=>b.n-a.n).slice(0,3);
 const hoursBuckets=Array.from({length:48},(_,i)=>{const end=Date.now()-(47-i)*3600000;return events.filter(e=>e.k==="stream"&&e.t>end-3600000&&e.t<=end).length});const last48=hoursBuckets.reduce((a,b)=>a+b,0);
 const row=(a:string,b:string)=><div className="flex justify-between py-2 text-sm"><span>{a}</span><span className="font-bold">{b}</span></div>;
 return <div><PageTitle title="Artist dashboard" sub={`Streams earn ${ugx(RATE_UGX)} each.`} right={<><button onClick={()=>setUp(true)} className={btnPrimary}>Upload song</button></>}/>
  {songs.length===0?<div className={card}><Empty title="Upload your first song" text="Add audio, cover art, credits and splits, then publish when you're ready." action={<button onClick={()=>setUp(true)} className={btnPrimary}>Upload song</button>}/></div>
  :<div className="grid lg:grid-cols-3 gap-5">
   <div className={card+" p-5"}><h2 className="font-bold mb-4">Latest song performance</h2>{latest&&ls&&<><div className="flex gap-3 items-center mb-4"><CoverThumb id={latest.coverId} size={64}/><div className="min-w-0"><p className="font-bold truncate">{latest.title}</p><p className="text-xs text-muted capitalize">{latest.visibility}</p></div></div>
    <div className="border-t border-white/10 pt-2">{row("Streams",num(ls.streams))}{row("Watch time (hours)",hours(ls.watchSec))}{row("Likes",num(ls.likes))}{row("Earned",ugx(ls.streams*RATE_UGX))}</div>
    <div className="flex flex-wrap gap-2 mt-4"><Link href={"/studio/song/"+latest.id} className={btn}>Edit song</Link><Link href="/studio/community" className={btn}>See comments</Link></div></>}</div>
   <div className={card+" p-5"}><h2 className="font-bold">Artist analytics</h2><p className="text-xs text-muted mb-3">Current streams</p><p className="text-4xl font-extrabold">{num(cur.streams)}</p><p className="text-xs text-muted mb-3">{pct(cur.streams,prev.streams)}% vs previous 28 days</p>
    <div className="border-t border-white/10 pt-2">{row("Watch time (hours)",hours(cur.watchSec))}{row("Shares",num(cur.shares))}{row("Earnings",ugx(cur.streams*RATE_UGX))}</div>
    <p className="text-xs text-muted mt-3 mb-1">Top songs (28 days)</p>{top.map(t=><div key={t.s.id} className="flex justify-between text-sm py-1"><span className="truncate pr-3">{t.s.title}</span><span>{num(t.n)}</span></div>)}
    <Link href="/studio/analytics" className={btn+" mt-4"}>Go to analytics</Link></div>
   <div className="space-y-5"><div className={card+" p-5"}><h2 className="font-bold">Realtime</h2><p className="text-xs text-accent mb-3">Updating live</p><p className="text-3xl font-extrabold">{num(last48)}</p><p className="text-xs text-muted mb-3">Streams, last 48 hours</p><Bars values={hoursBuckets}/>
     <p className="text-xs text-muted mt-3">Total earned: <b className="text-white">{ugx(Object.keys(stats).reduce((a,id)=>a+songStats(stats,id).streams,0)*RATE_UGX)}</b></p><Link href="/studio/earn" className={btn+" mt-3"}>Go to earnings</Link></div>
    <div className={card+" p-5"}><h2 className="font-bold mb-1">Demo tools</h2><p className="text-xs text-muted mb-3">Listener activity from other people is simulated here. Real streams from you playing your own published songs are also counted.</p><button onClick={simulate} className={btn}>Simulate listener activity</button></div></div></div>}
  {profile.active&&songs.length>0&&<p className="text-xs text-muted mt-6">A stream counts after 30 seconds of listening or watching. Audio and video of the same song count once.</p>}
  {up&&<UploadDialog onClose={()=>setUp(false)}/>}</div>}
