"use client";
import { useRef, useState } from "react";
import { Upload } from "lucide-react";
export default function FilePick({accept,label,onFile,compact,busy}:{accept:string;label:string;onFile:(f:File)=>void;compact?:boolean;busy?:boolean}){
 const ref=useRef<HTMLInputElement>(null);const [over,setOver]=useState(false);
 const pick=(l:FileList|null)=>{const f=l?.[0];if(f)onFile(f)};
 if(compact) return <><button type="button" disabled={busy} onClick={()=>ref.current?.click()} className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/20 px-4 h-9 text-sm font-bold disabled:opacity-40">{label}</button><input ref={ref} type="file" accept={accept} hidden onChange={e=>{pick(e.target.files);e.target.value=""}}/></>;
 return <div onDragOver={e=>{e.preventDefault();setOver(true)}} onDragLeave={()=>setOver(false)} onDrop={e=>{e.preventDefault();setOver(false);pick(e.dataTransfer.files)}} className={`rounded-xl border-2 border-dashed ${over?"border-accent bg-accent/5":"border-white/20"} py-10 text-center`}>
  <Upload className="mx-auto text-muted mb-3"/><p className="text-sm font-bold mb-3">{label}</p><button type="button" disabled={busy} onClick={()=>ref.current?.click()} className="bg-white text-black font-bold rounded-full px-5 h-9 text-sm disabled:opacity-40">Select file</button><input ref={ref} type="file" accept={accept} hidden onChange={e=>{pick(e.target.files);e.target.value=""}}/></div>}
