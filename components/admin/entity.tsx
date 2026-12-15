"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useAdmin } from "@/store/admin";
import { useAdminAuth } from "@/store/adminAuth";
import { getAdminCreatorData } from "@/lib/api";
import { logAdmin } from "@/lib/admin/log";
import { useCan } from "@/lib/admin/rbac";
import { btn, btnPrimary, card, Crumb, Empty, PageTitle, Tabs } from "@/components/studio/ui";
import { saveAdminManagedRecord } from "@/lib/api";
import DataTable, { Bulk, Col, FilterDef } from "./DataTable";
import { FieldDef, FormFields, FormModal, Kpi, ReasonModal, Status, Timeline, when } from "./parts";
/* eslint-disable @typescript-eslint/no-explicit-any */
export type Action<T=any>={label:string;perm:string;danger?:boolean;reason?:boolean;confirm?:string;hide?:(r:T)=>boolean;run:(r:T,reason:string)=>void|Promise<void>};
export type Entity<T=any>={slug:string;label:string;plural:string;kind:string;desc:string;useRows:()=>T[];id:(r:T)=>string;title:(r:T)=>string;subtitle:(r:T)=>string;status:(r:T)=>string;cols:Col<T>[];filters?:FilterDef<T>[];search:(r:T)=>string;
 fields:FieldDef[];editPerm:string;values:(r:T)=>Record<string,unknown>;save:(r:T,v:Record<string,unknown>)=>void|Promise<void>;create?:{label:string;perm:string;defaults:Record<string,unknown>;make:(v:Record<string,unknown>)=>void|Promise<void>};
 actions:(r:T)=>Action<T>[];bulk?:Bulk<T>[];stats:(r:T)=>[string,string][];Sections?:React.ComponentType<{row:T}>;readonlyReason?:(r:T)=>string|null;kpis?:(rows:T[])=>[string,string][]};
export function EntityList({e}:{e:Entity}){
 const rows=e.useRows();const can=useCan();const [create,setCreate]=useState(false);
 return <div><PageTitle title={e.plural} sub={e.desc} right={<div className="flex flex-wrap justify-end gap-2">{e.slug==="artists"&&<Link href="/hub/approvals?tab=Identity" className={btn}>Review identity documents</Link>}{e.create&&<button disabled={!can(e.create.perm)} title={can(e.create.perm)?undefined:"Your role cannot do this"} onClick={()=>setCreate(true)} className={btnPrimary}>{e.create.label}</button>}</div>}/>
  {e.kpis&&<div className={card+" grid grid-cols-2 md:grid-cols-4 divide-x divide-white/10 mb-5"}>{e.kpis(rows).map(([l,v])=><Kpi key={l} label={l} value={v}/>)}</div>}
  <DataTable rows={rows} cols={e.cols} rowId={e.id} href={r=>`/hub/${e.slug}/${encodeURIComponent(e.id(r))}`} search={e.search} filters={e.filters} bulk={e.bulk} exportName={e.slug}/>
  {create&&e.create&&<FormModal title={e.create.label} fields={e.fields.filter(f=>f.create!==false&&!f.readonly)} initial={e.create.defaults} onSave={async v=>{await e.create!.make(v);logAdmin({action:e.create!.label,entity:e.slug,target:String(v.title??v.name??v.code??""),details:"Created"})}} onClose={()=>setCreate(false)}/>}</div>}
