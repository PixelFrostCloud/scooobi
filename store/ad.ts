"use client";
import { create } from "zustand";
import type { AdCampaign } from "@/lib/api";
import { isSubscriptionActive } from "@/lib/entitlements";
import { usePlan } from "./plan";

type AdState = {
 available:AdCampaign[];
 campaign:AdCampaign|null;
 playing:boolean;
 position:number;
 duration:number;
 tracksSinceAd:number;
 resume:(()=>void)|null;
 setAvailable:(campaigns:AdCampaign[])=>void;
 request:(resume:()=>void)=>void;
 setProgress:(position:number,duration:number)=>void;
 finish:()=>void;
};

export const useAd=create<AdState>((set,get)=>({
 available:[],
 campaign:null,
 playing:false,
 position:0,
 duration:0,
 tracksSinceAd:0,
 resume:null,
 setAvailable:available=>set({available}),
 request:resume=>{
  const plan=usePlan.getState();
  const active=isSubscriptionActive(plan.plan,plan.expiresAt);
  if (active&&plan.entitlements.adFree){resume();return}
  const available=get().available;
  if (!available.length){resume();return}
  const interval=available[0].intervalTracks;
  const tracksSinceAd=get().tracksSinceAd+1;
  if (tracksSinceAd<interval){set({tracksSinceAd});resume();return}
  const campaign=available[Math.floor(Math.random()*available.length)];
  set({campaign,playing:true,position:0,duration:0,tracksSinceAd:0,resume});
 },
 setProgress:(position,duration)=>set({position,duration}),
 finish:()=>{
  const resume=get().resume;
  set({campaign:null,playing:false,position:0,duration:0,resume:null});
  resume?.();
 },
}));
