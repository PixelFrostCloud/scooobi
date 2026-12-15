"use client";
import { useState } from "react";
import { AlertTriangle, CreditCard, Flag, LogIn, Music, Pencil, Play, Settings, Upload, UserPlus, Zap } from "lucide-react";
import Modal from "@/components/Modal";
import { btn, btnPrimary, Chip, Field, input, Switch } from "@/components/studio/ui";
import type { Ev } from "@/lib/admin/activity";
export const ago=(t:number)=>{const s=Math.max(0,(Date.now()-t)/1000);return s<60?"just now":s<3600?`${Math.floor(s/60)} min ago`:s<86400?`${Math.floor(s/3600)} h ago`:`${Math.floor(s/86400)} d ago`};
export const when=(t:number)=>new Date(t).toLocaleString("en-GB",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});
const TONE:Record<string,"green"|"amber"|"red"|"blue"|"gray">={active:"green",live:"green",paid:"green",approved:"green",sent:"green",actioned:"green",resolved:"green",published:"green",pending:"amber",open:"amber",scheduled:"blue",draft:"gray",held:"amber",paused:"amber",flagged:"amber",hidden:"gray",suspended:"amber",ended:"gray",dismissed:"gray",rejected:"red",banned:"red",takedown:"red",failed:"red",blocked:"red",removed:"red",high:"red",medium:"amber",low:"gray",critical:"red",warning:"amber",info:"blue"};
export const Status=({v}:{v:string})=><Chip tone={TONE[v]??"gray"}>{v}</Chip>;
export function ReasonModal({title,body,required=true,confirm="Confirm",danger,onConfirm,onClose}:{title:string;body?:string;required?:boolean;confirm?:string;danger?:boolean;onConfirm:(reason:string)=>void;onClose:()=>void}){
 const [r,setR]=useState("");const ok=!required||r.trim().length>=3;
 return <Modal title={title} onClose={onClose} closeOnBackdrop={false}>{body&&<p className="text-sm text-muted mb-3">{body}</p>}<label className="text-sm font-bold block mb-1.5">Reason{required?" (required)":""}</label><textarea autoFocus rows={3} value={r} onChange={e=>setR(e.target.value)} className={input+" resize-none"} placeholder="Recorded in the activity log"/>
  <div className="flex justify-end gap-3 mt-5"><button onClick={onClose} className={btn}>Cancel</button><button disabled={!ok} onClick={()=>{onConfirm(r.trim());onClose()}} className={`${danger?"inline-flex items-center justify-center rounded-full bg-red-500 text-white px-5 h-10 text-sm font-bold disabled:opacity-40":btnPrimary}`}>{confirm}</button></div></Modal>}
export type FieldDef={key:string;label:string;type:"text"|"textarea"|"select"|"number"|"switch"|"date"|"color";options?:string[];readonly?:boolean;hint?:string;placeholder?:string;required?:boolean;create?:boolean};
export function FormFields({fields,values,onChange,disabled}:{fields:FieldDef[];values:Record<string,unknown>;onChange:(k:string,v:unknown)=>void;disabled?:boolean}){
 return <div className="grid sm:grid-cols-2 gap-x-4">{fields.map(f=>{const v=values[f.key];const dis=disabled||f.readonly;
  if(f.type==="switch") return <div key={f.key} className="sm:col-span-2"><Switch on={!!v} onChange={x=>!dis&&onChange(f.key,x)} label={f.label} desc={f.hint}/></div>;
  const placeholder=f.placeholder??`Enter ${f.label.replace(/\s*\*$/,"").toLowerCase()}`;
  return <div key={f.key} className={f.type==="textarea"?"sm:col-span-2":""}><Field label={f.label+(f.required?" *":"")} hint={f.hint}>{f.type==="textarea"?<textarea rows={3} disabled={dis} value={String(v??"")} onChange={e=>onChange(f.key,e.target.value)} placeholder={placeholder} className={input+" resize-none disabled:opacity-60"}/>
   :f.type==="select"?<select disabled={dis} value={String(v??"")} onChange={e=>onChange(f.key,e.target.value)} className={input+" disabled:opacity-60"}>{f.options?.map(o=><option key={o}>{o}</option>)}</select>
   :<input type={f.type==="number"?"number":f.type==="date"?"date":f.type==="color"?"color":"text"} disabled={dis} value={String(v??"")} onChange={e=>onChange(f.key,f.type==="number"?Number(e.target.value):e.target.value)} placeholder={f.type==="text"||f.type==="number"?placeholder:undefined} className={input+" disabled:opacity-60"}/>}</Field></div>})}</div>}
export function FormModal({title,fields,initial,onSave,onClose}:{title:string;fields:FieldDef[];initial:Record<string,unknown>;onSave:(v:Record<string,unknown>)=>void|Promise<void>;onClose:()=>void}){
 const [v,setV]=useState(initial);const [busy,setBusy]=useState(false);const [error,setError]=useState("");const missing=fields.filter(f=>f.required&&!String(v[f.key]??"").trim());
 return <Modal title={title} onClose={onClose} closeOnBackdrop={false}><div className="max-h-[60vh] overflow-y-auto pr-1"><FormFields fields={fields} values={v} onChange={(k,x)=>setV(s=>({...s,[k]:x}))}/></div>
  {error&&<p role="alert" className="text-sm text-red-300 mt-3">{error}</p>}
  <div className="flex justify-end gap-3 mt-4"><button disabled={busy} onClick={onClose} className={btn}>Cancel</button><button disabled={busy||missing.length>0} onClick={()=>{setBusy(true);setError("");void Promise.resolve(onSave(v)).then(onClose).catch(e=>setError(e instanceof Error?e.message:"Could not save this record.")).finally(()=>setBusy(false))}} className={btnPrimary}>{busy?"SavingÃ¢â‚¬Â¦":"Save"}</button></div></Modal>}
const ICON:Record<Ev["kind"],typeof Zap>={login:LogIn,play:Play,pay:CreditCard,upload:Upload,edit:Pencil,flag:Flag,playlist:Music,follow:UserPlus,device:Settings,system:Zap};
export function Timeline({items}:{items:(Ev&{admin?:boolean;severity?:string})[]}){
 if(!items.length) return <p className="text-sm text-muted py-6">No activity yet.</p>;
 return <ol className="relative border-l border-white/10 ml-3 space-y-5 py-2">{items.map((e,i)=>{const I=e.admin?AlertTriangle:ICON[e.kind];return <li key={i} className="ml-6"><span className={`absolute -left-3 w-6 h-6 rounded-full grid place-items-center ${e.admin?"bg-accent text-black":"bg-[#2a2a2a] text-muted"}`}><I size={12}/></span><p className="text-sm">{e.admin&&<span className="font-bold text-accent">Admin Ã¢â‚¬Â¢ </span>}{e.text}</p><p className="text-xs text-muted">{when(e.t)} Ã¢â‚¬Â¢ {ago(e.t)}</p></li>})}</ol>}
export const Kpi=({label,value,sub,tone}:{label:string;value:string;sub?:string;tone?:"good"|"bad"})=><div className="p-4"><p className="text-xs text-muted">{label}</p><p className="text-2xl font-extrabold mt-1">{value}</p>{sub&&<p className={`text-xs mt-1 ${tone==="good"?"text-accent":tone==="bad"?"text-red-400":"text-muted"}`}>{sub}</p>}</div>;