export function EntityDetail({e,id}:{e:Entity;id:string}){
 const rows=e.useRows();const row=rows.find(r=>e.id(r)===id);const can=useCan();const notes=useAdmin(s=>s.entityNotes[`${e.slug}:${id}`])??[];const session=useAdminAuth(s=>s.session);
 const [tab,setTab]=useState("Overview");const [vals,setVals]=useState<Record<string,unknown>|null>(null);const [dlg,setDlg]=useState<Action|null>(null);const [msg,setMsg]=useState("");const [error,setError]=useState("");const [busy,setBusy]=useState(false);const [note,setNote]=useState("");const [noteError,setNoteError]=useState("");const [noteBusy,setNoteBusy]=useState(false);const [activityRows,setActivityRows]=useState<Awaited<ReturnType<typeof getAdminCreatorData>>["activities"]>([]);const [activityError,setActivityError]=useState("");const [activityLoading,setActivityLoading]=useState(false);const canViewActivity=can("team.write");
 useEffect(()=>{
  if(tab!=="Activity"||!canViewActivity)return;
  let current=true;
  setActivityLoading(true);setActivityError("");
  getAdminCreatorData().then(data=>{if(current)setActivityRows(data.activities)}).catch(err=>{
   if(current)setActivityError(err instanceof Error?err.message:"Could not load activity for this item.")
  }).finally(()=>{if(current)setActivityLoading(false)});
  return()=>{current=false};
 },[tab,canViewActivity]);
 if(!row) return <div><Crumb href={`/hub/${e.slug}`} label={e.plural}/><div className={card+" mt-4"}><Empty title={`${e.label} not found`} text="It may have been deleted."/></div></div>;
 const ro=e.readonlyReason?.(row)??null;const current=vals??e.values(row);const canEdit=can(e.editPerm)&&!ro;
 const flash=(t:string)=>{setMsg(t);setTimeout(()=>setMsg(""),3000)};
 const exec=async(a:Action,reason:string)=>{if(busy)return;setBusy(true);setError("");try{await a.run(row,reason);logAdmin({action:a.label,entity:e.slug,entityId:id,target:e.title(row),details:reason||a.label,severity:a.danger?"warning":"info"});flash(`${a.label}: done`)}catch(err){setError(err instanceof Error?err.message:"Could not complete this action.")}finally{setBusy(false);setDlg(null)}};
 const start=(a:Action)=>{if(a.reason||a.confirm)setDlg(a);else exec(a,"")};
 const acts=e.actions(row).filter(a=>!a.hide?.(row));
 const events=activityRows.filter(activity=>activity.targetId===id||
  (activity.metadata.record_id===id&&activity.metadata.category===e.slug))
  .map(activity=>({t:Date.parse(activity.created)||0,text:`${activity.actor}: ${activity.description}`}))
  .sort((a,b)=>b.t-a.t);
 return <div><Crumb href={`/hub/${e.slug}`} label={e.plural}/>
  <div className="flex flex-wrap items-start gap-4 my-4"><div className="min-w-0 flex-1"><h1 className="text-2xl md:text-3xl font-extrabold break-words">{e.title(row)}</h1><div className="flex items-center gap-2 mt-2 flex-wrap"><Status v={e.status(row)}/><span className="text-sm text-muted">{e.subtitle(row)}</span></div></div>
   <div className="flex flex-wrap gap-2">{acts.map(a=><button key={a.label} disabled={busy||!can(a.perm)} title={can(a.perm)?undefined:"Your role cannot do this"} onClick={()=>start(a)} className={a.danger?"inline-flex items-center justify-center rounded-full bg-red-500/15 text-red-300 hover:bg-red-500/25 px-4 h-10 text-sm font-bold disabled:opacity-40":btn}>{busy?"SavingÃ¢â‚¬Â¦":a.label}</button>)}</div></div>
  {msg&&<p role="status" className="text-sm bg-accent/15 text-accent rounded-lg px-4 py-2 mb-4">{msg}</p>}{error&&<p role="alert" className="text-sm bg-red-500/10 text-red-300 rounded-lg px-4 py-2 mb-4">{error}</p>}
  <div className={card+" grid grid-cols-2 md:grid-cols-5 divide-x divide-white/10 mb-5"}>{e.stats(row).map(([l,v])=><Kpi key={l} label={l} value={v}/>)}</div>
  <Tabs tabs={["Overview","Activity","Notes"]} value={tab} onChange={setTab}/>
  {tab==="Overview"&&<div className="grid xl:grid-cols-[1.2fr_1fr] gap-6"><div className={card+" p-5"}><h2 className="font-bold mb-4">Details</h2>{ro&&<p className="text-xs text-amber-300 mb-3">{ro}</p>}
    <FormFields fields={e.fields} values={current} onChange={(k,v)=>setVals({...current,[k]:v})} disabled={!canEdit}/>
    {canEdit&&<div className="flex gap-2 mt-2"><button disabled={!vals||busy} onClick={()=>{setBusy(true);setError("");void Promise.resolve(e.save(row,current)).then(()=>{logAdmin({action:"Edited "+e.label.toLowerCase(),entity:e.slug,entityId:id,target:e.title(row),details:Object.keys(vals??{}).join(", ")});setVals(null);flash("Saved")}).catch(err=>setError(err instanceof Error?err.message:"Could not save this record.")).finally(()=>setBusy(false))}} className={btnPrimary}>{busy?"SavingÃ¢â‚¬Â¦":"Save changes"}</button>{vals&&<button onClick={()=>setVals(null)} className={btn}>Discard</button>}</div>}
    {!can(e.editPerm)&&<p className="text-xs text-muted mt-2">Your role has read-only access here.</p>}</div>
   <div>{e.Sections&&<e.Sections row={row}/>}</div></div>}
  {tab==="Activity"&&<div className={card+" p-5"}><div className="flex items-start justify-between gap-3"><div><h2 className="font-bold mb-1">Activity</h2><p className="text-xs text-muted mb-4">Activity recorded for this item.</p></div><Link href="/hub/activity-log" className="text-xs underline">Full activity log</Link></div>{!canViewActivity?<p className="text-sm text-muted">Activity is available to platform administrators.</p>:activityLoading?<p className="text-sm text-muted">Loading activityÃ¢â‚¬Â¦</p>:activityError?<p role="alert" className="text-sm text-red-300">{activityError}</p>:events.length?<Timeline items={events.map(event=>({...event,kind:"edit" as const,admin:true}))}/>:<p className="text-sm text-muted">No activity recorded for this item.</p>}</div>}
  {tab==="Notes"&&<div className={card+" p-5 max-w-[760px]"}><h2 className="font-bold mb-3">Internal notes</h2><div className="flex gap-2 mb-4"><input value={note} onChange={e2=>setNote(e2.target.value)} placeholder="Add a note visible to admins only" aria-label="Note" className="flex-1 bg-[#1f1f1f] border border-white/15 rounded-lg px-3 py-2 text-sm"/><button disabled={!note.trim()||noteBusy||!can(e.editPerm)} onClick={()=>{setNoteBusy(true);setNoteError("");const item={id:`n_${globalThis.crypto.randomUUID()}`,t:Date.now(),by:session?.email??"admin",text:note.trim()};void saveAdminManagedRecord("notes",item.id,{entity:`${e.slug}:${id}`,...item}).then(()=>{useAdmin.getState().set({entityNotes:{...useAdmin.getState().entityNotes,[`${e.slug}:${id}`]:[item,...(useAdmin.getState().entityNotes[`${e.slug}:${id}`]??[])]}});setNote("")}).catch(err=>setNoteError(err instanceof Error?err.message:"Could not save this note.")).finally(()=>setNoteBusy(false))}} className={btn}>{noteBusy?"SavingÃ¢â‚¬Â¦":"Add"}</button></div>{noteError&&<p role="alert" className="text-sm text-red-300 mb-3">{noteError}</p>}
   {notes.length===0?<p className="text-sm text-muted">No notes yet.</p>:<ul className="space-y-3">{notes.map(n=><li key={n.id} className="text-sm border-b border-white/10 pb-3"><p>{n.text}</p><p className="text-xs text-muted mt-1">{n.by} Ã¢â‚¬Â¢ {when(n.t)}</p></li>)}</ul>}</div>}
  {dlg&&(dlg.reason?<ReasonModal title={dlg.label} body={`${e.title(row)}`} confirm={dlg.label} danger={dlg.danger} onConfirm={r=>void exec(dlg,r)} onClose={()=>setDlg(null)}/>
   :<ReasonModal title={dlg.label} body={dlg.confirm} required={false} confirm="Confirm" danger={dlg.danger} onConfirm={r=>void exec(dlg,r)} onClose={()=>setDlg(null)}/>)}</div>}
