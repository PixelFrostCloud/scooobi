"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BarChart3, Check, CircleDollarSign, Upload } from "lucide-react";
import { useAuth } from "@/store/auth";
import { FEE, RATE, useStudio } from "@/store/studio";
import { useMounted } from "@/hooks/useMounted";
import { ugx } from "@/lib/studio/util";
import { Field, input } from "@/components/studio/ui";
import BrandLogo from "@/components/BrandLogo";
import { ApiError, getStudioSnapshot, registerCreator, submitCreatorIdentity, type StudioCreator } from "@/lib/api";
const PERKS=[[Upload,"Upload music and video","Release songs, albums and videos with your own artwork and credits."],[CircleDollarSign,`Earn ${ugx(RATE())} per stream`,"Every counted stream pays you. Withdraw to mobile money."],[BarChart3,"Know your audience","Streams, watch hours, shares and earnings per song."]] as const;
export default function Join(){
 const r=useRouter();const m=useMounted();const {user}=useAuth();const become=useStudio(s=>s.become);const setProfile=useStudio(s=>s.setProfile);const active=useStudio(s=>s.profile.active);
 const [f,setF]=useState<{name:string;country:string;method:string;phone:string;terms:boolean;identityDocument:File|null}>({name:"",country:"Uganda",method:"mtn_momo",phone:"",terms:false,identityDocument:null});const [e,setE]=useState<Record<string,string>>({});const [creator,setCreator]=useState<StudioCreator|null>(null);const [alreadyRegistered,setAlreadyRegistered]=useState(false);const [busy,setBusy]=useState(false);const [identityBusy,setIdentityBusy]=useState(false);const [error,setError]=useState("");const [checked,setChecked]=useState(false);const [fee,setFee]=useState(FEE());
 const applyCreator=(c:StudioCreator)=>{setCreator(c);become(c.artistName);setProfile({bio:c.bio,country:c.country,payout:c.payout,feePaidAt:c.feePaidAt,verified:c.verified,avatarId:c.avatarId,bannerId:c.bannerId,radioOn:c.radioOn,radioTitle:c.radioTitle,radioDesc:c.radioDesc,links:c.links})};
 useEffect(()=>{if(!user){setChecked(true);return}getStudioSnapshot().then(result=>{setFee(result.feeUgx);if(result.creator){setAlreadyRegistered(true);setF(current=>({...current,country:result.creator!.country}));applyCreator(result.creator)}else setProfile({active:false})}).catch(cause=>setError(cause instanceof ApiError?cause.message:"Could not check your creator profile.")).finally(()=>setChecked(true))},[user]);
 if(!m) return null;
 if(active&&!creator&&checked) return <div className="min-h-screen grid place-items-center text-center p-6"><div><h1 className="text-3xl font-extrabold mb-4">You are already an artist</h1><Link href="/studio" className="bg-accent text-black font-bold rounded-full px-8 py-3">Open Studio</Link></div></div>;
 const pay=async(x:React.FormEvent)=>{x.preventDefault();const n:Record<string,string>={};
  if(f.name.trim().length<2)n.name="Enter your artist name (at least 2 characters).";
  if(!f.country.trim())n.country="Enter your country of origin.";
  if(!f.identityDocument)n.identityDocument="Upload a photo or PDF of your national ID card.";
  if(f.method!=="card_demo"&&!/^(\+?256|0)\d{9}$/.test(f.phone.replace(/\s/g,"")))n.phone="Enter a valid Uganda mobile number for payouts.";
  if(!f.terms)n.terms="Accept the artist terms to continue.";
  setE(n);setError("");if(Object.keys(n).length)return;if(!user){setError("Log in before completing creator registration.");return}setBusy(true);
  try{const result=await registerCreator({artist_name:f.name.trim(),country:f.country.trim(),method:f.method,payout_number:f.phone.trim(),identity_document:f.identityDocument!});if(result.creator)applyCreator(result.creator)}catch(err){setError(err instanceof ApiError?err.message:"Registration could not be completed.")}finally{setBusy(false)}};
 const submitIdentity=async(x:React.FormEvent)=>{x.preventDefault();if(!f.identityDocument){setE({identityDocument:"Upload a photo or PDF of your national ID card."});return}setE({});setError("");setIdentityBusy(true);try{const result=await submitCreatorIdentity(f.identityDocument);applyCreator(result.creator)}catch(cause){setError(cause instanceof ApiError?cause.message:"Identity verification could not be submitted.")}finally{setIdentityBusy(false)}};
 const identityFileField=<Field label="National ID card" hint="PDF, JPG, or PNG · up to 10 MB. Kept private and deleted after review."><input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={event=>setF(current=>({...current,identityDocument:event.target.files?.[0]??null}))} className={input+" file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-3 file:py-1 file:text-xs"}/>{f.identityDocument&&<p className="mt-1 truncate text-xs text-muted">{f.identityDocument.name}</p>}{e.identityDocument&&<span className="text-xs text-red-400">{e.identityDocument}</span>}</Field>;
 return <div className="max-w-[1000px] mx-auto px-6 py-10"><div className="flex items-center justify-between mb-12"><Link href="/" className="flex items-center gap-2 font-extrabold text-xl"><BrandLogo className="w-7 h-7"/>Scooobi<span className="font-normal text-white/70">Studio</span></Link><Link href="/" className="text-sm text-muted hover:text-white">Back to Scooobi</Link></div>
  {creator?<div className="mx-auto max-w-2xl py-10"><div className="rounded-2xl border border-white/10 bg-[#121212] p-6 md:p-8">
    <p className="text-sm font-semibold text-muted">Creator identity verification</p>
    <h1 className="mt-2 text-3xl font-extrabold">{creator.identityStatus==="approved"?"Identity verified":creator.identityStatus==="pending"?"Verification in review":"Finish creator verification"}</h1>
    <p className="mt-3 text-sm leading-6 text-muted">{creator.identityStatus==="approved"?"Your identity has been reviewed. You can continue to Creator Studio.":creator.identityStatus==="pending"?"Your national ID was submitted securely and is waiting for review.":"This creator profile is already registered. Finish verification by submitting a national ID card."}</p>
    <p className="mt-4 text-sm"><span className="text-muted">Artist</span> · {creator.artistName} <span className="mx-2 text-white/30">|</span><span className="text-muted">Country of origin</span> · {creator.country}</p>
    {creator.identityReviewNote&&<p className="mt-4 rounded-md border border-amber-400/20 bg-amber-400/5 p-3 text-sm text-amber-200">{creator.identityReviewNote}</p>}
    {(creator.identityStatus==="required"||creator.identityStatus==="rejected")&&<form onSubmit={submitIdentity} className="mt-6">
      {identityFileField}
      {error&&<p role="alert" className="mt-3 text-sm text-red-300">{error}</p>}
      <button disabled={identityBusy} className="mt-4 h-11 w-full rounded-full bg-accent font-bold text-black disabled:opacity-50">{identityBusy?"Submitting…":"Submit ID for verification"}</button>
    </form>}
    {creator.identityStatus==="pending"&&<p role="status" className="mt-5 border-t border-white/10 pt-4 text-xs text-muted">Your document is private, can only be opened by Scooobi&apos;s authorized verification team, and is deleted once a review decision is recorded.</p>}
    <button onClick={()=>r.push("/studio")} className="mt-6 rounded-full border border-white/20 px-6 py-2.5 text-sm font-bold hover:border-white">{creator.identityStatus==="approved"?"Open Studio":"Continue to Studio"}</button>
    {alreadyRegistered&&creator.identityStatus!=="approved"&&<p className="mt-4 text-xs text-muted">You do not need to register or pay again to finish verification.</p>}
  </div></div>
  :<div className="grid md:grid-cols-[1.1fr_1fr] gap-10"><div><h1 className="text-5xl font-extrabold leading-tight">Become a Scooobi artist.</h1><p className="text-lg text-muted mt-4">Turn your listener account into an artist account and start releasing music.</p>
   <div className="mt-8 space-y-5">{PERKS.map(([I,t,d])=><div key={t} className="flex gap-4"><span className="w-11 h-11 rounded-full bg-white/10 grid place-items-center shrink-0"><I size={20} className="text-accent"/></span><div><p className="font-bold">{t}</p><p className="text-sm text-muted">{d}</p></div></div>)}</div></div>
   <form onSubmit={pay} noValidate className="rounded-2xl border border-white/10 bg-[#121212] p-6 h-fit"><p className="text-sm text-muted">Artist registration fee</p><p className="text-4xl font-extrabold mb-1">{ugx(fee)}</p><p className="text-xs text-muted mb-5">One-time demo checkout. No charge is made and card details are never requested or stored.</p>
    {!user&&<p className="text-sm text-amber-300 mb-4">You are not logged in. <Link href="/login" className="underline">Log in</Link> first to link this to your account.</p>}
    <Field label="Artist name"><input value={f.name} onChange={x=>setF({...f,name:x.target.value})} placeholder="e.g. SLB" className={input}/>{e.name&&<span className="text-xs text-red-400">{e.name}</span>}</Field>
    <Field label="Country of origin"><input value={f.country} maxLength={80} onChange={x=>setF({...f,country:x.target.value})} placeholder="e.g. Uganda" className={input}/>{e.country&&<span className="text-xs text-red-400">{e.country}</span>}</Field>
    {identityFileField}
    <Field label="Demo payment method"><select value={f.method} onChange={x=>setF({...f,method:x.target.value})} className={input}><option value="mtn_momo">MTN Mobile Money (demo)</option><option value="airtel_money">Airtel Money (demo)</option><option value="card_demo">Card checkout (demo)</option></select></Field>
    {f.method!=="card_demo"&&<Field label="Payout mobile money number" hint="Used for future payouts. No payment request is sent during demo checkout."><input inputMode="tel" value={f.phone} onChange={x=>setF({...f,phone:x.target.value})} placeholder="e.g. 0770 123 456" className={input}/>{e.phone&&<span className="text-xs text-red-400">{e.phone}</span>}</Field>}
    <label className="flex items-start gap-2 text-sm mb-1"><input type="checkbox" checked={f.terms} onChange={x=>setF({...f,terms:x.target.checked})} className="mt-1"/><span>I own or control the rights to the music I upload and accept the <Link href="/legal" className="underline">artist terms</Link>.</span></label>{e.terms&&<p className="text-xs text-red-400 mb-2">{e.terms}</p>}
    {error&&<p role="alert" className="text-sm text-red-300 mt-3">{error}</p>}<button disabled={busy||!user} className="w-full bg-accent text-black font-bold rounded-full h-12 mt-3 hover:scale-[1.01] transition disabled:opacity-50">{busy?"Submitting creator profile…":`Pay ${ugx(fee)} and submit for verification`}</button></form></div>}</div>}
