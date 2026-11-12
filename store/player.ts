"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { tracks } from "@/lib/data";
import { useUI } from "./ui";
import { useStudio } from "./studio";
type S={current:string;playing:boolean;volume:number;shuffle:boolean;repeat:boolean;liked:string[];recent:string[];queue:string[];blocked:string[];toggleBlock:(a:string)=>void;libWidth:number;sleepAt:number|null;setSleep:(m:number|null)=>void;playNext:(id:string)=>void;moveQueue:(from:number,to:number)=>void;addToQueue:(id:string)=>void;removeFromQueue:(i:number)=>void;rightOpen:boolean;rightView:"now"|"queue"|"friends"|"connect";libExpanded:boolean;libCollapsed:boolean;
 play:(id?:string)=>void;toggle:()=>void;next:()=>void;prev:()=>void;setVolume:(v:number)=>void;toggleLike:(id:string)=>void;set:(p:Partial<S>)=>void};
export const usePlayer=create<S>()(persist((set,get)=>({
 current:tracks[0].id,playing:false,volume:0.8,shuffle:false,repeat:false,liked:[],recent:[],queue:[],blocked:[],toggleBlock:(a)=>{const on=get().blocked.includes(a);set(s=>({blocked:on?s.blocked.filter(x=>x!==a):[...s.blocked,a]}));useUI.getState().notify(on?`Will play ${a} again`:`Won't play ${a}`)},libWidth:296,sleepAt:null,setSleep:(m)=>set({sleepAt:m?Date.now()+m*60000:null}),playNext:(id)=>{set(s=>({queue:[id,...s.queue]}));useUI.getState().notify("Playing next")},moveQueue:(from,to)=>set(s=>{if(to<0||to>=s.queue.length)return s;const a=[...s.queue];const [x]=a.splice(from,1);a.splice(to,0,x);return{queue:a}}),addToQueue:(id)=>{set(s=>({queue:[...s.queue,id]}));useUI.getState().notify("Added to queue")},removeFromQueue:(i)=>set(s=>({queue:s.queue.filter((_,k)=>k!==i)})),rightOpen:true,rightView:"now",libExpanded:false,libCollapsed:false,
 play:(id)=>set(s=>({current:id??s.current,playing:true,recent:[id??s.current,...s.recent.filter(x=>x!==(id??s.current))].slice(0,20)})),
 toggle:()=>set(s=>({playing:!s.playing})),
 next:()=>{const s=get();if(s.queue.length){const [n,...rest]=s.queue;set({queue:rest});s.play(n);return}
  const i=tracks.findIndex(t=>t.id===s.current);const pool=tracks.filter(t=>!s.blocked.includes(t.artist));if(!pool.length){set({playing:false});return}
  let n=pool[0];if(s.shuffle)n=pool[Math.floor(Math.random()*pool.length)];else{for(let k=1;k<=tracks.length;k++){const c=tracks[(i+k)%tracks.length];if(!s.blocked.includes(c.artist)){n=c;break}}}s.play(n.id)},
 prev:()=>{const s=get();const i=tracks.findIndex(t=>t.id===s.current);let n=tracks[(i-1+tracks.length)%tracks.length];
  for(let k=1;k<=tracks.length;k++){const c=tracks[(i-k+tracks.length*2)%tracks.length];if(!s.blocked.includes(c.artist)){n=c;break}}s.play(n.id)},
 setVolume:(volume)=>set({volume}),
 toggleLike:(id)=>{const on=get().liked.includes(id);set(s=>({liked:on?s.liked.filter(x=>x!==id):[...s.liked,id]}));if(id.startsWith("u_"))useStudio.getState().recordLike(id.slice(2),!on);useUI.getState().notify(on?"Removed from Liked Songs":"Added to Liked Songs")},
 set:(p)=>set(p as any)}),{name:"sonora-player",partialize:s=>({current:s.current,volume:s.volume,shuffle:s.shuffle,repeat:s.repeat,liked:s.liked,recent:s.recent,queue:s.queue,rightOpen:s.rightOpen,blocked:s.blocked,libWidth:s.libWidth})}));
