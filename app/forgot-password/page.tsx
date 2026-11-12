"use client";
import { useState } from "react";
import Link from "next/link";
import AuthCard,{Field,inputCls} from "@/components/AuthCard";
export default function Forgot(){const [e,setE]=useState("");const [err,setErr]=useState("");const [sent,setSent]=useState(false);
 if(sent) return <AuthCard title="Check your email"><p className="text-center text-muted mb-6">Demo: if {e} were a real account, a reset link would be sent now. Nothing was actually sent.</p><Link href="/reset-password" className="block text-center underline mb-4">Open demo reset page</Link><Link href="/login" className="block text-center bg-white text-black font-bold rounded-full py-3">Back to log in</Link></AuthCard>;
 return <AuthCard title="Reset your password"><form noValidate onSubmit={x=>{x.preventDefault();if(!/^\S+@\S+\.\S+$/.test(e)){setErr("Enter a valid email address.");return}setSent(true)}}>
  <p className="text-muted text-sm mb-4">Enter your email address and we'll send you a link to reset your password.</p>
  <Field label="Email address" error={err}><input value={e} onChange={x=>setE(x.target.value)} className={inputCls}/></Field>
  <button className="w-full bg-accent text-black font-bold rounded-full py-3">Send link</button></form><p className="text-center mt-5"><Link href="/login" className="underline">Back to log in</Link></p></AuthCard>}
