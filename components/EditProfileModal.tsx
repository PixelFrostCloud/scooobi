"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/store/auth";
import Modal from "./Modal";
import ImagePicker from "./ImagePicker";
import { AccountSnapshot, ApiError, getAccountSnapshot, saveAccountProfile } from "@/lib/api";
import { COUNTRIES } from "@/lib/countries";
export default function EditProfileModal({onClose}:{onClose:()=>void}){
 const {user,photo,rename,setPhoto}=useAuth();const [n,setN]=useState(user??"");const [dob,setDob]=useState("");const [country,setCountry]=useState("");const [bio,setBio]=useState("");const [ph,setPh]=useState<string|undefined>(photo);const [err,setErr]=useState("");const [busy,setBusy]=useState(false);const [loading,setLoading]=useState(true);
 useEffect(()=>{getAccountSnapshot().then((s:AccountSnapshot)=>{setN(s.profile.display_name);setDob(s.profile.date_of_birth);setCountry(s.profile.country);setBio(s.profile.bio)}).catch(e=>setErr(e instanceof ApiError?e.message:"Could not load profile details.")).finally(()=>setLoading(false))},[]);
 const save=async()=>{if(!n.trim()){setErr("Enter a display name.");return}setErr("");setBusy(true);try{const result=await saveAccountProfile({display_name:n.trim(),date_of_birth:dob,country,bio});rename(result.profile.display_name);setPhoto(ph);onClose()}catch(error){setErr(error instanceof ApiError?error.message:"Could not save your profile.")}finally{setBusy(false)}};
 return <Modal title="Profile details" onClose={onClose}><div className="flex flex-col sm:flex-row gap-4"><ImagePicker value={ph} onChange={setPh} color="#ea5800" round className="w-28 shrink-0"/>
  <div className="flex-1 grid gap-3"><input autoFocus value={n} onChange={e=>setN(e.target.value)} placeholder="Display name" aria-label="Display name" className="w-full bg-white/10 rounded px-3 py-2 outline-none focus:ring-1 ring-white"/>
   <label className="grid gap-1 text-sm text-muted">Date of birth<input type="date" value={dob} onChange={e=>setDob(e.target.value)} placeholder="YYYY-MM-DD" aria-label="Date of birth" className="w-full bg-white/10 text-white rounded px-3 py-2 outline-none focus:ring-1 ring-white"/></label>
   <select value={country} onChange={e=>setCountry(e.target.value)} aria-label="Country or region" className="w-full bg-white/10 rounded px-3 py-2 outline-none focus:ring-1 ring-white"><option value="">Select your country</option>{COUNTRIES.map(value=><option key={value} value={value}>{value}</option>)}</select>
   <textarea value={bio} onChange={e=>setBio(e.target.value)} placeholder="A little about you (optional)" aria-label="Bio" maxLength={500} rows={3} className="w-full bg-white/10 rounded px-3 py-2 outline-none focus:ring-1 ring-white resize-y"/>
   {err&&<p className="text-red-400 text-sm" role="alert">{err}</p>}<p className="text-xs text-muted">Email and username are account identifiers. Your photo is stored in this browser.</p></div></div>
  <div className="flex justify-end mt-6"><button disabled={busy||loading} onClick={save} className="bg-white text-black font-bold rounded-full px-8 py-3 hover:scale-105 transition disabled:opacity-60">{loading?"Loading…":busy?"Saving…":"Save changes"}</button></div></Modal>}
