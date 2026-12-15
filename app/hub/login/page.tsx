"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield } from "lucide-react";
import { ApiError, adminLogin } from "@/lib/api";
import { useAdminAuth } from "@/store/adminAuth";
import { useMounted } from "@/hooks/useMounted";
import { Field, input } from "@/components/studio/ui";
import BrandLogo from "@/components/BrandLogo";

export default function AdminLogin(){
 const r=useRouter();const m=useMounted();const setSession=useAdminAuth(s=>s.setSession);const [email,setEmail]=useState("");const [pw,setPw]=useState("");const [err,setErr]=useState("");const [busy,setBusy]=useState(false);
 const submit=async(e:React.FormEvent)=>{e.preventDefault();setErr("");setBusy(true);try{const result=await adminLogin({identifier:email.trim(),password:pw});const user=result.user;if(!user.admin_role){setErr("This account does not have admin access.");return}setSession({id:String(user.id),name:user.display_name,email:user.email,role:user.admin_role,realRole:user.admin_role});window.sessionStorage.setItem("scooobi-admin-tab","1");r.replace("/hub")}catch(error){setErr(error instanceof ApiError?error.message:"Could not sign in to the admin panel.")}finally{setBusy(false)}};
 if(!m) return null;
 return <div className="min-h-screen grid place-items-center p-4"><div className="w-full max-w-[440px]"><div className="flex items-center justify-center gap-2 mb-6 text-2xl font-extrabold"><BrandLogo className="w-8 h-8"/>Scooobi<span className="font-normal text-white/70">Admin</span></div>
  <form onSubmit={submit} noValidate className="rounded-2xl border border-white/10 bg-[#121212] p-6"><h1 className="text-xl font-bold mb-4">Admin sign in</h1>
   <Field label="Email or username"><input type="text" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Enter your email or username" autoComplete="username" required className={input}/></Field><Field label="Password"><input type="password" value={pw} onChange={e=>setPw(e.target.value)} placeholder="Enter your password" autoComplete="current-password" required className={input}/></Field>
   {err&&<p className="text-red-400 text-sm mb-3" role="alert">{err}</p>}<button disabled={busy} className="w-full bg-accent text-black font-bold rounded-full h-11 disabled:opacity-60">{busy?"Signing in…":"Sign in"}</button></form>
  <p className="mt-4 text-xs text-muted text-center">Use your assigned admin account. The panel session ends when you sign out or close this tab.</p></div></div>}
