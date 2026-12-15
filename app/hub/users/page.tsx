"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ApiError, AdminAccount, getAdminUsers, setAdminUserActive } from "@/lib/api";
import { card } from "@/components/studio/ui";

const dateLabel=(value:string|null)=>value?new Date(value).toLocaleDateString():"Never";

export default function AdminUsersPage(){
 const [users,setUsers]=useState<AdminAccount[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState("");const [busyId,setBusyId]=useState<number|null>(null);
 const refresh=()=>{setLoading(true);getAdminUsers().then(({users})=>{setUsers(users);setError("")}).catch((e)=>setError(e instanceof ApiError?e.message:"Could not load accounts.")).finally(()=>setLoading(false))};
 useEffect(()=>{refresh()},[]);
 const toggle=async(user:AdminAccount)=>{setBusyId(user.id);setError("");try{const result=await setAdminUserActive(user.id,!user.is_active);setUsers(rows=>rows.map(row=>row.id===user.id?result.user:row))}catch(e){setError(e instanceof ApiError?e.message:"Could not update the account.")}finally{setBusyId(null)}};
 return <div className="space-y-5"><div><p className="text-xs uppercase tracking-widest text-muted">People</p><h1 className="text-3xl font-extrabold">User accounts</h1><p className="text-sm text-muted mt-2">These accounts are part of Scooobi. Passwords are protected and never displayed here.</p></div>
  {error&&<p role="alert" className="rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">{error}</p>}
  <div className={card+" overflow-hidden"}>{loading?<p className="p-6 text-sm text-muted">Loading accountsâ€¦</p>:users.length===0?<p className="p-6 text-sm text-muted">No accounts found.</p>:<div className="overflow-x-auto"><table className="w-full min-w-[860px] text-sm"><thead><tr className="border-b border-white/10 text-left text-xs text-muted"><th className="p-4">Account</th><th className="p-4">Access</th><th className="p-4">Country</th><th className="p-4">Streams</th><th className="p-4">Status</th><th className="p-4">Joined</th><th className="p-4">Last login</th><th className="p-4">Actions</th></tr></thead><tbody>{users.map(user=><tr key={user.id} className="border-b border-white/5"><td className="p-4"><Link href={`/hub/users/${user.id}`} className="font-bold hover:underline">{user.display_name}</Link><p className="text-xs text-muted">{user.email}</p></td><td className="p-4">{user.is_superuser?"Superadmin":user.is_staff?"Staff":user.account_type==="creator"?"Creator":"Listener"}</td><td className="p-4">{user.country||"â€”"}</td><td className="p-4">{user.streams}</td><td className="p-4"><span className={user.is_active?"text-green-400":"text-red-300"}>{user.is_active?"Active":"Disabled"}</span></td><td className="p-4">{dateLabel(user.date_joined)}</td><td className="p-4">{dateLabel(user.last_login)}</td><td className="p-4"><button disabled={user.is_superuser||busyId===user.id} onClick={()=>void toggle(user)} className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold hover:bg-white/20 disabled:opacity-40">{busyId===user.id?"Savingâ€¦":user.is_active?"Disable":"Enable"}</button></td></tr>)}</tbody></table></div>}</div>
  <p className="text-xs text-muted">To change a password, open the account and choose Manage password. Existing passwords are never displayed; you can set a new one from the account management page.</p>
 </div>
}
