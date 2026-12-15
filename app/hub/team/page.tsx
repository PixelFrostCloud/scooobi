"use client";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { ApiError, AdminTeamMember, getAdminTeam, updateAdminTeamMember } from "@/lib/api";
import { useAdminAuth } from "@/store/adminAuth";
import { PERMS, ROLES } from "@/lib/admin/rbac";
import { btnPrimary, card, PageTitle, Tabs } from "@/components/studio/ui";
import Modal from "@/components/Modal";
import type { RoleId } from "@/lib/admin/types";

type AssignableRole = Exclude<RoleId, "super">;
const assignableRoles = Object.keys(ROLES).filter((role): role is AssignableRole => role !== "super");
const ago = (value: string | null) => value ? new Date(value).toLocaleString() : "Never";

export default function Team(){
 const me=useAdminAuth(s=>s.session);
 const [members,setMembers]=useState<AdminTeamMember[]>([]);
 const [eligible,setEligible]=useState<AdminTeamMember[]>([]);
 const [tab,setTab]=useState("Admins");
 const [selectedId,setSelectedId]=useState("");
 const [selectedRole,setSelectedRole]=useState<AssignableRole>("support");
 const [inv,setInv]=useState(false);
 const [busyId,setBusyId]=useState<number|null>(null);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 const canManage=me?.realRole==="super";
 const refresh=async()=>{
  setLoading(true);
  try{
   const [team,available]=await Promise.all([getAdminTeam(),getAdminTeam(true)]);
   setMembers(team.members);
   setEligible(available.members);
   setError("");
  }catch(e){setError(e instanceof ApiError?e.message:"Could not load admin accounts.");}
  finally{setLoading(false);}
 };
 useEffect(()=>{void refresh()},[]);
 const save=async(id:number,role:AssignableRole|null,is_active?:boolean)=>{
  setBusyId(id);setError("");
  try{
   const result=await updateAdminTeamMember(id,{role,is_active});
   setMembers(rows=>rows.some(row=>row.id===id)?rows.map(row=>row.id===id?result.member:row):[...rows,result.member]);
   setEligible(rows=>rows.filter(row=>row.id!==id));
   return true;
  }catch(e){setError(e instanceof ApiError?e.message:"Could not update admin access.");return false;}
  finally{setBusyId(null);}
 };
 const grant=async()=>{
  const member=eligible.find(row=>String(row.id)===selectedId);
  if(!member)return;
  if(await save(member.id,selectedRole)){setInv(false);setSelectedId("");}
 };
 const roleIds=Object.keys(ROLES) as RoleId[];
 return <div>
  <PageTitle title="Team & roles" sub="Admin access is assigned to existing accounts. Permissions are checked for every protected action." right={<button disabled={!canManage||eligible.length===0} onClick={()=>setInv(true)} className={btnPrimary}>Grant admin access</button>}/>
  <Tabs tabs={["Admins","Roles & permissions"]} value={tab} onChange={setTab}/>
  {error&&<p role="alert" className="my-4 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">{error}</p>}
  {tab==="Admins"&&<div className={card+" mt-4 overflow-x-auto"}>
   {loading?<p className="p-5 text-sm text-muted">Loading admin accountsÃ¢â‚¬Â¦</p>:<table className="w-full text-sm min-w-[680px]"><thead className="text-xs text-muted"><tr className="text-left border-b border-white/10"><th className="p-3">Admin</th><th>Role</th><th>Status</th><th>Last sign-in</th><th/></tr></thead><tbody>
    {members.map(member=><tr key={member.id} className="border-b border-white/5">
     <td className="p-3"><span className="block font-bold">{member.display_name}{me?.id===String(member.id)&&<span className="ml-2 text-xs text-accent">you</span>}</span><span className="text-xs text-muted">{member.email}</span></td>
     <td><select disabled={!canManage||member.is_superuser||me?.id===String(member.id)||busyId===member.id} value={member.role??""} aria-label={`Role for ${member.email}`} onChange={e=>void save(member.id,(e.target.value||null) as AssignableRole|null)} className="bg-[#1f1f1f] rounded px-2 py-1 disabled:opacity-60"><option value="">No admin role</option>{roleIds.filter(role=>role!=="super").map(role=><option key={role} value={role}>{ROLES[role].label}</option>)}</select></td>
     <td><span className={member.is_active?"text-green-400":"text-red-300"}>{member.is_active?"Active":"Disabled"}</span></td>
     <td className="text-muted">{ago(member.last_login)}</td>
     <td className="text-right pr-3"><button disabled={!canManage||member.is_superuser||me?.id===String(member.id)||busyId===member.id} onClick={()=>void save(member.id,member.role as AssignableRole|null,!member.is_active)} className="text-xs underline text-muted hover:text-white disabled:opacity-40">{busyId===member.id?"SavingÃ¢â‚¬Â¦":member.is_active?"Disable":"Enable"}</button></td>
    </tr>)}
    {members.length===0&&<tr><td colSpan={5} className="p-6 text-center text-muted">No admin accounts assigned yet.</td></tr>}
   </tbody></table>}
  </div>}
  {tab==="Roles & permissions"&&<div className={card+" mt-4 overflow-x-auto"}><table className="w-full text-sm min-w-[640px]"><thead className="text-xs text-muted"><tr className="text-left border-b border-white/10"><th className="p-3">Permission</th>{roleIds.map(role=><th key={role} className="text-center">{ROLES[role].label}</th>)}</tr></thead><tbody>{PERMS.map(([permission,description])=><tr key={permission} className="border-b border-white/5"><td className="p-3"><span className="block">{description}</span><span className="text-xs text-muted font-mono">{permission}</span></td>{roleIds.map(role=><td key={role} className="text-center">{ROLES[role].perms.includes("*")||ROLES[role].perms.includes(permission)?<Check size={16} className="inline text-accent"/>:<span className="text-white/20">Ã¢â‚¬â€œ</span>}</td>)}</tr>)}</tbody></table></div>}
  {!canManage&&<p className="text-xs text-muted mt-4">Only the configured superadmin can grant, change, or revoke admin access.</p>}
  <p className="text-xs text-muted mt-4">Admin access can only be granted to an existing active account. The selected role is checked on every protected API request.</p>
  {inv&&<Modal title="Grant admin access" onClose={()=>setInv(false)} closeOnBackdrop={false}><div className="space-y-4">
   <label className="block text-sm">Account<select value={selectedId} onChange={e=>setSelectedId(e.target.value)} className="mt-1 w-full bg-[#1f1f1f] rounded-lg px-3 h-10">{eligible.map(member=><option key={member.id} value={member.id}>{member.display_name} Ã‚Â· {member.email}</option>)}</select></label>
   <label className="block text-sm">Role<select value={selectedRole} onChange={e=>setSelectedRole(e.target.value as AssignableRole)} className="mt-1 w-full bg-[#1f1f1f] rounded-lg px-3 h-10">{assignableRoles.map(role=><option key={role} value={role}>{ROLES[role].label}</option>)}</select></label>
   <div className="flex justify-end gap-3"><button onClick={()=>setInv(false)} className="rounded-full bg-white/10 px-4 h-10 text-sm font-bold">Cancel</button><button disabled={!selectedId||!!busyId} onClick={()=>void grant()} className={btnPrimary}>{busyId?"SavingÃ¢â‚¬Â¦":"Grant access"}</button></div>
  </div></Modal>}
 </div>
}
