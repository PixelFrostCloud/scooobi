"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import AuthCard,{Field,inputCls} from "@/components/AuthCard";
import { useAuth } from "@/store/auth";
import { ApiError, login as loginWithBackend } from "@/lib/api";

export default function Login(){
 const r=useRouter();const setUser=useAuth(s=>s.setUser);const [id,setId]=useState("");const [pw,setPw]=useState("");const [show,setShow]=useState(false);const [rem,setRem]=useState(true);const [err,setErr]=useState<{id?:string;pw?:string}>({});const [serverError,setServerError]=useState("");const [busy,setBusy]=useState(false);const [ok,setOk]=useState(false);
 const submit=async(e:React.FormEvent)=>{e.preventDefault();const x:{id?:string;pw?:string}={};if(!id.trim())x.id="Please enter your email or username.";if(!pw)x.pw="Please enter your password.";setErr(x);setServerError("");if(x.id||x.pw)return;setBusy(true);try{const result=await loginWithBackend({identifier:id.trim(),password:pw,rememberMe:rem});setUser(result.user.display_name,result.user.email);setOk(true);const next=new URLSearchParams(location.search).get("next");const destination=next?.startsWith("/")&&!next.startsWith("//")?next:"/";r.push(destination)}catch(error){setServerError(error instanceof ApiError?error.message:"Could not log in.")}finally{setBusy(false)}};
 return <AuthCard title="Log in to Scooobi"><form onSubmit={submit} noValidate>
  <button type="button" disabled className="w-full border border-white/20 text-muted rounded-full py-3 font-bold mb-5 cursor-not-allowed">Continue with Google (coming soon)</button>
  <div className="h-px bg-white/20 mb-5"/>
  <Field label="Email or username" error={err.id}><input value={id} onChange={e=>setId(e.target.value)} placeholder="Email or username" className={inputCls}/></Field>
  <Field label="Password" error={err.pw}><div className="relative"><input type={show?"text":"password"} value={pw} onChange={e=>setPw(e.target.value)} placeholder="Password" className={inputCls+" pr-10"}/><button type="button" aria-label={show?"Hide password":"Show password"} onClick={()=>setShow(s=>!s)} className="absolute right-3 top-3.5 text-muted">{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></Field>
  <label className="flex items-center gap-2 text-sm mb-5"><input type="checkbox" checked={rem} onChange={e=>setRem(e.target.checked)}/>Remember me</label>
  {serverError&&<p role="alert" className="text-red-400 text-sm mb-4">{serverError}</p>}
  <button disabled={busy||ok} className="w-full bg-accent text-black font-bold rounded-full py-3 hover:scale-[1.02] transition disabled:opacity-60">{ok?"Logged in. Redirecting…":busy?"Logging in…":"Log in"}</button></form>
  <p className="text-center mt-5"><Link href="/forgot-password" className="underline">Forgot your password?</Link></p>
  <p className="text-center mt-4 text-muted">Don't have an account? <Link href="/signup" className="text-white underline">Sign up for Scooobi</Link></p></AuthCard>
}
