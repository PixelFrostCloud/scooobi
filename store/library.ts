"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useUI } from "./ui";
export type Playlist={image?:string;id:string;name:string;desc:string;public:boolean;tracks:string[];color:string;kind:string};
type L={deleted:Playlist[];restore:(id:string)=>void;purge:(id:string)=>void;setFolder:(pid:string,fid:string|null)=>void;counter:number;playlists:Playlist[];followed:string[];saved:string[];history:string[];modal:string|null;
 openModal:(k:string|null)=>void;create:(p:Omit<Playlist,"id"|"tracks">)=>string;update:(id:string,p:Partial<Playlist>)=>void;remove:(id:string)=>void;
 addTrack:(id:string,t:string,quiet?:boolean)=>void;removeTrack:(id:string,t:string)=>void;move:(id:string,from:number,to:number)=>void;
 toggleFollow:(id:string)=>void;toggleSave:(id:string)=>void;addHistory:(q:string)=>void;clearHistory:()=>void};
export const useLibrary=create<L>()(persist((set,get)=>({
 deleted:[],restore:(id)=>set(s=>{const p=s.deleted.find(x=>x.id===id);return p?{deleted:s.deleted.filter(x=>x.id!==id),playlists:[p,...s.playlists]}:s}),purge:(id)=>set(s=>({deleted:s.deleted.filter(x=>x.id!==id)})),setFolder:(pid,fid)=>set(s=>({playlists:s.playlists.map(x=>{if(x.kind!=="Folder")return x;const t=x.tracks.filter(y=>y!==pid);return x.id===fid?{...x,tracks:[...t,pid]}:{...x,tracks:t}})})),counter:0,playlists:[],followed:[],saved:[],history:[],modal:null,
 openModal:(modal)=>set({modal}),
 create:(p)=>{const id="pl"+Date.now();set(s=>({counter:s.counter+1,playlists:[{...p,id,tracks:[]},...s.playlists]}));return id},
 update:(id,p)=>set(s=>({playlists:s.playlists.map(x=>x.id===id?{...x,...p}:x)})),
 remove:(id)=>set(s=>({deleted:[...s.playlists.filter(x=>x.id===id),...s.deleted].slice(0,20),playlists:s.playlists.filter(x=>x.id!==id)})),
 addTrack:(id,t,quiet)=>{const p=get().playlists.find(x=>x.id===id);if(!p||p.tracks.includes(t))return;set(s=>({playlists:s.playlists.map(x=>x.id===id?{...x,tracks:[...x.tracks,t]}:x)}));if(!quiet)useUI.getState().notify(`Added to ${p.name}`)},
 removeTrack:(id,t)=>set(s=>({playlists:s.playlists.map(x=>x.id===id?{...x,tracks:x.tracks.filter(y=>y!==t)}:x)})),
 move:(id,from,to)=>set(s=>({playlists:s.playlists.map(x=>{if(x.id!==id||to<0||to>=x.tracks.length)return x;const a=[...x.tracks];const [m]=a.splice(from,1);a.splice(to,0,m);return{...x,tracks:a}})})),
 toggleFollow:(id)=>{const on=get().followed.includes(id);set(s=>({followed:on?s.followed.filter(x=>x!==id):[...s.followed,id]}));useUI.getState().notify(on?"Removed from Your Library":"Added to Your Library")},
 toggleSave:(id)=>{const on=get().saved.includes(id);set(s=>({saved:on?s.saved.filter(x=>x!==id):[...s.saved,id]}));useUI.getState().notify(id.startsWith("ev-")?(on?"Removed from interested events":"Marked as interested"):on?"Removed from Your Library":"Added to Your Library")},
 addHistory:(q)=>set(s=>({history:[q,...s.history.filter(x=>x!==q)].slice(0,8)})),
 clearHistory:()=>set({history:[]})}),
 {name:"sonora-library",partialize:s=>({deleted:s.deleted,counter:s.counter,playlists:s.playlists,followed:s.followed,saved:s.saved,history:s.history})}));
