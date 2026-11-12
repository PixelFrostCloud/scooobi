"use client";
import { create } from "zustand";
import { usePlayer } from "./player";
import { videoRef } from "@/lib/videoRef";
type V={id:string|null;playing:boolean;pos:number;dur:number;volume:number;muted:boolean;rate:number;mini:boolean;ended:boolean;buffering:boolean;err:boolean;handoff:boolean;startAt:number;prefer:"audio"|"video";pageSlot:HTMLElement|null;miniSlot:HTMLElement|null;
 open:(id:string)=>void;openLinked:(id:string,o:{start:number;play:boolean})=>void;close:()=>void;set:(p:Partial<V>)=>void;seek:(t:number)=>void;skip:(d:number)=>void};
export const useVideo=create<V>((set,get)=>({
 id:null,playing:false,pos:0,dur:0,volume:1,muted:false,rate:1,mini:false,ended:false,buffering:false,err:false,handoff:false,startAt:0,prefer:"audio",pageSlot:null,miniSlot:null,
 open:(id)=>{const s=get();if(s.id===id){set({mini:false});return}
  set({id,playing:true,pos:0,dur:0,mini:false,ended:false,buffering:true,err:false,handoff:false,startAt:0});usePlayer.getState().set({playing:false})},
 // Linked open: does NOT pause audio. Audio keeps playing until the video is playing and aligned (see lib/sync.ts).
 openLinked:(id,o)=>{const s=get();set({id,playing:o.play,pos:o.start,dur:s.id===id?s.dur:0,mini:!s.pageSlot,ended:false,buffering:true,err:false,handoff:o.play,startAt:o.start})},
 close:()=>set({id:null,playing:false,pos:0,dur:0,mini:false,ended:false,buffering:false,err:false,handoff:false,startAt:0}),
 set:(p)=>set(p),
 seek:(t)=>{const el=videoRef.el;if(el&&isFinite(t)){el.currentTime=Math.max(0,Math.min(t,el.duration||t));set({pos:el.currentTime,ended:false})}},
 skip:(d)=>{const el=videoRef.el;if(el)get().seek(el.currentTime+d)}}));
// Starting audio on its own (not through a linked handoff) stops the video, so only one thing plays at a time.
usePlayer.subscribe((s,prev)=>{const v=useVideo.getState();if(s.playing&&!prev.playing&&v.id&&!v.handoff)v.close()});
