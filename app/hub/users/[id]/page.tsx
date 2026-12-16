"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ApiError, AdminAccount, DJANGO_ADMIN_BASE, getAdminUser, setAdminUserActive } from "@/lib/api";
import { card } from "@/components/studio/ui";

const dateLabel=(value:string|null)=>value?new Date(value).toLocaleString():"Never";

export default function AdminUserDetail(){
 const {id:rawId}=useParams<{id:string}>();const id=Number(rawId);const [user,setUser]=useState<AdminAccount|null>(null);const [error,setError]=useState("");const [busy,setBusy]=useState(false);
 useEffect(()=>{let active=true;getAdminUser(id).then(({user})=>{if(active)setUser(user)}).catch(e=>{if(active)setError(e instanceof ApiError?e.message:"Could not load the account.")});return()=>{active=false}},[id]);
 const toggle=async()=>{if(!user)return;setBusy(true);setError("");try{const result=await setAdminUserActive(user.id,!user.is_active);setUser(result.user)}catch(e){setError(e instanceof ApiError?e.message:"Could not update the account.")}finally{setBusy(false)}};
 return <div className="max-w-3xl space-y-5"><Link href="/hub/users" className="text-sm text-muted underline">Back to user accounts</Link><div><p className="text-xs uppercase tracking-widest text-muted">Account details</p><h1 className="text-3xl font-extrabold">{user?.display_name??"User account"}</h1></div>{error&&<p role="alert" className="rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">{error}</p>}{!user&&!error&&<p className="text-sm text-muted">Loading account…</p>}{user&&<><div className={card+" divide-y divide-white/10"}>{[["Email",user.email],["Username",user.username],["Account type",user.account_type==="creator"?"Creator":"Listener"],["Country",user.country||"Not provided"],["Recorded streams",String(user.streams)],["Access",user.is_superuser?"Superadmin":user.is_staff?"Staff":"Standard"],["Status",user.is_active?"Active":"Disabled"],["Date joined",dateLabel(user.date_joined)],["Last login",dateLabel(user.last_login)],["Date of birth",user.date_of_birth??"Not provided"],["About",user.bio||"Not provided"]].map(([label,value])=><div key={label} className="grid grid-cols-[150px_1fr] gap-4 px-4 py-3 text-sm"><span className="text-muted">{label}</span><span className="break-words">{value}</span></div>)}</div><div className="flex flex-wrap gap-3"><button disabled={user.is_superuser||busy} onClick={()=>void toggle()} className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-black disabled:opacity-40">{busy?"Saving…":user.is_active?"Disable account":"Enable account"}</button><a href={`${DJANGO_ADMIN_BASE}auth/user/${user.id}/change/`} target="_blank" rel="noreferrer" className="rounded-full border border-white/30 px-5 py-2.5 text-sm font-bold hover:bg-white/10">Manage password</a></div><p className="text-xs text-muted">Existing passwords are never displayed. You can set a new password from the account management page.</p></>}</div>
}
