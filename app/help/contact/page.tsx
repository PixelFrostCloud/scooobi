"use client";
import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, Mail } from "lucide-react";
import { Field, inputCls } from "@/components/AuthCard";
export default function Contact(){
 const [f,setF]=useState({email:"",topic:"Account and login",msg:""});const [e,setE]=useState<Record<string,string>>({});const [sent,setSent]=useState(false);
 if(sent) return <div className="mx-auto max-w-[520px] p-6 text-center md:py-12"><span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-md bg-[#181818]"><Mail size={24} className="text-accent"/></span><h1 className="text-3xl font-extrabold mb-3">Message received</h1><p className="text-muted mb-6">Your support request was prepared successfully.</p><Link href="/help" className="inline-flex h-10 items-center rounded-full bg-white px-6 text-sm font-bold text-black">Back to support</Link></div>;
 return <main className="mx-auto max-w-[680px] px-4 py-8 md:px-8 md:py-12"><Link href="/help" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-muted hover:text-white"><ChevronLeft size={16}/>Support home</Link><p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-muted">Contact support</p><h1 className="text-3xl font-bold mb-2">Tell us what happened</h1><p className="mb-7 text-sm text-muted">Include the relevant account or release details so we can help faster.</p>
  <form noValidate onSubmit={x=>{x.preventDefault();const n:Record<string,string>={};if(!/^\S+@\S+\.\S+$/.test(f.email))n.email="Enter a valid email address.";if(f.msg.trim().length<10)n.msg="Please write at least 10 characters.";setE(n);if(!Object.keys(n).length)setSent(true)}}>
   <Field label="Email address" error={e.email}><input value={f.email} onChange={x=>setF({...f,email:x.target.value})} className={inputCls}/></Field>
   <Field label="Topic"><select value={f.topic} onChange={x=>setF({...f,topic:x.target.value})} className={inputCls}>{["Account and login","Playing music","Playlists and library","Premium and plans","Safety and privacy"].map(t=><option key={t}>{t}</option>)}</select></Field>
   <Field label="How can we help?" error={e.msg}><textarea rows={5} value={f.msg} onChange={x=>setF({...f,msg:x.target.value})} className={inputCls+" resize-none"}/></Field>
   <button className="rounded-full bg-accent px-8 py-3 font-bold text-black transition-colors hover:bg-[#3be477]">Send support request</button></form></main>}
