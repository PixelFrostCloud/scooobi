"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Check, MoreHorizontal, Pause, Play, Shuffle } from "lucide-react";
import { albums, artists, Track, tracks } from "@/lib/data";
import { useLibrary } from "@/store/library";
import { usePlayer } from "@/store/player";
import { useMounted } from "@/hooks/useMounted";
import ImagePlaceholder from "@/components/ImagePlaceholder";
import PlayAllButton from "@/components/PlayAllButton";
import CoverCard from "@/components/CoverCard";
import ArtistMenu from "@/components/ArtistMenu";
import TrackMenu from "@/components/TrackMenu";
const fmt=(s:number)=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
const num=(n:number)=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,",");
function PopularRow({t,i}:{t:Track;i:number}){
 const {current,playing,play,toggle}=usePlayer();const on=current===t.id;const [menu,setMenu]=useState<{x:number;y:number}|null>(null);
 const plays=100000+((t.id.charCodeAt(1)||0)*7919+i*31337)%900000;
 return <div className="group grid grid-cols-[32px_1fr_auto] md:grid-cols-[32px_4fr_2fr_1fr] gap-4 items-center px-3 py-2 rounded hover:bg-white/10" onDoubleClick={()=>play(t.id)} onContextMenu={e=>{e.preventDefault();setMenu({x:e.clientX,y:e.clientY})}}>
  <button aria-label={on&&playing?"Pause":"Play"} title={on&&playing?"Pause":"Play"} onClick={()=>on&&playing?toggle():play(t.id)} className="text-muted w-6 text-center"><span className={`group-hover:hidden ${on?"text-accent":""}`}>{i+1}</span><span className="hidden group-hover:inline text-white">{on&&playing?<Pause size={16} fill="white"/>:<Play size={16} fill="white"/>}</span></button>
  <div className="flex items-center gap-3 min-w-0"><ImagePlaceholder src={t.cover} color={t.color} className="w-10"/><div className="min-w-0"><Link href={"/track/"+t.id} className={`block truncate hover:underline ${on?"text-accent":""}`}>{t.title}</Link><p className="text-sm text-muted truncate">{t.artist}</p></div></div>
  <p className="hidden md:block text-sm text-muted text-right pr-6">{num(plays)}</p><p className="text-sm text-muted text-right pr-2">{fmt(t.duration)}</p>
  {menu&&<TrackMenu t={t} x={menu.x} y={menu.y} onClose={()=>setMenu(null)}/>}</div>}
export default function Artist(){
 const {id}=useParams<{id:string}>();const a=artists.find(x=>x.id===id);const lib=useLibrary();const p=usePlayer();const m=useMounted();const [menu,setMenu]=useState(false);
 if(!a) return <p className="p-10 text-center text-xl font-bold">Artist not found</p>;
 const l=tracks.filter(t=>t.artist===a.name);const disc=albums.filter(x=>x.artist===a.name);const like=artists.filter(x=>x.id!==a.id).slice(0,5);const f=m&&lib.followed.includes(a.id);
 const listeners=`${(a.name.length*3.7+10).toFixed(1)}K monthly listeners`;
 const shuffle=()=>{const t=l[Math.floor(Math.random()*l.length)];if(t){p.set({shuffle:true});p.play(t.id)}};
 return <div className="min-h-full bg-panel">
  <div className="flex items-end gap-6 px-6 pt-16 pb-6" style={{background:a.color}}>
   <ImagePlaceholder color="rgba(0,0,0,.28)" className="w-[150px] md:w-[232px] shadow-2xl" rounded="rounded-full"/>
   <div className="min-w-0"><h1 className="text-5xl md:text-[88px] font-extrabold leading-none tracking-tight break-words">{a.name}</h1>
    <p className="flex items-center gap-2 mt-4 text-sm font-bold"><span className="w-6 h-6 rounded-full bg-[#9ee493] text-black grid place-items-center"><Check size={14} strokeWidth={3.5}/></span>Verified artist</p><p className="mt-2">{listeners} <span className="text-white/60 text-xs">(demo)</span></p></div></div>
  <div className="bg-black/45">
   <div className="px-6 py-6 flex items-center gap-6 relative"><PlayAllButton firstId={l[0]?.id}/>
    <Link href={disc[0]?`/album/${disc[0].id}`:`/artist/${a.id}/discography`} aria-label="Latest release" title="Latest release" className="w-14 h-14 rounded border-2 border-white/40 overflow-hidden shrink-0"><ImagePlaceholder color={disc[0]?.color??a.color} className="w-full" rounded="rounded-none"/></Link>
    <button aria-label="Shuffle" title="Shuffle" onClick={shuffle} className="text-muted hover:text-white"><Shuffle size={32} strokeWidth={1.5}/></button>
    <button onClick={()=>lib.toggleFollow(a.id)} className="border border-white/40 hover:border-white hover:scale-105 transition rounded-full px-4 py-1.5 text-sm font-bold">{f?"Following":"Follow"}</button>
    <button aria-label={`More options for ${a.name}`} title="More options" aria-haspopup="menu" onClick={()=>setMenu(x=>!x)} className="text-muted hover:text-white"><MoreHorizontal size={32}/></button>
    {menu&&<ArtistMenu a={a} onClose={()=>setMenu(false)}/>}</div>
   <div className="px-3 pb-6"><h2 className="text-2xl font-bold px-3 mb-3">Popular</h2>{l.length===0&&<p className="px-3 text-muted">No songs for this artist in the demo.</p>}{l.map((t,i)=><PopularRow key={t.id} t={t} i={i}/>)}</div></div>
  {disc.length>0&&<div className="px-6 mt-8"><div className="flex justify-between items-end mb-3"><h2 className="text-2xl font-bold">Discography</h2><Link href={`/artist/${a.id}/discography`} className="text-sm font-bold text-muted hover:underline hover:text-white">Show all</Link></div><div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-2">{disc.map(x=><CoverCard key={x.id} href={"/album/"+x.id} title={x.name} sub="Album" color={x.color}/>)}</div></div>}
  <div className="px-6 mt-8"><h2 className="text-2xl font-bold mb-3">About</h2><div className="bg-card rounded-lg p-5 max-w-[640px]"><p className="text-sm text-muted">Demo artist profile. Add a biography and listener stats in your own data.</p></div></div>
  <div className="px-6 mt-8 pb-8"><h2 className="text-2xl font-bold mb-3">Fans also like</h2><div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-2">{like.map(x=><CoverCard key={x.id} href={"/artist/"+x.id} title={x.name} sub="Artist" color={x.color} round/>)}</div></div></div>}
