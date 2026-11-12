"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import AuthCard,{Field,inputCls} from "@/components/AuthCard";
import { useAuth } from "@/store/auth";
export default function Login(){
 const r=useRouter();const {login}=useAuth();const [id,setId]=useState("");const [pw,setPw]=useState("");const [show,setShow]=useState(false);const [rem,setRem]=useState(true);const [err,setErr]=useState<{id?:string;pw?:string}>({});const [ok,setOk]=useState(false);
 const submit=(e:React.FormEvent)=>{e.preventDefault();const x:{id?:string;pw?:string}={};if(!id.trim())x.id="Please enter your email or username.";if(!pw)x.pw="Please enter your password.";setErr(x);if(x.id||x.pw)return;login(id.trim());setOk(true);setTimeout(()=>r.push("/"),700)};
 return <AuthCard title="Log in to Sonora"><form onSubmit={submit} noValidate>
  <button type="button" onClick={()=>{login("Google demo user");r.push("/")}} className="w-full border border-white/40 hover:border-white rounded-full py-3 font-bold mb-5">Continue with Google</button>
  <div className="h-px bg-white/20 mb-5"/>
  <Field label="Email or username" error={err.id}><input value={id} onChange={e=>setId(e.target.value)} placeholder="Email or username" className={inputCls}/></Field>
  <Field label="Password" error={err.pw}><div className="relative"><input type={show?"text":"password"} value={pw} onChange={e=>setPw(e.target.value)} placeholder="Password" className={inputCls+" pr-10"}/><button type="button" aria-label={show?"Hide password":"Show password"} onClick={()=>setShow(s=>!s)} className="absolute right-3 top-3.5 text-muted">{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></Field>
  <label className="flex items-center gap-2 text-sm mb-5"><input type="checkbox" checked={rem} onChange={e=>setRem(e.target.checked)}/>Remember me</label>
  <button className="w-full bg-accent text-black font-bold rounded-full py-3 hover:scale-[1.02] transition">{ok?"Logged in. Redirecting…":"Log in"}</button></form>
  <p className="text-center mt-5"><Link href="/forgot-password" className="underline">Forgot your password?</Link></p>
  <p className="text-center mt-4 text-muted">Don't have an account? <Link href="/signup" className="text-white underline">Sign up for Sonora</Link></p></AuthCard>}
