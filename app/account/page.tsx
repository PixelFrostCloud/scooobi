"use client";
import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/store/auth";
import { usePlan } from "@/store/plan";
import { useStudio } from "@/store/studio";
import { useMounted } from "@/hooks/useMounted";
import Toggle from "@/components/Toggle";
import EditProfileModal from "@/components/EditProfileModal";
import RecoverPlaylists from "@/components/RecoverPlaylists";
import { Field, inputCls } from "@/components/AuthCard";
const TABS=["Overview","Profile","Security","Privacy","Notifications","Plan","Recover playlists","Apps","Redeem"];
export default function Account(){
 const {user,logout}=useAuth();const {plan,setPlan}=usePlan();const isArtist=useStudio(s=>s.profile.active);const m=useMounted();const [tab,setTab]=useState("Overview");const [edit,setEdit]=useState(false);
 const [pw,setPw]=useState({cur:"",n:"",c:""});const [pe,setPe]=useState<Record<string,string>>({});const [pok,setPok]=useState(false);const [code,setCode]=useState("");const [cm,setCm]=useState("");
 if(!m) return <p className="p-6 text-muted">Loading…</p>;
 if(!user) return <div className="p-10 text-center"><h1 className="text-2xl font-bold mb-2">Account</h1><p className="text-muted mb-6">Log in to view your account (demo).</p><Link href="/login" className="bg-white text-black font-bold rounded-full px-8 py-3">Log in</Link></div>;
 const row=(a:string,b:string)=><div className="flex justify-between py-3 border-b border-white/10"><span className="text-muted">{a}</span><span>{b}</span></div>;
 const savePw=(x:React.FormEvent)=>{x.preventDefault();const n:Record<string,string>={};if(!pw.cur)n.cur="Enter your current password.";if(pw.n.length<8)n.n="Use at least 8 characters.";if(pw.n!==pw.c)n.c="Passwords do not match.";setPe(n);setPok(!Object.keys(n).length)};
 const redeem=(x:React.FormEvent)=>{x.preventDefault();setCm(/^[A-Za-z0-9]{8,16}$/.test(code.trim())?"That code is not valid. This demo has no real codes.":"Enter an 8 to 16 character code.")};
 return <div className="p-6 max-w-[760px]"><h1 className="text-3xl font-bold mb-4">Account</h1>
  <div className="flex gap-2 flex-wrap mb-6">{TABS.map(t=><button key={t} onClick={()=>setTab(t)} className={`px-3 h-8 rounded-full text-sm ${tab===t?"bg-white text-black":"bg-white/10 hover:bg-white/20"}`}>{t}</button>)}</div>
  {tab==="Overview"&&<div><div className="bg-card rounded-lg p-5 mb-4"><p className="text-sm text-muted">Your plan</p><p className="text-2xl font-bold my-1">{plan==="Free"?"Sonora Free":plan}</p><Link href="/premium" className="underline text-sm">Explore plans</Link></div>{row("Username",user)}{row("Account type",isArtist?"Artist (Creator Studio)":"Listener")}{row("Email","you@example.com (demo)")}<button onClick={()=>setTab("Profile")} className="mt-4 underline text-sm">Edit profile</button></div>}
  {tab==="Profile"&&<div>{row("Display name",user)}{row("Email","you@example.com (demo)")}{row("Date of birth","Not set")}{row("Country","Not set")}<button onClick={()=>setEdit(true)} className="mt-4 bg-white text-black font-bold rounded-full px-6 py-2 text-sm">Edit profile</button></div>}
  {tab==="Security"&&<div><form onSubmit={savePw} noValidate className="max-w-[420px]"><Field label="Current password" error={pe.cur}><input type="password" value={pw.cur} onChange={x=>setPw({...pw,cur:x.target.value})} className={inputCls}/></Field><Field label="New password" error={pe.n}><input type="password" value={pw.n} onChange={x=>setPw({...pw,n:x.target.value})} className={inputCls}/></Field><Field label="Repeat new password" error={pe.c}><input type="password" value={pw.c} onChange={x=>setPw({...pw,c:x.target.value})} className={inputCls}/></Field>
   <button className="bg-white text-black font-bold rounded-full px-6 py-2 text-sm">Set new password</button>{pok&&<p className="text-sm text-muted mt-3" role="status">Demo only: no password was changed.</p>}</form>
   <button onClick={logout} className="mt-8 border border-white/40 hover:border-white rounded-full px-6 py-2 text-sm font-bold">Sign out everywhere</button></div>}
  {tab==="Privacy"&&<div><Toggle k="privateSession" title="Start a private session" desc="Hide your listening activity. Saved only."/><Toggle k="showActivity" title="Share my listening activity" desc="Saved only. No friends are connected."/></div>}
  {tab==="Notifications"&&<div><Toggle k="emailNews" title="News and offers by email" desc="Demo. No email is ever sent."/><Toggle k="emailRecs" title="Recommendations by email" desc="Demo. No email is ever sent."/></div>}
  {tab==="Plan"&&<div><p className="text-muted mb-4">{plan==="Free"?"You are on Sonora Free.":`You are on ${plan} (demo).`} No payment is ever processed.</p><div className="flex gap-3"><Link href="/premium" className="bg-white text-black font-bold rounded-full px-6 py-2 text-sm">{plan==="Free"?"See plans":"Change plan"}</Link>{plan!=="Free"&&<button onClick={()=>setPlan("Free")} className="border border-white/40 hover:border-white rounded-full px-6 py-2 text-sm font-bold">Cancel plan</button>}</div></div>}
  {tab==="Recover playlists"&&<RecoverPlaylists/>}
  {tab==="Apps"&&<div><p className="text-muted">No apps are connected to your account.</p></div>}
  {tab==="Redeem"&&<form onSubmit={redeem} noValidate className="max-w-[420px]"><Field label="Enter your code"><input value={code} onChange={x=>setCode(x.target.value)} className={inputCls}/></Field><button className="bg-white text-black font-bold rounded-full px-6 py-2 text-sm">Redeem</button>{cm&&<p className="text-sm text-muted mt-3" role="status">{cm}</p>}</form>}
  <button onClick={logout} className="mt-10 block border border-white/40 hover:border-white rounded-full px-6 py-2 text-sm font-bold">Log out</button>
  {edit&&<EditProfileModal onClose={()=>setEdit(false)}/>}</div>}
