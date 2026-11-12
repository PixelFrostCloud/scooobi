"use client";
import { useState } from "react";
import Link from "next/link";
import AuthCard,{Field,inputCls} from "@/components/AuthCard";
export default function Reset(){const [a,setA]=useState("");const [b,setB]=useState("");const [e,setE]=useState<{a?:string;b?:string}>({});const [ok,setOk]=useState(false);
 if(ok) return <AuthCard title="Password updated"><p className="text-center text-muted mb-6">Demo only: nothing was changed.</p><Link href="/login" className="block text-center bg-accent text-black font-bold rounded-full py-3">Log in</Link></AuthCard>;
 return <AuthCard title="Create a new password"><form noValidate onSubmit={x=>{x.preventDefault();const n:{a?:string;b?:string}={};if(a.length<8)n.a="Use at least 8 characters.";if(a!==b)n.b="Passwords do not match.";setE(n);if(!n.a&&!n.b)setOk(true)}}>
  <Field label="New password" error={e.a}><input type="password" value={a} onChange={x=>setA(x.target.value)} className={inputCls}/></Field><Field label="Confirm new password" error={e.b}><input type="password" value={b} onChange={x=>setB(x.target.value)} className={inputCls}/></Field>
  <button className="w-full bg-accent text-black font-bold rounded-full py-3">Reset password</button></form></AuthCard>}
