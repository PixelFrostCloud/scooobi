"use client";
import { useState } from "react";
import { useStudio } from "@/store/studio";
import type { Song } from "@/lib/studio/types";
import { putBlob, delBlob } from "@/lib/studio/blob";
import { GENRES, LANGS, imageSize, uid } from "@/lib/studio/util";
import { Chip, CoverThumb, Field, Switch, input } from "../ui";
import FilePick from "../FilePick";
export default function DetailsTab({song}:{song:Song}){
 const upd=useStudio(s=>s.updateSong);const [msg,setMsg]=useState("");const [tag,setTag]=useState("");const set=(p:Partial<Song>)=>upd(song.id,p);
 const cover=async(f:File)=>{if(!f.type.startsWith("image/")){setMsg("Choose an image file.");return}const {w,h}=await imageSize(f);
  if(w<500||h<500){setMsg(`Cover is ${w}x${h}. Use at least 500x500 (3000x3000 recommended).`);return}
  const id=uid("b");await putBlob(id,f);if(song.coverId)await delBlob(song.coverId);set({coverId:id});setMsg(w!==h?"Tip: square covers display best.":"")};
 return <div className="grid lg:grid-cols-[1fr_300px] gap-8"><div>
  <Field label="Title (required)"><input value={song.title} onChange={e=>set({title:e.target.value})} maxLength={100} className={input}/></Field>
  <Field label="Description" hint="Shown on the song page for listeners."><textarea rows={4} value={song.desc} onChange={e=>set({desc:e.target.value})} maxLength={1000} className={input+" resize-none"}/></Field>
  <Field label="Song background" hint="The story behind the song: inspiration, recording notes, collaborators."><textarea rows={5} value={song.background} onChange={e=>set({background:e.target.value})} maxLength={3000} className={input+" resize-none"}/></Field>
  <div className="grid sm:grid-cols-2 gap-4"><Field label="Genre"><select value={song.genre} onChange={e=>set({genre:e.target.value})} className={input}>{GENRES.map(g=><option key={g}>{g}</option>)}</select></Field>
   <Field label="Language"><select value={song.language} onChange={e=>set({language:e.target.value})} className={input}>{LANGS.map(g=><option key={g}>{g}</option>)}</select></Field>
   <Field label="Release date"><input type="date" value={song.releaseDate} onChange={e=>set({releaseDate:e.target.value})} className={input}/></Field></div>
  <Field label="Tags" hint="Press Enter to add. Helps discovery in search and radio."><div className="flex flex-wrap gap-2 mb-2">{song.tags.map(t=><button key={t} onClick={()=>set({tags:song.tags.filter(x=>x!==t)})} title="Remove tag"><Chip>{t} ×</Chip></button>)}</div>
   <input value={tag} onChange={e=>setTag(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&tag.trim()){e.preventDefault();if(!song.tags.includes(tag.trim())&&song.tags.length<10)set({tags:[...song.tags,tag.trim()]});setTag("")}}} placeholder="Add a tag" className={input}/></Field>
  <Switch on={song.explicit} onChange={v=>set({explicit:v})} label="Explicit content" desc="Contains strong language or adult themes."/></div>
  <div><p className="text-sm font-bold mb-2">Song cover</p><CoverThumb id={song.coverId} size={260} className="w-full !h-auto aspect-square"/><div className="flex gap-2 mt-3 items-center"><FilePick accept="image/*" label={song.coverId?"Replace cover":"Upload cover"} compact onFile={cover}/>{song.coverId&&<button onClick={async()=>{await delBlob(song.coverId!);set({coverId:null})}} className="text-sm text-muted hover:text-white underline">Remove</button>}</div>
   {msg&&<p className="text-xs text-amber-300 mt-2">{msg}</p>}<p className="text-xs text-muted mt-2">JPG or PNG, at least 500x500.</p></div></div>}
