"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLibrary } from "@/store/library";
import { usePlayer } from "@/store/player";
import { tracks } from "@/lib/data";
import Modal from "./Modal";
import ImagePlaceholder from "./ImagePlaceholder";
const COLORS=["#7c3aed","#ea580c","#0891b2","#be123c","#4d7c0f","#0f766e"];
export default function CreatePlaylistModal(){
 const {modal,openModal,create,playlists,addTrack}=useLibrary();const {liked}=usePlayer();const r=useRouter();
 const [name,setName]=useState("");const [desc,setDesc]=useState("");const [pub,setPub]=useState(true);const [ci,setCi]=useState(0);const [err,setErr]=useState("");
 if(!modal) return null;
 const close=()=>{openModal(null);setName("");setDesc("");setErr("")};
 const submit=()=>{const n=name.trim()||`${modal==="Folder"?"New Folder":"My Playlist"} #${playlists.length+1}`;if(n.length>100){setErr("Name must be 100 characters or fewer");return}
  const id=create({name:n,desc,public:pub,color:COLORS[ci],kind:modal});const shuf=[...tracks].sort(()=>Math.random()-0.5).map(t=>t.id);
  if(modal==="Mixed Playlist")shuf.forEach(t=>addTrack(id,t));
  if(modal==="Blend")[...new Set([...liked,...shuf.slice(0,3)])].forEach(t=>addTrack(id,t));
  close();if(modal!=="Folder")r.push("/playlist/"+id)};
 return <Modal title={modal==="Folder"?"Create folder":`Create ${modal.toLowerCase()}`} onClose={close}>
  <div className="flex gap-4"><div><ImagePlaceholder color={COLORS[ci]} label="Cover" className="w-36" rounded="rounded-md"/>
   <div className="flex gap-1 mt-2">{COLORS.map((c,i)=><button key={c} aria-label={"Cover color "+(i+1)} onClick={()=>setCi(i)} className={`w-5 h-5 rounded-full ${ci===i?"ring-2 ring-white":""}`} style={{background:c}}/>)}</div></div>
   <div className="flex-1 space-y-3"><input autoFocus value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submit()} placeholder="Name" className="w-full bg-white/10 rounded px-3 py-2 outline-none focus:ring-1 ring-white"/>
    <textarea value={desc} onChange={e=>setDesc(e.target.value)} placeholder="Add an optional description" rows={3} className="w-full bg-white/10 rounded px-3 py-2 outline-none resize-none"/>
    {modal==="Blend"&&<p className="text-xs text-muted">Demo: no friends are invited. Your liked songs plus a few random picks are added.</p>}{modal==="Mixed Playlist"&&<p className="text-xs text-muted">Demo: transitions are not applied. All songs are added in shuffled order.</p>}<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={pub} onChange={e=>setPub(e.target.checked)}/>Public</label></div></div>
  {err&&<p className="text-red-400 text-sm mt-2">{err}</p>}
  <div className="flex justify-end mt-6"><button onClick={submit} className="bg-white text-black font-bold rounded-full px-8 py-3 hover:scale-105 transition">Create</button></div></Modal>}
