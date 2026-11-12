"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
export type SettingKey="autoplay"|"crossfade"|"explicit"|"normalize"|"privateSession"|"showActivity"|"emailNews"|"emailRecs";
type St=Record<SettingKey,boolean>&{toggle:(k:SettingKey)=>void};
export const useSettings=create<St>()(persist(set=>({autoplay:true,crossfade:false,explicit:true,normalize:true,privateSession:false,showActivity:false,emailNews:true,emailRecs:true,toggle:k=>set(s=>({[k]:!s[k]} as Partial<St>))}),{name:"sonora-settings"}));
