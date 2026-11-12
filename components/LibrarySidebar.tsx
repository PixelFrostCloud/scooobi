"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Plus, X, Maximize2, Minimize2, Search, List, Heart, Library, Folder, ChevronDown, ChevronUp, Check, LayoutGrid, AlignJustify } from "lucide-react";
import { libraryItems, slug } from "@/lib/data";
import { usePlayer } from "@/store/player";
import { useLibrary, Playlist } from "@/store/library";
import { useAuth } from "@/store/auth";
import { useMounted } from "@/hooks/useMounted";
import { useCreateItem } from "@/hooks/useCreateItem";
import ImagePlaceholder from "./ImagePlaceholder";
import CreatePlaylistMenu from "./CreatePlaylistMenu";
import LibraryItemMenu, { CtxItem } from "./LibraryItemMenu";
import RenameModal from "./RenameModal";
import ConfirmModal from "./ConfirmModal";
const SORTS=["Recents","Recently Added","Alphabetical","Creator"] as const;type Sort=typeof SORTS[number];type View="Compact"|"List"|"Grid";
const VIEWS:[View,typeof List][]=[["Compact",AlignJustify],["List",List],["Grid",LayoutGrid]];
type It={id:string;name:string;kind:string;sub:string;color:string;added:number;image?:string};
const href=(i:It)=>i.id==="liked"?"/liked-songs":i.id.startsWith("pl")?"/playlist/"+i.id:i.kind==="Artist"?"/artist/"+slug(i.name):i.kind==="Album"?"/album/"+slug(i.name):"/";
export default function LibrarySidebar(){
 const {libCollapsed,libExpanded,libWidth,set}=usePlayer();const router=useRouter();const path=usePathname();const lib=useLibrary();const {user}=useAuth();const m=useMounted();const create=useCreateItem();
 const [filter,setFilter]=useState<string|null>(null);const [q,setQ]=useState("");const [sort,setSort]=useState<Sort>("Recents");const [view,setView]=useState<View>("List");const [sortOpen,setSortOpen]=useState(false);const [menu,setMenu]=useState(false);const [sr,setSr]=useState(false);const [open,setOpen]=useState<string[]>([]);
 const [ctx,setCtx]=useState<{x:number;y:number;it:CtxItem}|null>(null);const [renaming,setRenaming]=useState<Playlist|null>(null);const [del,setDel]=useState<Playlist|null>(null);
 useEffect(()=>{setView(libExpanded?"Grid":"List")},[libExpanded]);
 const owner=m&&user?user:"You";
 const inFolders=new Set(lib.playlists.filter(p=>p.kind==="Folder").flatMap(p=>p.tracks));
 const mine:It[]=m?lib.playlists.filter(p=>!inFolders.has(p.id)).map((p,i)=>({id:p.id,name:p.name,kind:p.kind==="Folder"?"Folder":"Playlist",sub:p.kind==="Folder"?`${p.tracks.length} playlists`:`Playlist • ${owner}`,color:p.color,image:p.image,added:1000-i})):[];
 const base:It[]=libraryItems.map(i=>({...i,sub:i.sub.replace("• You","• "+owner)}));
 const owner2=(i:It)=>i.sub.split("• ").pop()!;
 const cmp=(a:It,b:It)=>sort==="Alphabetical"?a.name.localeCompare(b.name):sort==="Creator"?owner2(a).localeCompare(owner2(b))||a.name.localeCompare(b.name):b.added-a.added;
 const items=[...mine,...base].filter(i=>(!filter||i.kind===filter.slice(0,-1)||(filter==="Playlists"&&i.kind==="Folder"))&&i.name.toLowerCase().includes(q.toLowerCase())).sort(cmp);
 const cover=(i:It)=>i.id==="liked"?<div className="w-12 h-12 shrink-0 rounded-md grid place-items-center bg-gradient-to-br from-indigo-600 to-indigo-300"><Heart size={18} fill="white"/></div>
  :i.kind==="Folder"?<div className="w-12 h-12 shrink-0 rounded-md grid place-items-center bg-[#282828] text-muted"><Folder size={22}/></div>
  :<ImagePlaceholder color={i.color} src={i.image} className="w-12" rounded={i.kind==="Artist"?"rounded-full":"rounded-md"}/>;
 const ctxOf=(i:It)=>(e:React.MouseEvent)=>{e.preventDefault();setCtx({x:e.clientX,y:e.clientY,it:i})};
 const row=(i:It,child=false):React.ReactNode=>{const isF=i.kind==="Folder";const on=path===href(i);const isOpen=open.includes(i.id);
  const kids=isF?(lib.playlists.find(x=>x.id===i.id)?.tracks??[]).map(id=>lib.playlists.find(x=>x.id===id)).filter(Boolean):[];
  return <div key={i.id}><div role="button" tabIndex={0} onContextMenu={ctxOf(i)} onClick={()=>router.push(href(i))} onKeyDown={e=>e.key==="Enter"&&router.push(href(i))} className={`w-full flex gap-3 items-center ${view==="Compact"?"p-1.5":"p-2"} rounded-md text-left cursor-pointer ${on?"bg-[#2a2a2a]":"hover:bg-hover"} ${child?"pl-8":""}`}>
   {view!=="Compact"&&cover(i)}<span className="min-w-0 flex-1">{view==="Compact"?<span className="block truncate text-sm">{i.name} <span className="text-muted">• {i.sub}</span></span>:<><span className="block truncate">{i.name}</span><span className="block text-sm text-muted truncate">{i.sub}</span></>}</span>
   {isF&&<button aria-label={isOpen?"Collapse folder":"Expand folder"} title={isOpen?"Collapse folder":"Expand folder"} onClick={e=>{e.stopPropagation();setOpen(o=>isOpen?o.filter(x=>x!==i.id):[...o,i.id])}} className="p-2 text-muted hover:text-white">{isOpen?<ChevronUp size={18} fill="currentColor"/>:<ChevronDown size={18} fill="currentColor"/>}</button>}</div>
   {isF&&isOpen&&kids.map(k=>row({id:k!.id,name:k!.name,kind:"Playlist",sub:`Playlist • ${owner}`,color:k!.color,image:k!.image,added:0},true))}</div>};
 const tile=(i:It,big=false)=><button key={i.id} onClick={()=>router.push(href(i))} onContextMenu={ctxOf(i)} className={`text-left rounded hover:bg-hover ${big?"p-3 rounded-lg":"p-1"}`}><div className="aspect-square [&>*]:w-full [&>*]:h-full">{cover(i)}</div>
  {big?<><p className="font-bold truncate mt-3">{i.name}</p><p className="text-sm text-muted truncate">{i.sub}</p></>:<span className="block text-xs truncate mt-1">{i.name}</span>}</button>;
 const chips=<div className="flex gap-2">{["Playlists","Albums","Artists"].map(f=><button key={f} onClick={()=>setFilter(filter===f?null:f)} className={`px-3 py-1.5 rounded-full text-sm ${filter===f?"bg-white text-black":"bg-white/10 hover:bg-white/20"}`}>{f}</button>)}</div>;
 const sortMenu=<div className="relative"><button onClick={()=>setSortOpen(o=>!o)} aria-haspopup="menu" aria-expanded={sortOpen} title="Sort and view" className="flex gap-2 items-center text-sm text-muted hover:text-white">{sort}{view==="Grid"?<LayoutGrid size={16}/>:view==="Compact"?<AlignJustify size={16}/>:<List size={16}/>}</button>
  {sortOpen&&<><div className="fixed inset-0 z-40" onClick={()=>setSortOpen(false)}/><div role="menu" className="absolute right-0 top-8 z-50 w-[210px] bg-[#282828] rounded-md p-1 shadow-2xl text-white">
   <p className="px-3 pt-2 pb-1 text-xs text-muted">Sort by</p>{SORTS.map(o=><button key={o} role="menuitem" onClick={()=>{setSort(o);setSortOpen(false)}} className={`w-full flex justify-between items-center px-3 py-2 rounded text-sm hover:bg-white/10 ${sort===o?"text-accent":""}`}>{o}{sort===o&&<Check size={14}/>}</button>)}
   <div className="h-px bg-white/10 my-1"/><p className="px-3 pt-1 pb-1 text-xs text-muted">View as</p>{VIEWS.map(([v,I])=><button key={v} role="menuitem" onClick={()=>{setView(v);setSortOpen(false)}} className={`w-full flex justify-between items-center px-3 py-2 rounded text-sm hover:bg-white/10 ${view===v?"text-accent":""}`}><span className="flex items-center gap-2"><I size={14}/>{v}</span>{view===v&&<Check size={14}/>}</button>)}</div></>}</div>;
 const modals=<>{ctx&&<LibraryItemMenu it={ctx.it} url={href({...ctx.it,sub:"",color:"",added:0})} x={ctx.x} y={ctx.y} onClose={()=>setCtx(null)} onRename={setRenaming} onDelete={setDel}/>}{renaming&&<RenameModal p={renaming} onClose={()=>setRenaming(null)}/>}{del&&<ConfirmModal title="Delete from Your Library?" body={`This will delete ${del.name} from Your Library. You can recover it from Account.`} confirm="Delete" onConfirm={()=>lib.remove(del.id)} onClose={()=>setDel(null)}/>}</>;
 const empty=items.length===0&&<p className="p-4 text-muted text-sm">No matches in your library.</p>;
 if(libCollapsed) return <aside className="w-[72px] bg-panel rounded-lg p-2 flex flex-col items-center gap-3 shrink-0">
  <button onClick={()=>set({libCollapsed:false})} title="Expand Your Library" aria-label="Expand Your Library" className="p-3 text-muted hover:text-white"><Library/></button>
  <button aria-label="Create playlist" title="Create playlist" onClick={()=>create("Playlist")} className="w-10 h-10 rounded-full bg-white/10 grid place-items-center"><Plus size={18}/></button>
  <div className="scroll overflow-y-auto flex flex-col gap-3">{items.map(i=><button key={i.id} aria-label={i.name} title={i.name} onClick={()=>router.push(href(i))} onContextMenu={ctxOf(i)}>{cover(i)}</button>)}</div>{modals}</aside>;
 if(libExpanded) return <aside className="w-full flex-1 bg-panel rounded-lg flex flex-col min-h-0 min-w-0">
  <div className="flex items-center justify-between px-5 pt-4 pb-2"><h2 className="font-bold text-base">Your Library</h2>
   <div className="flex items-center gap-3 relative"><button aria-label="Create" title="Create a playlist, blend or folder" onClick={()=>setMenu(x=>!x)} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 rounded-full px-4 h-10 font-bold text-sm">{menu?<X size={18}/>:<Plus size={18}/>}Create</button>
    <button aria-label="Collapse Your Library" title="Collapse Your Library" onClick={()=>set({libExpanded:false})} className="w-9 h-9 rounded-full hover:bg-hover grid place-items-center text-muted hover:text-white"><Minimize2 size={16}/></button>
    {menu&&<><div className="fixed inset-0 z-40" onClick={()=>setMenu(false)}/><CreatePlaylistMenu align="right" onPick={t=>{setMenu(false);create(t)}}/></>}</div></div>
  <div className="flex items-center justify-between px-5 py-3">{chips}<div className="flex items-center gap-5"><label className="flex items-center gap-2 bg-white/10 rounded px-3 h-10 focus-within:ring-2 ring-white"><Search size={18} className="text-muted"/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search in Your Library" aria-label="Search in Your Library" className="bg-transparent outline-none text-sm w-44 placeholder:text-muted"/></label>{sortMenu}</div></div>
  <div className="scroll overflow-y-auto flex-1 px-3 pb-4">{empty}{view==="Grid"?<div className="grid gap-2" style={{gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))"}}>{items.map(i=>tile(i,true))}</div>:items.map(i=>row(i))}</div>{modals}</aside>;
 return <aside className="bg-panel rounded-lg flex flex-col shrink-0 min-h-0" style={{width:libWidth}}>
  <div className="flex items-center justify-between p-4 pb-2 relative"><button onClick={()=>set({libCollapsed:true})} title="Collapse Your Library" className="font-bold text-white text-base hover:underline">Your Library</button>
   <div className="flex gap-2 relative"><button aria-label="Create" title="Create a playlist, blend or folder" onClick={()=>setMenu(x=>!x)} className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 grid place-items-center">{menu?<X size={18}/>:<Plus size={18}/>}</button>
    <button aria-label="Expand Your Library" title="Expand Your Library" onClick={()=>set({libExpanded:true})} className="w-9 h-9 rounded-full hover:bg-hover grid place-items-center text-muted hover:text-white"><Maximize2 size={16}/></button>
    {menu&&<><div className="fixed inset-0 z-40" onClick={()=>setMenu(false)}/><CreatePlaylistMenu onPick={t=>{setMenu(false);create(t)}}/></>}</div></div>
  <div className="px-4 py-2">{chips}</div>
  <div className="flex items-center justify-between px-4 py-2 text-muted">
   {sr?<input autoFocus value={q} onChange={e=>setQ(e.target.value)} onBlur={()=>!q&&setSr(false)} placeholder="Search in Your Library" className="bg-white/10 rounded px-2 py-1 text-sm text-white outline-none"/>:<button onClick={()=>setSr(true)} aria-label="Search in Your Library" title="Search in Your Library"><Search size={16}/></button>}{sortMenu}</div>
  <div className="scroll overflow-y-auto flex-1 px-2 pb-2">{empty}{view==="Grid"?<div className="grid grid-cols-3 gap-1 p-1">{items.map(i=>tile(i))}</div>:items.map(i=>row(i))}</div>{modals}</aside>}
