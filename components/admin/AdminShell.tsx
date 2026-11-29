"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Activity, BarChart3, Bell, CheckSquare, CircleDollarSign, Disc3, Film, Gauge, HeartPulse, Image as ImageIcon, LayoutDashboard, ListMusic, Mic2, Megaphone, Menu, Music2, Package, Radio, ScrollText, Search, Settings2, Shield, ShieldAlert, Tags, Users, Wallet, Captions, UserCog, Mail, Library } from "lucide-react";
import { useAdmin } from "@/store/admin";
import { useAdminAuth } from "@/store/adminAuth";
import { adminLogout, closeAdminSessionOnPageHide, getCurrentAdmin } from "@/lib/api";
import BrandLogo from "@/components/BrandLogo";
import { useMounted } from "@/hooks/useMounted";
import { adminPermissionForPath, canRole, ROLES } from "@/lib/admin/rbac";
import { refreshAdminCatalog } from "@/lib/admin/catalog";
type Item=[string,string,typeof Menu,("approvals"|"reports"|"payouts")?];
const NAV:[string,Item[]][]=[
 ["Overview",[["Overview","/admin",LayoutDashboard]]],
 ["Insights",[["Analytics","/admin/analytics",BarChart3],["Revenue","/admin/revenue",CircleDollarSign]]],
 ["People",[["Users","/admin/users",Users],["Artists","/admin/artists",Mic2]]],
 ["Content",[["Songs","/admin/songs",Music2],["Videos","/admin/videos",Film],["Lyrics","/admin/lyrics",Captions],["Podcasts","/admin/approvals?tab=Podcasts",Radio],["Playlists","/admin/playlists",ListMusic],["Listener library","/admin/library",Library],["Personalized mixes","/admin/recommendations",Disc3]]],
 ["Workflow",[["Approvals","/admin/approvals",CheckSquare,"approvals"],["Moderation","/admin/moderation",ShieldAlert,"reports"]]],
 ["Finance",[["Payouts","/admin/payouts",Wallet,"payouts"],["Packages","/admin/packages",Package],["Artist fees","/admin/artist-fees",Tags]]],
 ["Engagement",[["Banners","/admin/banners",ImageIcon],["Announcements","/admin/announcements",Megaphone],["Notifications","/admin/notifications",Mail]]],
 ["System",[["Platform controls","/admin/controls",Settings2],["System health","/admin/health",HeartPulse],["Activity log","/admin/activity-log",ScrollText],["Team & roles","/admin/team",UserCog]]]];
