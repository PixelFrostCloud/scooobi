"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowDownCircle, AlignJustify, ArrowDown, ArrowUp, List as ListIcon, MoreHorizontal, Music, Pencil, Plus, Search, UserPlus, X } from "lucide-react";
import { tracks } from "@/lib/data";
import { useLibrary, Playlist } from "@/store/library";
import { useUI } from "@/store/ui";
import { useAuth } from "@/store/auth";
import { useMounted } from "@/hooks/useMounted";
import FolderView from "@/components/FolderView";
import PlayAllButton from "@/components/PlayAllButton";
import TrackRow from "@/components/TrackRow";
import TrackListHeader from "@/components/TrackListHeader";
import ConfirmModal from "@/components/ConfirmModal";
import ImagePicker from "@/components/ImagePicker";
import ListToolbar from "@/components/ListToolbar";
import { applyView, SortKey } from "@/lib/sort";
import Modal from "@/components/Modal";
import ImagePlaceholder from "@/components/ImagePlaceholder";
function Details({p,onClose}:{p:Playlist;onClose:()=>void}){
 const {update}=useLibrary();const [name,setName]=useState(p.name);const [desc,setDesc]=useState(p.desc);const [pub,setPub]=useState(p.public);const [img,setImg]=useState<string|undefined>(p.image);
 return <Modal title="Edit details" onClose={onClose}><div className="space-y-3">
  <ImagePicker value={img} onChange={setImg} className="w-32"/>
  <input autoFocus value={name} onChange={e=>setName(e.target.value)} placeholder="Name" className="w-full bg-white/10 rounded px-3 py-2 outline-none focus:ring-1 ring-white"/>
  <textarea value={desc} onChange={e=>setDesc(e.target.value)} rows={3} placeholder="Add an optional description" className="w-full bg-white/10 rounded px-3 py-2 outline-none resize-none"/>
  <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={pub} onChange={e=>setPub(e.target.checked)}/>Public playlist</label></div>
  <div className="flex justify-end mt-6"><button onClick={()=>{update(p.id,{name:name.trim()||p.name,desc,public:pub,image:img});onClose()}} className="bg-white text-black font-bold rounded-full px-8 py-3 hover:scale-105 transition">Save</button></div></Modal>}
