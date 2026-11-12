"use client";
import { useStudio } from "@/store/studio";
import type { Song } from "@/lib/studio/types";
import { ROLES, uid } from "@/lib/studio/util";
import { btn, btnPrimary, card, input } from "../ui";
export default function CreditsTab({song}:{song:Song}){
 const upd=useStudio(s=>s.updateSong);const set=(c:Song["credits"])=>upd(song.id,{credits:c});
 return <div className="max-w-[760px]"><p className="text-sm text-muted mb-4">Credit everyone who worked on this song. Credits are shown to listeners on the song page.</p>
  <div className={card+" p-4 space-y-3"}>{song.credits.length===0&&<p className="text-sm text-muted">No credits yet.</p>}
   {song.credits.map(c=><div key={c.id} className="flex gap-2"><input value={c.name} onChange={e=>set(song.credits.map(x=>x.id===c.id?{...x,name:e.target.value}:x))} placeholder="Full name" aria-label="Name" className={input}/>
    <select value={c.role} onChange={e=>set(song.credits.map(x=>x.id===c.id?{...x,role:e.target.value}:x))} aria-label="Role" className={input+" max-w-[200px]"}>{ROLES.map(r=><option key={r}>{r}</option>)}</select>
    <button onClick={()=>set(song.credits.filter(x=>x.id!==c.id))} aria-label="Remove credit" className={btn+" !px-3"}>×</button></div>)}</div>
  <div className="flex gap-2 mt-4"><button onClick={()=>set([...song.credits,{id:uid("c"),name:"",role:"Performer"}])} className={btnPrimary}>Add credit</button>
   <button onClick={()=>set([...song.credits,...song.splits.filter(s=>s.name&&!song.credits.some(c=>c.name===s.name)).map(s=>({id:uid("c"),name:s.name,role:s.role}))])} className={btn}>Add from splits</button></div></div>}
