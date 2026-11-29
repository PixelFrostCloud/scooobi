"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowDownCircle, AlignJustify, ArrowDown, ArrowUp, List as ListIcon, MoreHorizontal, Pencil, Plus, Search, Shuffle, UserPlus, X } from "lucide-react";
import { tracks, type Track } from "@/lib/data";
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
import PlaylistArtwork from "@/components/PlaylistArtwork";
import { getListenerPlaylist, updateListenerPlaylist, uploadListenerPlaylistCover } from "@/lib/api";
import { useCatalog } from "@/store/catalog";
import { usePlayer } from "@/store/player";
import { useViewportMenuPosition } from "@/hooks/useViewportMenuPosition";
function Details({p,onClose}:{p:Playlist;onClose:()=>void}){
 const {update,importRemote}=useLibrary();const [name,setName]=useState(p.name);const [desc,setDesc]=useState(p.desc);const [pub,setPub]=useState(p.public);const [img,setImg]=useState<string|undefined>(p.image);const [coverFile,setCoverFile]=useState<File>();const [coverChanged,setCoverChanged]=useState(false);const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 const save=async()=>{
  if(pub&&!coverFile&&!img){setError("Add a cover photo before submitting a public playlist.");return}
  setBusy(true);setError("");
  try{
   if(/^[0-9a-f-]{36}$/i.test(p.id)){
    let visibility=p.visibility;
    if(!pub&&(visibility==="public"||visibility==="pending")){const result=await updateListenerPlaylist(p.id,{public:false});importRemote([result.playlist]);visibility=result.playlist.visibility}
    if(coverChanged){const result=await uploadListenerPlaylistCover(p.id,coverFile);importRemote([result.playlist])}
    const payload:Record<string,unknown>={};
    if(name.trim()&&name.trim()!==p.name)payload.name=name.trim();
    if(desc!==p.desc)payload.desc=desc;
    if(pub&&visibility!=="public"&&visibility!=="pending")payload.public=true;
    if(pub&&visibility==="pending")payload.public=true;
    if(!pub&&visibility!=="private")payload.public=false;
    if(Object.keys(payload).length){const result=await updateListenerPlaylist(p.id,payload);importRemote([result.playlist])}
   }else update(p.id,{name:name.trim()||p.name,desc,public:pub,image:img});
   onClose();
  }catch(e){setError(e instanceof Error?e.message:"Could not save playlist details.")}finally{setBusy(false)}
 };
 return <Modal title="Edit details" onClose={onClose}><div className="space-y-3">
  <ImagePicker value={img} onChange={setImg} onFile={file=>{setCoverFile(file);setCoverChanged(true)}} className="w-32"/>
  {(p.kind==="Playlist"||p.kind==="Mixed Playlist")&&<p className="text-xs text-muted">A cover photo is required before a playlist can be submitted for public listing.</p>}
  <input autoFocus value={name} onChange={e=>setName(e.target.value)} placeholder="Name" className="w-full bg-white/10 rounded px-3 py-2 outline-none focus:ring-1 ring-white"/>
  <textarea value={desc} onChange={e=>setDesc(e.target.value)} rows={3} placeholder="Add an optional description" className="w-full bg-white/10 rounded px-3 py-2 outline-none resize-none"/>
  {(p.kind==="Playlist"||p.kind==="Mixed Playlist")&&<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={pub} onChange={e=>setPub(e.target.checked)}/>Submit for public listing review</label>}
  {error&&<p className="text-sm text-red-400">{error}</p>}</div>
  <div className="flex justify-end mt-6"><button disabled={busy} onClick={()=>void save()} className="bg-white text-black font-bold rounded-full px-8 py-3 hover:scale-105 transition disabled:opacity-50">{busy?"Saving…":"Save"}</button></div></Modal>}
