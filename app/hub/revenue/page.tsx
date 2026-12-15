"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAdmin } from "@/store/admin";
import { ApiError, AdminCreatorData, getAdminCreatorData } from "@/lib/api";
import { card, PageTitle } from "@/components/studio/ui";
import { Kpi } from "@/components/admin/parts";
import { money, nf } from "@/lib/admin/sim";

export default function Revenue(){
 const songs=useAdmin(state=>state.songs);
 const [data,setData]=useState<AdminCreatorData|null>(null);const [error,setError]=useState("");const [loading,setLoading]=useState(true);
 const refresh=useCallback(async()=>{try{setData(await getAdminCreatorData());setError("")}catch(e){setError(e instanceof ApiError?e.message:"Could not load creator financial records.")}finally{setLoading(false)}},[]);
 useEffect(()=>{void refresh();const timer=window.setInterval(()=>{if(document.visibilityState==="visible")void refresh()},30000);return()=>window.clearInterval(timer)},[refresh]);
 const successfulFees=useMemo(()=>data?.payments.filter(payment=>payment.status==="succeeded").reduce((total,payment)=>total+payment.amount,0)??0,[data]);
 const pendingPayouts=data?.payouts.filter(payout=>payout.status==="pending")??[];
 const pendingTotal=pendingPayouts.reduce((total,payout)=>total+payout.amount,0);
 const streamTotal=songs.reduce((total,song)=>total+song.streams,0);
 return <div><PageTitle title="Revenue" sub="Creator payments and payout requests recorded on Scooobi."/>
  {error&&<p role="alert" className="mb-4 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">{error}</p>}
  <div className={card+" grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-white/10 mb-5"}>
   <Kpi label="Successful creator fees" value={data?money(successfulFees):"Ã¢â‚¬â€"}/>
   <Kpi label="Creator payments" value={nf(data?.payments.length??0)}/>
   <Kpi label="Pending payouts" value={nf(pendingPayouts.length)} sub={data?money(pendingTotal):undefined}/>
   <Kpi label="Recorded audio streams" value={nf(streamTotal)} sub={data?`UGX ${data.settings.rate} per counted stream`:""}/>
  </div>
  <p className="text-xs text-muted mb-5">Subscription and advertising revenue are not included because this admin API does not expose those transaction records.</p>
  {loading&&!data?<p className="text-sm text-muted">Loading creator financial recordsÃ¢â‚¬Â¦</p>:<>
   <section className={card+" p-5 mb-5"}><h2 className="font-bold mb-3">Creator registration payments</h2>{!data?.payments.length?<p className="text-sm text-muted">No creator payment records found.</p>:<div className="overflow-x-auto"><table className="w-full min-w-[760px] text-sm"><thead className="text-xs text-muted"><tr className="text-left"><th className="py-2">Reference</th><th className="py-2">Account</th><th className="py-2">Amount</th><th className="py-2">Method</th><th className="py-2">Status</th><th className="py-2">Date</th></tr></thead><tbody>{data.payments.map(payment=><tr key={payment.reference} className="border-t border-white/5"><td className="py-3 font-mono text-xs">{payment.reference}</td><td className="py-3">{payment.email}</td><td className="py-3">{money(payment.amount)}</td><td className="py-3">{payment.method}</td><td className="py-3 capitalize">{payment.status}</td><td className="py-3 whitespace-nowrap">{new Date(payment.created).toLocaleDateString()}</td></tr>)}</tbody></table></div>}</section>
   <section className={card+" p-5"}><h2 className="font-bold mb-3">Creator payout requests</h2>{!data?.payouts.length?<p className="text-sm text-muted">No payout requests found.</p>:<div className="overflow-x-auto"><table className="w-full min-w-[760px] text-sm"><thead className="text-xs text-muted"><tr className="text-left"><th className="py-2">Creator</th><th className="py-2">Account</th><th className="py-2">Amount</th><th className="py-2">Status</th><th className="py-2">Requested</th><th className="py-2">Note</th></tr></thead><tbody>{data.payouts.map(payout=><tr key={payout.id} className="border-t border-white/5"><td className="py-3">{payout.creator}</td><td className="py-3">{payout.email}</td><td className="py-3">{money(payout.amount)}</td><td className="py-3 capitalize">{payout.status}</td><td className="py-3 whitespace-nowrap">{new Date(payout.created).toLocaleDateString()}</td><td className="py-3">{payout.note||"Ã¢â‚¬â€"}</td></tr>)}</tbody></table></div>}</section>
  </>}
 </div>
}
