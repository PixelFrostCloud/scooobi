"use client";
import { useCallback, useEffect, useState } from "react";
import { useAdmin } from "@/store/admin";
import { ApiError, getApiHealth, getCurrentAdmin } from "@/lib/api";
import { btnPrimary, card, PageTitle } from "@/components/studio/ui";
import { Kpi } from "@/components/admin/parts";

export default function Health(){
 const maintenance=useAdmin(state=>state.config.maintenance);const users=useAdmin(state=>state.users.length);const songs=useAdmin(state=>state.songs.length);const artists=useAdmin(state=>state.artists.length);const videos=useAdmin(state=>state.videos.length);
 const [apiStatus,setApiStatus]=useState("Checking");const [adminStatus,setAdminStatus]=useState("Checking");const [error,setError]=useState("");const [loading,setLoading]=useState(false);
 const check=useCallback(async()=>{setLoading(true);setError("");const results=await Promise.allSettled([getApiHealth(),getCurrentAdmin()]);
  const issues:string[]=[];
  if(results[0].status==="fulfilled")setApiStatus(`${results[0].value.status} · ${results[0].value.service}`);
  else{setApiStatus("Unavailable");issues.push(results[0].reason instanceof ApiError?results[0].reason.message:"Could not reach the API health endpoint.")}
  if(results[1].status==="fulfilled")setAdminStatus(results[1].value.authenticated?"Authenticated":"Not authenticated");
  else{setAdminStatus("Unavailable");issues.push(results[1].reason instanceof ApiError?results[1].reason.message:"Could not verify the admin session.")}
  setError(issues.join(" "));
  setLoading(false);
 },[]);
 useEffect(()=>{void check()},[check]);
 return <div><PageTitle title="System health" sub="Live API and admin-session checks; metrics not exposed by the backend are not estimated." right={<button disabled={loading} onClick={()=>void check()} className={btnPrimary}>{loading?"Checking…":"Run checks"}</button>}/>
  {error&&<p role="alert" className="mb-4 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">{error}</p>}
  {maintenance&&<p className="mb-4 rounded-lg bg-amber-400/15 px-4 py-3 text-sm text-amber-300">Maintenance mode is ON. Listeners see a maintenance banner.</p>}
  <div className={card+" grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-white/10 mb-5"}>
   <Kpi label="API status" value={apiStatus}/><Kpi label="Admin session" value={adminStatus}/>
   <Kpi label="Users loaded" value={String(users)}/><Kpi label="Artists loaded" value={String(artists)}/>
   <Kpi label="Songs loaded" value={String(songs)}/><Kpi label="Videos loaded" value={String(videos)}/>
  </div>
  <section className={card+" p-5"}><h2 className="font-bold mb-2">Operational metrics</h2><p className="text-sm text-muted">CPU, memory, queue depth, latency, uptime, incidents, and service-region checks are not currently exposed by the backend.</p></section>
 </div>
}
