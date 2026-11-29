"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { isDatabaseTrackId, tracks } from "@/lib/data";
import { useUI } from "./ui";
import { useStudio } from "./studio";
import { useSettings } from "./settings";
import { useAuth } from "./auth";
import { useMixes } from "./mixes";
import { recordListenerSongSignal } from "@/lib/api";
import { useLibrary } from "./library";
type S={current:string;playing:boolean;volume:number;shuffle:boolean;repeat:boolean;liked:string[];recent:string[];queue:string[];sequence:string[];sequenceIndex:number;transitionSeconds:number;startPlaylist:(ids:string[],transitionSeconds?:number)=>void;blocked:string[];toggleBlock:(a:string)=>void;libWidth:number;sleepAt:number|null;setSleep:(m:number|null)=>void;playNext:(id:string)=>void;moveQueue:(from:number,to:number)=>void;addToQueue:(id:string)=>void;removeFromQueue:(i:number)=>void;rightOpen:boolean;rightView:"now"|"queue"|"recent"|"friends"|"connect";libExpanded:boolean;libCollapsed:boolean;
 play:(id?:string)=>void;toggle:()=>void;next:()=>void;prev:()=>void;setVolume:(v:number)=>void;toggleLike:(id:string)=>void;set:(p:Partial<S>)=>void};
