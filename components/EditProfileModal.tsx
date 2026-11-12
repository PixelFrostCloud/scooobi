"use client";
import { useState } from "react";
import { useAuth } from "@/store/auth";
import Modal from "./Modal";
import ImagePicker from "./ImagePicker";
export default function EditProfileModal({onClose}:{onClose:()=>void}){
 const {user,photo,rename,setPhoto}=useAuth();const [n,setN]=useState(user??"");const [ph,setPh]=useState<string|undefined>(photo);const [err,setErr]=useState("");
 const save=()=>{if(!n.trim()){setErr("Enter a name.");return}rename(n.trim());setPhoto(ph);onClose()};
 return <Modal title="Profile details" onClose={onClose}><div className="flex gap-4"><ImagePicker value={ph} onChange={setPh} color="#ea580c" round className="w-32"/>
  <div className="flex-1"><input autoFocus value={n} onChange={e=>setN(e.target.value)} onKeyDown={e=>e.key==="Enter"&&save()} placeholder="Display name" className="w-full bg-white/10 rounded px-3 py-2 outline-none focus:ring-1 ring-white"/>{err&&<p className="text-red-400 text-sm mt-1">{err}</p>}<p className="text-xs text-muted mt-3">Your photo is resized and stored in this browser only.</p></div></div>
  <div className="flex justify-end mt-6"><button onClick={save} className="bg-white text-black font-bold rounded-full px-8 py-3 hover:scale-105 transition">Save</button></div></Modal>}
