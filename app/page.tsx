"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Play } from "lucide-react";
import { albums, artists, quickPicks, stations, tracks, videos } from "@/lib/data";
import { usePlayer } from "@/store/player";
import { useLibrary } from "@/store/library";
import { useMounted } from "@/hooks/useMounted";
import ImagePlaceholder from "@/components/ImagePlaceholder";
import VideoCard from "@/components/VideoCard";
import { Card, Item, Shelf } from "@/components/Shelf";
import { artItem, albItem, trkItem, MIXES, mixItem } from "@/lib/homeItems";
const PAL=["#5b4b8a","#a0522d","#2f6f7e","#8a3045","#55703a","#8a6d2b"];
const firstTrack=(a:string)=>tracks.find(t=>t.artist===a)?.id;
function Station({s,i}:{s:typeof stations[number];i:number}){
 const c=(k:number)=>PAL[(i+k)%PAL.length];
 return <div className="w-[178px] shrink-0 p-3 rounded-lg hover:bg-[#1f1f1f] transition-colors">
  <div className="relative aspect-square rounded-md overflow-hidden text-black" style={{background:s.c}}>
   <span className="absolute top-2 left-2 w-4 h-4 rounded-full bg-black"/><span className="absolute top-2 right-2 text-[10px] font-extrabold tracking-[0.15em]">RADIO</span>
   <span className="absolute w-[34%] aspect-square rounded-full top-[26%] -left-[8%]" style={{background:c(1)}}/><span className="absolute w-[34%] aspect-square rounded-full top-[26%] -right-[8%]" style={{background:c(3)}}/>
   <span className="absolute w-[52%] aspect-square rounded-full top-[18%] left-1/2 -translate-x-1/2 shadow-lg" style={{background:c(2)}}/>
   <span className="absolute left-2 bottom-2 right-2 text-[22px] font-extrabold leading-none truncate">{s.n}</span></div>
  <p className="text-sm text-muted mt-3 line-clamp-2">{s.d}</p></div>}
export default function Home(){
 const {play,liked}=usePlayer();const {playlists}=useLibrary();const m=useMounted();
 const [tab,setTab]=useState("All");const root=useRef<HTMLDivElement>(null);const grid=useRef<HTMLDivElement>(null);const [w,setW]=useState(0);const [sy,setSy]=useState(0);
 useEffect(()=>{const el=grid.current;if(!el)return;const ro=new ResizeObserver(e=>setW(e[0].contentRect.width));ro.observe(el);return()=>ro.disconnect()},[]);
 useEffect(()=>{const sc=root.current?.closest("main");if(!sc)return;const h=()=>setSy(sc.scrollTop);sc.addEventListener("scroll",h,{passive:true});return()=>sc.removeEventListener("scroll",h)},[]);
 const cols=w>=720?4:2;const k=Math.min(1,sy/300);
 const mix=(a:number,b:number)=>Math.round(a+(b-a)*k);const hdr=`rgba(${mix(79,18)},${mix(79,18)},${mix(79,18)},${Math.min(1,sy/40)})`;
 const recents:Item[]=[...(m?playlists.slice(0,2).map(p=>({id:p.id,title:p.name,sub:"",check:"Playlist added",href:"/playlist/"+p.id,color:p.color,image:p.image,kind:"note" as const})):[]),
  {id:"liked",title:"Liked Songs",sub:"",check:`${m?liked.length:0} songs added`,href:"/liked-songs",color:albums[0].color,kind:"liked"},...albums.map(albItem)];
 const focus=artists.find(a=>a.name==="Orbit Club")!;
 return <div ref={root}>
  <div className="sticky top-0 z-10 px-4 md:px-10 pt-5 pb-4" style={{backgroundColor:hdr}}><div className="flex gap-2">{["All","Music"].map(x=><button key={x} onClick={()=>setTab(x)} className={`px-3 h-8 rounded-full text-sm ${tab===x?"bg-white text-black":"bg-white/10 hover:bg-white/20"}`}>{x}</button>)}<Link href="/audiobooks" className="px-3 h-8 rounded-full text-sm bg-white/10 hover:bg-white/20 inline-flex items-center">Audiobooks</Link></div></div>
  <div className="px-4 md:px-10 pb-8">
   <div ref={grid} className="grid gap-2" style={{gridTemplateColumns:`repeat(${cols},minmax(0,1fr))`}}>{quickPicks.map((q,i)=><button key={i} onClick={()=>play(tracks[i%tracks.length].id)} className="group flex items-center bg-white/10 hover:bg-white/20 rounded overflow-hidden h-12 text-left relative transition-colors">
    <ImagePlaceholder color={q.color} className="h-full w-12" rounded="rounded-none"/><span className="px-3 text-sm font-bold flex-1 truncate">{q.name}</span>
    <span className="absolute right-2 w-8 h-8 rounded-full bg-accent text-black grid place-items-center opacity-0 group-hover:opacity-100 shadow-lg transition"><Play size={16} fill="black"/></span></button>)}</div>
   <Shelf kicker="Non-stop music based on your favorite songs and artists." title="Recommended Stations" href="/radio">{stations.map((s,i)=><Station key={s.n} s={s} i={i}/>)}</Shelf>
   <Shelf title="Your favorite artists" href="/section/favorite-artists">{artists.map(a=><Card key={a.id} item={artItem(a)}/>)}</Shelf>
   <Shelf title="Recents" href="/recently-played">{recents.map(i=><Card key={i.id} item={i}/>)}</Shelf>
   <Shelf title="Jump back in" href="/section/jump-back-in">{[artItem(artists[2]),...albums.map(albItem)].map(i=><Card key={i.id} item={i}/>)}</Shelf>
   <Shelf title="Albums featuring songs you like" href="/section/albums">{albums.map(a=><Card key={a.id} item={albItem(a)}/>)}</Shelf>
   <Shelf kicker="Inspired by your recent activity" title="Recommended for today" href="/section/recommended">{tracks.map(t=><Card key={t.id} item={trkItem(t)}/>)}</Shelf>
   <Shelf kicker="More like" title={focus.name} href={"/artist/"+focus.id} avatar={<ImagePlaceholder color={focus.color} className="w-12" rounded="rounded-full"/>}>{tracks.filter(t=>t.artist!==focus.name).map(t=><Card key={t.id} item={trkItem(t)}/>)}</Shelf>
   <Shelf title="Your top mixes" href="/section/top-mixes">{MIXES.map((_,i)=><Card key={i} item={mixItem(i)}/>)}</Shelf>
   <section className="mt-10"><p className="text-sm text-muted mb-3">More like {focus.name}</p>
    <div className="max-w-[456px] rounded-lg bg-[#2a2a2a] p-4 flex items-center gap-4 hover:bg-[#333] transition-colors"><div className="w-[100px] h-[100px] shrink-0 rounded bg-[#b8372b] p-2 text-[11px] font-bold text-[#f5d442] leading-tight">Golden Era Hits</div>
     <div className="min-w-0"><p className="text-3xl font-extrabold leading-tight">Golden Era Hits</p><p className="text-sm text-muted mt-1">Playlist • Sonora</p></div></div></section>
   <section className="mt-10"><div className="flex justify-between items-end mb-4 pr-2"><h2 className="text-2xl font-bold">Music Videos</h2><Link href="/video" className="text-sm font-bold text-muted hover:underline hover:text-white">Show all</Link></div>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 -mx-3">{videos.slice(0,3).map(v=><VideoCard key={v.id} v={v}/>)}</div></section></div></div>}
