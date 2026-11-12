"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import AuthCard,{inputCls} from "@/components/AuthCard";
export default function Verify(){const r=useRouter();const [c,setC]=useState("");const [err,setErr]=useState("");const [sent,setSent]=useState(false);
 return <AuthCard title="Verify your email"><form noValidate onSubmit={x=>{x.preventDefault();if(!/^\d{6}$/.test(c)){setErr("Enter the 6-digit code (any digits work in this demo).");return}r.push("/onboarding")}}>
  <p className="text-muted text-sm mb-4">Enter the 6-digit code. No email was sent.</p><input inputMode="numeric" maxLength={6} value={c} onChange={x=>setC(x.target.value)} className={inputCls+" text-center tracking-[0.5em] text-xl"} aria-label="Verification code"/>
  {err&&<p className="text-red-400 text-sm mt-2">{err}</p>}<button className="w-full bg-accent text-black font-bold rounded-full py-3 mt-4">Verify</button></form>
  <button onClick={()=>setSent(true)} className="block mx-auto mt-4 underline text-sm">{sent?"Code resent (demo)":"Resend code"}</button></AuthCard>}
