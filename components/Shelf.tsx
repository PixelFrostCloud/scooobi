"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Heart, Play } from "lucide-react";
import { usePlayer } from "@/store/player";
import ImagePlaceholder from "./ImagePlaceholder";
import PlaylistArtwork from "./PlaylistArtwork";
export type Item={image?:string;images?:string[];id:string;title:string;sub:string;href:string;color:string;round?:boolean;play?:string;playIds?:string[];check?:string;reason?:string;kind?:"liked"|"note"|"mix"|"playlist";band?:{label:string;color:string}};
export function Shelf({title,kicker,avatar,href="/search",controls,children}:{title:string;kicker?:string;avatar?:React.ReactNode;href?:string;controls?:React.ReactNode;children:React.ReactNode}){
 const row=useRef<HTMLDivElement>(null);const [edges,setEdges]=useState({left:false,right:false});
 useEffect(()=>{const el=row.current;if(!el)return;const measure=()=>setEdges({left:el.scrollLeft>2,right:el.scrollLeft+el.clientWidth<el.scrollWidth-2});measure();el.addEventListener("scroll",measure,{passive:true});const ro=new ResizeObserver(measure);ro.observe(el);return()=>{el.removeEventListener("scroll",measure);ro.disconnect()}},[]);
 const scroll=(dir:-1|1)=>row.current?.scrollBy({left:dir*row.current.clientWidth*.8,behavior:"smooth"});
 return <section className="mt-10">
  <div className={`flex items-end justify-between gap-3 mb-4 pr-2 ${controls?"flex-col items-start sm:flex-row sm:items-end":""}`}>
   {avatar?<div className="flex items-center gap-3">{avatar}<div><p className="text-sm text-muted">{kicker}</p><h2 className="text-2xl font-bold leading-tight">{title}</h2></div></div>
   :<div className="min-w-0">{kicker&&<p className="text-sm text-muted">{kicker}</p>}<h2 className="text-2xl font-bold leading-tight">{title}</h2></div>}
   <div className={`flex shrink-0 items-center gap-3 ${controls?"w-full justify-between sm:w-auto sm:justify-end":""}`}>{controls}<Link href={href} className="text-sm font-bold text-muted hover:underline hover:text-white">Show all</Link></div></div>
  <div className="relative -ml-3 -mr-4 md:-mr-10 group/carousel">
   <div ref={row} className="flex overflow-x-auto no-sb scroll-smooth">{children}</div>
   {edges.left&&<button type="button" aria-label={`Scroll ${title} left`} onClick={()=>scroll(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#242424] text-white shadow-xl grid place-items-center opacity-0 pointer-events-none group-hover/carousel:opacity-100 group-hover/carousel:pointer-events-auto group-focus-within/carousel:opacity-100 group-focus-within/carousel:pointer-events-auto transition-opacity"><ChevronLeft size={24}/></button>}
   {edges.right&&<button type="button" aria-label={`Scroll ${title} right`} onClick={()=>scroll(1)} className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#242424] text-white shadow-xl grid place-items-center opacity-0 pointer-events-none group-hover/carousel:opacity-100 group-hover/carousel:pointer-events-auto group-focus-within/carousel:opacity-100 group-focus-within/carousel:pointer-events-auto transition-opacity"><ChevronRight size={24}/></button>}
  </div></section>}
export function Card({item,fluid}:{item:Item;fluid?:boolean}){
 const r=useRouter();const {play,startPlaylist}=usePlayer();
 const go=()=>r.push(item.href);
 const shape=item.round?"rounded-full":"rounded-md";
 return <div role="link" tabIndex={0} onClick={go} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go()}}}
  className={`group ${fluid?"w-full":"w-[128px] shrink-0 sm:w-[144px] md:w-[160px] lg:w-[176px] xl:w-[192px] 2xl:w-[208px]"} p-2 sm:p-2.5 md:p-3 rounded-md hover:bg-[#1f1f1f] focus-visible:bg-[#1f1f1f] transition-colors cursor-pointer`}>
  <div className="relative">
   <div className={`relative aspect-square overflow-hidden ${shape} bg-card`} style={{backgroundColor:item.color}}>
    {item.kind==="liked"
     ?<div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-indigo-600 to-fuchsia-600">
       <Heart size={56} fill="white" className="text-white"/>
      </div>
     :item.image?<ImagePlaceholder src={item.image} color={item.kind==="note"?"#282828":item.color} className="h-full w-full" rounded={shape}/>
     :item.images?.length===1?<ImagePlaceholder src={item.images[0]} color={item.color} className="h-full w-full" rounded={shape}/>
     :item.images&&item.images.length>1?<div className="absolute inset-0 grid grid-cols-2 grid-rows-2">{item.images.slice(0,4).map((image,index)=><ImagePlaceholder key={`${item.id}-${index}`} src={image} color={item.color} className="h-full w-full" rounded="rounded-none"/>)}</div>
     :item.kind==="playlist"?<PlaylistArtwork className="absolute inset-0"/>
     :<ImagePlaceholder color={item.kind==="note"?"#282828":item.color} className="h-full w-full" rounded={shape}/>}
    {item.band&&<div className="absolute inset-x-0 bottom-0 flex h-8 items-center"><span className="h-full w-2" style={{background:item.band.color,filter:"brightness(.8)"}}/><span className="flex h-full flex-1 items-center px-2 text-sm font-bold text-black" style={{background:item.band.color}}>{item.band.label}</span></div>}
   </div>
   {(item.play||item.playIds?.length)&&<button aria-label={`Play ${item.title}`} title={`Play ${item.title}`} onClick={e=>{e.stopPropagation();if(item.playIds?.length)startPlaylist(item.playIds);else if(item.play)play(item.play)}} className={`absolute z-10 grid h-10 w-10 translate-y-2 place-items-center rounded-full bg-accent text-black opacity-0 shadow-lg transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 hover:scale-105 focus-visible:opacity-100 sm:h-11 sm:w-11 lg:h-12 lg:w-12 ${item.round?"-bottom-1 -right-1":"bottom-2 right-2"}`}>
     <Play size={20} fill="currentColor"/>
    </button>}
  </div>
  <p className="mt-3 truncate text-sm font-bold">{item.title}</p>
  {item.check?<p className="mt-1 flex items-center gap-1.5 truncate text-sm text-muted"><span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-accent text-black"><Check size={11} strokeWidth={3.5}/></span>{item.check}</p>
   :<p className="mt-1 line-clamp-2 text-sm text-muted">{item.sub}</p>}
  {item.reason&&<p className="mt-1 line-clamp-1 text-sm text-muted">{item.reason}</p>}
 </div>}
