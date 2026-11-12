"use client";
import { useRef } from "react";
import { usePlayer } from "@/store/player";
import LibrarySidebar from "./LibrarySidebar";
import NowPlayingPanel from "./NowPlayingPanel";
import { Fragment } from "react";
import { useCatalog } from "@/store/catalog";
// Layout row: Your Library | drag handle | main content | right panel.
// Dragging the handle resizes the library; far left collapses it, far right expands it over the main content.
export default function ShellBody({children}:{children:React.ReactNode}){
 const {libExpanded,set}=usePlayer();const ver=useCatalog(s=>s.ver);const drag=useRef(false);
 const apply=(x:number)=>{const w=x-8;
  if(w<160){if(!usePlayer.getState().libCollapsed)set({libCollapsed:true})}
  else if(w>640)set({libExpanded:true,libCollapsed:false})
  else set({libCollapsed:false,libExpanded:false,libWidth:Math.max(280,Math.min(w,560))})};
 const start=(e:React.PointerEvent)=>{e.preventDefault();drag.current=true;document.body.style.cursor="col-resize";document.body.style.userSelect="none";
  const mv=(ev:PointerEvent)=>{if(drag.current)apply(ev.clientX)};
  const up=()=>{drag.current=false;document.body.style.cursor="";document.body.style.userSelect="";window.removeEventListener("pointermove",mv);window.removeEventListener("pointerup",up)};
  window.addEventListener("pointermove",mv);window.addEventListener("pointerup",up)};
 const key=(e:React.KeyboardEvent)=>{const st=usePlayer.getState();
  if(e.key==="ArrowRight"){e.preventDefault();set({libCollapsed:false,libWidth:Math.min(560,st.libWidth+16)})}
  else if(e.key==="ArrowLeft"){e.preventDefault();if(st.libWidth<=280)set({libCollapsed:true});else set({libWidth:Math.max(280,st.libWidth-16)})}};
 return <div className="flex-1 flex px-2 min-h-0">
  <div className="hidden md:flex" style={libExpanded?{flex:1,minWidth:0}:undefined}><LibrarySidebar/></div>
  {!libExpanded&&<div role="separator" aria-orientation="vertical" aria-label="Resize Your Library" tabIndex={0} onPointerDown={start} onKeyDown={key} className="hidden md:block w-2 shrink-0 cursor-col-resize group relative outline-none"><span className="absolute inset-y-2 left-1/2 w-[3px] -translate-x-1/2 rounded bg-transparent group-hover:bg-white/25 group-focus-visible:bg-white/40"/></div>}
  <div className={`flex gap-2 min-h-0 min-w-0 ${libExpanded?"max-md:flex-1 md:flex-none":"flex-1"}`}>
   <main id="main" tabIndex={-1} className={`scroll flex-1 min-w-0 overflow-y-auto rounded-lg bg-gradient-to-b from-[#4f4f4f] to-panel to-[332px] ${libExpanded?"md:hidden":""}`}><Fragment key={ver}>{children}</Fragment></main>
   <NowPlayingPanel/></div></div>}
