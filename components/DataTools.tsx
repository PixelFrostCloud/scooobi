"use client";
import { useRef, useState } from "react";
import ConfirmModal from "./ConfirmModal";
const isScooobiKey=(key:string)=>key.startsWith("scooobi-")||key.startsWith("sonora-");
const mine=()=>Object.keys(localStorage).filter(isScooobiKey);
export default function DataTools(){
 const ref=useRef<HTMLInputElement>(null);const [msg,setMsg]=useState("");const [reset,setReset]=useState(false);
 const exp=()=>{const o:Record<string,string>={};mine().forEach(k=>{o[k]=localStorage.getItem(k)??""});
 const b=new Blob([JSON.stringify({app:"scooobi",version:1,data:o},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="scooobi-data.json";a.click();URL.revokeObjectURL(a.href);setMsg("Exported scooobi-data.json.")};
 const imp=async(f?:File)=>{if(!f)return;try{const j=JSON.parse(await f.text());if((j?.app!=="scooobi"&&j?.app!=="sonora")||typeof j.data!=="object"||!j.data)throw new Error();
  Object.entries(j.data as Record<string,unknown>).forEach(([k,v])=>{if(isScooobiKey(k)&&typeof v==="string")localStorage.setItem(k,v)});setMsg("Imported. Reloading…");setTimeout(()=>location.reload(),600)}catch{setMsg("That file is not a valid Scooobi export.")}};
 const wipe=()=>{mine().forEach(k=>localStorage.removeItem(k));try{sessionStorage.removeItem("sonora-guest")}catch{}location.reload()};
 const btn="border border-white/40 hover:border-white rounded-full px-5 py-2 text-sm font-bold";
 return <div className="mt-10"><h2 className="font-bold mb-1">Your data</h2><p className="text-sm text-muted mb-3">Export, restore, or reset Scooobi data saved in this browser. This does not include or change your account or synced data on Scooobi's servers.</p>
  <div className="flex gap-3 flex-wrap"><button onClick={exp} className={btn}>Export browser data</button><button onClick={()=>ref.current?.click()} className={btn}>Import browser data</button><button onClick={()=>setReset(true)} className={btn+" text-red-400"}>Reset browser data</button></div>
  <input ref={ref} type="file" accept="application/json" hidden onChange={e=>{imp(e.target.files?.[0]);e.target.value=""}}/>{msg&&<p className="text-sm text-muted mt-3" role="status">{msg}</p>}
  {reset&&<ConfirmModal title="Reset browser data?" body="This removes supported Scooobi settings, library and profile data from this browser. It does not delete your server account or synced data." confirm="Reset" onConfirm={wipe} onClose={()=>setReset(false)}/>}</div>}
