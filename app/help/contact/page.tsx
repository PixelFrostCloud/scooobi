"use client";
import { useState } from "react";
import Link from "next/link";
import { Field, inputCls } from "@/components/AuthCard";
export default function Contact(){
 const [f,setF]=useState({email:"",topic:"Account and login",msg:""});const [e,setE]=useState<Record<string,string>>({});const [sent,setSent]=useState(false);
 if(sent) return <div className="p-10 text-center max-w-[520px] mx-auto"><h1 className="text-3xl font-extrabold mb-3">Message received (demo)</h1><p className="text-muted mb-6">Nothing was actually sent. This form only demonstrates the flow.</p><Link href="/help" className="bg-white text-black font-bold rounded-full px-8 py-3">Back to support</Link></div>;
 return <div className="p-6 max-w-[560px]"><Link href="/help" className="text-sm text-muted hover:text-white">← Support</Link><h1 className="text-3xl font-bold my-4">Contact us</h1>
  <form noValidate onSubmit={x=>{x.preventDefault();const n:Record<string,string>={};if(!/^\S+@\S+\.\S+$/.test(f.email))n.email="Enter a valid email address.";if(f.msg.trim().length<10)n.msg="Please write at least 10 characters.";setE(n);if(!Object.keys(n).length)setSent(true)}}>
   <Field label="Email address" error={e.email}><input value={f.email} onChange={x=>setF({...f,email:x.target.value})} className={inputCls}/></Field>
   <Field label="Topic"><select value={f.topic} onChange={x=>setF({...f,topic:x.target.value})} className={inputCls}>{["Account and login","Playing music","Playlists and library","Premium and plans","Safety and privacy"].map(t=><option key={t}>{t}</option>)}</select></Field>
   <Field label="How can we help?" error={e.msg}><textarea rows={5} value={f.msg} onChange={x=>setF({...f,msg:x.target.value})} className={inputCls+" resize-none"}/></Field>
   <button className="bg-accent text-black font-bold rounded-full px-8 py-3 hover:scale-105 transition">Send (demo)</button></form></div>}