let mixSyncWarningShown=false;
let activitySyncWarningShown=false;
const allowedByExplicitPreference=(id:string)=>useSettings.getState().explicit||!tracks.find(track=>track.id===id)?.explicit;
const explicitBlocked=()=>useUI.getState().notify("Explicit music is turned off in Settings.");
function recordMixSignal(trackId:string,signal:{action:"play"}|{action:"like";liked:boolean}){
 const match=/^[bu]_([0-9a-f-]{36})$/i.exec(trackId);
 if(!match||!useAuth.getState().user||useSettings.getState().privateSession)return;
 void recordListenerSongSignal(match[1],signal).then(result=>{useMixes.getState().setMixes(result.mixes);if(result.recorded)void useLibrary.getState().refreshActivityRemote().catch(()=>{if(!activitySyncWarningShown){activitySyncWarningShown=true;useUI.getState().notify("Recent listening activity could not sync. Check your connection.")}})}).catch(()=>{
  if(!mixSyncWarningShown){mixSyncWarningShown=true;useUI.getState().notify("Listening signals could not sync to your mixes. Check your connection.")}
 });
}
export const usePlayer=create<S>()(persist((set,get)=>({
 current:"",playing:false,volume:0.8,shuffle:false,repeat:false,liked:[],recent:[],queue:[],sequence:[],sequenceIndex:0,transitionSeconds:0,startPlaylist:(ids,transitionSeconds=0)=>{const list=ids.filter(id=>tracks.some(t=>t.id===id)&&allowedByExplicitPreference(id));if(!list.length){if(ids.some(id=>!allowedByExplicitPreference(id)))explicitBlocked();return}if(list.length<ids.length)explicitBlocked();set({sequence:list,sequenceIndex:0,transitionSeconds:Math.max(0,Math.min(12,transitionSeconds)),playing:true,current:list[0]});recordMixSignal(list[0],{action:"play"})},blocked:[],toggleBlock:(a)=>{const on=get().blocked.includes(a);set(s=>({blocked:on?s.blocked.filter(x=>x!==a):[...s.blocked,a]}));useUI.getState().notify(on?`Will play ${a} again`:`Won't play ${a}`)},libWidth:296,sleepAt:null,setSleep:(m)=>set({sleepAt:m?Date.now()+m*60000:null}),playNext:(id)=>{if(!isDatabaseTrackId(id)){useUI.getState().notify("Only published catalog songs can be added to the queue.");return}if(!allowedByExplicitPreference(id)){explicitBlocked();return}set(s=>({queue:[id,...s.queue.filter(item=>item!==id)]}));useUI.getState().notify("Playing next")},moveQueue:(from,to)=>set(s=>{if(to<0||to>=s.queue.length)return s;const a=[...s.queue];const [x]=a.splice(from,1);a.splice(to,0,x);return{queue:a}}),addToQueue:(id)=>{if(!isDatabaseTrackId(id)){useUI.getState().notify("Only published catalog songs can be added to the queue.");return}if(!allowedByExplicitPreference(id)){explicitBlocked();return}set(s=>({queue:s.queue.includes(id)?s.queue:[...s.queue,id]}));useUI.getState().notify("Added to queue")},removeFromQueue:(i)=>set(s=>({queue:s.queue.filter((_,k)=>k!==i)})),rightOpen:true,rightView:"now",libExpanded:false,libCollapsed:false,
 play:(id)=>{const current=id??get().current;if(!current)return;if(!allowedByExplicitPreference(current)){explicitBlocked();return}set(s=>{const keepSequence=!id||s.sequence[s.sequenceIndex]===id;return{current,playing:true,...(keepSequence?{}:{sequence:[],sequenceIndex:0,transitionSeconds:0}),recent:useSettings.getState().privateSession?s.recent:[current,...s.recent.filter(x=>x!==current)].slice(0,20)}});if(id)recordMixSignal(current,{action:"play"})},
 toggle:()=>set(s=>s.current?({playing:!s.playing}):({playing:false})),
 next:()=>{const s=get();const queueIndex=s.queue.findIndex(id=>isDatabaseTrackId(id)&&allowedByExplicitPreference(id));if(queueIndex>=0){const n=s.queue[queueIndex];set({queue:s.queue.filter((_,index)=>index!==queueIndex),sequence:[],sequenceIndex:0,transitionSeconds:0});s.play(n);return}if(s.queue.length)set({queue:[]});if(s.sequence.length){const nextIndex=s.sequence.findIndex((id,index)=>index>s.sequenceIndex&&allowedByExplicitPreference(id));if(nextIndex>=0){set({sequenceIndex:nextIndex});s.play(s.sequence[nextIndex]);return}set({sequence:[],sequenceIndex:0,transitionSeconds:0})}
 const i=tracks.findIndex(t=>t.id===s.current);const pool=tracks.filter(t=>isDatabaseTrackId(t.id)&&allowedByExplicitPreference(t.id)&&!s.blocked.includes(t.artist));if(!pool.length){set({playing:false});return}
  let n=pool[0];if(s.shuffle)n=pool[Math.floor(Math.random()*pool.length)];else{const afterCurrent=pool.filter(track=>tracks.findIndex(item=>item.id===track.id)>i);n=afterCurrent[0]??pool[0]}s.play(n.id)},
 prev:()=>{const s=get();if(s.sequence.length&&s.sequenceIndex>0){let index=s.sequenceIndex-1;while(index>=0&&!allowedByExplicitPreference(s.sequence[index]))index--;if(index>=0){set({sequenceIndex:index});s.play(s.sequence[index]);return}}const pool=tracks.filter(t=>isDatabaseTrackId(t.id)&&allowedByExplicitPreference(t.id)&&!s.blocked.includes(t.artist));if(!pool.length){set({playing:false});return}const i=pool.findIndex(t=>t.id===s.current);const n=i>0?pool[i-1]:pool[pool.length-1];s.play(n.id)},
 setVolume:(volume)=>set({volume}),
 toggleLike:(id)=>{const on=get().liked.includes(id);set(s=>({liked:on?s.liked.filter(x=>x!==id):[...s.liked,id]}));if(id.startsWith("u_"))useStudio.getState().recordLike(id.slice(2),!on);if(id.startsWith("b_"))recordMixSignal(id,{action:"like",liked:!on});useUI.getState().notify(on?"Removed from Liked Songs":"Added to Liked Songs")},
 set:(p)=>{if(p.queue)set({...p,queue:p.queue.filter(isDatabaseTrackId)});else set(p)}}), {name:"sonora-player",partialize:s=>({current:s.current,volume:s.volume,shuffle:s.shuffle,repeat:s.repeat,liked:s.liked,recent:s.recent,queue:s.queue,rightOpen:s.rightOpen,blocked:s.blocked,libWidth:s.libWidth}),onRehydrateStorage:()=>state=>{
  if(!state)return;
  const isCatalogId=(id:string)=>isDatabaseTrackId(id);
  const current=isCatalogId(state.current)?state.current:"";
  state.set({
   current,
   playing:current?state.playing:false,
   liked:state.liked.filter(isCatalogId),
   recent:state.recent.filter(isCatalogId),
   queue:state.queue.filter(isCatalogId),
  });
 }}));
