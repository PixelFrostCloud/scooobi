"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Album, Bucket, Comment, Member, Profile, Song, Stats, Withdrawal } from "@/lib/studio/types";
import { delBlob } from "@/lib/studio/blob";
import { isrcFor, uid } from "@/lib/studio/util";
import { useAdmin } from "./admin";
import { deleteStudioAlbum, deleteStudioSong, saveStudioAlbum, submitStudioSong, updateStudioProfile, updateStudioSong } from "@/lib/api";
import { useUI } from "./ui";
export const RATE_UGX=4;            // demo earnings per counted stream
export const ARTIST_FEE_UGX=30000;  // one-time artist registration fee (demo, not charged)
export const MIN_PAYOUT_UGX=20000;
export const RATE=()=>useAdmin.getState().config.streamRate;
export const FEE=()=>useAdmin.getState().config.artistFee;
export const MIN_PAYOUT=()=>useAdmin.getState().config.minPayout;
const songSyncTimers=new Map<string,ReturnType<typeof setTimeout>>();const albumSyncTimers=new Map<string,ReturnType<typeof setTimeout>>();const albumCreateRequests=new Map<string,Promise<{album:any}>>();let profileSyncTimer:ReturnType<typeof setTimeout>|undefined;let profileSyncRevision=0;let profileSyncRequest:Promise<unknown>=Promise.resolve();
type SongSaveStatus={state:"saving"|"saved"|"error";message?:string};
export const useStudioSaveStatus=create<{songs:Record<string,SongSaveStatus>;set:(id:string,status:SongSaveStatus)=>void}>(set=>({songs:{},set:(id,status)=>set(s=>({songs:{...s.songs,[id]:status}}))}));
type ProfileSaveStatus={state:"idle"|"saving"|"saved"|"error";message?:string};
export const useStudioProfileSaveStatus=create<{status:ProfileSaveStatus;set:(status:ProfileSaveStatus)=>void}>(set=>({status:{state:"idle"},set:(status)=>set({status})}));
const pendingSongUpdates=new Map<string,Partial<Song>>();const songSyncRequests=new Map<string,Promise<unknown>>();const songSyncRevision=new Map<string,number>();
const today=()=>new Date().toISOString().slice(0,10);
const empty=():Bucket=>({streams:0,watchSec:0,shares:0,likes:0,earnedUgx:0});
function upd(stats:Stats,id:string,day:string,f:(b:Bucket)=>Bucket):Stats{const d={...(stats[id]??{})};d[day]=f(d[day]??empty());return {...stats,[id]:d}}
const rnd=(a:number,b:number)=>Math.floor(a+Math.random()*(b-a+1));
export const defaultProfile:Profile={active:false,artistName:"",bio:"",country:"Uganda",fullName:"",contactEmail:"",phone:"",address:"",city:"",postalCode:"",taxId:"",payout:"",feePaidAt:null,verified:false,avatarId:null,bannerId:null,links:{instagram:"",x:"",youtube:"",website:""},defaults:{visibility:"private",license:"All rights reserved",explicit:false,genre:"Afrobeats",language:"English"},radioOn:true,radioTitle:"",radioDesc:""};
type S={profile:Profile;songs:Song[];albums:Album[];stats:Stats;events:{t:number;s:string;k:"stream"|"share"}[];comments:Comment[];withdrawals:Withdrawal[];team:Member[];notes:{id:string;t:number;text:string;read:boolean}[];feedback:{id:string;t:number;text:string}[];counter:number;
 become:(name:string)=>void;setProfile:(p:Partial<Profile>)=>void;saveProfileNow:()=>Promise<void>;addSong:(p?:Partial<Song>)=>string;updateSong:(id:string,p:Partial<Song>)=>void;deleteSong:(id:string)=>void;
 addAlbum:(p?:Partial<Album>)=>string;updateAlbum:(id:string,p:Partial<Album>)=>void;saveAlbumNow:(id:string,p:Partial<Album>)=>Promise<void>;deleteAlbum:(id:string)=>void;
 publish:(id:string,v:"public"|"scheduled")=>"live"|"pending";recordStream:(id:string)=>void;addWatch:(id:string,sec:number,medium:"audio"|"video")=>void;recordShare:(id:string)=>void;recordLike:(id:string,on:boolean)=>void;simulate:()=>void;
 withdraw:(amount:number)=>void;addNote:(text:string)=>void;readNotes:()=>void;replyComment:(id:string,text:string)=>void;patchComment:(id:string,p:Partial<Comment>)=>void;
 addMember:(email:string,role:Member["role"])=>void;removeMember:(id:string)=>void;sendFeedback:(text:string)=>void;resetStudio:()=>void};
