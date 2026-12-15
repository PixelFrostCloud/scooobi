"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAdmin } from "@/store/admin";
import { useCan } from "@/lib/admin/rbac";
import { logAdmin } from "@/lib/admin/log";
import DataTable, { Col } from "@/components/admin/DataTable";
import { FormModal, Kpi, when } from "@/components/admin/parts";
import { btnPrimary, card, PageTitle, Switch } from "@/components/studio/ui";
import { money, nf } from "@/lib/admin/sim";
import type { AdminCreator, AdminCreatorPayment, AdminCreatorData } from "@/lib/api";
import { ApiError, getAdminCreatorData, saveAdminManagedRecord } from "@/lib/api";

type PaymentRow={id:string;artist:string;email:string;amount:number;method:string;provider:string;status:AdminCreatorPayment["status"];created:string};
export default function ArtistFees(){
 const can=useCan();const canManage=can("finance.write");const promos=useAdmin(s=>s.promos);const setConfig=useAdmin(s=>s.setConfig);
 const [payments,setPayments]=useState<AdminCreatorPayment[]>([]);const [creators,setCreators]=useState<AdminCreator[]>([]);const [settings,setSettings]=useState<AdminCreatorData["settings"]|null>(null);const [activities,setActivities]=useState<AdminCreatorData["activities"]>([]);const [error,setError]=useState("");const [promo,setPromo]=useState(false);
 const refresh=useCallback(async()=>{try{const data=await getAdminCreatorData();setPayments(data.payments);setCreators(data.creators);setSettings(data.settings);setActivities(data.activities);setConfig({artistFee:data.settings.fee,streamRate:data.settings.rate,minPayout:data.settings.minPayout});setError("")}catch(e){setError(e instanceof ApiError?e.message:"Could not load creator payment records.")}},[setConfig]);
 useEffect(()=>{void refresh();const timer=window.setInterval(()=>{if(document.visibilityState==="visible")void refresh()},30000);return()=>window.clearInterval(timer)},[refresh]);
 const feeHistory=useMemo(()=>activities.flatMap(activity=>(activity.metadata.changes??[]).flatMap(change=>{
  if(change.field!=="registration_fee_ugx"||typeof change.from!=="number"||typeof change.to!=="number")return [];
  return [{t:Date.parse(activity.created),by:activity.actor||"Admin",from:change.from,to:change.to}];
 })).sort((a,b)=>b.t-a.t),[activities]);
 const rows=useMemo<PaymentRow[]>(()=>payments.map(payment=>({
  id:payment.reference,artist:creators.find(creator=>creator.email===payment.email)?.name??payment.email,email:payment.email,
  amount:payment.amount,method:payment.method,provider:payment.provider,status:payment.status,created:payment.created,
 })),[payments,creators]);
 const collected=payments.filter(payment=>payment.status==="succeeded").reduce((total,payment)=>total+payment.amount,0);
 const cols:Col<PaymentRow>[]=[
  {key:"artist",label:"Creator",sort:r=>r.artist},{key:"account",label:"Account",sort:r=>r.email},
  {key:"amount",label:"Amount",sort:r=>r.amount,render:r=>money(r.amount),align:"right"},
  {key:"method",label:"Method",sort:r=>r.method},{key:"provider",label:"Provider",sort:r=>r.provider},
  {key:"status",label:"Status",sort:r=>r.status,render:r=><span className="capitalize">{r.status}</span>},
  {key:"created",label:"Date",sort:r=>r.created,render:r=>new Date(r.created).toLocaleString()},
 ];
 return <div><PageTitle title="Artist fees" sub="Creator registration payments and current platform fee settings." right={<a href="/hub/controls" className="rounded-full bg-white/10 hover:bg-white/20 px-4 h-10 inline-flex items-center text-sm font-bold">Platform controls</a>}/>{error&&<p role="alert" className="text-sm text-red-300 mb-3">{error}</p>}
  <div className={card+" grid grid-cols-2 md:grid-cols-4 divide-x divide-white/10 mb-5"}>
   <Kpi label="Registration fee" value={settings?money(settings.fee):"Ã¢â‚¬â€"}/>
   <Kpi label="Earnings per stream" value={settings?`UGX ${settings.rate}`:"Ã¢â‚¬â€"}/>
   <Kpi label="Successful payments" value={nf(payments.filter(payment=>payment.status==="succeeded").length)} sub={money(collected)}/>
   <Kpi label="Failed / refunded" value={nf(payments.filter(payment=>payment.status!=="succeeded").length)}/>
  </div>
  <h2 className="font-bold mb-3">Creator payment records</h2>
  <DataTable rows={rows} cols={cols} rowId={row=>row.id} search={row=>row.artist+row.email+row.id} filters={[{key:"status",label:"Status",options:["succeeded","failed","refunded"],get:row=>row.status}]} exportName="creator-payments" emptyText={error?"Payment records could not be loaded.":"No creator payments found."}/>
  <div className="grid lg:grid-cols-2 gap-5 mt-6">
   <div className={card+" p-5"}><div className="flex justify-between items-center mb-3"><h2 className="font-bold">Promo codes</h2><button disabled={!canManage} onClick={()=>setPromo(true)} className={btnPrimary+" !h-8"}>Add code</button></div>
    {promos.length===0?<p className="text-sm text-muted">No promo codes configured.</p>:<ul className="divide-y divide-white/10">{promos.map(p=><li key={p.id} className="py-3"><div className="flex justify-between items-center gap-3"><div><p className="font-mono text-sm">{p.code}</p><p className="text-xs text-muted">{p.discountPct}% off Ã¢â‚¬Â¢ {p.uses}/{p.max} used</p></div><div className="flex items-center gap-3"><Switch on={p.active} onChange={value=>{if(!canManage)return;void saveAdminManagedRecord("promos",p.id,{...p,active:value}).then(({record})=>useAdmin.getState().patch("promos",p.id,record)).then(()=>logAdmin({action:`Promo ${value?"activated":"deactivated"}`,entity:"artist-fees",target:p.code})).catch(e=>setError(e instanceof ApiError?e.message:"Could not update promo code."))}} label=""/><button disabled={!canManage||!p.active} aria-label={`Deactivate ${p.code}`} onClick={()=>{void saveAdminManagedRecord("promos",p.id,{...p,active:false}).then(({record})=>useAdmin.getState().patch("promos",p.id,record)).then(()=>logAdmin({action:"Deactivated promo code",entity:"artist-fees",target:p.code})).catch(e=>setError(e instanceof ApiError?e.message:"Could not deactivate promo code."))}} className="text-xs text-muted hover:text-red-400 disabled:opacity-40">Deactivate</button></div></div></li>)}</ul>}
   </div>
   <div className={card+" p-5"}><h2 className="font-bold mb-3">Fee change history</h2>{feeHistory.length===0?<p className="text-sm text-muted">{can("controls.write")?"No fee changes recorded.":"Fee change history is available to platform administrators."}</p>:<ul className="divide-y divide-white/10">{feeHistory.map((entry,index)=><li key={index} className="py-3 text-sm"><b>{money(entry.from)}</b> Ã¢â€ â€™ <b>{money(entry.to)}</b><span className="block text-xs text-muted">{entry.by} Ã¢â‚¬Â¢ {when(entry.t)}</span></li>)}</ul>}</div>
  </div>
  {promo&&<FormModal title="Add promo code" fields={[{key:"code",label:"Code",type:"text",required:true},{key:"discountPct",label:"Discount % (1Ã¢â‚¬â€œ99)",type:"number",required:true},{key:"max",label:"Max uses",type:"number",required:true}]} initial={{code:"",discountPct:10,max:100}} onSave={async values=>{const code=String(values.code).trim().toUpperCase();const {record}=await saveAdminManagedRecord("promos",code,{code,discountPct:Number(values.discountPct),max:Number(values.max),uses:0,active:true});useAdmin.getState().add("promos",record);logAdmin({action:"Created promo code",entity:"artist-fees",target:code})}} onClose={()=>setPromo(false)}/>}
 </div>
}
