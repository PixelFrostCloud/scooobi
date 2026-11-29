"use client";
import { useCallback, useEffect, useState } from "react";
import { ApiError, getAdminCreatorData } from "@/lib/api";
import type { AdminPlatformActivity } from "@/lib/api";
import { PageTitle } from "@/components/studio/ui";

export default function ActivityLog(){
 const [rows,setRows]=useState<AdminPlatformActivity[]>([]);const [error,setError]=useState("");
 const refresh=useCallback(async()=>{try{const data=await getAdminCreatorData();setRows(data.activities);setError("")}catch(e){setError(e instanceof ApiError?e.message:"Could not load the activity ledger.")}},[]);
 useEffect(()=>{void refresh();const timer=window.setInterval(()=>{if(document.visibilityState==="visible")void refresh()},30000);return()=>window.clearInterval(timer)},[refresh]);
 return <div><PageTitle title="Activity log" sub="Creator registrations, payments, uploads, review decisions, and qualifying listener streams from Django."/>{error&&<p className="text-sm text-red-300 mb-4">{error}</p>}
  <div className="overflow-x-auto rounded-xl border border-white/10"><table className="w-full text-sm"><thead className="bg-white/5 text-left text-xs uppercase text-muted"><tr>{["Time","Activity","Account","Item","Details"].map(x=><th key={x} className="p-3">{x}</th>)}</tr></thead><tbody>{rows.map(row=><tr key={row.id} className="border-t border-white/10"><td className="p-3 whitespace-nowrap text-muted">{new Date(row.created).toLocaleString()}</td><td className="p-3"><span className="font-semibold">{row.kind.replaceAll("."," · ")}</span><span className="block text-muted">{row.description}</span></td><td className="p-3">{row.actor||"System"}</td><td className="p-3">{row.target||"—"}</td><td className="p-3 text-xs text-muted max-w-[320px] truncate">{Object.entries(row.metadata||{}).map(([k,v])=>`${k}: ${String(v)}`).join(" · ")||"—"}</td></tr>)}{rows.length===0&&!error&&<tr><td className="p-8 text-center text-muted" colSpan={5}>No platform activity recorded yet.</td></tr>}</tbody></table></div>
 </div>
}
