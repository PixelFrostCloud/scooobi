"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeInfo, ChevronDown, ChevronRight, Disc3, Flag, Heart, ListMusic, ListPlus, Music2, Plus, Share2, Trash2, UserRound } from "lucide-react";
import { albums, Track, slug } from "@/lib/data";
import { usePlayer } from "@/store/player";
import { useLibrary } from "@/store/library";
import { useUI } from "@/store/ui";
import { useMounted } from "@/hooks/useMounted";
import { reportListenerSong, type ListenerReportReason } from "@/lib/api";
import { useAuth } from "@/store/auth";
import { useViewportMenuPosition } from "@/hooks/useViewportMenuPosition";
export default function TrackMenu({t,x,y,onClose,onRemove,removeLabel="Remove from this playlist"}:{t:Track;x:number;y:number;onClose:()=>void;onRemove?:()=>void;removeLabel?:string}){
 const r=useRouter();const p=usePlayer();const lib=useLibrary();const ui=useUI();const m=useMounted();const {user}=useAuth();const [sub,setSub]=useState(false);const [reportOpen,setReportOpen]=useState(false);const [reportReason,setReportReason]=useState<ListenerReportReason>("other");const [reportDetail,setReportDetail]=useState("");const [reportError,setReportError]=useState("");const [reportBusy,setReportBusy]=useState(false);
 const liked=m&&p.liked.includes(t.id);const availableLists=m?lib.playlists.filter(x=>x.kind!=="Folder"):[];
 const lists=availableLists.filter(x=>!x.tracks.includes(t.id));
 const artistHref="/artist/"+(t.artistInfo?`b-${slug(t.artist)}`:slug(t.artist));
 const album=albums.find(item=>item.databaseId===t.albumId||item.id===`ua-${t.albumId}`);
 const albumHref=t.albumId?`/album/${album?.id??`b-${t.albumId}`}`:`/track/${t.id}`;
 const {ref:menuRef,style:menuPosition}=useViewportMenuPosition(x,y);
 const go=(h:string)=>{onClose();r.push(h)};const cls="w-full min-h-10 flex items-center gap-3 text-left px-3 py-2 rounded-md text-sm text-white/90 hover:bg-white/10 focus-visible:bg-white/10";const ico="shrink-0 text-white/65";
 if(reportOpen)return <div className="fixed inset-0 z-[120] bg-black/70 grid place-items-center p-4" onClick={onClose}><div role="dialog" aria-modal="true" aria-label="Report song" className="w-full max-w-[520px] rounded-xl bg-[#282828] p-6" onClick={e=>e.stopPropagation()}><h2 className="text-xl font-bold mb-1">Report song</h2><p className="text-sm text-muted mb-4">{t.title} • {t.artist}</p>{reportError&&<p role="alert" className="text-sm text-red-300 mb-3">{reportError}</p>}<label className="block text-sm font-semibold mb-1">Reason</label><select value={reportReason} onChange={e=>setReportReason(e.target.value as ListenerReportReason)} className="w-full rounded-lg bg-black/30 border border-white/15 p-3 mb-4"><option value="copyright">Copyright or ownership</option><option value="harmful">Harmful or inappropriate</option><option value="misleading">Misleading information</option><option value="other">Other</option></select><label className="block text-sm font-semibold mb-1">Details (optional)</label><textarea maxLength={1000} rows={4} value={reportDetail} onChange={e=>setReportDetail(e.target.value)} className="w-full rounded-lg bg-black/30 border border-white/15 p-3 resize-y" placeholder="Share any helpful context."/><div className="flex justify-end gap-3 mt-5"><button disabled={reportBusy} onClick={onClose} className="rounded-full px-4 py-2 text-sm text-muted hover:bg-white/10">Cancel</button><button disabled={reportBusy} onClick={()=>{if(!user){r.push(`/login?next=${encodeURIComponent(`/track/${t.id}`)}`);return}setReportBusy(true);setReportError("");void reportListenerSong(t.id.slice(2),reportReason,reportDetail).then(()=>{ui.notify("Thank you. Your report was sent to our moderation team.");onClose()}).catch(e=>setReportError(e instanceof Error?e.message:"Could not submit this report.")).finally(()=>setReportBusy(false))}} className="rounded-full bg-accent px-5 py-2 text-sm font-bold text-black disabled:opacity-50">{reportBusy?"Submitting…":"Submit report"}</button></div></div></div>;
 return <><div className="fixed inset-0 z-[110]" onClick={onClose} onContextMenu={e=>{e.preventDefault();onClose()}}/>
  <div ref={menuRef} role="menu" className="fixed z-[111] max-h-[calc(100dvh-16px)] w-[min(280px,calc(100vw-16px))] overflow-y-auto scroll rounded-xl border border-white/10 bg-[#242424] p-1.5 shadow-2xl shadow-black/50" style={menuPosition}>
   <button role="menuitem" className={cls} onClick={()=>{p.addToQueue(t.id);onClose()}}><ListPlus className={ico} size={18}/>Add to queue</button>
   <button role="menuitem" className={cls} onClick={()=>{p.playNext(t.id);onClose()}}><ListMusic className={ico} size={18}/>Play next</button>
   <button role="menuitem" className={cls} onClick={()=>{p.toggleLike(t.id);onClose()}}><Heart className={liked?"shrink-0 text-accent":"shrink-0 text-white/65"} size={18} fill={liked?"currentColor":"none"}/>{liked?"Remove from Liked Songs":"Save to Liked Songs"}</button>
   <button role="menuitem" className={cls} onClick={()=>setSub(s=>!s)}><Plus className={ico} size={18}/>Add to playlist{sub?<ChevronDown className="ml-auto" size={16}/>:<ChevronRight className="ml-auto" size={16}/>}</button>
   {sub&&<div className="ml-8 max-h-40 overflow-y-auto scroll border-l border-white/10 pl-1">{lists.length===0&&<p className="px-3 py-2 text-xs text-muted">{availableLists.length===0?"No playlists yet. Create one from Your Library.":"This song is already in all your playlists."}</p>}
    {lists.map(l=><button key={l.id} role="menuitem" className={cls} onClick={()=>{lib.addTrack(l.id,t.id);onClose()}}>{l.name}</button>)}</div>}
   <div className="h-px bg-white/10 my-1.5"/>
   <button role="menuitem" className={cls} onClick={()=>go("/track/"+t.id)}><Music2 className={ico} size={18}/>Go to song</button>
   <button role="menuitem" className={cls} onClick={()=>go(artistHref)}><UserRound className={ico} size={18}/>Go to artist</button>
   <button role="menuitem" className={cls} onClick={()=>go(albumHref)}><Disc3 className={ico} size={18}/>{t.albumId?"Go to album":"Go to song"}</button>
   <button role="menuitem" className={cls} onClick={()=>{onClose();ui.openCredits(t)}}><BadgeInfo className={ico} size={18}/>Show credits</button>
   <button role="menuitem" className={cls} onClick={()=>{onClose();ui.share(location.origin+"/track/"+t.id)}}><Share2 className={ico} size={18}/>Share</button>
   {t.id.startsWith("b_")&&<button role="menuitem" className={cls} onClick={()=>user?setReportOpen(true):r.push(`/login?next=${encodeURIComponent(`/track/${t.id}`)}`)}><Flag className={ico} size={18}/>Report song</button>}
   {onRemove&&<><div className="h-px bg-white/10 my-1.5"/><button role="menuitem" className={cls+" text-red-300 hover:bg-red-500/10"} onClick={()=>{onRemove();onClose()}}><Trash2 className="shrink-0" size={18}/>{removeLabel}</button></>}</div></>}
