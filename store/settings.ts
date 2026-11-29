"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
export type AccountPreferences={
 private_session:boolean;share_activity:boolean;email_news:boolean;email_recommendations:boolean;
 release_notifications:boolean;autoplay:boolean;allow_explicit:boolean;fade_duration:number;
};
export const DEFAULT_ACCOUNT_PREFERENCES:AccountPreferences={
 private_session:false,share_activity:false,email_news:true,email_recommendations:true,
 release_notifications:true,autoplay:true,allow_explicit:true,fade_duration:0,
};
type St={
 autoplay:boolean;explicit:boolean;fadeDuration:number;privateSession:boolean;showActivity:boolean;
 releaseNotifications:boolean;emailNews:boolean;emailRecs:boolean;
 setPreferences:(preferences:AccountPreferences)=>void;
};
export const useSettings=create<St>()(persist(set=>({
 autoplay:DEFAULT_ACCOUNT_PREFERENCES.autoplay,explicit:DEFAULT_ACCOUNT_PREFERENCES.allow_explicit,
 fadeDuration:DEFAULT_ACCOUNT_PREFERENCES.fade_duration,privateSession:DEFAULT_ACCOUNT_PREFERENCES.private_session,
 showActivity:DEFAULT_ACCOUNT_PREFERENCES.share_activity,releaseNotifications:DEFAULT_ACCOUNT_PREFERENCES.release_notifications,
 emailNews:DEFAULT_ACCOUNT_PREFERENCES.email_news,emailRecs:DEFAULT_ACCOUNT_PREFERENCES.email_recommendations,
 setPreferences:preferences=>set({
  privateSession:preferences.private_session,
  showActivity:preferences.share_activity,
  emailNews:preferences.email_news,
  emailRecs:preferences.email_recommendations,
  releaseNotifications:preferences.release_notifications,
  autoplay:preferences.autoplay,
  explicit:preferences.allow_explicit,
  fadeDuration:preferences.fade_duration,
 }),
}),{name:"scooobi-settings"}));
