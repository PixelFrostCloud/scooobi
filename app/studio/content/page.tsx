"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Filter, Film, Music } from "lucide-react";
import { useStudio, RATE, songStats } from "@/store/studio";
import { dateStr, num, ugx } from "@/lib/studio/util";
import { btn, btnPrimary, card, Chip, CoverThumb, Empty, PageTitle, Tabs } from "@/components/studio/ui";
import UploadDialog from "@/components/studio/UploadDialog";
import ConfirmModal from "@/components/ConfirmModal";
function Inner(){
 const sp=useSearchParams();const {songs,stats,updateSong,deleteSong}=useStudio();const [tab,setTab]=useState("Songs");const [q,setQ]=useState(sp.get("q")??"");const [sel,setSel]=useState<string[]>([]);const [per,setPer]=useState(10);const [page,setPage]=useState(0);const [up,setUp]=useState(false);const [del,setDel]=useState(false);
 const list=songs.filter(s=>(tab==="Songs"||(tab==="Drafts"&&s.visibility==="draft")||(tab==="Videos"&&!!s.videoId)||(tab==="Published"&&s.visibility==="public"))&&s.title.toLowerCase().includes(q.toLowerCase()));
 const pages=Math.max(1,Math.ceil(list.length/per));const view=list.slice(page*per,page*per+per);const all=view.length>0&&view.every(s=>sel.includes(s.id));
 const bulk=(v:"public"|"private")=>{sel.forEach(id=>{const s=songs.find(x=>x.id===id);if(!s)return;if(v==="public"&&((!s.audioId&&!s.videoId)||!s.rightsConfirmed||s.splits.reduce((a,b)=>a+b.pct,0)!==100))return;v==="public"?useStudio.getState().publish(id,"public"):updateSong(id,{visibility:v})});setSel([])};
 const vis=(v:string)=><Chip tone={v==="public"?"green":v==="draft"?"gray":v==="scheduled"?"blue":"amber"}>{v==="public"?"Public":v==="private"?"Private":v==="scheduled"?"Scheduled":"Draft"}</Chip>;
 const mediaLabel=(s:any)=>s.mediaType==="video"?"Video only":s.mediaType==="audio_video"?"Audio + video":"Audio";
 return <div><PageTitle title="Content" sub="Upload and manage your audio and video releases." right={<button onClick={()=>setUp(true)} className={btnPrimary}>Upload release</button>}/>
  <Tabs tabs={["Songs","Published","Drafts","Videos"]} value={tab} onChange={t=>{setTab(t);setPage(0);setSel([])}}/>
  <div className={card+" overflow-hidden"}>
   <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10"><Filter size={18} className="text-muted"/><input value={q} onChange={e=>{setQ(e.target.value);setPage(0)}} placeholder="Filter by song title" aria-label="Filter songs" className="bg-transparent outline-none text-sm flex-1"/>
    {sel.length>0&&<div className="flex items-center gap-2 text-sm"><span className="text-muted">{sel.length} selected</span><button onClick={()=>bulk("public")} className={btn}>Make public</button><button onClick={()=>bulk("private")} className={btn}>Make private</button><button onClick={()=>setDel(true)} className={btn+" text-red-400"}>Delete</button></div>}</div>
   {list.length===0?<Empty title="No songs found" text={songs.length?"Try a different filter.":"Upload a song to see it here."} action={<button onClick={()=>setUp(true)} className={btnPrimary}>Upload song</button>}/>
   :<div className="overflow-x-auto"><table className="w-full text-sm min-w-[880px]"><thead className="text-xs text-muted"><tr className="border-b border-white/10 text-left"><th className="w-10 px-4 py-3"><input type="checkbox" aria-label="Select all" checked={all} onChange={e=>setSel(e.target.checked?view.map(s=>s.id):[])}/></th><th className="py-3">Song</th><th>Visibility</th><th>Media</th><th>Date</th><th className="text-right">Streams</th><th className="text-right">Earned</th><th className="text-right pr-4">Likes</th></tr></thead>
    <tbody>{view.map(s=>{const st=songStats(stats,s.id);return <tr key={s.id} className="border-b border-white/5 hover:bg-white/5"><td className="px-4"><input type="checkbox" aria-label={`Select ${s.title}`} checked={sel.includes(s.id)} onChange={e=>setSel(x=>e.target.checked?[...x,s.id]:x.filter(i=>i!==s.id))}/></td>
     <td className="py-3"><Link href={"/studio/song/"+s.id} className="flex items-center gap-3 min-w-0"><CoverThumb id={s.coverId} size={56}/><span className="min-w-0"><span className="block font-bold truncate max-w-[280px] hover:underline">{s.title}</span><span className="block text-xs text-muted truncate max-w-[280px]">{s.desc||s.genre}</span></span></Link></td>
     <td>{vis(s.visibility)}</td><td><span className="flex items-center gap-1.5 text-muted"><Music size={16} className={s.audioId?"text-accent":"opacity-30"}/><Film size={16} className={s.videoId?"text-accent":"opacity-30"}/><span className="text-xs">{mediaLabel(s)}</span>{s.audioId&&s.videoId&&<Chip tone={s.aligned?"green":"amber"}>{s.aligned?"Synced":"Check sync"}</Chip>}</span></td>
     <td className="text-muted">{dateStr(s.releaseDate)}</td><td className="text-right">{num(st.streams)}</td><td className="text-right">{ugx(st.streams*RATE())}</td><td className="text-right pr-4">{num(st.likes)}</td></tr>})}</tbody></table></div>}
   <div className="flex items-center justify-end gap-4 px-4 py-3 text-xs text-muted"><span>Rows per page</span><select value={per} onChange={e=>{setPer(+e.target.value);setPage(0)}} aria-label="Rows per page" className="bg-[#1f1f1f] rounded px-2 py-1 text-white">{[10,30,50].map(n=><option key={n}>{n}</option>)}</select>
    <span>{list.length?page*per+1:0}–{Math.min(list.length,page*per+per)} of {list.length}</span><button disabled={page===0} onClick={()=>setPage(p=>p-1)} className="px-2 disabled:opacity-30 text-white">‹</button><button disabled={page>=pages-1} onClick={()=>setPage(p=>p+1)} className="px-2 disabled:opacity-30 text-white">›</button></div></div>
  {up&&<UploadDialog onClose={()=>setUp(false)}/>}{del&&<ConfirmModal title="Delete selected songs?" body="This permanently deletes the songs and their files from this browser." confirm="Delete" onConfirm={()=>{sel.forEach(deleteSong);setSel([])}} onClose={()=>setDel(false)}/>}</div>}
export default function Content(){return <Suspense fallback={<p className="text-muted">Loading…</p>}><Inner/></Suspense>}
