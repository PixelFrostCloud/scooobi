"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Heart, Play } from "lucide-react";
import { usePlayer } from "@/store/player";
import ImagePlaceholder from "./ImagePlaceholder";
export type Item={image?:string;id:string;title:string;sub:string;href:string;color:string;round?:boolean;play?:string;check?:string;kind?:"liked"|"note"|"mix";band?:{label:string;color:string}};
export function Shelf({title,kicker,avatar,href="/search",children}:{title:string;kicker?:string;avatar?:React.ReactNode;href?:string;children:React.ReactNode}){
 return <section className="mt-10">
  <div className="flex items-end justify-between mb-4 pr-2">
   {avatar?<div className="flex items-center gap-3">{avatar}<div><p className="text-sm text-muted">{kicker}</p><h2 className="text-2xl font-bold leading-tight">{title}</h2></div></div>
   :<div>{kicker&&<p className="text-sm text-muted">{kicker}</p>}<h2 className="text-2xl font-bold leading-tight">{title}</h2></div>}
   <Link href={href} className="text-sm font-bold text-muted hover:underline hover:text-white">Show all</Link></div>
  <div className="flex -ml-3 -mr-4 md:-mr-10 overflow-x-auto no-sb">{children}</div></section>}
export function Card({item,fluid}:{item:Item;fluid?:boolean}){
 const r=useRouter();const {play}=usePlayer();
 const go=()=>r.push(item.href);
 return <div role="link" tabIndex={0} onClick={go} onKeyDown={e=>e.key==="Enter"&&go()} className={`group ${fluid?"w-full":"w-[178px] shrink-0"} p-3 rounded-lg hover:bg-[#1f1f1f] transition-colors cursor-pointer`}>
  <div className="relative">
   {item.kind==="liked"?<div className="relative aspect-square"><ImagePlaceholder color={item.color} className="w-[78%] absolute top-0 right-0"/><div className="absolute bottom-0 left-0 w-[40%] aspect-square rounded bg-[#4f46e5] grid place-items-center shadow-lg"><Heart size={22} fill="white"/></div></div>
   :<ImagePlaceholder src={item.image} color={item.kind==="note"?"#282828":item.color} className="w-full shadow-lg" rounded={item.round?"rounded-full":"rounded-md"}/>}
   {item.band&&<><span className="absolute top-2 left-2 w-4 h-4 rounded-full bg-white/80"/><div className="absolute bottom-0 inset-x-0 h-7 flex rounded-b-md overflow-hidden"><span className="w-2" style={{background:item.band.color,filter:"brightness(.8)"}}/><span className="flex-1 px-2 text-sm font-bold text-black flex items-center" style={{background:item.band.color}}>{item.band.label}</span></div></>}
   {item.play&&<button aria-label={`Play ${item.title}`} title="Play" onClick={e=>{e.stopPropagation();play(item.play)}} className="absolute bottom-2 right-2 w-12 h-12 rounded-full bg-accent text-black grid place-items-center shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 focus-visible:opacity-100 transition hover:scale-105"><Play size={20} fill="black"/></button>}</div>
  <p className="font-bold mt-3 truncate">{item.title}</p>
  {item.check?<p className="text-sm text-muted mt-1 flex items-center gap-1.5 truncate"><span className="w-4 h-4 rounded-full bg-accent text-black grid place-items-center shrink-0"><Check size={11} strokeWidth={3.5}/></span>{item.check}</p>
   :<p className="text-sm text-muted mt-1 line-clamp-2">{item.sub}</p>}</div>}
