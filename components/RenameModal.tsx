"use client";
import { useState } from "react";
import { useLibrary, Playlist } from "@/store/library";
import Modal from "./Modal";
export default function RenameModal({p,onClose}:{p:Playlist;onClose:()=>void}){
 const {update}=useLibrary();const [n,setN]=useState(p.name);const save=()=>{if(n.trim())update(p.id,{name:n.trim()});onClose()};
 return <Modal title={p.kind==="Folder"?"Rename folder":"Rename playlist"} onClose={onClose}><input autoFocus value={n} onChange={e=>setN(e.target.value)} onKeyDown={e=>e.key==="Enter"&&save()} className="w-full bg-white/10 rounded px-3 py-2 outline-none focus:ring-1 ring-white"/>
  <div className="flex justify-end mt-6"><button onClick={save} className="bg-white text-black font-bold rounded-full px-8 py-3 hover:scale-105 transition">Save</button></div></Modal>}