export default function PlaylistPage(){
 const {id}=useParams<{id:string}>();const r=useRouter();const m=useMounted();const {user}=useAuth();
 const {playlists,update,remove,addTrack,removeTrack,move,importRemote}=useLibrary();const p=playlists.find(x=>x.id===id);const startPlaylist=usePlayer(s=>s.startPlaylist);const catalogVersion=useCatalog(s=>s.ver);void catalogVersion;
 const [finder,setFinder]=useState(true);const [fq,setFq]=useState("");const [details,setDetails]=useState(false);const [menu,setMenu]=useState(false);const [menuAnchor,setMenuAnchor]=useState({x:8,y:8});const {ref:optionsMenuRef,style:optionsMenuPosition}=useViewportMenuPosition(menuAnchor.x,menuAnchor.y);const [compact,setCompact]=useState(false);const [drag,setDrag]=useState<number|null>(null);const [note,setNote]=useState("");const [del,setDel]=useState(false);const [vq,setVq]=useState("");const [vs,setVs]=useState<SortKey>("custom");
 const [remoteLoading,setRemoteLoading]=useState(false);const [accessError,setAccessError]=useState("");
 useEffect(()=>{if(!m||!/^[0-9a-f-]{36}$/i.test(id)||p?.canEdit!==undefined)return;let active=true;setRemoteLoading(true);getListenerPlaylist(id).then(x=>{if(active)importRemote([x.playlist])}).catch(e=>{if(active)setAccessError(e instanceof Error?e.message:"Could not load this playlist.")}).finally(()=>{if(active)setRemoteLoading(false)});return()=>{active=false}},[m,p?.canEdit,id,importRemote]);
 if(!m) return <p className="p-6 text-muted">Loading…</p>;
 if(!p) return <div className="p-10 text-center"><h1 className="text-2xl font-bold">{remoteLoading?"Loading playlist…":accessError||"Playlist not found"}</h1><button onClick={()=>r.push("/playlists")} className="mt-4 bg-white text-black rounded-full px-6 py-2 font-bold">Browse playlists</button></div>;
 if(p.kind==="Folder") return <FolderView p={p}/>;
 const canEdit=p.canEdit??(!/^[0-9a-f-]{36}$/i.test(p.id));const canDelete=p.canDelete??(!/^[0-9a-f-]{36}$/i.test(p.id));const owner=canEdit?(user??p.ownerName??"You"):(p.ownerName??"Scooobi listener");
 const list=p.tracks.filter(t=>/^b_[0-9a-f-]{36}$/i.test(t)).map(t=>tracks.find(x=>x.id===t)).filter((t):t is Track=>Boolean(t));const mins=Math.max(1,Math.round(list.reduce((a,t)=>a+t.duration,0)/60));
 const coverImages=list.filter(t=>t.cover);
 const view=applyView(list,vq,vs);const editable=canEdit&&vs==="custom"&&!vq;
 const found=canEdit?tracks.filter(t=>/^b_[0-9a-f-]{36}$/i.test(t.id)&&!p.tracks.includes(t.id)&&(!fq||(t.title+t.artist+t.album).toLowerCase().includes(fq.toLowerCase()))).slice(0,fq?10:5):[];
 const shuffle=()=>{const ids=list.map(t=>t.id);for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}startPlaylist(ids,p.kind==="Mixed Playlist"?p.crossfadeSeconds??5:0)};
 const share=async()=>{try{await navigator.clipboard.writeText(location.href);setNote("Link copied")}catch{setNote("Copy failed")}setMenu(false);setTimeout(()=>setNote(""),2000)};
 const item="w-full text-left p-3 rounded hover:bg-white/10 text-sm";
 return <div>
  <div className="flex items-end gap-4 px-4 pt-8 pb-6 sm:gap-6 sm:px-6 sm:pt-16">
   <div className="w-28 sm:w-40 md:w-[220px] aspect-square shrink-0 rounded bg-[#282828] grid place-items-center shadow-2xl overflow-hidden">{p.image?<img src={p.image} alt="" className="w-full h-full object-cover"/>:coverImages.length>1?<div className="grid w-full h-full grid-cols-2 grid-rows-2">{coverImages.slice(0,4).map((t,i)=><ImagePlaceholder key={`${t.id}-${i}`} src={t.cover} color={t.color} className="w-full h-full" rounded="rounded-none"/>)}</div>:coverImages.length===1?<img src={coverImages[0].cover} alt="" className="w-full h-full object-cover"/>:<PlaylistArtwork className="h-full"/>}</div>
   <div className="min-w-0"><p className="text-sm font-bold">{p.visibility==="pending"?"Awaiting public listing review":p.visibility==="rejected"?"Public listing rejected":p.public?"Public":"Private"} {p.kind}</p>
    <h1 className="text-3xl sm:text-5xl md:text-[72px] font-extrabold leading-none my-3 break-words">{p.name}</h1>{p.desc&&<p className="text-sm text-muted mb-2">{p.desc}</p>}
    <div className="flex items-center gap-2 text-sm">{canEdit&&<button aria-label="Edit details" title="Edit details" onClick={()=>setDetails(true)} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 grid place-items-center"><Plus size={16}/></button>}<b>{owner}</b>{list.length>0&&<span className="text-muted">• {list.length} songs, {mins} min</span>}</div></div></div>
  <div className="bg-black/20 px-6 py-6 flex items-center gap-6 relative">
   {list.length>0&&<PlayAllButton firstId={list[0].id} trackIds={list.map(x=>x.id)} transitionSeconds={p.kind==="Mixed Playlist"?p.crossfadeSeconds??5:0}/>}
   {list.length>0&&<button aria-label="Shuffle playlist" title="Shuffle playlist" onClick={shuffle} className="text-muted hover:text-white"><Shuffle size={26}/></button>}
   <button aria-label="Download" title="Download" onClick={()=>useUI.getState().open("premium")} className="text-muted hover:text-white"><ArrowDownCircle size={30} strokeWidth={1.5}/></button>
   {canEdit&&p.kind==="Blend"&&<Link href={`/blend?playlist=${encodeURIComponent(p.id)}`} aria-label="Invite collaborators" title="Invite collaborators" className="text-muted hover:text-white"><UserPlus size={30} strokeWidth={1.5}/></Link>}
   <button aria-label="More options" title={`More options for ${p.name}`} onClick={e=>{const bounds=e.currentTarget.getBoundingClientRect();setMenuAnchor({x:bounds.left,y:bounds.bottom});setMenu(x=>!x)}} className="text-muted hover:text-white"><MoreHorizontal size={30}/></button>
   {note&&<span className="text-sm text-muted">{note}</span>}
   <button onClick={()=>setCompact(c=>!c)} className="ml-auto flex items-center gap-2 text-sm text-muted hover:text-white">{compact?"Compact":"List"}{compact?<AlignJustify size={18}/>:<ListIcon size={18}/>}</button>
   {menu&&<><div className="fixed inset-0 z-40" onClick={()=>setMenu(false)}/><div ref={optionsMenuRef} role="menu" className="fixed z-50 max-h-[calc(100dvh-16px)] w-[min(240px,calc(100vw-16px))] overflow-y-auto scroll rounded-lg bg-[#282828] p-1 shadow-2xl" style={optionsMenuPosition}>
    {canEdit&&<button role="menuitem" className={item} onClick={()=>{setMenu(false);setDetails(true)}}>Edit details</button>}
    {canEdit&&(p.kind==="Playlist"||p.kind==="Mixed Playlist")&&<button role="menuitem" className={item} onClick={()=>{if(!p.public&&!p.image){setMenu(false);setDetails(true);setNote("Add a cover photo before submitting this playlist for public listing.");return}update(p.id,{public:!p.public});setMenu(false)}}>Make {p.public?"private":"public"}</button>}
    <button role="menuitem" className={item} onClick={share}>Share</button>
    {canDelete&&<button role="menuitem" className={item+" text-red-400"} onClick={()=>{setMenu(false);setDel(true)}}>Delete</button>}</div></>}</div>
  {canEdit&&list.length===0&&<div className="px-6 pt-6 flex gap-3"><button onClick={()=>setFinder(true)} className="flex items-center gap-2 px-4 h-10 rounded-full bg-white/10 hover:bg-white/20 font-bold text-sm"><Plus size={20}/>Add</button>
   <button onClick={()=>setDetails(true)} className="flex items-center gap-2 px-4 h-10 rounded-full bg-white/10 hover:bg-white/20 font-bold text-sm"><Pencil size={18}/>Name &amp; details</button></div>}
  {!canEdit&&list.length===0&&<p className="px-6 pt-8 text-sm text-muted">This playlist has no published songs available right now.</p>}
  {list.length>1&&<div className="px-4 pt-4 sm:px-6"><ListToolbar q={vq} setQ={setVq} sort={vs} setSort={setVs}/></div>}{list.length>0&&view.length===0&&<p className="px-4 pt-4 text-muted text-sm sm:px-6">No songs match your search.</p>}{list.length>0&&<div className="px-2 pt-4 sm:px-3"><TrackListHeader/>{view.map((t,i)=><div key={t.id} draggable={editable} onDragStart={()=>setDrag(i)} onDragOver={e=>e.preventDefault()} onDrop={()=>{if(drag!==null)move(p.id,drag,i);setDrag(null)}} className={compact?"[&>div]:py-0.5":""}>
   <TrackRow t={t} i={i} onRemove={canEdit?()=>removeTrack(p.id,t.id):undefined}>{editable&&<><button aria-label="Move up" title="Move up" onClick={()=>move(p.id,i,i-1)} className="opacity-60 hover:opacity-100"><ArrowUp size={14}/></button><button aria-label="Move down" title="Move down" onClick={()=>move(p.id,i,i+1)} className="opacity-60 hover:opacity-100"><ArrowDown size={14}/></button></>}{canEdit&&<button aria-label="Remove from playlist" title="Remove from playlist" onClick={()=>removeTrack(p.id,t.id)} className="hover:text-white"><X size={14}/></button>}</TrackRow></div>)}</div>}
  {finder&&canEdit?<div className="mx-6 mt-8 pt-8 border-t border-white/10 pb-10"><div className="flex justify-between items-start"><div className="flex-1 min-w-0"><h2 className="text-2xl font-bold">Let&apos;s find something for your playlist</h2>
    <label className="flex items-center gap-3 bg-[#2a2a2a] rounded px-3 h-12 mt-4 max-w-[383px] focus-within:ring-2 ring-white"><Search size={20} className="text-muted"/><input value={fq} onChange={e=>setFq(e.target.value)} placeholder="Search for songs or episodes" className="bg-transparent outline-none flex-1 min-w-0 placeholder:text-muted"/></label></div>
    <button aria-label="Close" title="Close" onClick={()=>setFinder(false)} className="text-muted hover:text-white p-2"><X size={28} strokeWidth={1.5}/></button></div>
   <div className="mt-6">{!fq&&found.length>0&&<p className="text-sm text-muted mb-2">Recommended</p>}{found.length===0&&<p className="text-muted text-sm">{fq?`No results for "${fq}"`:"You've added every available song."}</p>}
    {found.map(t=><div key={t.id} className="flex items-center gap-3 p-2 rounded hover:bg-white/10"><ImagePlaceholder src={t.cover} color={t.color} className="w-10"/><div className="flex-1 min-w-0"><p className="truncate">{t.title}</p><p className="text-sm text-muted truncate">{t.artist}</p></div><span className="hidden md:block text-sm text-muted w-40 truncate">{t.album}</span>
     <button onClick={()=>addTrack(p.id,t.id)} className="text-sm font-bold border border-white/40 hover:border-white hover:scale-105 rounded-full px-4 py-1 transition">Add</button></div>)}</div></div>:null}
  {del&&<ConfirmModal title="Delete from Your Library?" body={`This will delete ${p.name} from Your Library.`} confirm="Delete" onConfirm={()=>{remove(p.id);r.push("/")}} onClose={()=>setDel(false)}/>}{details&&<Details p={p} onClose={()=>setDetails(false)}/>}</div>}
