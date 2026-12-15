"use client";
import { useCallback, useEffect, useState } from "react";
import { ApiError, AdminMixSignal, AdminPersonalizedMix, getAdminPersonalizedMixes } from "@/lib/api";
import { Chip, PageTitle } from "@/components/studio/ui";

export default function AdminRecommendations(){
 const [mixes,setMixes]=useState<AdminPersonalizedMix[]>([]);
 const [signals,setSignals]=useState<AdminMixSignal[]>([]);
 const [error,setError]=useState("");
 const [loading,setLoading]=useState(true);
 const refresh=useCallback(()=>getAdminPersonalizedMixes().then(data=>{setMixes(data.mixes);setSignals(data.signals);setError("")}).catch(e=>setError(e instanceof ApiError?e.message:"Could not load recommendation records.")).finally(()=>setLoading(false)),[]);
 useEffect(()=>{void refresh();const timer=window.setInterval(()=>{if(document.visibilityState==="visible")void refresh()},30000);return()=>window.clearInterval(timer)},[refresh]);
 const listeners=new Set(mixes.map(mix=>mix.ownerEmail)).size;
 return <div>
  <PageTitle title="Personalized mixes" sub="Read-only view of listener mix snapshots and the play/like signals that shape them."/>
  <div className="mb-5 grid gap-3 sm:grid-cols-3">
   {[["Saved mix snapshots",mixes.length],["Listeners with mixes",listeners],["Recent preference rows",signals.length]].map(([label,value])=><div key={label} className="rounded-xl border border-white/10 bg-white/[0.03] p-4"><p className="text-sm text-muted">{label}</p><p className="mt-1 text-2xl font-bold">{value}</p></div>)}
  </div>
  {error&&<p role="alert" className="mb-4 text-sm text-red-300">{error}</p>}
  <h2 className="mb-2 font-bold">Generated mix snapshots</h2>
  <div className="mb-8 overflow-x-auto rounded-xl border border-white/10"><table className="w-full text-sm"><thead className="bg-white/[0.04] text-left text-muted"><tr>{["Mix","Listener","Tracks","Algorithm","Generated"].map(label=><th key={label} className="px-4 py-3 font-medium">{label}</th>)}</tr></thead><tbody>
   {mixes.map(mix=><tr key={mix.id} className="border-t border-white/10"><td className="px-4 py-3"><p className="font-semibold">{mix.name}</p><p className="text-xs text-muted">{mix.genre}</p></td><td className="px-4 py-3">{mix.ownerName}<span className="block text-xs text-muted">{mix.ownerEmail}</span></td><td className="px-4 py-3">{mix.trackCount}</td><td className="px-4 py-3"><Chip tone="gray">v{mix.algorithmVersion}</Chip></td><td className="px-4 py-3 text-muted">{new Date(mix.generatedAt).toLocaleString()}</td></tr>)}
  </tbody></table>{!loading&&!mixes.length&&<p className="p-6 text-center text-sm text-muted">No mixes have been generated yet.</p>}</div>
  <h2 className="mb-2 font-bold">Listener taste signals</h2>
  <div className="overflow-x-auto rounded-xl border border-white/10"><table className="w-full text-sm"><thead className="bg-white/[0.04] text-left text-muted"><tr>{["Listener","Track","Artist","Plays","Liked","Last played"].map(label=><th key={label} className="px-4 py-3 font-medium">{label}</th>)}</tr></thead><tbody>
   {signals.map((signal,index)=><tr key={`${signal.email}-${signal.song}-${index}`} className="border-t border-white/10"><td className="px-4 py-3">{signal.listener}<span className="block text-xs text-muted">{signal.email}</span></td><td className="px-4 py-3">{signal.song}</td><td className="px-4 py-3">{signal.artist}</td><td className="px-4 py-3">{signal.plays}</td><td className="px-4 py-3">{signal.liked?"Yes":"No"}</td><td className="px-4 py-3 text-muted">{signal.lastPlayedAt?new Date(signal.lastPlayedAt).toLocaleString():"—"}</td></tr>)}
  </tbody></table>{!loading&&!signals.length&&<p className="p-6 text-center text-sm text-muted">No listening signals have been recorded.</p>}</div>
 </div>;
}
