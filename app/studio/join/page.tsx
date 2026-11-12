"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BarChart3, Check, CircleDollarSign, Music2, Upload } from "lucide-react";
import { useAuth } from "@/store/auth";
import { ARTIST_FEE_UGX, RATE_UGX, useStudio } from "@/store/studio";
import { useMounted } from "@/hooks/useMounted";
import { ugx } from "@/lib/studio/util";
import { Field, input } from "@/components/studio/ui";
const PERKS=[[Upload,"Upload music and video","Release songs, albums and videos with your own artwork and credits."],[CircleDollarSign,`Earn ${ugx(RATE_UGX)} per stream`,"Every counted stream pays you. Withdraw to mobile money."],[BarChart3,"Know your audience","Streams, watch hours, shares and earnings per song."]] as const;
export default function Join(){
 const r=useRouter();const m=useMounted();const {user}=useAuth();const become=useStudio(s=>s.become);const setProfile=useStudio(s=>s.setProfile);const active=useStudio(s=>s.profile.active);
 const [f,setF]=useState({name:"",country:"Uganda",method:"MTN Mobile Money",phone:"",card:"",terms:false});const [e,setE]=useState<Record<string,string>>({});const [done,setDone]=useState(false);
 if(!m) return null;
 if(active&&!done) return <div className="min-h-screen grid place-items-center text-center p-6"><div><h1 className="text-3xl font-extrabold mb-4">You are already an artist</h1><Link href="/studio" className="bg-accent text-black font-bold rounded-full px-8 py-3">Open Studio</Link></div></div>;
 const pay=(x:React.FormEvent)=>{x.preventDefault();const n:Record<string,string>={};
  if(f.name.trim().length<2)n.name="Enter your artist name (at least 2 characters).";
  if(f.method!=="Card"&&!/^(\+?256|0)\d{9}$/.test(f.phone.replace(/\s/g,"")))n.phone="Enter a valid Uganda mobile number.";
  if(f.method==="Card"&&!/^\d{13,19}$/.test(f.card.replace(/\s/g,"")))n.card="Enter a valid card number.";if(!f.terms)n.terms="Accept the artist terms to continue.";
  setE(n);if(Object.keys(n).length)return;become(f.name);setProfile({country:f.country,payout:f.method==="Card"?"":f.phone});setDone(true)};
 return <div className="max-w-[1000px] mx-auto px-6 py-10"><div className="flex items-center justify-between mb-12"><Link href="/" className="flex items-center gap-2 font-extrabold text-xl"><Music2 className="text-accent"/>Sonora<span className="font-normal text-white/70">Studio</span></Link><Link href="/" className="text-sm text-muted hover:text-white">Back to Sonora</Link></div>
  {done?<div className="text-center py-16"><div className="w-20 h-20 rounded-full bg-accent text-black grid place-items-center mx-auto mb-6"><Check size={40}/></div><h1 className="text-4xl font-extrabold mb-3">You&apos;re now an artist on Sonora</h1><p className="text-muted mb-8">Registration complete (demo, no payment was taken). Welcome to the Studio.</p><button onClick={()=>r.push("/studio")} className="bg-accent text-black font-bold rounded-full px-10 py-3">Open Studio</button></div>
  :<div className="grid md:grid-cols-[1.1fr_1fr] gap-10"><div><h1 className="text-5xl font-extrabold leading-tight">Become a Sonora artist.</h1><p className="text-lg text-muted mt-4">Turn your listener account into an artist account and start releasing music.</p>
   <div className="mt-8 space-y-5">{PERKS.map(([I,t,d])=><div key={t} className="flex gap-4"><span className="w-11 h-11 rounded-full bg-white/10 grid place-items-center shrink-0"><I size={20} className="text-accent"/></span><div><p className="font-bold">{t}</p><p className="text-sm text-muted">{d}</p></div></div>)}</div></div>
   <form onSubmit={pay} noValidate className="rounded-2xl border border-white/10 bg-[#121212] p-6 h-fit"><p className="text-sm text-muted">Artist registration fee</p><p className="text-4xl font-extrabold mb-1">{ugx(ARTIST_FEE_UGX)}</p><p className="text-xs text-muted mb-5">One-time. Demo only: nothing is charged and no payment details are stored.</p>
    {!user&&<p className="text-sm text-amber-300 mb-4">You are not logged in. <Link href="/login" className="underline">Log in</Link> first to link this to your account.</p>}
    <Field label="Artist name"><input value={f.name} onChange={x=>setF({...f,name:x.target.value})} className={input}/>{e.name&&<span className="text-xs text-red-400">{e.name}</span>}</Field>
    <Field label="Country"><select value={f.country} onChange={x=>setF({...f,country:x.target.value})} className={input}>{["Uganda","Kenya","Tanzania","Rwanda","Other"].map(c=><option key={c}>{c}</option>)}</select></Field>
    <Field label="Payment method"><select value={f.method} onChange={x=>setF({...f,method:x.target.value})} className={input}>{["MTN Mobile Money","Airtel Money","Card"].map(c=><option key={c}>{c}</option>)}</select></Field>
    {f.method==="Card"?<Field label="Card number (demo)"><input inputMode="numeric" autoComplete="off" value={f.card} onChange={x=>setF({...f,card:x.target.value})} className={input}/>{e.card&&<span className="text-xs text-red-400">{e.card}</span>}</Field>
    :<Field label="Mobile money number" hint="Also used for payouts later."><input inputMode="tel" value={f.phone} onChange={x=>setF({...f,phone:x.target.value})} placeholder="07XX XXX XXX" className={input}/>{e.phone&&<span className="text-xs text-red-400">{e.phone}</span>}</Field>}
    <label className="flex items-start gap-2 text-sm mb-1"><input type="checkbox" checked={f.terms} onChange={x=>setF({...f,terms:x.target.checked})} className="mt-1"/><span>I own or control the rights to the music I upload and accept the <Link href="/legal" className="underline">artist terms</Link>.</span></label>{e.terms&&<p className="text-xs text-red-400 mb-2">{e.terms}</p>}
    <button className="w-full bg-accent text-black font-bold rounded-full h-12 mt-3 hover:scale-[1.01] transition">Pay {ugx(ARTIST_FEE_UGX)} and become an artist</button></form></div>}</div>}
