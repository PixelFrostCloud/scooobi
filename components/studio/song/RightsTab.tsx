"use client";
import { useStudio, RATE_UGX, songStats } from "@/store/studio";
import type { Song } from "@/lib/studio/types";
import { LICENSES, ROLES, isrcFor, ugx, uid } from "@/lib/studio/util";
import { btn, btnPrimary, card, Chip, Field, input, Switch } from "../ui";
const PRESETS:[string,{name:string;role:string;pct:number}[]][]=[["Solo",[{name:"",role:"Performer",pct:100}]],["50 / 50",[{name:"",role:"Performer",pct:50},{name:"",role:"Writer",pct:50}]],["Artist 70 / Producer 30",[{name:"",role:"Performer",pct:70},{name:"",role:"Producer",pct:30}]]];
export default function RightsTab({song}:{song:Song}){
 const {updateSong,stats,profile}=useStudio();const set=(p:Partial<Song>)=>updateSong(song.id,p);const total=song.splits.reduce((a,b)=>a+(b.pct||0),0);const earned=songStats(stats,song.id).streams*RATE_UGX;
 const setS=(s:Song["splits"])=>set({splits:s});const upd=(id:string,p:Partial<Song["splits"][number]>)=>setS(song.splits.map(x=>x.id===id?{...x,...p}:x));
 const normalize=()=>{if(!total)return;let acc=0;const n=song.splits.map((s,i)=>{const v=i===song.splits.length-1?100-acc:Math.round(s.pct/total*100);acc+=v;return {...s,pct:v}});setS(n)};
 const equal=()=>{const n=song.splits.length;if(!n)return;const base=Math.floor(100/n);setS(song.splits.map((s,i)=>({...s,pct:i===n-1?100-base*(n-1):base})))};
 return <div className="grid xl:grid-cols-[1.3fr_1fr] gap-8"><div>
  <div className="flex items-center gap-3 mb-1"><h3 className="font-bold">Share splits</h3><Chip tone={total===100?"green":"red"}>{total}% allocated</Chip></div>
  <p className="text-sm text-muted mb-4">Split the earnings of this song between everyone who owns a share. The total must be exactly 100% to publish. Each stream earns {ugx(RATE_UGX)}.</p>
  <div className={card+" overflow-x-auto"}><table className="w-full text-sm min-w-[620px]"><thead className="text-xs text-muted"><tr className="text-left border-b border-white/10"><th className="p-3">Name</th><th>Role</th><th>Email (for invite)</th><th className="w-24">Share %</th><th className="text-right pr-3">Est. earned</th><th/></tr></thead>
   <tbody>{song.splits.map(s=><tr key={s.id} className="border-b border-white/5"><td className="p-2"><input value={s.name} onChange={e=>upd(s.id,{name:e.target.value})} aria-label="Name" className={input}/></td>
    <td className="p-2"><select value={s.role} onChange={e=>upd(s.id,{role:e.target.value})} aria-label="Role" className={input}>{ROLES.map(r=><option key={r}>{r}</option>)}</select></td>
    <td className="p-2"><input type="email" value={s.email} onChange={e=>upd(s.id,{email:e.target.value})} aria-label="Email" placeholder="name@example.com" className={input}/></td>
    <td className="p-2"><input type="number" min={0} max={100} value={s.pct} onChange={e=>upd(s.id,{pct:Math.max(0,Math.min(100,parseFloat(e.target.value)||0))})} aria-label="Share percent" className={input}/></td>
    <td className="text-right pr-3">{ugx(earned*s.pct/100)}</td><td className="pr-2"><button aria-label="Remove" onClick={()=>setS(song.splits.filter(x=>x.id!==s.id))} className="text-muted hover:text-red-400 px-2">×</button></td></tr>)}</tbody></table></div>
  <div className="flex flex-wrap gap-2 mt-4"><button onClick={()=>setS([...song.splits,{id:uid("sp"),name:"",role:"Producer",pct:0,email:""}])} className={btnPrimary}>Add collaborator</button><button onClick={equal} className={btn}>Split equally</button><button onClick={normalize} className={btn}>Normalize to 100%</button>
   {PRESETS.map(([l,p])=><button key={l} onClick={()=>setS(p.map((x,i)=>({id:uid("sp"),email:"",...x,name:i===0?profile.artistName:""})))} className={btn}>{l}</button>)}</div>
  <p className="text-xs text-muted mt-3">Invites are not sent in this demo. Collaborators are recorded here only.</p></div>
  <div><h3 className="font-bold mb-3">Ownership and rights</h3>
   <Field label="Master recording owner (℗)"><input value={song.owner} onChange={e=>set({owner:e.target.value})} className={input}/></Field>
   <Field label="Composition / publishing owner"><input value={song.pline} onChange={e=>set({pline:e.target.value})} placeholder="Writer(s) or publisher" className={input}/></Field>
   <Field label="License"><select value={song.license} onChange={e=>set({license:e.target.value})} className={input}>{LICENSES.map(l=><option key={l}>{l}</option>)}</select></Field>
   <Field label="ISRC"><div className="flex gap-2"><input value={song.isrc} onChange={e=>set({isrc:e.target.value.toUpperCase()})} className={input}/><button onClick={()=>set({isrc:isrcFor(Math.floor(Math.random()*99999))})} className={btn}>New</button></div></Field>
   <Switch on={song.rightsConfirmed} onChange={v=>set({rightsConfirmed:v})} label="I own or control all rights to this recording and composition" desc="Required to publish. Uploading music you do not have rights to is not allowed."/></div></div>}
