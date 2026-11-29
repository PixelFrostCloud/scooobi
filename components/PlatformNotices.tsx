"use client";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useAdmin } from "@/store/admin";
import { useAuth } from "@/store/auth";
import { usePlan } from "@/store/plan";
import { useStudio } from "@/store/studio";
import { useMounted } from "@/hooks/useMounted";
import { getPublicPlatformContent } from "@/lib/api";
// Shows admin-controlled notices: maintenance banner, announcements and the account-restriction screen.
export default function PlatformNotices(){
 const cfg=useAdmin(s=>s.config);const ann=useAdmin(s=>s.announcements);const localUser=useAdmin(s=>s.localUser);const {user,logout}=useAuth();const plan=usePlan(s=>s.plan);const artist=useStudio(s=>s.profile.active);const m=useMounted();const [hidden,setHidden]=useState<string[]>([]);
 const [contentError,setContentError]=useState("");
 useEffect(()=>{let alive=true;getPublicPlatformContent().then(content=>{if(!alive)return;useAdmin.getState().set({announcements:content.announcements,banners:content.banners});useAdmin.getState().setConfig(content.settings)}).catch(e=>{if(alive)setContentError(e instanceof Error?e.message:"Platform notices could not be loaded.")});return()=>{alive=false}},[]);
 if(!m) return null;
 const today=new Date().toISOString().slice(0,10);
 const a=ann.find(x=>x.status==="active"&&x.start<=today&&x.end>=today&&!hidden.includes(x.id)&&(x.audience==="all"||(x.audience==="artists"&&artist)||(x.audience==="premium"&&plan!=="Free")));
 const tone={info:"bg-[#2e77d0]",warning:"bg-amber-500 text-black",success:"bg-accent text-black"} as const;
 return <>{contentError&&<p role="alert" className="bg-red-500/10 text-red-300 text-xs text-center px-4 py-2">{contentError}</p>}{user&&localUser!=="active"&&<div role="alertdialog" aria-modal="true" aria-label="Account restricted" className="fixed inset-0 z-[300] bg-black grid place-items-center p-6 text-center"><div className="max-w-[460px]"><h1 className="text-3xl font-extrabold mb-3">Your account is {localUser}</h1><p className="text-muted mb-6">You can&apos;t use Scooobi right now. Contact support if you think this is a mistake.</p><button onClick={logout} className="bg-white text-black font-bold rounded-full px-8 py-3">Sign out</button></div></div>}
  {cfg.maintenance&&<div role="status" className="bg-amber-500 text-black text-sm font-bold text-center px-4 py-2 shrink-0">{cfg.maintenanceMsg}</div>}
  {a&&<div role="status" className={`${tone[a.level]} text-sm px-4 py-2 shrink-0 flex items-center justify-center gap-3`}><span><b>{a.title}</b> {a.body}</span><button aria-label="Dismiss" onClick={()=>setHidden(h=>[...h,a.id])}><X size={16}/></button></div>}</>}
