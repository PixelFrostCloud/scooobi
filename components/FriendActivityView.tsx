"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LoaderCircle, Play, Search, Users } from "lucide-react";
import { followListenerUser, getListenerFriendActivity, getListenerUserProfile, getMediaUrl, type ListenerActivityItem, type ListenerFriendActivityResponse, type ListenerSocialUser } from "@/lib/api";
import { tracks } from "@/lib/data";
import { syncListenerCatalog } from "@/lib/catalog";
import { useAuth } from "@/store/auth";
import { usePlayer } from "@/store/player";
import { useSettings } from "@/store/settings";
import { useUI } from "@/store/ui";
import { useMounted } from "@/hooks/useMounted";
import ImagePlaceholder from "./ImagePlaceholder";
import SaveButton from "./SaveButton";

const EMPTY:ListenerFriendActivityResponse={activity:[],following:[],people:[]};

function timeAgo(value:string){
 const timestamp=Date.parse(value);
 if(!Number.isFinite(timestamp))return "Recently played";
 const minutes=Math.floor(Math.max(0,Date.now()-timestamp)/60000);
 if(minutes<1)return "Just now";
 if(minutes<60)return `${minutes} min ago`;
 const hours=Math.floor(minutes/60);
 if(hours<24)return `${hours} hr ago`;
 const days=Math.floor(hours/24);
 return `${days} day${days===1?"":"s"} ago`;
}

function ListenerAvatar({name}:{name:string}){
 return <span aria-hidden="true" className="w-10 h-10 shrink-0 rounded-full bg-[#303030] grid place-items-center text-sm font-bold">{name.trim().charAt(0).toUpperCase()||"S"}</span>;
}