export default function PlaylistPage(){
 const {id}=useParams<{id:string}>();const r=useRouter();const m=useMounted();const {user}=useAuth();
 const {playlists,update,remove,addTrack,removeTrack,move}=useLibrary();const p=playlists.find(x=>x.id===id);
 const [finder,setFinder]=useState(true);const [fq,setFq]=useState("");const [details,setDetails]=useState(false);const [menu,setMenu]=useState(false);const [compact,setCompact]=useState(false);const [drag,setDrag]=useState<number|null>(null);const [note,setNote]=useState("");const [del,setDel]=useState(false);const [vq,setVq]=useState("");const [vs,setVs]=useState<SortKey>("custom");
 if(!m) return <p className="p-6 text-muted">Loading…</p>;
 if(!p) return <div className="p-10 text-center"><h1 className="text-2xl font-bold">Playlist not found</h1><button onClick={()=>r.push("/")} className="mt-4 bg-white text-black rounded-full px-6 py-2 font-bold">Go home</button></div>;
 if(p.kind==="Folder") return <FolderView p={p}/>;
 const owner=user??"You";const list=p.tracks.map(t=>tracks.find(x=>x.id===t)!).filter(Boolean);const mins=Math.max(1,Math.round(list.reduce((a,t)=>a+t.duration,0)/60));
 const view=applyView(list,vq,vs);const editable=vs==="custom"&&!vq;
 const found=tracks.filter(t=>!p.tracks.includes(t.id)&&(!fq||(t.title+t.artist+t.album).toLowerCase().includes(fq.toLowerCase()))).slice(0,fq?10:5);
 const share=async()=>{try{await navigator.clipboard.writeText(location.href);setNote("Link copied")}catch{setNote("Copy failed")}setMenu(false);setTimeout(()=>setNote(""),2000)};
 const item="w-full text-left p-3 rounded hover:bg-white/10 text-sm";
 return <div>
  <div className="flex items-end gap-6 px-6 pt-16 pb-6">
   <div className="w-[160px] md:w-[220px] aspect-square shrink-0 rounded bg-[#282828] grid place-items-center shadow-2xl overflow-hidden">{p.image?<img src={p.image} alt="" className="w-full h-full object-cover"/>:<Music className="w-2/5 h-2/5 text-muted"/>}</div>
   <div className="min-w-0"><p className="text-sm font-bold">{p.public?"Public":"Private"} {p.kind==="Mixed Playlist"?"Mixed Playlist":"Playlist"}</p>
    <h1 className="text-5xl md:text-[72px] font-extrabold leading-none my-3 break-words">{p.name}</h1>{p.desc&&<p className="text-sm text-muted mb-2">{p.desc}</p>}
    <div className="flex items-center gap-2 text-sm"><button aria-label="Edit details" title="Edit details" onClick={()=>setDetails(true)} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 grid place-items-center"><Plus size={16}/></button><b>{owner}</b>{list.length>0&&<span className="text-muted">• {list.length} songs, {mins} min</span>}</div></div></div>
  <div className="bg-black/20 px-6 py-6 flex items-center gap-6 relative">
   {list.length>0&&<PlayAllButton firstId={list[0].id}/>}
   <button aria-label="Download" title="Download" onClick={()=>useUI.getState().open("premium")} className="text-muted hover:text-white"><ArrowDownCircle size={30} strokeWidth={1.5}/></button>
   <Link href="/blend" aria-label="Invite collaborators" title="Invite collaborators" className="text-muted hover:text-white"><UserPlus size={30} strokeWidth={1.5}/></Link>
   <button aria-label="More options" title={`More options for ${p.name}`} onClick={()=>setMenu(x=>!x)} className="text-muted hover:text-white"><MoreHorizontal size={30}/></button>
   {note&&<span className="text-sm text-muted">{note}</span>}
   <button onClick={()=>setCompact(c=>!c)} className="ml-auto flex items-center gap-2 text-sm text-muted hover:text-white">{compact?"Compact":"List"}{compact?<AlignJustify size={18}/>:<ListIcon size={18}/>}</button>
   {menu&&<><div className="fixed inset-0 z-40" onClick={()=>setMenu(false)}/><div className="absolute left-24 top-16 z-50 w-[240px] bg-[#282828] rounded-lg p-1 shadow-2xl">
    <button className={item} onClick={()=>{setMenu(false);setDetails(true)}}>Edit details</button>
    <button className={item} onClick={()=>{update(p.id,{public:!p.public});setMenu(false)}}>Make {p.public?"private":"public"}</button>
    <button className={item} onClick={share}>Share</button>
    <button className={item+" text-red-400"} onClick={()=>{setMenu(false);setDel(true)}}>Delete</button></div></>}</div>
  {list.length===0&&<div className="px-6 pt-6 flex gap-3"><button onClick={()=>setFinder(true)} className="flex items-center gap-2 px-4 h-10 rounded-full bg-white/10 hover:bg-white/20 font-bold text-sm"><Plus size={20}/>Add</button>
   <button onClick={()=>setDetails(true)} className="flex items-center gap-2 px-4 h-10 rounded-full bg-white/10 hover:bg-white/20 font-bold text-sm"><Pencil size={18}/>Name &amp; details</button></div>}
  {list.length>1&&<div className="px-6 pt-4"><ListToolbar q={vq} setQ={setVq} sort={vs} setSort={setVs}/></div>}{list.length>0&&view.length===0&&<p className="px-6 pt-4 text-muted text-sm">No songs match your search.</p>}{list.length>0&&<div className="px-3 pt-4"><TrackListHeader/>{view.map((t,i)=><div key={t.id} draggable={editable} onDragStart={()=>setDrag(i)} onDragOver={e=>e.preventDefault()} onDrop={()=>{if(drag!==null)move(p.id,drag,i);setDrag(null)}} className={compact?"[&>div]:py-0.5":""}>
   <TrackRow t={t} i={i} onRemove={()=>removeTrack(p.id,t.id)}>{editable&&<><button aria-label="Move up" title="Move up" onClick={()=>move(p.id,i,i-1)} className="opacity-60 hover:opacity-100"><ArrowUp size={14}/></button><button aria-label="Move down" title="Move down" onClick={()=>move(p.id,i,i+1)} className="opacity-60 hover:opacity-100"><ArrowDown size={14}/></button></>}<button aria-label="Remove from playlist" title="Remove from playlist" onClick={()=>removeTrack(p.id,t.id)} className="hover:text-white"><X size={14}/></button></TrackRow></div>)}</div>}
  {finder?<div className="mx-6 mt-8 pt-8 border-t border-white/10 pb-10"><div className="flex justify-between items-start"><div className="flex-1 min-w-0"><h2 className="text-2xl font-bold">Let&apos;s find something for your playlist</h2>
    <label className="flex items-center gap-3 bg-[#2a2a2a] rounded px-3 h-12 mt-4 max-w-[383px] focus-within:ring-2 ring-white"><Search size={20} className="text-muted"/><input value={fq} onChange={e=>setFq(e.target.value)} placeholder="Search for songs or episodes" className="bg-transparent outline-none flex-1 min-w-0 placeholder:text-muted"/></label></div>
    <button aria-label="Close" title="Close" onClick={()=>setFinder(false)} className="text-muted hover:text-white p-2"><X size={28} strokeWidth={1.5}/></button></div>
   <div className="mt-6">{!fq&&found.length>0&&<p className="text-sm text-muted mb-2">Recommended</p>}{found.length===0&&<p className="text-muted text-sm">{fq?`No results for "${fq}"`:"You've added every available song."}</p>}
    {found.map(t=><div key={t.id} className="flex items-center gap-3 p-2 rounded hover:bg-white/10"><ImagePlaceholder color={t.color} className="w-10"/><div className="flex-1 min-w-0"><p className="truncate">{t.title}</p><p className="text-sm text-muted truncate">{t.artist}</p></div><span className="hidden md:block text-sm text-muted w-40 truncate">{t.album}</span>
     <button onClick={()=>addTrack(p.id,t.id)} className="text-sm font-bold border border-white/40 hover:border-white hover:scale-105 rounded-full px-4 py-1 transition">Add</button></div>)}</div></div>:null}
  {del&&<ConfirmModal title="Delete from Your Library?" body={`This will delete ${p.name} from Your Library.`} confirm="Delete" onConfirm={()=>{remove(p.id);r.push("/")}} onClose={()=>setDel(false)}/>}{details&&<Details p={p} onClose={()=>setDetails(false)}/>}</div>}
