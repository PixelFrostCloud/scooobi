"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Check, Film, Music, X } from "lucide-react";
import { useStudio } from "@/store/studio";
import type { Album } from "@/lib/studio/types";
import { delBlob, putBlob } from "@/lib/studio/blob";
import { ROLES, imageSize, uid } from "@/lib/studio/util";
import { btn, btnPrimary, card, Chip, CoverThumb, Crumb, Field, input, Tabs } from "@/components/studio/ui";
import FilePick from "@/components/studio/FilePick";
import ConfirmModal from "@/components/ConfirmModal";
import { ApiError, submitStudioSong } from "@/lib/api";
const TABS=["Details","Tracklist","Media overview","Credits","Visibility"];
export default function AlbumEditor(){
 const {id}=useParams<{id:string}>();const r=useRouter();const {albums,songs,updateAlbum,updateSong,saveAlbumNow,deleteAlbum}=useStudio();const al=albums.find(a=>a.id===id);const [tab,setTab]=useState("Details");const [msg,setMsg]=useState("");const [del,setDel]=useState(false);const [publishing,setPublishing]=useState(false);
 if(!al) return <div className="py-16 text-center"><h1 className="text-2xl font-bold mb-3">Album not found</h1><Link href="/studio/albums" className={btn}>Back to albums</Link></div>;
 const set=(p:Partial<Album>)=>updateAlbum(al.id,p);const tracks=al.songIds.map(i=>songs.find(s=>s.id===i)!).filter(Boolean);const avail=songs.filter(s=>!al.songIds.includes(s.id)&&!s.albumId);
 const addSong=(sid:string)=>{set({songIds:[...al.songIds,sid]});updateSong(sid,{albumId:al.id})};
 const rmSong=(sid:string)=>{set({songIds:al.songIds.filter(x=>x!==sid)});updateSong(sid,{albumId:null})};
 const move=(i:number,d:number)=>{const a=[...al.songIds];const j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];set({songIds:a})};
 const cover=async(f:File)=>{if(!f.type.startsWith("image/")){setMsg("Choose an image file.");return}const {w,h}=await imageSize(f);if(w<500||h<500){setMsg(`Cover is ${w}x${h}. Use at least 500x500.`);return}const b=uid("b");await putBlob(b,f);if(al.coverId)await delBlob(al.coverId);set({coverId:b});setMsg("")};
 const songOk=(s:typeof songs[number])=>!!s.audioId&&s.rightsConfirmed&&s.splits.reduce((a,b)=>a+b.pct,0)===100&&(!s.videoId||s.aligned);
 const checks:[string,boolean][]=[["Title added",al.title.trim().length>0&&al.title!=="Untitled album"],["Cover art uploaded",!!al.coverId],["At least one track",tracks.length>0],["Every track is ready (audio, splits 100%, rights, synced video)",tracks.length>0&&tracks.every(songOk)]];const ok=checks.every(c=>c[1]);
 const publish=async()=>{
  if(publishing||!ok)return;
  setPublishing(true);setMsg("");
  try{
   if(/^[0-9a-f-]{36}$/i.test(al.id)){
    await saveAlbumNow(al.id,{visibility:"public",songIds:al.songIds});
    const pending:string[]=[];const failures:string[]=[];
    for(const track of tracks){
     if(!/^[0-9a-f-]{36}$/i.test(track.id)){useStudio.getState().publish(track.id,"public");continue}
     try{
      const {song}=await submitStudioSong(track.id,"public",track.publishAt);
      useStudio.setState(s=>({songs:s.songs.map(item=>item.id===track.id?{...item,...song,review:song.review??"none"}:item)}));
      if(song.review==="pending")pending.push(track.title);
     }catch(error){failures.push(`${track.title}: ${error instanceof Error?error.message:"submission failed"}`)}
    }
    if(failures.length)throw new Error(`Album saved, but some tracks could not be submitted. ${failures.join(" ")}`);
    setMsg(pending.length
     ?"Album submitted for Scooobi review. It will appear on the homepage as its tracks are approved."
     :"Album and tracks are live in the listener catalog.");
   }else{
    set({visibility:"public"});tracks.forEach(t=>useStudio.getState().publish(t.id,"public"));
    setMsg("Album published.");
   }
  }catch(error){setMsg(error instanceof ApiError?error.message:error instanceof Error?error.message:"Could not publish this album.")}
  finally{setPublishing(false)}
 };
 return <div><Crumb href="/studio/albums" label="Albums"/><div className="flex items-center gap-4 my-4"><CoverThumb id={al.coverId} size={72}/><div className="flex-1 min-w-0"><h1 className="text-2xl font-extrabold truncate">{al.title}</h1><div className="flex gap-2 mt-1.5"><Chip>{al.kind}</Chip><Chip tone={al.visibility==="public"?"green":"gray"}>{al.visibility}</Chip><Chip>Saved automatically</Chip></div></div></div>
  <Tabs tabs={TABS} value={tab} onChange={setTab}/>
  {tab==="Details"&&<div className="grid lg:grid-cols-[1fr_300px] gap-8"><div><Field label="Title"><input value={al.title} onChange={e=>set({title:e.target.value})} placeholder="e.g. After the Rain" className={input}/></Field>
   <div className="grid sm:grid-cols-2 gap-4"><Field label="Type"><select value={al.kind} onChange={e=>set({kind:e.target.value as Album["kind"]})} className={input}>{["Album","EP","Single"].map(k=><option key={k}>{k}</option>)}</select></Field><Field label="Release date"><input type="date" value={al.releaseDate} onChange={e=>set({releaseDate:e.target.value})} className={input}/></Field>
    <Field label="Label"><input value={al.label} onChange={e=>set({label:e.target.value})} placeholder="e.g. Independent" className={input}/></Field><Field label="UPC"><input value={al.upc} onChange={e=>set({upc:e.target.value})} placeholder="Enter the 12-digit UPC" className={input}/></Field></div>
   <Field label="Description"><textarea rows={4} value={al.desc} onChange={e=>set({desc:e.target.value})} placeholder="Tell listeners about this release." className={input+" resize-none"}/></Field></div>
   <div><p className="text-sm font-bold mb-2">Album cover</p><CoverThumb id={al.coverId} size={260} className="w-full !h-auto aspect-square"/><div className="mt-3 flex gap-2 items-center"><FilePick accept="image/*" label={al.coverId?"Replace cover":"Upload cover"} compact onFile={cover}/>{al.coverId&&<button onClick={async()=>{await delBlob(al.coverId!);set({coverId:null})}} className="text-sm text-muted underline">Remove</button>}</div>{msg&&<p className="text-xs text-amber-300 mt-2">{msg}</p>}<p className="text-xs text-muted mt-2">Used for tracks that have no cover of their own.</p></div></div>}
  {tab==="Tracklist"&&<div className="grid lg:grid-cols-2 gap-8"><div><h3 className="font-bold mb-3">Tracklist ({tracks.length})</h3>{tracks.length===0&&<p className="text-sm text-muted">Add songs from the list.</p>}
   <ol className={card+" divide-y divide-white/10"}>{tracks.map((t,i)=><li key={t.id} className="flex items-center gap-3 p-3"><span className="w-6 text-center text-muted text-sm">{i+1}</span><CoverThumb id={t.coverId} size={40}/><Link href={"/studio/song/"+t.id} className="flex-1 truncate text-sm hover:underline">{t.title}</Link>
    <button aria-label="Move up" onClick={()=>move(i,-1)} className="text-muted hover:text-white px-1">↑</button><button aria-label="Move down" onClick={()=>move(i,1)} className="text-muted hover:text-white px-1">↓</button><button aria-label="Remove" onClick={()=>rmSong(t.id)} className="text-muted hover:text-red-400 px-1">×</button></li>)}</ol></div>
   <div><h3 className="font-bold mb-3">Your songs</h3>{avail.length===0&&<p className="text-sm text-muted">No songs available. Upload songs from Content, or remove them from other albums.</p>}<ul className="space-y-1">{avail.map(s=><li key={s.id} className="flex items-center gap-3 p-2 rounded hover:bg-white/5"><CoverThumb id={s.coverId} size={40}/><span className="flex-1 truncate text-sm">{s.title}</span><button onClick={()=>addSong(s.id)} className={btn+" !h-8"}>Add</button></li>)}</ul></div></div>}
  {tab==="Media overview"&&<div className={card+" overflow-x-auto"}><table className="w-full text-sm min-w-[760px]"><thead className="text-xs text-muted"><tr className="text-left border-b border-white/10"><th className="p-3">#</th><th>Track</th><th>Audio</th><th>Video</th><th>Lyrics synced</th><th>Splits</th><th>Rights</th><th/></tr></thead>
   <tbody>{tracks.map((t,i)=>{const sp=t.splits.reduce((a,b)=>a+b.pct,0);const ls=t.lyrics.filter(l=>l.t!=null).length;return <tr key={t.id} className="border-b border-white/5"><td className="p-3">{i+1}</td><td className="truncate max-w-[220px]">{t.title}</td>
    <td>{t.audioId?<Music size={16} className="text-accent"/>:<X size={16} className="text-red-400"/>}</td><td>{t.videoId?<span className="flex items-center gap-1"><Film size={16} className="text-accent"/><Chip tone={t.aligned?"green":"amber"}>{t.aligned?"Synced":"Check"}</Chip></span>:<span className="text-muted">None</span>}</td>
    <td>{t.lyrics.length?`${ls}/${t.lyrics.length}`:<span className="text-muted">None</span>}</td><td><Chip tone={sp===100?"green":"red"}>{sp}%</Chip></td><td>{t.rightsConfirmed?<Check size={16} className="text-accent"/>:<X size={16} className="text-red-400"/>}</td>
    <td><Link href={"/studio/song/"+t.id+"?tab=Media%20%26%20sync"} className="underline text-muted hover:text-white">Manage</Link></td></tr>})}{tracks.length===0&&<tr><td colSpan={8} className="p-6 text-center text-muted">Add tracks first.</td></tr>}</tbody></table></div>}
  {tab==="Credits"&&<div className="max-w-[760px]"><p className="text-sm text-muted mb-4">Album-level credits (for example executive producer or label).</p><div className={card+" p-4 space-y-3"}>{al.credits.length===0&&<p className="text-sm text-muted">No credits yet.</p>}
   {al.credits.map(c=><div key={c.id} className="flex gap-2"><input value={c.name} onChange={e=>set({credits:al.credits.map(x=>x.id===c.id?{...x,name:e.target.value}:x)})} placeholder="Full name" className={input}/><select value={c.role} onChange={e=>set({credits:al.credits.map(x=>x.id===c.id?{...x,role:e.target.value}:x)})} className={input+" max-w-[200px]"}>{ROLES.map(r=><option key={r}>{r}</option>)}</select><button aria-label="Remove" onClick={()=>set({credits:al.credits.filter(x=>x.id!==c.id)})} className={btn+" !px-3"}>×</button></div>)}</div>
   <button onClick={()=>set({credits:[...al.credits,{id:uid("c"),name:"",role:"Producer"}]})} className={btnPrimary+" mt-4"}>Add credit</button></div>}
  {tab==="Visibility"&&<div className="max-w-[720px]"><div className={card+" p-5 mb-5"}><h3 className="font-bold mb-3">Before you publish</h3><ul className="space-y-2">{checks.map(([l,v])=><li key={l} className="flex items-center gap-2 text-sm">{v?<Check size={16} className="text-accent"/>:<X size={16} className="text-red-400"/>}{l}</li>)}</ul></div>
   <p className="text-sm text-muted mb-4">Publishing submits the album and its tracks. If review is enabled, the album appears to listeners after every track is approved.</p><div className="flex gap-3"><button disabled={!ok||al.visibility==="public"||publishing} onClick={()=>void publish()} className={btnPrimary}>{publishing?"Publishing…":"Publish album"}</button>{al.visibility==="public"&&<button onClick={()=>set({visibility:"private"})} className={btn}>Unpublish album</button>}</div>{msg&&<p role="status" className="mt-3 text-sm text-muted">{msg}</p>}
   <div className="border-t border-white/10 mt-10 pt-6"><button onClick={()=>setDel(true)} className={btn+" text-red-400"}>Delete album</button><p className="text-xs text-muted mt-2">Songs are kept.</p></div></div>}
  {del&&<ConfirmModal title="Delete this album?" body="The album is deleted. Its songs are kept." confirm="Delete" onConfirm={()=>{deleteAlbum(al.id);r.push("/studio/albums")}} onClose={()=>setDel(false)}/>}</div>}
