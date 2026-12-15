"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Home, Search, Bell, Users, Archive, X, MoreHorizontal, ArrowUp, ArrowDown, Plus, Check, UserRound } from "lucide-react";
import { tracks } from "@/lib/data";
import { usePlayer } from "@/store/player";
import { useAuth } from "@/store/auth";
import AppMenu from "./AppMenu";
import { useUI } from "@/store/ui";
import { useLibrary } from "@/store/library";
import { getMediaUrl, recordListenerSearch, searchListenerCatalog, type ListenerCatalogSearchResponse } from "@/lib/api";
import { useSettings } from "@/store/settings";
import { useMounted } from "@/hooks/useMounted";
import { useListenerNotifications } from "@/hooks/useListenerNotifications";
import ImagePlaceholder from "./ImagePlaceholder";
import BrandLogo from "@/components/BrandLogo";
import { syncListenerCatalog } from "@/lib/catalog";
import { usePlan } from "@/store/plan";
import { isSubscriptionActive } from "@/lib/entitlements";
export default function TopNavigation(){
 const r=useRouter();const [q,setQ]=useState("");const [open,setOpen]=useState(false);const [menu,setMenu]=useState<null|"notif"|"profile"|"app">(null);
 const {play,liked,toggleLike}=usePlayer();const {saved,toggleSave}=useLibrary();const [active,setActive]=useState(-1);const [searchResults,setSearchResults]=useState<ListenerCatalogSearchResponse|null>(null);const notify=useUI(state=>state.notify);const {user,photo,logout}=useAuth();const m=useMounted();const ql=q.trim().toLowerCase();
 const plan=usePlan(state=>state.plan);const expiresAt=usePlan(state=>state.expiresAt);const premiumActive=isSubscriptionActive(plan,expiresAt);
 const creatorActive=usePlan(state=>state.creatorActive);
 const listenerNotifications=useListenerNotifications(m&&!!user);
 const unreadNotifications=listenerNotifications.notifications.filter(notification=>!notification.readAt);
 useEffect(()=>{if(!open||ql.length<2){setSearchResults(null);return}let current=true;setSearchResults(null);const timer=window.setTimeout(()=>{void searchListenerCatalog(q.trim()).then(result=>{if(current)setSearchResults(result)}).catch(error=>{if(current)notify(error instanceof Error?error.message:"Search could not reach the catalog.")})},250);return()=>{current=false;window.clearTimeout(timer)}},[open,ql,notify]);
 const saveSearch=(input:{query:string;kind:"query"|"song"|"artist";targetId?:string})=>{if(!user||useSettings.getState().privateSession)return;void recordListenerSearch(input).then(result=>{if(result.recorded)void useLibrary.getState().refreshActivityRemote().catch(error=>notify(error instanceof Error?error.message:"Could not refresh recent searches."))}).catch(error=>notify(error instanceof Error?error.message:"Could not save this recent search."))};
 const search=(t:string)=>{const query=t.trim();if(query)saveSearch({query,kind:"query"});r.push("/search?q="+encodeURIComponent(query));setOpen(false)};
 type Row={key:string;kind:"query"|"result";suffix?:string;title?:string;sub?:string;color?:string;image?:string|null;round?:boolean;run:()=>void;add?:{on:boolean;toggle:()=>void}};
 const playCatalogSong=(id:string)=>{const start=()=>{if(tracks.some(track=>track.id===id))play(id);else notify("This song is no longer available in the catalog.")};if(tracks.some(track=>track.id===id)){start();return}void syncListenerCatalog().then(start).catch(error=>notify(error instanceof Error?error.message:"Could not load this song from the catalog."))};
 const rows:Row[]=ql?[
  ...["songs","best songs",""].map((x,i)=>({key:"q"+i,kind:"query" as const,suffix:x,run:()=>search(q.trim()+(x?" "+x:""))})),
  ...(searchResults?.songs??[]).slice(0,3).map(song=>({key:song.id,kind:"result" as const,title:song.title,sub:"Song • "+song.artist,image:song.imageId?getMediaUrl(song.imageId):null,color:"#5b4b8a",run:()=>{saveSearch({query:song.title,kind:"song",targetId:song.id.slice(2)});playCatalogSong(song.id);setOpen(false)},add:{on:m&&liked.includes(song.id),toggle:()=>toggleLike(song.id)}})),
  ...(searchResults?.artists??[]).slice(0,2).map(artist=>({key:"a"+artist.id,kind:"result" as const,title:artist.name,sub:"Artist",image:artist.imageId?getMediaUrl(artist.imageId):null,color:"#2f6f7e",round:true,run:()=>{saveSearch({query:artist.name,kind:"artist",targetId:String(artist.id)});r.push("/artist/"+artist.routeId);setOpen(false)}})),
  ...(searchResults?.albums??[]).slice(0,2).map(album=>({key:"al"+album.id,kind:"result" as const,title:album.name,sub:"Album • "+album.artist,image:album.imageId?getMediaUrl(album.imageId):null,color:"#a0522d",run:()=>{r.push("/album/"+album.routeId);setOpen(false)},add:{on:m&&saved.includes(album.routeId),toggle:()=>toggleSave(album.routeId)}})),
  ...(searchResults?.playlists??[]).slice(0,1).map(playlist=>({key:playlist.id,kind:"result" as const,title:playlist.name,sub:"Playlist • "+playlist.ownerName,color:playlist.color,run:()=>{r.push("/playlist/"+playlist.id);setOpen(false)}}))
 ]:[];
 const onKey=(e:React.KeyboardEvent)=>{const n=rows.length;
  if(e.key==="ArrowDown"&&n){e.preventDefault();setOpen(true);setActive(a=>(a+1)%n)}
  else if(e.key==="ArrowUp"&&n){e.preventDefault();setActive(a=>(a-1+n)%n)}
  else if(e.key==="Enter"){if(active>=0&&rows[active])rows[active].run();else if(ql)search(q)}
  else if(e.key==="Escape")setOpen(false)};
 const go=(h:string)=>{setMenu(null);r.push(h)};
 const openFriends=()=>{if(window.innerWidth<1024)go("/friend-activity");else usePlayer.getState().set({rightOpen:true,rightView:"friends"})};
 const premiumLink:[string,string]|null=creatorActive?null:[premiumActive?"Premium":"Upgrade to Premium",premiumActive?"/account":"/premium"];
 const links:[string,string][]=[["Account","/account"],["Profile","/profile"],["Creator Studio","/studio"],...(premiumLink?[premiumLink]:[]),["Support","/help"],["Settings","/settings"]];
 const circ="w-12 h-12 rounded-full bg-[#1f1f1f] hover:bg-[#2a2a2a] hover:scale-[1.04] transition grid place-items-center";
 return <header className="h-16 flex items-center justify-between px-2 sm:px-3 gap-2 sm:gap-4 shrink-0 relative min-w-0">
  <div className="flex items-center gap-2 shrink-0 xl:w-[260px]"><Link href="/" aria-label="Scooobi home" className="xl:hidden flex items-center gap-1.5 shrink-0"><BrandLogo className="w-9 h-9"/><img src="/logo%20icon%205.png" alt="" aria-hidden="true" className="h-5 w-auto object-contain"/></Link><div className="hidden xl:flex items-center gap-2"><Link href="/" aria-label="Scooobi home" className="flex items-center gap-2 shrink-0"><BrandLogo className="w-8 h-8"/><img src="/logo%20icon%205.png" alt="" aria-hidden="true" className="h-5 w-auto object-contain"/></Link><button aria-label="More options" title="More options" onClick={()=>setMenu(menu==="app"?null:"app")} className="p-2 text-white"><MoreHorizontal size={20}/></button></div></div>
  <div className="hidden xl:flex gap-1 sm:gap-2 flex-1 min-w-0 max-w-[546px]"><button aria-label="Home" title="Home" onClick={()=>r.push("/")} className={`${circ} hidden xl:grid`}><Home size={24} fill="white"/></button>
   <div className="flex-1 min-w-0 relative"><label className="flex items-center gap-2 sm:gap-3 bg-[#1f1f1f] hover:bg-[#2a2a2a] focus-within:ring-2 ring-white rounded-full pl-2 sm:pl-3 pr-1 sm:pr-2 h-10 sm:h-12"><Search className="text-muted shrink-0" size={18}/>
    <input value={q} onChange={e=>{setQ(e.target.value);setOpen(true);setActive(-1)}} onKeyDown={onKey} onBlur={()=>setTimeout(()=>setOpen(false),150)} onFocus={()=>setOpen(true)} placeholder="What do you want to play?" className="bg-transparent outline-none flex-1 min-w-0 text-sm sm:text-base placeholder:text-muted"/>
    {q&&<button type="button" aria-label="Clear search" title="Clear search" onClick={()=>setQ("")} className="text-muted hover:text-white"><X size={20}/></button>}
    <span className="hidden xl:block w-px h-6 bg-white/20"/><button type="button" aria-label="Browse" title="Browse" onClick={()=>r.push("/genres")} className="hidden xl:block p-1.5 text-muted hover:text-white"><Archive size={22}/></button></label>
    {open&&ql&&<div className="absolute top-[54px] inset-x-0 bg-[#282828] rounded-lg p-2 z-50 shadow-2xl max-h-[70vh] overflow-y-auto scroll">
     <div className="flex items-center justify-between px-2 pt-1 pb-3 text-sm text-muted"><div className="flex items-center gap-2"><kbd className="w-7 h-7 border border-muted rounded grid place-items-center"><ArrowUp size={16}/></kbd><kbd className="w-7 h-7 border border-muted rounded grid place-items-center"><ArrowDown size={16}/></kbd><span>Navigate</span></div><div className="flex items-center gap-2"><kbd className="border border-muted rounded px-2 py-0.5 text-xs">Enter</kbd><span>Search</span></div></div>
     {rows.map((row,i)=><div key={row.key} role="option" aria-selected={active===i} onMouseDown={e=>{e.preventDefault();row.run()}} onMouseEnter={()=>setActive(i)} className={`flex items-center gap-3 p-2 rounded-md cursor-pointer ${active===i?"bg-[#3e3e3e]":""}`}>
      {row.kind==="query"?<><span className={`w-12 h-12 shrink-0 rounded-full grid place-items-center text-muted ${active===i?"bg-[#1f1f1f]":"bg-[#232323]"}`}><Search size={22}/></span><span className="flex-1 truncate"><b>{q.trim()}</b>{row.suffix&&<span className="text-muted"> {row.suffix}</span>}</span></>
      :<><ImagePlaceholder src={row.image??undefined} color={row.color} className="w-12" rounded={row.round?"rounded-full":"rounded-md"}/><span className="flex-1 min-w-0"><span className="block truncate">{row.title}</span><span className="block text-sm text-muted truncate">{row.sub}</span></span>
       {row.add&&<button type="button" aria-label={row.add.on?"Remove from library":"Add to library"} title={row.add.on?"Remove from library":"Add to library"} onMouseDown={e=>{e.preventDefault();e.stopPropagation();row.add!.toggle()}} className={`w-6 h-6 mr-1 rounded-full grid place-items-center shrink-0 ${row.add.on?"bg-accent text-black":"border border-muted text-muted hover:text-white hover:border-white"}`}>{row.add.on?<Check size={14} strokeWidth={3.5}/>:<Plus size={14}/>}</button>}</>}</div>)}</div>}</div></div>
  <div className="flex items-center gap-1 xl:hidden">
   <button aria-label="Notifications" title="What's New" onClick={()=>{if(user&&menu!=="notif")void listenerNotifications.refresh();setMenu(menu==="notif"?null:"notif")}} className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted hover:bg-white/10 hover:text-white"><Bell size={20}/>{listenerNotifications.unreadCount>0&&<span className="absolute right-1 top-1 min-w-4 h-4 rounded-full bg-accent px-1 text-[10px] font-bold text-black grid place-items-center">{listenerNotifications.unreadCount>99?"99+":listenerNotifications.unreadCount}</span>}</button>
   <button aria-label="Profile" title={user??"Profile"} onClick={()=>setMenu(menu==="profile"?null:"profile")} className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-[#1f1f1f] text-muted hover:bg-[#2a2a2a] hover:text-white">
    {m&&user?(photo?<img src={photo} alt="" className="h-full w-full object-cover"/>:<span className="grid h-full w-full place-items-center bg-[#087a45] text-sm font-bold text-white">{user[0].toUpperCase()}</span>):<UserRound size={20}/>}
   </button>
  </div>
  {m&&user?<div className="hidden xl:flex gap-3 items-center w-[260px] justify-end">
   <button aria-label="Notifications" title="What's New" onClick={()=>{if(menu!=="notif")void listenerNotifications.refresh();setMenu(menu==="notif"?null:"notif")}} className="relative p-2 text-muted hover:text-white hover:scale-105"><Bell size={20}/>{listenerNotifications.unreadCount>0&&<span className="absolute top-0 right-0 min-w-4 h-4 px-1 rounded-full bg-accent text-black text-[10px] font-bold grid place-items-center">{listenerNotifications.unreadCount>99?"99+":listenerNotifications.unreadCount}</span>}</button>
   <button aria-label="Friend activity" title="Friend Activity" onClick={openFriends} className="p-2 text-muted hover:text-white hover:scale-105"><Users size={20}/></button>
   <button aria-label="Profile" title={user} onClick={()=>setMenu(menu==="profile"?null:"profile")} className={circ}>{photo?<img src={photo} alt="" className="w-8 h-8 rounded-full object-cover"/>:<span className="w-8 h-8 rounded-full bg-[#087a45] grid place-items-center font-bold text-sm text-white">{user[0].toUpperCase()}</span>}</button></div>
   :<div className="hidden xl:flex gap-1 sm:gap-2 items-center justify-end shrink-0"><Link href="/login" className="h-9 sm:h-10 px-2 sm:px-4 inline-flex items-center justify-center rounded-full text-xs sm:text-sm font-bold text-white hover:text-accent transition whitespace-nowrap">Log in</Link><Link href="/signup" className="h-9 sm:h-10 px-3 sm:px-5 inline-flex items-center justify-center rounded-full bg-white text-black text-xs sm:text-sm font-bold hover:scale-[1.03] transition whitespace-nowrap">Sign up</Link></div>}
  {menu&&<><div className="fixed inset-0 z-40" onClick={()=>setMenu(null)}/>
   <div className={`absolute top-14 z-50 bg-[#282828] rounded-lg shadow-2xl p-1 w-[280px] ${menu==="app"?"left-3":"right-3"}`}>
    {menu==="notif"?!user?<div className="p-3"><p className="font-bold">What&apos;s New</p><p className="mt-2 text-sm text-muted">Log in to see your notifications.</p><Link href="/login" onClick={()=>setMenu(null)} className="mt-3 inline-block text-sm font-bold underline">Log in</Link></div>:<><div className="flex items-center justify-between p-3"><p className="font-bold">What&apos;s New</p>{listenerNotifications.unreadCount>0&&<button onClick={()=>void listenerNotifications.markAllRead()} className="text-xs text-muted hover:text-white">Mark all read</button>}</div>
     {listenerNotifications.error&&<p role="alert" className="px-3 pb-2 text-xs text-red-300">{listenerNotifications.error}</p>}
     {listenerNotifications.loading?<p className="p-3 text-sm text-muted">Loading notifications…</p>:unreadNotifications.length?unreadNotifications.slice(0,4).map(notification=><div key={notification.id} className="flex items-center gap-2 p-2 rounded bg-white/[0.04] hover:bg-white/10">
      <button onClick={()=>{if(!notification.readAt)void listenerNotifications.markRead(notification.id,true);go(notification.targetUrl)}} className="min-w-0 flex flex-1 gap-3 items-center text-left">
       <ImagePlaceholder src={notification.imageId?getMediaUrl(notification.imageId):undefined} color="#3a3a3a" className="w-10"/>
       <span className="min-w-0"><span className="block text-sm truncate">{notification.title}</span><span className="block text-xs text-muted truncate">{notification.body}</span></span>
      </button>
      <button aria-label="Remove notification" title="Remove notification" onClick={()=>void listenerNotifications.dismiss(notification.id)} className="p-1 text-muted hover:text-white"><X size={15}/></button>
     </div>):<p className="p-3 text-sm text-muted">No new releases yet. Follow artists to see their updates here.</p>}
     <button onClick={()=>go("/notifications")} className="w-full text-left p-3 text-sm text-muted hover:text-white">See all notifications</button></>
    :menu==="app"?<AppMenu onClose={()=>setMenu(null)}/>:menu==="profile"&&user?<>{links.map(([n,h])=><Link key={h} href={h} onClick={()=>setMenu(null)} className="block p-3 rounded hover:bg-white/10">{n}</Link>)}<div className="h-px bg-white/10 my-1"/><button onClick={()=>{logout();setMenu(null)}} className="w-full text-left p-3 rounded hover:bg-white/10">Log out</button></>:<><Link href="/login" onClick={()=>setMenu(null)} className="block p-3 rounded hover:bg-white/10">Log in</Link><Link href="/signup" onClick={()=>setMenu(null)} className="block p-3 rounded hover:bg-white/10">Sign up</Link></>}</div></>}</header>}
