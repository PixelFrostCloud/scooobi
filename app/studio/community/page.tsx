"use client";
import { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useStudio } from "@/store/studio";
import { dateStr } from "@/lib/studio/util";
import { btn, card, Empty, PageTitle, Tabs, input } from "@/components/studio/ui";
export default function Community(){
 const {comments,songs,patchComment,replyComment}=useStudio();const [f,setF]=useState("All");const [open,setOpen]=useState<string|null>(null);const [txt,setTxt]=useState("");
 const list=comments.filter(c=>f==="All"?!c.hidden:f==="Unresponded"?!c.reply&&!c.hidden:f==="Hearted"?c.hearted:c.hidden);
 return <div><PageTitle title="Community" sub="Listener comments on your songs."/><Tabs tabs={["All","Unresponded","Hearted","Hidden"]} value={f} onChange={setF}/>
  <div className={card}>{list.length===0?<Empty title="No comments here" text={comments.length?"Nothing matches this filter.":"Comments appear when listeners comment. Use Simulate listener activity on the dashboard to see examples."}/>
   :<ul className="divide-y divide-white/10">{list.map(c=>{const s=songs.find(x=>x.id===c.songId);return <li key={c.id} className="p-4"><div className="flex justify-between gap-4"><div className="min-w-0"><p className="text-sm"><b>{c.user}</b> <span className="text-muted">• {dateStr(c.date)}{s&&<> • <Link href={"/studio/song/"+s.id} className="underline">{s.title}</Link></>}</span></p><p className="mt-1 text-sm">{c.text}</p>
    {c.reply&&<p className="mt-2 text-sm pl-3 border-l-2 border-accent text-muted"><b className="text-white">You:</b> {c.reply}</p>}</div>
    <div className="flex items-center gap-3 shrink-0"><button aria-label="Heart" aria-pressed={c.hearted} onClick={()=>patchComment(c.id,{hearted:!c.hearted})}><Heart size={18} className={c.hearted?"text-accent":"text-muted"} fill={c.hearted?"#1ed760":"none"}/></button>
     <button onClick={()=>{setOpen(open===c.id?null:c.id);setTxt(c.reply)}} className={btn+" !h-8"}>Reply</button><button onClick={()=>patchComment(c.id,{hidden:!c.hidden})} className="text-xs text-muted hover:text-white underline">{c.hidden?"Show":"Hide"}</button></div></div>
    {open===c.id&&<div className="flex gap-2 mt-3"><input autoFocus value={txt} onChange={e=>setTxt(e.target.value)} placeholder="Add a reply" className={input}/><button disabled={!txt.trim()} onClick={()=>{replyComment(c.id,txt.trim());setOpen(null)}} className={btn}>Save</button></div>}</li>})}</ul>}</div></div>}
