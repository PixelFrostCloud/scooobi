"use client";
import { create } from "zustand";
import { usePlayer } from "./player";
import { videos } from "@/lib/data";
import { useUI } from "./ui";
import { videoRef } from "@/lib/videoRef";
import { usePlan } from "./plan";
import { canWatchVideos } from "@/lib/entitlements";
type V={id:string|null;playing:boolean;pos:number;dur:number;volume:number;muted:boolean;rate:number;mini:boolean;ended:boolean;buffering:boolean;err:boolean;handoff:boolean;startAt:number;prefer:"audio"|"video";pageSlot:HTMLElement|null;miniSlot:HTMLElement|null;queue:string[];
 open:(id:string)=>void;openLinked:(id:string,o:{start:number;play:boolean;mini?:boolean})=>void;close:()=>void;set:(p:Partial<V>)=>void;seek:(t:number)=>void;skip:(d:number)=>void;playNext:(id:string)=>void;addToQueue:(id:string)=>void;removeFromQueue:(id:string)=>void};
export const useVideo=create<V>((set,get)=>({
 id:null,playing:false,pos:0,dur:0,volume:1,muted:false,rate:1,mini:false,ended:false,buffering:false,err:false,handoff:false,startAt:0,prefer:"audio",pageSlot:null,miniSlot:null,queue:[],
 open:(id)=>{const plan=usePlan.getState();if(!canWatchVideos(plan.entitlements,plan.plan,plan.expiresAt)){useUI.getState().notify("Videos are available with a Premium plan.");useUI.getState().open("premium");return}const s=get();if(s.id===id){set({mini:false,playing:true,ended:false});return}
  set({id,playing:true,pos:0,dur:0,mini:false,ended:false,buffering:true,err:false,handoff:false,startAt:0});usePlayer.getState().set({playing:false})},
 // Linked open: does NOT pause audio. Audio keeps playing until the video is playing and aligned (see lib/sync.ts).
 openLinked:(id,o)=>{const plan=usePlan.getState();if(!canWatchVideos(plan.entitlements,plan.plan,plan.expiresAt)){useUI.getState().notify("Videos are available with a Premium plan.");useUI.getState().open("premium");return}const s=get();set({id,playing:o.play,pos:o.start,dur:s.id===id?s.dur:0,mini:o.mini??true,ended:false,buffering:true,err:false,handoff:o.play,startAt:o.start})},
 close:()=>set({id:null,playing:false,pos:0,dur:0,mini:false,ended:false,buffering:false,err:false,handoff:false,startAt:0}),
 set:(p)=>set(p.queue?{...p,queue:p.queue.filter(id=>videos.some(video=>video.id===id))}:p),
 playNext:(id)=>{if(id===get().id){useUI.getState().notify("This video is already playing.");return}if(!videos.some(video=>video.id===id)){useUI.getState().notify("This video is no longer available.");return}set(s=>({queue:[id,...s.queue.filter(item=>item!==id)]}));useUI.getState().notify("Video will play next")},
 addToQueue:(id)=>{if(id===get().id){useUI.getState().notify("This video is already playing.");return}if(!videos.some(video=>video.id===id)){useUI.getState().notify("This video is no longer available.");return}if(get().queue.includes(id)){useUI.getState().notify("Video is already in the queue.");return}set(s=>({queue:[...s.queue,id]}));useUI.getState().notify("Added to video queue")},
 removeFromQueue:(id)=>set(s=>({queue:s.queue.filter(item=>item!==id)})),
 seek:(t)=>{const el=videoRef.el;if(el&&isFinite(t)){el.currentTime=Math.max(0,Math.min(t,el.duration||t));set({pos:el.currentTime,ended:false})}},
 skip:(d)=>{const el=videoRef.el;if(el)get().seek(el.currentTime+d)}}));
// Starting audio on its own (not through a linked handoff) stops the video, so only one thing plays at a time.
usePlayer.subscribe((s,prev)=>{const v=useVideo.getState();if(s.playing&&!prev.playing&&v.id&&!v.handoff)v.close()});
