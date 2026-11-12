"use client";
import { SettingKey, useSettings } from "@/store/settings";
import { useMounted } from "@/hooks/useMounted";
export default function Toggle({k,title,desc}:{k:SettingKey;title:string;desc?:string}){
 const s=useSettings();const m=useMounted();const on=m&&s[k];
 return <div className="flex justify-between items-center gap-6 py-3"><div><p>{title}</p>{desc&&<p className="text-sm text-muted">{desc}</p>}</div>
  <button role="switch" aria-checked={on} aria-label={title} title={title} onClick={()=>s.toggle(k)} className={`w-11 h-6 shrink-0 rounded-full relative transition-colors ${on?"bg-accent":"bg-white/30"}`}><span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all ${on?"left-[22px]":"left-0.5"}`}/></button></div>}
