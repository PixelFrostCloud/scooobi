"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthCard,{Field,inputCls} from "@/components/AuthCard";
import { useAuth } from "@/store/auth";
export default function Signup(){
 const r=useRouter();const {login}=useAuth();const [f,setF]=useState({email:"",pw:"",pw2:"",name:"",dob:"",bio:"",terms:false});const [err,setErr]=useState<Record<string,string>>({});const [ok,setOk]=useState(false);
 const s=(k:string)=>(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>)=>setF({...f,[k]:e.target.type==="checkbox"?(e.target as HTMLInputElement).checked:e.target.value});
 const submit=(e:React.FormEvent)=>{e.preventDefault();const x:Record<string,string>={};
  if(!/^\S+@\S+\.\S+$/.test(f.email))x.email="Enter a valid email address.";if(f.pw.length<8)x.pw="Use at least 8 characters.";if(f.pw2!==f.pw)x.pw2="Passwords do not match.";
  if(!f.name.trim())x.name="Enter a display name.";if(!f.dob)x.dob="Enter your date of birth.";else if(new Date(f.dob)>new Date(Date.now()-13*31557600000))x.dob="You must be at least 13.";if(!f.terms)x.terms="Please accept the terms.";
  setErr(x);if(Object.keys(x).length)return;login(f.name.trim());setOk(true);setTimeout(()=>r.push("/verify-email"),900)};
 if(ok) return <AuthCard title="Welcome to Sonora"><p className="text-center text-muted">Demo account created locally for {f.name}. </p><p className="text-center mt-4"><a href="/verify-email" className="underline">Continue to demo email verification</a></p></AuthCard>;
 return <AuthCard title="Sign up to start listening"><form onSubmit={submit} noValidate>
  <Field label="Email address" error={err.email}><input type="email" value={f.email} onChange={s("email")} placeholder="name@domain.com" className={inputCls}/></Field>
  <Field label="Password" error={err.pw}><input type="password" value={f.pw} onChange={s("pw")} className={inputCls}/></Field>
  <Field label="Confirm password" error={err.pw2}><input type="password" value={f.pw2} onChange={s("pw2")} className={inputCls}/></Field>
  <Field label="Display name" error={err.name}><input value={f.name} onChange={s("name")} className={inputCls}/></Field>
  <Field label="Date of birth" error={err.dob}><input type="date" value={f.dob} onChange={s("dob")} className={inputCls}/></Field>
  <Field label="About you (optional)"><textarea rows={2} value={f.bio} onChange={s("bio")} className={inputCls+" resize-none"}/></Field>
  <label className="flex items-start gap-2 text-sm mb-1"><input type="checkbox" checked={f.terms} onChange={s("terms")} className="mt-1"/><span>I agree to the <Link href="/legal" className="underline">Terms</Link> and <Link href="/legal" className="underline">Privacy Policy</Link>.</span></label>
  {err.terms&&<p className="text-red-400 text-sm mb-3">{err.terms}</p>}
  <button className="w-full bg-accent text-black font-bold rounded-full py-3 mt-4 hover:scale-[1.02] transition">Create account</button>
  <div className="h-px bg-white/20 my-5"/><button type="button" onClick={()=>{login("Google demo user");r.push("/")}} className="w-full border border-white/40 hover:border-white rounded-full py-3 font-bold">Sign up with Google</button></form>
  <p className="text-center mt-5 text-muted">Already have an account? <Link href="/login" className="text-white underline">Log in here</Link></p></AuthCard>}