const profileUpdatePayload=(profile:Profile)=>({artistName:profile.artistName,bio:profile.bio,country:profile.country,fullName:profile.fullName,contactEmail:profile.contactEmail,phone:profile.phone,address:profile.address,city:profile.city,postalCode:profile.postalCode,taxId:profile.taxId,payout:profile.payout,instagram:profile.links.instagram,x:profile.links.x,youtube:profile.links.youtube,website:profile.links.website,radioOn:profile.radioOn,radioTitle:profile.radioTitle,radioDesc:profile.radioDesc});
async function syncProfileSnapshot(get:()=>S,revision:number){
 const snapshot=get().profile;if(!snapshot.artistName.trim()){const message="Artist name is required.";if(revision===profileSyncRevision){useStudioProfileSaveStatus.getState().set({state:"error",message});useUI.getState().notify(`Profile changes could not be saved: ${message}`)}return}const previous=profileSyncRequest.catch(()=>undefined);const request=previous.then(()=>updateStudioProfile(profileUpdatePayload(snapshot)));profileSyncRequest=request;
 try{await request;if(revision===profileSyncRevision)useStudioProfileSaveStatus.getState().set({state:"saved"})}
 catch(error){const message=error instanceof Error?error.message:"Could not save your creator profile.";if(revision===profileSyncRevision){useStudioProfileSaveStatus.getState().set({state:"error",message});useUI.getState().notify(`Profile changes could not be saved: ${message}`)}throw error}
}
export const useStudio=create<S>()(persist((set,get)=>({
 profile:defaultProfile,songs:[],albums:[],stats:{},events:[],comments:[],withdrawals:[],team:[],notes:[],feedback:[],counter:0,
 become:(name)=>set(s=>({profile:{...s.profile,active:true,artistName:name.trim(),feePaidAt:Date.now()},notes:[{id:uid("n"),t:Date.now(),text:`Welcome to Scooobi Studio, ${name.trim()}. Upload your first song to get started.`,read:false},...s.notes]})),
 setProfile:(p)=>{set(s=>({profile:{...s.profile,...p}}));if(!get().profile.active)return;const revision=++profileSyncRevision;useStudioProfileSaveStatus.getState().set({state:"saving"});if(profileSyncTimer)clearTimeout(profileSyncTimer);profileSyncTimer=setTimeout(()=>{profileSyncTimer=undefined;void syncProfileSnapshot(get,revision).catch(()=>undefined)},400)},
 saveProfileNow:async()=>{if(!get().profile.active)return;if(profileSyncTimer){clearTimeout(profileSyncTimer);profileSyncTimer=undefined}const revision=++profileSyncRevision;useStudioProfileSaveStatus.getState().set({state:"saving"});await syncProfileSnapshot(get,revision).catch(()=>undefined)},
 addSong:(init)=>{const n=get().counter+1;const d=get().profile.defaults;const id=uid("s");
  const song:Song={id,title:"Untitled song",desc:"",background:"",genre:d.genre,language:d.language,explicit:d.explicit,releaseDate:today(),visibility:"draft",publishAt:"",coverId:null,audioId:null,videoId:null,audioName:"",videoName:"",duration:0,videoDuration:0,offset:0,aligned:false,mediaType:"audio",
   lyrics:[],credits:[],splits:[{id:uid("sp"),name:get().profile.artistName||"You",role:"Performer",pct:100,email:""}],isrc:isrcFor(n),owner:get().profile.artistName,pline:"",license:d.license,rightsConfirmed:false,review:"none",reviewNote:"",takedown:false,albumId:null,radio:true,tags:[],createdAt:Date.now(),...init};
  set(s=>({songs:[song,...s.songs],counter:n}));return id},
 updateSong:(id,p)=>{const current=get().songs.find(x=>x.id===id);set(s=>({songs:s.songs.map(x=>x.id===id?{...x,...p}:x)}));if(current&&/^[0-9a-f-]{36}$/i.test(id)){
  pendingSongUpdates.set(id,{...(pendingSongUpdates.get(id)??{}),...p});
  const revision=(songSyncRevision.get(id)??0)+1;songSyncRevision.set(id,revision);useStudioSaveStatus.getState().set(id,{state:"saving"});
  const old=songSyncTimers.get(id);if(old)clearTimeout(old);
  songSyncTimers.set(id,setTimeout(()=>{songSyncTimers.delete(id);const patch=pendingSongUpdates.get(id);if(!patch)return;pendingSongUpdates.delete(id);
   const previous=songSyncRequests.get(id)??Promise.resolve();const request=previous.catch(()=>undefined).then(()=>updateStudioSong(id,patch));songSyncRequests.set(id,request);
   void request.then(()=>{if(songSyncRevision.get(id)===revision)useStudioSaveStatus.getState().set(id,{state:"saved"})}).catch(error=>{if(songSyncRevision.get(id)===revision){const message=error instanceof Error?error.message:"Could not save song changes.";useStudioSaveStatus.getState().set(id,{state:"error",message});useUI.getState().notify(`Song changes could not be saved: ${message}`)}}).finally(()=>{if(songSyncRequests.get(id)===request)songSyncRequests.delete(id)})
  },350))
 }},
 deleteSong:(id)=>{const s=get().songs.find(x=>x.id===id);if(s){[s.audioId,s.videoId,s.coverId].forEach(a=>a&&delBlob(a));if(/^[0-9a-f-]{36}$/i.test(id))void deleteStudioSong(id).catch(()=>{})}
  set(st=>({songs:st.songs.filter(x=>x.id!==id),albums:st.albums.map(a=>({...a,songIds:a.songIds.filter(x=>x!==id)}))}))},
 addAlbum:(init)=>{const id=globalThis.crypto?.randomUUID?.()??uid("a");const album={id,title:"Untitled album",desc:"",kind:"Album" as const,coverId:null,releaseDate:today(),visibility:"draft" as const,songIds:[] as string[],label:get().profile.artistName,upc:"UPC"+String(Date.now()).slice(-9),credits:[],createdAt:Date.now(),...init};set(s=>({albums:[album,...s.albums]}));const request=saveStudioAlbum(null,album as unknown as Record<string,unknown>);albumCreateRequests.set(id,request);void request.catch(error=>useUI.getState().notify(`Album changes could not be saved: ${error instanceof Error?error.message:"save failed"}`)).finally(()=>{if(albumCreateRequests.get(id)===request)albumCreateRequests.delete(id)});return id},
 updateAlbum:(id,p)=>{const current=get().albums.find(x=>x.id===id);set(s=>({albums:s.albums.map(x=>x.id===id?{...x,...p}:x)}));if(current&&/^[0-9a-f-]{36}$/i.test(id)){const old=albumSyncTimers.get(id);if(old)clearTimeout(old);albumSyncTimers.set(id,setTimeout(()=>{albumSyncTimers.delete(id);void(async()=>{const creating=albumCreateRequests.get(id);if(creating)await creating.catch(()=>undefined);const next=get().albums.find(x=>x.id===id);if(next)await saveStudioAlbum(id,next as unknown as Record<string,unknown>)})().catch(error=>useUI.getState().notify(`Album changes could not be saved: ${error instanceof Error?error.message:"save failed"}`))},350))}},
 saveAlbumNow:async(id,p)=>{const current=get().albums.find(x=>x.id===id);if(!current)throw new Error("Album not found.");const old=albumSyncTimers.get(id);if(old){clearTimeout(old);albumSyncTimers.delete(id)}const creating=albumCreateRequests.get(id);if(creating)await creating.catch(()=>undefined);const latest=get().albums.find(x=>x.id===id);if(!latest)throw new Error("Album not found.");const next={...latest,...p};set(s=>({albums:s.albums.map(x=>x.id===id?next:x)}));if(!/^[0-9a-f-]{36}$/i.test(id))return;try{await saveStudioAlbum(id,next as unknown as Record<string,unknown>)}catch(error){set(s=>({albums:s.albums.map(x=>x.id===id?{...x,visibility:current.visibility}:x)}));throw error}},
 deleteAlbum:(id)=>{if(/^[0-9a-f-]{36}$/i.test(id))void deleteStudioAlbum(id).catch(()=>{});set(s=>({albums:s.albums.filter(x=>x.id!==id),songs:s.songs.map(x=>x.albumId===id?{...x,albumId:null}:x)}))},
 publish:(id,v)=>{const cfg=useAdmin.getState().config;const song=get().songs.find(x=>x.id===id);if(!song)return "live";
  if(/^[0-9a-f-]{36}$/i.test(id)){void submitStudioSong(id,v,song.publishAt).then(({song:remote})=>set(s=>({songs:s.songs.map(x=>x.id===id?{...x,...remote,review:remote.review??"none"}:x)}))).catch(()=>{});set(s=>({songs:s.songs.map(x=>x.id===id?{...x,review:"pending",reviewNote:""}:x)}));return "pending"}
  if(cfg.requireApproval&&song.review!=="approved"){set(s=>({songs:s.songs.map(x=>x.id===id?{...x,review:"pending",reviewNote:"",takedown:false}:x),notes:[{id:uid("n"),t:Date.now(),text:`"${song.title}" was submitted for review. You will be notified when it is decided.`,read:false},...s.notes]}));return "pending"}
  set(s=>({songs:s.songs.map(x=>x.id===id?{...x,visibility:v}:x)}));return "live"},
 recordStream:(id)=>set(s=>({stats:upd(s.stats,id,today(),b=>({...b,streams:b.streams+1,earnedUgx:(b.earnedUgx??0)+RATE()})),events:[...s.events,{t:Date.now(),s:id,k:"stream" as const}].slice(-600)})),
 addWatch:(id,sec)=>set(s=>({stats:upd(s.stats,id,today(),b=>({...b,watchSec:b.watchSec+sec}))})),
 recordShare:(id)=>set(s=>({stats:upd(s.stats,id,today(),b=>({...b,shares:b.shares+1})),events:[...s.events,{t:Date.now(),s:id,k:"share" as const}].slice(-600)})),
 recordLike:(id,on)=>set(s=>({stats:upd(s.stats,id,today(),b=>({...b,likes:Math.max(0,b.likes+(on?1:-1))}))})),
 simulate:()=>{const st=get();const ids=st.songs.map(x=>x.id);if(!ids.length)return;let stats={...st.stats};const events=[...st.events];
  ids.forEach((id,k)=>{for(let i=0;i<28;i++){const d=new Date();d.setDate(d.getDate()-i);const day=d.toISOString().slice(0,10);const boost=1+(27-i)/40+k*0.1;const streams=Math.round(rnd(2,40)*boost);
   stats=upd(stats,id,day,b=>({streams:b.streams+streams,watchSec:b.watchSec+streams*rnd(90,190),shares:b.shares+rnd(0,3),likes:b.likes+rnd(0,6),earnedUgx:(b.earnedUgx??0)+streams*RATE()}))}
   for(let j=0;j<25;j++)events.push({t:Date.now()-rnd(0,48*3600*1000),s:id,k:Math.random()<0.9?"stream":"share"})});
  const names=["@listener_kampala","@mix_queen","@beatfan_256","@nightowl","@ugandan_vibes","@dj_ritmo"];const msgs=["This one is on repeat","Where can I see the video?","The beat is crazy","Great lyrics, thank you","Played this at my party","More like this please"];
  const comments=st.comments.length?st.comments:ids.slice(0,3).flatMap(id=>msgs.slice(0,3).map((m,i)=>({id:uid("c"),songId:id,user:names[(i+ids.indexOf(id))%names.length],text:m,date:Date.now()-rnd(1,20)*86400000,hearted:false,hidden:false,reply:""})));
  set({stats,events:events.slice(-600),comments,notes:[{id:uid("n"),t:Date.now(),text:"Demo listener activity was added to your studio. These numbers are simulated.",read:false},...st.notes]})},
 withdraw:(amount)=>set(s=>({withdrawals:[{id:uid("w"),date:Date.now(),amount,msisdn:s.profile.payout},...s.withdrawals]})),
 addNote:(text)=>set(s=>({notes:[{id:uid("n"),t:Date.now(),text,read:false},...s.notes].slice(0,50)})),
 readNotes:()=>set(s=>({notes:s.notes.map(n=>({...n,read:true}))})),
 replyComment:(id,text)=>set(s=>({comments:s.comments.map(c=>c.id===id?{...c,reply:text}:c)})),
 patchComment:(id,p)=>set(s=>({comments:s.comments.map(c=>c.id===id?{...c,...p}:c)})),
 addMember:(email,role)=>set(s=>({team:[...s.team,{id:uid("m"),email,role}]})),
 removeMember:(id)=>set(s=>({team:s.team.filter(m=>m.id!==id)})),
 sendFeedback:(text)=>set(s=>({feedback:[{id:uid("f"),t:Date.now(),text},...s.feedback]})),
 resetStudio:()=>{get().songs.forEach(s=>[s.audioId,s.videoId,s.coverId].forEach(a=>a&&delBlob(a)));set({profile:defaultProfile,songs:[],albums:[],stats:{},events:[],comments:[],withdrawals:[],team:[],notes:[],feedback:[],counter:0})}}),{name:"sonora-studio"}));
export const songStats=(stats:Stats,id:string)=>Object.values(stats[id]??{}).reduce((a,b)=>({streams:a.streams+b.streams,watchSec:a.watchSec+b.watchSec,shares:a.shares+b.shares,likes:a.likes+b.likes}),empty());
export const totalStreams=(stats:Stats)=>Object.keys(stats).reduce((a,id)=>a+songStats(stats,id).streams,0);
