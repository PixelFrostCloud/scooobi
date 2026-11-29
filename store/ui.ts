"use client";
import { create } from "zustand";
type D=null|"shortcuts"|"about"|"share"|"login"|"premium"|"cookies"|"tickets"|"credits"|"embed";
import type { Track } from "@/lib/data";
import { useStudio } from "./studio";
let timer:ReturnType<typeof setTimeout>|undefined;
export const useUI=create<{dialog:D;shareUrl:string;pending:string|null;fs:boolean;mini:boolean;toast:string|null;creditTrack:Track|null;
 open:(d:Exclude<D,null>)=>void;share:(u?:string)=>void;embed:(u:string)=>void;ask:(kind:string)=>void;close:()=>void;setFs:(v:boolean)=>void;setMini:(v:boolean)=>void;notify:(m:string)=>void;openCredits:(track:Track)=>void}>(set=>({
 dialog:null,shareUrl:"",pending:null,fs:false,mini:false,toast:null,creditTrack:null,
 open:d=>set({dialog:d}),share:u=>{const url=u??(typeof location!=="undefined"?location.href:"");set({dialog:"share",shareUrl:url});const m=/\/track\/u_([^/?#]+)/.exec(url);if(m)useStudio.getState().recordShare(m[1])},embed:u=>set({dialog:"embed",shareUrl:u}),ask:kind=>set({dialog:"login",pending:kind}),close:()=>set({dialog:null,pending:null,creditTrack:null}),
 setFs:fs=>set({fs}),setMini:mini=>set({mini}),openCredits:track=>set({dialog:"credits",creditTrack:track}),
 notify:m=>{set({toast:m});if(timer)clearTimeout(timer);timer=setTimeout(()=>set({toast:null}),3000)}}));
