"use client";
import { useStudio } from "@/store/studio";
import { card, CoverThumb, Field, input, PageTitle, Switch } from "@/components/studio/ui";
import ProfileSaveIndicator from "@/components/studio/ProfileSaveIndicator";
export default function RadioPage(){
 const {profile,setProfile,songs,updateSong,events}=useStudio();const title=profile.radioTitle||`${profile.artistName} Radio`;
 const recent=events.filter(e=>e.k==="stream"&&e.t>Date.now()-48*3600000).length;
 return <div><PageTitle title="Radio" sub="Your artist radio station plays your songs to listeners who like similar music."/><ProfileSaveIndicator className="mb-4"/>
  <div className="grid lg:grid-cols-[1fr_300px] gap-8"><div><div className={card+" p-5 mb-6"}><Switch on={profile.radioOn} onChange={v=>setProfile({radioOn:v})} label="Artist radio" desc="Appears under Recommended Stations for listeners."/>
   <Field label="Station name"><input value={profile.radioTitle} onChange={e=>setProfile({radioTitle:e.target.value})} placeholder={`${profile.artistName} Radio`} className={input}/></Field>
   <Field label="Description"><textarea rows={3} value={profile.radioDesc} onChange={e=>setProfile({radioDesc:e.target.value})} placeholder="A short introduction to your radio station and sound." maxLength={500} className={input+" resize-none"}/></Field></div>
   <h3 className="font-bold mb-3">Songs in your radio</h3><div className={card+" divide-y divide-white/10"}>{songs.length===0&&<p className="p-5 text-sm text-muted">Upload songs to add them to your radio.</p>}{songs.map(s=><div key={s.id} className="flex items-center gap-3 p-3"><CoverThumb id={s.coverId} size={44}/><span className="flex-1 truncate text-sm">{s.title}</span><span className="text-xs text-muted">{s.visibility}</span>
    <button role="switch" aria-checked={s.radio} aria-label={`Include ${s.title}`} onClick={()=>updateSong(s.id,{radio:!s.radio})} className={`w-11 h-6 rounded-full relative ${s.radio?"bg-accent":"bg-white/30"}`}><span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all ${s.radio?"left-[22px]":"left-0.5"}`}/></button></div>)}</div></div>
   <div><p className="text-sm font-bold mb-2">Preview</p><div className="rounded-lg p-3 bg-[#1f1f1f]"><div className="relative aspect-square rounded-md bg-[#d8b4fe] text-black"><span className="absolute top-2 left-2 w-4 h-4 rounded-full bg-black"/><span className="absolute top-2 right-2 text-[10px] font-extrabold tracking-[.15em]">RADIO</span><span className="absolute left-2 bottom-2 right-2 text-[22px] font-extrabold leading-none truncate">{profile.artistName}</span></div><p className="text-sm text-muted mt-3">{profile.radioDesc||`${title}`}</p></div>
    <p className="text-sm text-muted mt-4">Streams in the last 48 hours: <b className="text-white">{recent}</b></p></div></div></div>}
