"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, CircleDollarSign, Captions, Disc3, HelpCircle, LayoutDashboard, ListMusic, Menu, MessagesSquare, Music2, Plus, Radio, Search, Settings, ShieldCheck, Sparkles, BarChart3, MessageSquareWarning, ArrowLeft, Upload, Disc } from "lucide-react";
import { useAuth } from "@/store/auth";
import { useStudio } from "@/store/studio";
import { useMounted } from "@/hooks/useMounted";
import { useAssetUrl } from "@/lib/studio/blob";
import UploadDialog from "./UploadDialog";
import FeedbackDialog from "./FeedbackDialog";
const NAV:[string,string,typeof Menu][]=[["Dashboard","/studio",LayoutDashboard],["Content","/studio/content",ListMusic],["Albums","/studio/albums",Disc3],["Analytics","/studio/analytics",BarChart3],["Community","/studio/community",MessagesSquare],["Lyrics","/studio/lyrics",Captions],["Rights & splits","/studio/rights",ShieldCheck],["Earn","/studio/earn",CircleDollarSign],["Radio","/studio/radio",Radio],["Customization","/studio/customization",Sparkles]];
export default function StudioShell({children}:{children:React.ReactNode}){
 const path=usePathname();const r=useRouter();const m=useMounted();const {user,logout}=useAuth();const p=useStudio(s=>s.profile);const songs=useStudio(s=>s.songs);const albums=useStudio(s=>s.albums);const notes=useStudio(s=>s.notes);
 const [side,setSide]=useState(true);const [mob,setMob]=useState(false);const [menu,setMenu]=useState<null|"create"|"notif"|"profile">(null);const [upload,setUpload]=useState(false);const [fb,setFb]=useState(false);const [q,setQ]=useState("");const [sOpen,setSOpen]=useState(false);
 const avatar=useAssetUrl(p.avatarId);
 useEffect(()=>{if(m&&user&&!p.active&&path!=="/studio/join")r.replace("/studio/join")},[m,user,p.active,path,r]);
 if(!m) return <div className="min-h-screen bg-black"/>;
 if(path==="/studio/join") return <div className="min-h-screen bg-black overflow-y-auto h-screen scroll">{children}</div>;
 if(!user) return <div className="min-h-screen bg-black grid place-items-center p-6 text-center"><div><Music2 className="text-accent mx-auto mb-4" size={40}/><h1 className="text-3xl font-extrabold mb-2">Sonora Studio</h1><p className="text-muted mb-6">Log in to manage your music.</p><Link href="/login" className="bg-accent text-black font-bold rounded-full px-8 py-3">Log in</Link></div></div>;
 if(!p.active) return <div className="min-h-screen bg-black"/>;
 const ql=q.trim().toLowerCase();const hits=ql?[...songs.filter(s=>s.title.toLowerCase().includes(ql)).slice(0,5).map(s=>({k:s.id,t:s.title,s:"Song",h:"/studio/song/"+s.id})),...albums.filter(a=>a.title.toLowerCase().includes(ql)).slice(0,3).map(a=>({k:a.id,t:a.title,s:a.kind,h:"/studio/album/"+a.id}))]:[];
 const unread=notes.filter(n=>!n.read).length;const initial=(p.artistName[0]??"A").toUpperCase();
 const navItem=(label:string,href:string,Icon:typeof Menu)=>{const on=href==="/studio"?path===href:path.startsWith(href);return <Link key={href} href={href} onClick={()=>setMob(false)} title={label} className={`flex items-center gap-5 rounded-lg px-4 h-10 text-sm ${on?"bg-white/10 font-bold":"hover:bg-white/5 text-white/80"} ${side?"":"md:justify-center md:px-0"}`}><Icon size={22} className={on?"text-accent":""}/><span className={side?"":"md:hidden"}>{label}</span></Link>};
 const dd="absolute right-0 top-12 z-50 bg-[#282828] rounded-lg shadow-2xl p-1";
 return <div className="h-screen flex flex-col bg-black text-white">
  <header className="h-16 shrink-0 flex items-center gap-3 px-4 border-b border-white/10">
   <button aria-label="Toggle menu" onClick={()=>window.innerWidth<768?setMob(x=>!x):setSide(x=>!x)} className="p-2 rounded-full hover:bg-white/10"><Menu/></button>
   <Link href="/studio" className="flex items-center gap-2 font-extrabold text-xl"><Music2 className="text-accent"/>Sonora<span className="font-normal text-white/70">Studio</span></Link>
   <div className="flex-1 flex justify-center px-2 relative"><label className="flex items-center gap-3 bg-[#1f1f1f] focus-within:ring-2 ring-white rounded-full px-4 h-11 w-full max-w-[560px]"><Search size={18} className="text-muted"/>
    <input value={q} onChange={e=>{setQ(e.target.value);setSOpen(true)}} onFocus={()=>setSOpen(true)} onBlur={()=>setTimeout(()=>setSOpen(false),150)} onKeyDown={e=>{if(e.key==="Enter"&&ql){r.push("/studio/content?q="+encodeURIComponent(q.trim()));setSOpen(false)}}} placeholder="Search across your catalog" className="bg-transparent outline-none flex-1 text-sm placeholder:text-muted"/></label>
    {sOpen&&ql&&<div className="absolute top-12 w-full max-w-[560px] bg-[#282828] rounded-lg shadow-2xl p-1 z-50">{hits.length===0&&<p className="p-3 text-sm text-muted">No matches</p>}{hits.map(h=><button key={h.k} onMouseDown={()=>r.push(h.h)} className="w-full text-left p-2.5 rounded hover:bg-white/10"><p className="text-sm">{h.t}</p><p className="text-xs text-muted">{h.s}</p></button>)}</div>}</div>
   <Link href="/help" aria-label="Help" title="Help" className="p-2 rounded-full hover:bg-white/10 hidden sm:block"><HelpCircle/></Link>
   <div className="relative"><button aria-label="Notifications" onClick={()=>{setMenu(menu==="notif"?null:"notif");useStudio.getState().readNotes()}} className="p-2 rounded-full hover:bg-white/10 relative"><Bell/>{unread>0&&<span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-red-500"/>}</button>
    {menu==="notif"&&<><div className="fixed inset-0 z-40" onClick={()=>setMenu(null)}/><div className={dd+" w-[340px] max-h-[60vh] overflow-y-auto"}><p className="font-bold p-3">Notifications</p>{notes.length===0&&<p className="p-3 text-sm text-muted">Nothing yet.</p>}{notes.map(n=><p key={n.id} className="p-3 text-sm border-t border-white/10">{n.text}</p>)}</div></>}</div>
   <div className="relative"><button onClick={()=>setMenu(menu==="create"?null:"create")} className="inline-flex items-center gap-2 rounded-full border border-white/25 hover:border-white px-4 h-10 text-sm font-bold"><Plus size={18}/>Create</button>
    {menu==="create"&&<><div className="fixed inset-0 z-40" onClick={()=>setMenu(null)}/><div className={dd+" w-[220px]"}><button onClick={()=>{setMenu(null);setUpload(true)}} className="w-full flex items-center gap-3 p-3 rounded hover:bg-white/10 text-sm"><Upload size={18}/>Upload song</button>
     <button onClick={()=>{setMenu(null);const id=useStudio.getState().addAlbum();r.push("/studio/album/"+id)}} className="w-full flex items-center gap-3 p-3 rounded hover:bg-white/10 text-sm"><Disc size={18}/>New album</button></div></>}</div>
   <div className="relative"><button aria-label="Account" onClick={()=>setMenu(menu==="profile"?null:"profile")} className="w-10 h-10 rounded-full bg-[#5b4b8a] overflow-hidden grid place-items-center font-bold">{avatar?<img src={avatar} alt="" className="w-full h-full object-cover"/>:initial}</button>
    {menu==="profile"&&<><div className="fixed inset-0 z-40" onClick={()=>setMenu(null)}/><div className={dd+" w-[280px]"}><div className="p-3 border-b border-white/10"><p className="font-bold">{p.artistName}</p><p className="text-xs text-muted">@{p.artistName.toLowerCase().replace(/[^a-z0-9]+/g,"")}</p></div>
     <Link href={"/studio/customization"} onClick={()=>setMenu(null)} className="block p-3 rounded hover:bg-white/10 text-sm">Artist profile</Link><Link href="/" onClick={()=>setMenu(null)} className="block p-3 rounded hover:bg-white/10 text-sm">Sonora (listener app)</Link>
     <button onClick={()=>{setMenu(null);setFb(true)}} className="w-full text-left p-3 rounded hover:bg-white/10 text-sm">Send feedback</button><button onClick={()=>{logout();r.push("/")}} className="w-full text-left p-3 rounded hover:bg-white/10 text-sm">Sign out</button></div></>}</div></header>
  <div className="flex-1 flex min-h-0">
   {mob&&<div className="md:hidden fixed inset-0 z-30 bg-black/60" onClick={()=>setMob(false)}/>}
   <aside className={`${mob?"fixed inset-y-16 left-0 z-40 w-[256px] bg-black border-r border-white/10":"hidden"} md:static md:flex flex-col shrink-0 bg-black ${side?"md:w-[256px]":"md:w-[72px]"} overflow-y-auto no-sb px-2 py-3`}>
    <div className={`text-center mb-4 ${side?"":"md:hidden"}`}><div className="w-28 h-28 rounded-full mx-auto bg-[#5b4b8a] overflow-hidden grid place-items-center text-4xl font-extrabold">{avatar?<img src={avatar} alt="" className="w-full h-full object-cover"/>:initial}</div><p className="text-sm font-bold mt-3">Your artist page</p><p className="text-xs text-muted truncate">{p.artistName}</p></div>
    <nav className="flex-1 space-y-0.5">{NAV.map(([l,h,I])=>navItem(l,h,I))}</nav>
    <div className="pt-3 mt-3 border-t border-white/10 space-y-0.5">{navItem("Settings","/studio/settings",Settings)}
     <button onClick={()=>setFb(true)} title="Send feedback" className={`w-full flex items-center gap-5 rounded-lg px-4 h-10 text-sm hover:bg-white/5 text-white/80 ${side?"":"md:justify-center md:px-0"}`}><MessageSquareWarning size={22}/><span className={side?"":"md:hidden"}>Send feedback</span></button>
     <Link href="/" title="Back to Sonora" className={`flex items-center gap-5 rounded-lg px-4 h-10 text-sm hover:bg-white/5 text-white/80 ${side?"":"md:justify-center md:px-0"}`}><ArrowLeft size={22}/><span className={side?"":"md:hidden"}>Back to Sonora</span></Link></div></aside>
   <main className="flex-1 min-w-0 overflow-y-auto scroll bg-[#0a0a0a]"><div className="max-w-[1240px] mx-auto p-4 md:p-8">{children}</div></main></div>
  {upload&&<UploadDialog onClose={()=>setUpload(false)}/>}{fb&&<FeedbackDialog onClose={()=>setFb(false)}/>}</div>}
