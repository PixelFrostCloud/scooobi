"use client";
import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useLibrary, Playlist } from "@/store/library";
import { useUI } from "@/store/ui";
import { useCreateItem } from "@/hooks/useCreateItem";
import { slug } from "@/lib/data";
export type CtxItem={id:string;name:string;kind:string};
export default function LibraryItemMenu({it,url,x,y,onClose,onRename,onDelete}:{it:CtxItem;url:string;x:number;y:number;onClose:()=>void;onRename:(p:Playlist)=>void;onDelete:(p:Playlist)=>void}){
 const lib=useLibrary();const ui=useUI();const create=useCreateItem();const [sub,setSub]=useState(false);
 const mine=lib.playlists.find(p=>p.id===it.id);const folders=lib.playlists.filter(p=>p.kind==="Folder"&&p.id!==it.id);const key=slug(it.name);
 const W=typeof window!=="undefined"?window.innerWidth:1200,H=typeof window!=="undefined"?window.innerHeight:800;
 const left=Math.max(8,Math.min(x,W-260)),top=Math.max(8,Math.min(y,H-360));const cls="w-full flex items-center justify-between text-left px-3 py-2.5 rounded text-sm hover:bg-white/10";const run=(f:()=>void)=>()=>{f();onClose()};
 return <><div className="fixed inset-0 z-[110]" onClick={onClose} onContextMenu={e=>{e.preventDefault();onClose()}}/>
  <div role="menu" className="fixed z-[111] w-[248px] bg-[#282828] rounded-md p-1 shadow-2xl" style={{left,top}}>
   {mine&&<><button role="menuitem" className={cls} onClick={run(()=>onRename(mine))}>Rename</button>
    {mine.kind!=="Folder"&&<><button role="menuitem" className={cls} onClick={run(()=>lib.update(mine.id,{public:!mine.public}))}>{mine.public?"Make private":"Make public"}</button>
     <button role="menuitem" className={cls} onClick={()=>setSub(s=>!s)}>Move to folder{sub?<ChevronDown size={16}/>:<ChevronRight size={16}/>}</button>
     {sub&&<div className="pl-3 max-h-40 overflow-y-auto scroll"><button role="menuitem" className={cls} onClick={run(()=>lib.setFolder(mine.id,null))}>Top level</button>{folders.length===0&&<p className="px-3 py-2 text-xs text-muted">No folders yet.</p>}{folders.map(f=><button key={f.id} role="menuitem" className={cls} onClick={run(()=>lib.setFolder(mine.id,f.id))}>{f.name}</button>)}</div>}
     <button role="menuitem" className={cls} onClick={run(()=>ui.share(location.origin+url))}>Share</button></>}
    <button role="menuitem" className={cls+" text-red-400"} onClick={run(()=>onDelete(mine))}>Delete</button></>}
   {!mine&&it.kind==="Artist"&&<button role="menuitem" className={cls} onClick={run(()=>lib.toggleFollow(key))}>{lib.followed.includes(key)?"Unfollow":"Follow"}</button>}
   {!mine&&it.kind==="Album"&&<button role="menuitem" className={cls} onClick={run(()=>lib.toggleSave(key))}>{lib.saved.includes(key)?"Remove from library":"Save to library"}</button>}
   {!mine&&<button role="menuitem" className={cls} onClick={run(()=>ui.share(location.origin+url))}>Share</button>}
   <div className="h-px bg-white/10 my-1"/><button role="menuitem" className={cls} onClick={run(()=>create("Playlist"))}>Create playlist</button><button role="menuitem" className={cls} onClick={run(()=>create("Folder"))}>Create folder</button></div></>}