const SEARCH_ENT=[["users","Users"],["artists","Artists"],["songs","Songs"],["moderation","Reports"]] as const;
export default function AdminShell({children}:{children:React.ReactNode}){
 const path=usePathname();const r=useRouter();const m=useMounted();const session=useAdminAuth(s=>s.session); const {logout}=useAdminAuth();const setSession=useAdminAuth(s=>s.setSession);
 const a=useAdmin();
 const [mob,setMob]=useState(false);const [side,setSide]=useState(true);const [q,setQ]=useState("");const [open,setOpen]=useState(false);const [menu,setMenu]=useState(false);const [checking,setChecking]=useState(true);
 useEffect(()=>{if(!m)return;let active=true;const isLogin=path==="/admin/login";setChecking(true);const hasTab=window.sessionStorage.getItem("scooobi-admin-tab")==="1";const onPageHide=()=>{window.sessionStorage.removeItem("scooobi-admin-tab");closeAdminSessionOnPageHide()};if(hasTab)window.addEventListener("pagehide",onPageHide);const verify=async()=>{
  if(!hasTab){try{const current=await getCurrentAdmin();if(current.authenticated)await adminLogout()}catch{}if(!active)return;setSession(null);if(!isLogin)r.replace("/admin/login");setChecking(false);return}
  try{const current=await getCurrentAdmin();if(!active)return;const user=current.user;const role=user?.admin_role;if(!current.authenticated||!user||!role){window.sessionStorage.removeItem("scooobi-admin-tab");setSession(null);if(!isLogin)r.replace("/admin/login");setChecking(false);return}setSession({id:String(user.id),name:user.display_name,email:user.email,role,realRole:role});if(isLogin)r.replace("/admin");setChecking(false)}catch{window.sessionStorage.removeItem("scooobi-admin-tab");setSession(null);if(!isLogin)r.replace("/admin/login");setChecking(false)}
 };void verify();return()=>{active=false;window.removeEventListener("pagehide",onPageHide)}},[m,path,r,setSession]);
 useEffect(()=>{if(!session)return;void refreshAdminCatalog().catch(()=>{});const refresh=()=>{if(document.visibilityState==="visible")void refreshAdminCatalog({silent:true}).catch(()=>{})};window.addEventListener("focus",refresh);document.addEventListener("visibilitychange",refresh);return()=>{window.removeEventListener("focus",refresh);document.removeEventListener("visibilitychange",refresh)}},[session?.id]);
 if(!m) return <div className="min-h-screen bg-black"/>;
 if(path==="/admin/login") return <div className="min-h-screen bg-black">{children}</div>;
 if(checking||!session) return <div className="min-h-screen bg-black"/>;
 const requiredPermission=adminPermissionForPath(path);
 if(requiredPermission&&!canRole(session.role,requiredPermission))return <div className="min-h-screen grid place-items-center bg-black p-6 text-white"><div className="max-w-md text-center"><h1 className="text-2xl font-bold">Access denied</h1><p className="mt-2 text-sm text-white/60">Your {ROLES[session.role].label} role does not have permission to open this section.</p><Link className="mt-5 inline-flex rounded-full bg-white/10 px-4 py-2 text-sm font-bold hover:bg-white/20" href="/admin">Return to overview</Link></div></div>;
 const leaveAdmin=async(pathname:string)=>{setMenu(false);await logout();r.replace(pathname)};
 const counts={approvals:a.songs.filter(s=>s.status==="pending").length+a.artists.filter(x=>x.status==="pending").length,reports:a.reports.filter(x=>x.status==="open").length,payouts:a.payouts.filter(x=>x.status==="pending").length};
 const ql=q.trim().toLowerCase();
 const hits=ql?[...a.users.filter(x=>(x.name+x.email).toLowerCase().includes(ql)).slice(0,4).map(x=>({k:x.id,t:x.name,s:"User • "+x.email,h:"/admin/users/"+x.id})),...a.artists.filter(x=>x.name.toLowerCase().includes(ql)).slice(0,3).map(x=>({k:x.id,t:x.name,s:"Artist",h:"/admin/artists/"+x.id})),...a.songs.filter(x=>x.title.toLowerCase().includes(ql)).slice(0,4).map(x=>({k:x.id,t:x.title,s:"Song • "+x.artist,h:"/admin/songs/"+x.id})),...a.reports.filter(x=>(x.reason+x.targetName).toLowerCase().includes(ql)).slice(0,2).map(x=>({k:x.id,t:x.reason,s:"Report • "+x.targetName,h:"/admin/moderation/"+x.id}))]:[];
 const nav=(l:string,h:string,I:typeof Menu,b?:keyof typeof counts)=>{const target=h.split("?")[0];const on=target==="/admin"?path===target:path.startsWith(target);const c=b?counts[b]:0;return <Link key={h} href={h} onClick={()=>setMob(false)} title={l} className={`flex items-center gap-4 rounded-lg px-3 h-9 text-sm ${on?"bg-white/10 font-bold":"hover:bg-white/5 text-white/80"} ${side?"":"md:justify-center md:px-0"}`}><I size={19} className={on?"text-accent":""}/><span className={`flex-1 ${side?"":"md:hidden"}`}>{l}</span>{c>0&&<span className={`text-[11px] font-bold rounded-full bg-accent text-black px-1.5 ${side?"":"md:hidden"}`}>{c}</span>}</Link>};
 const visibleGroups=NAV.map(([group,items])=>[group,items.filter(([,href])=>{const permission=adminPermissionForPath(href.split("?")[0]);return !permission||canRole(session.role,permission)})] as [string,Item[]]).filter(([,items])=>items.length>0);
 const total=counts.approvals+counts.reports+counts.payouts;
 return <div className="app-viewport flex flex-col bg-black text-white">
  <header className="h-14 shrink-0 flex items-center gap-3 px-4 border-b border-white/10">
   <button aria-label="Toggle menu" onClick={()=>window.innerWidth<768?setMob(x=>!x):setSide(x=>!x)} className="p-2 rounded-full hover:bg-white/10"><Menu size={20}/></button>
   <Link href="/admin" className="flex shrink-0 items-center gap-2 font-extrabold text-base sm:text-lg"><BrandLogo className="w-7 h-7"/>Scooobi<span className="hidden font-normal text-white/70 sm:inline">Admin</span></Link>
   <div className="relative flex min-w-0 flex-1 justify-center px-1 sm:px-2"><label className="flex h-10 w-full min-w-0 max-w-[520px] items-center gap-2 rounded-full bg-[#1f1f1f] px-3 focus-within:ring-2 ring-white sm:px-4"><Search size={16} className="shrink-0 text-muted"/><input value={q} onChange={e=>{setQ(e.target.value);setOpen(true)}} onFocus={()=>setOpen(true)} onBlur={()=>setTimeout(()=>setOpen(false),150)} placeholder="Search users, artists, songs, reports" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"/></label>
    {open&&ql&&<div className="absolute left-1 right-1 top-12 z-50 rounded-lg bg-[#282828] p-1 shadow-2xl sm:left-2 sm:right-2">{hits.length===0&&<p className="p-3 text-sm text-muted">No matches</p>}{hits.map(h=><button key={h.k} onMouseDown={()=>r.push(h.h)} className="w-full rounded p-2.5 text-left hover:bg-white/10"><p className="text-sm">{h.t}</p><p className="text-xs text-muted">{h.s}</p></button>)}</div>}</div>
   {canRole(session.role,"approvals.write")&&<Link href="/admin/approvals" aria-label="Pending work" title={`${total} items need attention`} className="relative p-2 rounded-full hover:bg-white/10"><Bell size={20}/>{total>0&&<span className="absolute top-0.5 right-0 text-[10px] font-bold bg-red-500 rounded-full px-1">{total}</span>}</Link>}
   <div className="relative"><button aria-label="Account" onClick={()=>setMenu(x=>!x)} className="w-9 h-9 rounded-full bg-[#2f6f7e] font-bold text-sm">{session.name[0]}</button>{menu&&<><div className="fixed inset-0 z-40" onClick={()=>setMenu(false)}/><div className="absolute right-0 top-11 z-50 w-[260px] bg-[#282828] rounded-lg shadow-2xl p-1"><div className="p-3 border-b border-white/10"><p className="font-bold">{session.name}</p><p className="text-xs text-muted">{session.email}</p><p className="text-xs mt-1 text-accent">{ROLES[session.role].label}</p></div>
    <button onClick={()=>void leaveAdmin("/")} className="w-full text-left p-3 rounded hover:bg-white/10 text-sm">Close admin panel</button><button onClick={()=>void leaveAdmin("/studio")} className="w-full text-left p-3 rounded hover:bg-white/10 text-sm">Creator Studio</button><button onClick={()=>void leaveAdmin("/admin/login")} className="w-full text-left p-3 rounded hover:bg-white/10 text-sm">Sign out</button></div></>}</div></header>
  <div className="flex-1 flex min-h-0">{mob&&<div className="md:hidden fixed inset-0 z-30 bg-black/60" onClick={()=>setMob(false)}/>}
   <aside className={`${mob?"fixed inset-y-14 left-0 z-40 w-[250px] bg-black border-r border-white/10":"hidden"} md:static md:flex flex-col shrink-0 bg-black ${side?"md:w-[236px]":"md:w-[64px]"} overflow-y-auto no-sb px-2 py-3 border-r border-white/10`}>
    {visibleGroups.map(([g,items])=><div key={g} className="mb-3"><p className={`px-3 pb-1 text-[11px] uppercase tracking-wider text-white/40 ${side?"":"md:hidden"}`}>{g}</p><div className="space-y-0.5">{items.map(([l,h,I,b])=>nav(l,h,I,b))}</div></div>)}</aside>
   <main className="flex-1 min-w-0 overflow-y-auto scroll bg-[#0a0a0a]"><div className="max-w-[1400px] mx-auto p-4 md:p-8">
    {a.coreLoading&&<p role="status" className="mb-4 text-sm text-muted">Loading live users, creators, releases, videos and lyrics…</p>}
    {a.coreError&&<div role="alert" className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300"><span>{a.coreError}</span><button onClick={()=>void refreshAdminCatalog().catch(()=>{})} className="underline">Retry</button></div>}
    {children}</div></main></div></div>}