function ActivityCard({item,onPlay}:{item:ListenerActivityItem;onPlay:(id:string)=>void}){
 return <article className="border-b border-white/10 py-4 last:border-b-0">
  <div className="flex items-center gap-3">
   <Link href={`/user/${item.listener.id}`} className="shrink-0"><ListenerAvatar name={item.listener.displayName}/></Link>
   <div className="min-w-0 flex-1">
    <Link href={`/user/${item.listener.id}`} className="block truncate text-sm font-semibold hover:underline">{item.listener.displayName}</Link>
    <p className="text-xs text-muted">{timeAgo(item.track.playedAt)}</p>
   </div>
  </div>
  <div className="mt-3 flex items-center gap-3">
   <ImagePlaceholder src={item.track.imageId?getMediaUrl(item.track.imageId):undefined} color="#303030" className="w-12" rounded="rounded-md"/>
   <div className="min-w-0 flex-1">
    <Link href={`/track/${item.track.id}`} className="block truncate text-sm font-medium hover:underline">{item.track.title}</Link>
    <p className="truncate text-xs text-muted">{item.track.artist}</p>
   </div>
   <button type="button" aria-label={`Play ${item.track.title}`} title="Play" onClick={()=>onPlay(item.track.id)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted hover:bg-white/10 hover:text-white"><Play size={17} fill="currentColor"/></button>
   <SaveButton id={item.track.id}/>
  </div>
 </article>;
}

function FollowAction({person,onUpdated}:{person:ListenerSocialUser&{following?:boolean};onUpdated:(id:number,following:boolean)=>Promise<void>}){
 const [busy,setBusy]=useState(false);
 const following=Boolean(person.following);
 return <button type="button" disabled={busy} onClick={async()=>{setBusy(true);try{await onUpdated(person.id,!following)}finally{setBusy(false)}}} className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${following?"border-white/20 text-muted hover:border-white/50 hover:text-white":"border-white/60 text-white hover:bg-white hover:text-black"}`}>
  {busy?<LoaderCircle size={14} className="animate-spin"/>:following?"Following":"Follow"}
 </button>;
}

export default function FriendActivityView({compact=false}:{compact?:boolean}){
 const user=useAuth(state=>state.user);
 const showActivity=useSettings(state=>state.showActivity);
 const privateSession=useSettings(state=>state.privateSession);
 const notify=useUI(state=>state.notify);
 const mounted=useMounted();
 const [data,setData]=useState(EMPTY);
 const [query,setQuery]=useState("");
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 const [refreshKey,setRefreshKey]=useState(0);

 const refresh=useCallback(async(search="")=>{
  setLoading(true);
  setError("");
  try{setData(await getListenerFriendActivity(search.trim()))}
  catch(reason){setError(reason instanceof Error?reason.message:"Could not load listener activity.")}
  finally{setLoading(false)}
 },[]);

 useEffect(()=>{
  if(!mounted||!user){setLoading(false);return}
  let active=true;
  const timer=window.setTimeout(()=>{
   void getListenerFriendActivity(query.trim()).then(result=>{if(active){setData(result);setError("")}})
    .catch(reason=>{if(active)setError(reason instanceof Error?reason.message:"Could not load listener activity.")})
    .finally(()=>{if(active)setLoading(false)});
  },query.trim()?250:0);
  setLoading(true);
  return()=>{active=false;window.clearTimeout(timer)};
 },[mounted,user,query,refreshKey]);

 const updateFollow=useCallback(async(id:number,following:boolean)=>{
  try{await followListenerUser(id,following);await refresh(query)}
   catch(reason){const message=reason instanceof Error?reason.message:"Could not update this listener follow.";setError(message);notify(message)}
 },[notify,query,refresh]);

 const playTrack=async(id:string)=>{
  try{
   if(!tracks.some(track=>track.id===id))await syncListenerCatalog();
   if(!tracks.some(track=>track.id===id))throw new Error("This song is no longer available in the catalog.");
   usePlayer.getState().play(id);
  }catch(reason){notify(reason instanceof Error?reason.message:"Could not play this song.")}
 };

 if(!mounted)return <p className="p-3 text-sm text-muted">Loading listening activity…</p>;
 if(!user)return <div className={compact?"p-3":"p-6"}>
  {!compact&&<h1 className="text-3xl font-bold">Friend Activity</h1>}
  <div className="mt-4 border-t border-white/10 pt-4">
   <p className="font-semibold">Sign in to see listener activity</p>
   <p className="mt-1 text-sm text-muted">Follow listeners to see the music they choose to share.</p>
   <Link href="/login?next=%2Ffriend-activity" className="mt-4 inline-flex rounded-full bg-white px-4 py-2 text-sm font-bold text-black">Log in</Link>
  </div>
 </div>;

 return <div className={compact?"flex min-h-0 flex-1 flex-col overflow-y-auto scroll":"p-6 md:p-8"}>
  {!compact&&<header className="mb-6">
   <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted"><Users size={15}/> Scooobi listeners</p>
   <h1 className="text-3xl font-bold">Friend Activity</h1>
   <p className="mt-2 max-w-2xl text-sm text-muted">See recent plays from listeners you follow. Activity is shared only when a listener has enabled it.</p>
  </header>}
  <div className={compact?"px-3 pb-3":"mb-6"}>
   <label className="flex h-10 items-center gap-2 rounded-md border border-white/15 bg-[#181818] px-3 focus-within:border-white/50">
    <Search size={17} className="shrink-0 text-muted"/>
    <input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Find listeners" aria-label="Find listeners" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"/>
    {query&&<button type="button" onClick={()=>setQuery("")} aria-label="Clear listener search" className="text-xs text-muted hover:text-white">Clear</button>}
   </label>
  </div>
  {(privateSession||!showActivity)&&<div className={compact?"mx-3 mb-3":"mb-6"}>
   <p className="border-l-2 border-white/40 py-1 pl-3 text-xs text-muted">{privateSession?"Private session is on. New listening activity will not be recorded or shared.":"Your listening activity is not shared. You can change this in Settings."} <Link href="/settings" className="font-semibold text-white underline underline-offset-2">Settings</Link></p>
  </div>}
  {error&&<div role="alert" className="mx-3 mb-3 flex items-center justify-between gap-3 rounded-md border border-red-400/30 px-3 py-2 text-sm text-red-200">
   <span>{error}</span><button type="button" onClick={()=>setRefreshKey(value=>value+1)} className="shrink-0 underline">Retry</button>
  </div>}
  {query.trim().length>=2?<>
   <section className={compact?"px-3":"mb-8"}>
    <h2 className="mb-2 text-sm font-bold">Listeners</h2>
    {loading?<p className="py-4 text-sm text-muted">Searching listeners…</p>:data.people.length?data.people.map(person=><div key={person.id} className="flex items-center gap-3 border-b border-white/10 py-3 last:border-0">
     <Link href={`/user/${person.id}`} className="flex min-w-0 flex-1 items-center gap-3"><ListenerAvatar name={person.displayName}/><span className="truncate text-sm font-semibold">{person.displayName}</span></Link>
     <FollowAction person={person} onUpdated={updateFollow}/>
    </div>):<p className="py-3 text-sm text-muted">No listeners found. Try another name.</p>}
   </section>
  </>:<>
   <section className={compact?"px-3":"mb-8"}>
    <div className="mb-1 flex items-center justify-between gap-3">
     <h2 className="text-sm font-bold">Recent listening</h2>
     <button type="button" onClick={()=>setRefreshKey(value=>value+1)} disabled={loading} className="text-xs font-semibold text-muted hover:text-white disabled:opacity-50">Refresh</button>
    </div>
    <p className="mb-2 text-xs text-muted">Recent plays from listeners you follow</p>
    {loading?<p className="py-4 text-sm text-muted">Loading activity…</p>:data.activity.length?data.activity.map(item=><ActivityCard key={item.id} item={item} onPlay={id=>void playTrack(id)}/>):<div className="border-y border-white/10 py-5">
     <p className="font-semibold">{data.following.length?"No recent activity yet":"Your activity feed is ready"}</p>
     <p className="mt-1 text-sm text-muted">{data.following.length?"People you follow have not shared a recent play. Check back later.":"Search for listeners and follow them to see their recent plays here."}</p>
    </div>}
   </section>
   {data.following.length>0&&<section className={compact?"px-3 pb-4":"mb-8"}>
    <h2 className="mb-2 text-sm font-bold">Following <span className="font-normal text-muted">({data.following.length})</span></h2>
    {data.following.slice(0,compact?4:20).map(person=><div key={person.id} className="flex items-center gap-3 border-b border-white/10 py-3 last:border-0">
     <Link href={`/user/${person.id}`} className="flex min-w-0 flex-1 items-center gap-3"><ListenerAvatar name={person.displayName}/><span className="truncate text-sm font-semibold">{person.displayName}</span></Link>
     <FollowAction person={{...person,following:true}} onUpdated={updateFollow}/>
    </div>)}
    {compact&&data.following.length>4&&<Link href="/friend-activity" className="mt-3 inline-block text-xs font-semibold text-muted underline underline-offset-2 hover:text-white">View all</Link>}
   </section>}
  </>}
 </div>;
}

export function ListenerProfile({userId}:{userId:number}){
 const user=useAuth(state=>state.user);
 const mounted=useMounted();
 const notify=useUI(state=>state.notify);
 const [profile,setProfile]=useState<Awaited<ReturnType<typeof getListenerUserProfile>>|null>(null);
 const [error,setError]=useState("");
 const [busy,setBusy]=useState(false);
 const [refresh,setRefresh]=useState(0);

 useEffect(()=>{
  if(!mounted||!user)return;
  let active=true;
  void getListenerUserProfile(userId).then(result=>{if(active){setProfile(result);setError("")}})
   .catch(reason=>{if(active)setError(reason instanceof Error?reason.message:"Could not load this listener profile.")});
  return()=>{active=false};
 },[mounted,user,userId,refresh]);

 const toggle=async()=>{
  if(!profile||busy)return;
  setBusy(true);
  try{await followListenerUser(userId,!profile.following);setRefresh(value=>value+1)}
  catch(reason){const message=reason instanceof Error?reason.message:"Could not update this listener follow.";setError(message);notify(message)}
  finally{setBusy(false)}
 };
 const playTrack=async(id:string)=>{
  try{if(!tracks.some(track=>track.id===id))await syncListenerCatalog();if(!tracks.some(track=>track.id===id))throw new Error("This song is no longer available in the catalog.");usePlayer.getState().play(id)}
  catch(reason){notify(reason instanceof Error?reason.message:"Could not play this song.")}
 };

 if(!mounted)return <div className="p-8 text-sm text-muted">Loading listener profile…</div>;
 if(!user)return <div className="p-8"><h1 className="text-2xl font-bold">Sign in to view listener profiles</h1><Link href="/login?next=%2Ffriend-activity" className="mt-4 inline-block underline">Log in</Link></div>;
 if(error)return <div className="p-8"><h1 className="text-2xl font-bold">Listener profile unavailable</h1><p role="alert" className="mt-2 text-sm text-muted">{error}</p><Link href="/friend-activity" className="mt-4 inline-block underline">Back to Friend Activity</Link></div>;
 if(!profile)return <div className="p-8 text-sm text-muted">Loading listener profile…</div>;
 return <div className="mx-auto max-w-3xl p-6 md:p-8">
  <Link href="/friend-activity" className="text-sm text-muted underline underline-offset-2 hover:text-white">Friend Activity</Link>
  <header className="mt-6 flex items-center gap-4 border-b border-white/10 pb-6">
   <ListenerAvatar name={profile.user.displayName}/>
   <div className="min-w-0 flex-1"><h1 className="truncate text-2xl font-bold">{profile.user.displayName}</h1><p className="mt-1 text-sm text-muted">Scooobi listener</p></div>
   <button type="button" disabled={busy} onClick={()=>void toggle()} className="rounded-full border border-white/40 px-4 py-2 text-sm font-semibold hover:border-white disabled:opacity-50">{busy?"Saving…":profile.following?"Following":"Follow"}</button>
  </header>
  <section className="mt-6">
   <h2 className="mb-3 text-lg font-bold">Recent listening</h2>
   {!profile.following?<p className="border-y border-white/10 py-5 text-sm text-muted">Follow this listener to see the recent plays they choose to share.</p>:profile.activity.length?profile.activity.map(item=><ActivityCard key={item.id} item={item} onPlay={id=>void playTrack(id)}/>):<p className="border-y border-white/10 py-5 text-sm text-muted">No recent listening activity is available.</p>}
  </section>
 </div>;
}
