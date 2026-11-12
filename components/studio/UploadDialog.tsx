"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Upload, X } from "lucide-react";
import { useStudio } from "@/store/studio";
import { putBlob } from "@/lib/studio/blob";
import { probe, readProgress, uid } from "@/lib/studio/util";
import { Progress } from "./ui";
type Item={name:string;p:number;state:"up"|"done"|"err";id?:string;msg?:string};
export default function UploadDialog({onClose}:{onClose:()=>void}){
 const r=useRouter();const st=useStudio();const inp=useRef<HTMLInputElement>(null);const [items,setItems]=useState<Item[]>([]);const [over,setOver]=useState(false);
 const patch=(i:number,p:Partial<Item>)=>setItems(l=>l.map((x,k)=>k===i?{...x,...p}:x));
 const run=async(files:File[])=>{const base=items.length;setItems(l=>[...l,...files.map(f=>({name:f.name,p:0,state:"up" as const}))]);
  for(let k=0;k<files.length;k++){const f=files[k];const i=base+k;const video=f.type.startsWith("video/"),audio=f.type.startsWith("audio/");
   if(!video&&!audio){patch(i,{state:"err",msg:"Not an audio or video file"});continue}
   try{const id=st.addSong({title:f.name.replace(/\.[^.]+$/,"").replace(/[_-]+/g," ").trim()||"Untitled song"});const bid=uid("b");
    await readProgress(f,p=>patch(i,{p:p*0.9}));await putBlob(bid,f);const d=await probe(f,video?"video":"audio");
    useStudio.getState().updateSong(id,video?{videoId:bid,videoName:f.name,videoDuration:d}:{audioId:bid,audioName:f.name,duration:d});patch(i,{p:1,state:"done",id});
    if(files.length===1&&base===0){onClose();r.push("/studio/song/"+id)}}
   catch{patch(i,{state:"err",msg:"Upload failed. Your browser may be out of storage."})}}};
 const pick=(l:FileList|null)=>{if(l&&l.length)run(Array.from(l))};
 return <div className="fixed inset-0 z-[100] bg-black/70 grid place-items-center p-4" onClick={onClose}><div role="dialog" aria-modal="true" aria-label="Upload song" onClick={e=>e.stopPropagation()} className="w-[min(860px,100%)] max-h-[90vh] overflow-y-auto rounded-2xl bg-[#1a1a1a] border border-white/10">
  <div className="flex items-center justify-between px-6 py-4 border-b border-white/10"><h2 className="text-xl font-bold">Upload song</h2><button aria-label="Close" onClick={onClose} className="text-muted hover:text-white"><X/></button></div>
  <div className="p-6"><div onDragOver={e=>{e.preventDefault();setOver(true)}} onDragLeave={()=>setOver(false)} onDrop={e=>{e.preventDefault();setOver(false);pick(e.dataTransfer.files)}}
   className={`rounded-xl border-2 border-dashed ${over?"border-accent bg-accent/5":"border-white/20"} py-14 text-center`}><div className="w-24 h-24 rounded-full bg-white/10 grid place-items-center mx-auto mb-4"><Upload size={36} className="text-muted"/></div>
   <p className="font-bold">Drag and drop audio or video files to upload</p><p className="text-sm text-muted mt-1 mb-5">Your files stay in this browser (demo). Upload the audio first, then add the matching video later from the song page.</p>
   <button onClick={()=>inp.current?.click()} className="bg-white text-black font-bold rounded-full px-6 h-10 text-sm hover:scale-105 transition">Select files</button><input ref={inp} type="file" accept="audio/*,video/*" multiple hidden onChange={e=>{pick(e.target.files);e.target.value=""}}/></div>
   {items.length>0&&<div className="mt-6 space-y-4">{items.map((it,i)=><div key={i}><div className="flex justify-between text-sm mb-1.5"><span className="truncate">{it.name}</span><span className={it.state==="err"?"text-red-400":"text-muted"}>{it.state==="up"?`Uploading ${Math.round(it.p*100)}%`:it.state==="done"?"Ready":it.msg}</span></div><Progress value={it.p}/>{it.state==="done"&&it.id&&<Link href={"/studio/song/"+it.id} onClick={onClose} className="text-sm underline mt-1 inline-block">Edit details</Link>}</div>)}</div>}
   <p className="text-xs text-muted mt-6">By uploading you confirm you own or control the rights to this recording. Each counted stream earns UGX 4.</p></div></div></div>}
