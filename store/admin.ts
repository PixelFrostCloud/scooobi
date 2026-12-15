"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { seed, defaultConfig } from "@/lib/admin/seed";
import type { CollKey, Collections, Config, LogEntry, Note } from "@/lib/admin/types";
const uid=(p:string)=>`${p}_${Math.random().toString(36).slice(2,9)}`;
type S=Collections&{config:Config;log:LogEntry[];coreLoading:boolean;coreError:string;localArtist:"active"|"suspended"|"banned";localUser:"active"|"suspended"|"banned";localReviewNotes:Record<string,string>;entityNotes:Record<string,Note[]>;addEntityNote:(key:string,text:string,by:string)=>void;
 patch:(c:CollKey,id:string,p:Record<string,unknown>)=>void;add:(c:CollKey,item:Record<string,unknown>)=>string;del:(c:CollKey,id:string)=>void;addNote:(c:CollKey,id:string,text:string,by:string)=>void;
 setConfig:(p:Partial<Config>)=>void;addLog:(e:Omit<LogEntry,"id"|"t">)=>void;set:(p:Partial<S>)=>void;reset:()=>void};
export const useAdmin=create<S>()(persist((set,get)=>({
 ...seed(),coreLoading:false,coreError:"",localArtist:"active",localUser:"active",localReviewNotes:{},entityNotes:{},addEntityNote:(key,text,by)=>set(s=>({entityNotes:{...s.entityNotes,[key]:[{id:uid("n"),t:Date.now(),by,text},...(s.entityNotes[key]??[])]}})),
 patch:(c,id,p)=>set(s=>({[c]:(s[c] as {id:string}[]).map(x=>x.id===id?{...x,...p}:x)} as Partial<S>)),
 add:(c,item)=>{const id=(item.id as string)||uid(c.slice(0,2));set(s=>({[c]:[{notes:[],...item,id},...(s[c] as unknown[])]} as Partial<S>));return id},
 del:(c,id)=>set(s=>({[c]:(s[c] as {id:string}[]).filter(x=>x.id!==id)} as Partial<S>)),
 addNote:(c,id,text,by)=>set(s=>({[c]:(s[c] as {id:string;notes?:Note[]}[]).map(x=>x.id===id?{...x,notes:[{id:uid("n"),t:Date.now(),by,text},...(x.notes??[])]}:x)} as Partial<S>)),
 setConfig:(p)=>set(s=>({config:{...s.config,...p}})),
 addLog:(e)=>set(s=>({log:[{...e,id:uid("lg"),t:Date.now()},...s.log].slice(0,500)})),
 set:(p)=>set(p as Partial<S>),
 reset:()=>set({...seed(),coreLoading:false,coreError:"",entityNotes:{},localArtist:"active",localUser:"active",localReviewNotes:{},config:defaultConfig})}),{
  name:"sonora-admin",
  version:5,
  migrate:(persistedState,version)=>{
   const state=persistedState as S & {payoutStatus?:unknown;feeHistory?:unknown};
   const migrated=version<4?{
    ...state,
    users:[],artists:[],songs:[],videos:[],lyrics:[],reports:[],payouts:[],packages:[],
    banners:[],announcements:[],notifications:[],ads:[],collections:[],playlists:[],podcasts:[],
    promos:[],feePayments:[],team:[],
    entityNotes:{},
    log:(state.log??[]).filter(entry=>Boolean(entry.entityId)),
    coreLoading:false,coreError:"",
   }:{...state};
   delete migrated.payoutStatus;
   delete migrated.feeHistory;
   return migrated as S;
  },
  partialize:(state)=>({...state,users:[],artists:[],songs:[],videos:[],lyrics:[],reports:[],payouts:[],packages:[],
   banners:[],announcements:[],notifications:[],ads:[],collections:[],playlists:[],podcasts:[],promos:[],feePayments:[],team:[],
   entityNotes:{},coreLoading:false,coreError:""}),
 }));
