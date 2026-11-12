"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Home, Search, Bell, Users, Archive, X, MoreHorizontal, ArrowUp, ArrowDown, Plus, Check } from "lucide-react";
import { albums, artists, tracks } from "@/lib/data";
import { usePlayer } from "@/store/player";
import { useAuth } from "@/store/auth";
import AppMenu from "./AppMenu";
import { useUI } from "@/store/ui";
import { useLibrary } from "@/store/library";
import { useMounted } from "@/hooks/useMounted";
import ImagePlaceholder from "./ImagePlaceholder";
export default function TopNavigation(){
 const r=useRouter();const [q,setQ]=useState("");const [open,setOpen]=useState(false);const [menu,setMenu]=useState<null|"notif"|"profile"|"app">(null);
 const {play,liked,toggleLike}=usePlayer();const {playlists,saved,toggleSave}=useLibrary();const [active,setActive]=useState(-1);const ui=useUI();const {user,photo,logout}=useAuth();const m=useMounted();const ql=q.trim().toLowerCase();
 const search=(t:string)=>{r.push("/search?q="+encodeURIComponent(t.trim()));setOpen(false)};
 type Row={key:string;kind:"query"|"result";suffix?:string;title?:string;sub?:string;color?:string;round?:boolean;run:()=>void;add?:{on:boolean;toggle:()=>void}};
 const hit=tracks.find(t=>t.title.toLowerCase().includes(ql));
 const rows:Row[]=ql?[
  ...["songs","best songs","",hit?hit.title.toLowerCase():"mix"].map((x,i)=>({key:"q"+i,kind:"query" as const,suffix:x,run:()=>search(q.trim()+(x?" "+x:""))})),
  ...tracks.filter(t=>(t.title+t.artist).toLowerCase().includes(ql)).slice(0,3).map(t=>({key:t.id,kind:"result" as const,title:t.title,sub:"Song • "+t.artist,color:t.color,run:()=>{play(t.id);setOpen(false)},add:{on:m&&liked.includes(t.id),toggle:()=>toggleLike(t.id)}})),
  ...artists.filter(a=>a.name.toLowerCase().includes(ql)).slice(0,2).map(a=>({key:"a"+a.id,kind:"result" as const,title:a.name,sub:"Artist",color:a.color,round:true,run:()=>{r.push("/artist/"+a.id);setOpen(false)}})),
  ...albums.filter(a=>(a.name+a.artist).toLowerCase().includes(ql)).slice(0,2).map(a=>({key:"al"+a.id,kind:"result" as const,title:a.name,sub:"Album • "+a.artist,color:a.color,run:()=>{r.push("/album/"+a.id);setOpen(false)},add:{on:m&&saved.includes(a.id),toggle:()=>toggleSave(a.id)}})),
  ...(m?playlists:[]).filter(p=>p.name.toLowerCase().includes(ql)).slice(0,1).map(p=>({key:p.id,kind:"result" as const,title:p.name,sub:"Playlist • You",color:p.color,run:()=>{r.push("/playlist/"+p.id);setOpen(false)}}))
 ]:[];
 const onKey=(e:React.KeyboardEvent)=>{const n=rows.length;
  if(e.key==="ArrowDown"&&n){e.preventDefault();setOpen(true);setActive(a=>(a+1)%n)}
  else if(e.key==="ArrowUp"&&n){e.preventDefault();setActive(a=>(a-1+n)%n)}
  else if(e.key==="Enter"){if(active>=0&&rows[active])rows[active].run();else if(ql)search(q)}
  else if(e.key==="Escape")setOpen(false)};
 const go=(h:string)=>{setMenu(null);r.push(h)};
 const openFriends=()=>{if(window.innerWidth<1024)go("/friend-activity");else usePlayer.getState().set({rightOpen:true,rightView:"friends"})};
 const links:[string,string][]=[["Account","/account"],["Profile","/profile"],["Creator Studio","/studio"],["Upgrade to Premium","/premium"],["Support","/help"],["Download","/download"],["Settings","/settings"]];
 const circ="w-12 h-12 rounded-full bg-[#1f1f1f] hover:bg-[#2a2a2a] hover:scale-[1.04] transition grid place-items-center";
 return <header className="h-16 flex items-center justify-between px-3 gap-4 shrink-0 relative">
  <div className="hidden md:flex items-center gap-2 w-[260px]"><button aria-label="More options" title="More options" onClick={()=>setMenu(menu==="app"?null:"app")} className="p-2 text-white"><MoreHorizontal size={20}/></button>
   <button aria-label="Back" title="Go back" onClick={()=>r.back()} className="p-1 text-muted hover:text-white"><ChevronLeft size={26}/></button><button aria-label="Forward" title="Go forward" onClick={()=>r.forward()} className="p-1 text-muted hover:text-white"><ChevronRight size={26}/></button></div>
  <div className="flex gap-2 flex-1 max-w-[546px]"><button aria-label="Home" title="Home" onClick={()=>r.push("/")} className={circ}><Home size={24} fill="white"/></button>
   <div className="flex-1 relative"><label className="flex items-center gap-3 bg-[#1f1f1f] hover:bg-[#2a2a2a] focus-within:ring-2 ring-white rounded-full pl-3 pr-2 h-12"><Search className="text-muted shrink-0" size={22}/>
    <input value={q} onChange={e=>{setQ(e.target.value);setOpen(true);setActive(-1)}} onKeyDown={onKey} onBlur={()=>setTimeout(()=>setOpen(false),150)} onFocus={()=>setOpen(true)} placeholder="What do you want to play?" className="bg-transparent outline-none flex-1 min-w-0 placeholder:text-muted"/>
    {q&&<button type="button" aria-label="Clear search" title="Clear search" onClick={()=>setQ("")} className="text-muted hover:text-white"><X size={20}/></button>}
    <span className="w-px h-6 bg-white/20"/><button type="button" aria-label="Browse" title="Browse" onClick={()=>r.push("/genres")} className="p-1.5 text-muted hover:text-white"><Archive size={22}/></button></label>
    {open&&ql&&<div className="absolute top-[54px] inset-x-0 bg-[#282828] rounded-lg p-2 z-50 shadow-2xl max-h-[70vh] overflow-y-auto scroll">
     <div className="flex items-center justify-between px-2 pt-1 pb-3 text-sm text-muted"><div className="flex items-center gap-2"><kbd className="w-7 h-7 border border-muted rounded grid place-items-center"><ArrowUp size={16}/></kbd><kbd className="w-7 h-7 border border-muted rounded grid place-items-center"><ArrowDown size={16}/></kbd><span>Navigate</span></div><div className="flex items-center gap-2"><kbd className="border border-muted rounded px-2 py-0.5 text-xs">Enter</kbd><span>Search</span></div></div>
     {rows.map((row,i)=><div key={row.key} role="option" aria-selected={active===i} onMouseDown={e=>{e.preventDefault();row.run()}} onMouseEnter={()=>setActive(i)} className={`flex items-center gap-3 p-2 rounded-md cursor-pointer ${active===i?"bg-[#3e3e3e]":""}`}>
      {row.kind==="query"?<><span className={`w-12 h-12 shrink-0 rounded-full grid place-items-center text-muted ${active===i?"bg-[#1f1f1f]":"bg-[#232323]"}`}><Search size={22}/></span><span className="flex-1 truncate"><b>{q.trim()}</b>{row.suffix&&<span className="text-muted"> {row.suffix}</span>}</span></>
      :<><ImagePlaceholder color={row.color} className="w-12" rounded={row.round?"rounded-full":"rounded-md"}/><span className="flex-1 min-w-0"><span className="block truncate">{row.title}</span><span className="block text-sm text-muted truncate">{row.sub}</span></span>
       {row.add&&<button type="button" aria-label={row.add.on?"Remove from library":"Add to library"} title={row.add.on?"Remove from library":"Add to library"} onMouseDown={e=>{e.preventDefault();e.stopPropagation();row.add!.toggle()}} className={`w-6 h-6 mr-1 rounded-full grid place-items-center shrink-0 ${row.add.on?"bg-accent text-black":"border border-muted text-muted hover:text-white hover:border-white"}`}>{row.add.on?<Check size={14} strokeWidth={3.5}/>:<Plus size={14}/>}</button>}</>}</div>)}</div>}</div></div>
  <div className="hidden md:flex gap-3 items-center w-[260px] justify-end">
   <button aria-label="Notifications" title="What's New" onClick={()=>setMenu(menu==="notif"?null:"notif")} className="p-2 text-muted hover:text-white hover:scale-105"><Bell size={20}/></button>
   <button aria-label="Friend activity" title="Friend Activity" onClick={openFriends} className="p-2 text-muted hover:text-white hover:scale-105"><Users size={20}/></button>
   <button aria-label="Profile" title={m&&user?user:"Log in"} onClick={()=>setMenu(menu==="profile"?null:"profile")} className={circ}>{m&&photo?<img src={photo} alt="" className="w-8 h-8 rounded-full object-cover"/>:<span className="w-8 h-8 rounded-full bg-orange-600 grid place-items-center font-bold text-sm text-black">{m&&user?user[0].toUpperCase():"?"}</span>}</button></div>
  {menu&&<><div className="fixed inset-0 z-40" onClick={()=>setMenu(null)}/>
   <div className={`absolute top-14 z-50 bg-[#282828] rounded-lg shadow-2xl p-1 w-[280px] ${menu==="app"?"left-3":"right-3"}`}>
    {menu==="notif"?<><p className="font-bold p-3">What's New</p>{albums.slice(0,3).map(a=><button key={a.id} onClick={()=>go("/album/"+a.id)} className="w-full flex gap-3 items-center p-2 rounded hover:bg-white/10 text-left"><ImagePlaceholder color={a.color} className="w-10"/><span className="min-w-0"><span className="block text-sm truncate">New release: {a.name}</span><span className="block text-xs text-muted">{a.artist}</span></span></button>)}<button onClick={()=>go("/notifications")} className="w-full text-left p-3 text-sm text-muted hover:text-white">See all</button></>
    :<>{menu==="profile"&&!(m&&user)&&<Link href="/login" onClick={()=>setMenu(null)} className="block p-3 rounded hover:bg-white/10">Log in</Link>}
     {menu==="app"?<AppMenu onClose={()=>setMenu(null)}/>:links.map(([n,h])=><Link key={h} href={h} onClick={()=>setMenu(null)} className="block p-3 rounded hover:bg-white/10">{n}</Link>)}
     {menu==="profile"&&m&&user&&<><div className="h-px bg-white/10 my-1"/><button onClick={()=>{logout();setMenu(null)}} className="w-full text-left p-3 rounded hover:bg-white/10">Log out</button></>}</>}</div></>}</header>}
