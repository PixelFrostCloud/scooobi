"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCreateItem } from "@/hooks/useCreateItem";
import { useUI } from "@/store/ui";
import { usePlayer } from "@/store/player";
import Modal from "./Modal";
import { useVideo } from "@/store/video";
import { toggleFs, videoRef } from "@/lib/videoRef";
import { videos } from "@/lib/data";
import { hasLinkedAudio, seekLinkedMedia } from "@/lib/sync";
import { getAccountSnapshot, getSubscriptionPlans, type AccountSnapshot, type SubscriptionPlan } from "@/lib/api";
import { useAuth } from "@/store/auth";
import CookieSettings from "./CookieSettings";
const KEY_GROUPS=[{title:"Playback",rows:[["Space","Play or pause the active player"],["Ctrl / ⌘ + →","Next track"],["Ctrl / ⌘ + ←","Previous track"],["Ctrl / ⌘ + ↑","Volume up"],["Ctrl / ⌘ + ↓","Volume down"]]},{title:"Video",rows:[["← / →","Seek 5 seconds"],["M","Mute or unmute"],["F","Toggle full screen"]]},{title:"Help",rows:[["?","Show or close this list"]]}] as const;
export default function GlobalDialogs(){
 const {dialog,shareUrl,pending,creditTrack,close,open,notify}=useUI();const r=useRouter();const create=useCreateItem();const [copied,setCopied]=useState(false);const user=useAuth(s=>s.user);
 const [premiumPlans,setPremiumPlans]=useState<SubscriptionPlan[]>([]);const [premiumAccount,setPremiumAccount]=useState<AccountSnapshot|null>(null);const [premiumLoading,setPremiumLoading]=useState(false);const [premiumPlansError,setPremiumPlansError]=useState("");const [premiumAccountError,setPremiumAccountError]=useState("");
 useEffect(()=>{
  if(dialog!=="premium")return;
  let active=true;setPremiumLoading(true);setPremiumPlans([]);setPremiumPlansError("");setPremiumAccountError("");setPremiumAccount(null);
  const tasks=[getSubscriptionPlans().then(result=>{if(active)setPremiumPlans(result.plans)}).catch(error=>{if(active)setPremiumPlansError(error instanceof Error?error.message:"Could not load available plans.")})];
  if(user)tasks.push(getAccountSnapshot().then(account=>{if(active)setPremiumAccount(account)}).catch(error=>{if(active)setPremiumAccountError(error instanceof Error?error.message:"Could not load your subscription.")}));
  Promise.all(tasks).finally(()=>{if(active)setPremiumLoading(false)});
  return()=>{active=false};
 },[dialog,user]);
 useEffect(()=>{const h=(e:KeyboardEvent)=>{
  if(e.defaultPrevented)return;
  const target=e.target instanceof HTMLElement?e.target:null;
  const tag=target?.tagName??"";
  if(target?.isContentEditable||target?.closest("input,textarea,select,[contenteditable='true'],[role='slider']"))return;
  const modified=e.ctrlKey||e.metaKey||e.altKey;
  if(e.key==="?"&&!modified){e.preventDefault();if(useUI.getState().dialog==="shortcuts")useUI.getState().close();else if(!useUI.getState().dialog)open("shortcuts");return}
  if(useUI.getState().dialog)return;
  const p=usePlayer.getState();const vs=useVideo.getState();const video=vs.id?videos.find(item=>item.id===vs.id):undefined;
  const videoMode=Boolean(video&&(!hasLinkedAudio(video)||vs.prefer==="video"));
  const linkedAudio=videoMode&&hasLinkedAudio(video);
  const plain=!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey;
  const command=(e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey;
  if(e.repeat&&((plain&&[" ","m","M","f","F"].includes(e.key))||(command&&["ArrowRight","ArrowLeft"].includes(e.key))))return;
  if(videoMode&&plain){
   if(e.key===" "&&tag!=="BUTTON"&&tag!=="A"){e.preventDefault();if(vs.ended){seekLinkedMedia(0);vs.set({playing:true,ended:false})}else vs.set({playing:!vs.playing});return}
   if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();seekLinkedMedia(vs.pos+(e.key==="ArrowRight"?5:-5));return}
   if(e.key==="m"||e.key==="M"){e.preventDefault();if(linkedAudio)p.setVolume(p.volume===0?0.8:0);else vs.set(vs.muted||vs.volume===0?{muted:false,volume:vs.volume||0.8}:{muted:true});return}
   if(e.key==="f"||e.key==="F"){e.preventDefault();if(videoRef.box)toggleFs();return}
  }
  if(command){
   if(e.key==="ArrowRight"){e.preventDefault();p.next();return}
   if(e.key==="ArrowLeft"){e.preventDefault();p.prev();return}
   if(e.key==="ArrowUp"||e.key==="ArrowDown"){
    e.preventDefault();const delta=e.key==="ArrowUp"?0.1:-0.1;
    if(videoMode&&!linkedAudio)vs.set({volume:Math.max(0,Math.min(1,vs.volume+delta)),muted:false});
    else p.setVolume(Math.max(0,Math.min(1,p.volume+delta)));
    return;
   }
  }
  if(plain&&e.key===" "&&tag!=="BUTTON"&&tag!=="A"){e.preventDefault();p.toggle()}
 };
  window.addEventListener("keydown",h);return()=>window.removeEventListener("keydown",h)},[open]);
 useEffect(()=>{const i=setInterval(()=>{const p=usePlayer.getState();if(p.sleepAt&&Date.now()>=p.sleepAt)p.set({playing:false,sleepAt:null})},1000);return()=>clearInterval(i)},[]);
 if(dialog==="embed"){const code=`<iframe src="${shareUrl}" width="300" height="352" frameborder="0" title="Scooobi embed"></iframe>`;return <Modal title="Embed" onClose={()=>{close();setCopied(false)}}><textarea readOnly rows={4} value={code} onFocus={e=>e.target.select()} className="w-full bg-white/10 rounded px-3 py-2 text-sm outline-none resize-none"/>
  <div className="flex justify-end mt-4"><button onClick={async()=>{try{await navigator.clipboard.writeText(code);setCopied(true)}catch{notify("Could not copy the embed code. Select it and copy it manually.")}}} className="bg-white text-black font-bold rounded-full px-6 py-2">{copied?"Copied":"Copy code"}</button></div></Modal>}
 if(dialog==="tickets") return <Modal title="Tickets" onClose={close}><p className="text-muted">This is a demo. No tickets are sold and no events are real.</p><div className="flex justify-end mt-8"><button onClick={close} className="bg-white text-black font-bold rounded-full px-8 py-3">Close</button></div></Modal>;
 if(dialog==="credits"){
  const songCredits=(creditTrack?.credits??[]).filter(credit=>credit.name?.trim());
  const albumCredits=(creditTrack?.albumCredits??[]).filter(credit=>credit.name?.trim());
  return <Modal title="Credits" onClose={close}>{creditTrack?<><p className="font-bold">{creditTrack.title}</p><p className="text-muted text-sm mb-4">{creditTrack.artist}</p>
   <div className="divide-y divide-white/10 text-sm">
    <div className="flex justify-between gap-4 py-2"><span className="text-muted">Performed by</span><span className="text-right">{creditTrack.artist}</span></div>
    {songCredits.map((credit,index)=><div key={`song-${index}`} className="flex justify-between gap-4 py-2"><span className="text-muted">{credit.role?.trim()||"Contributor"}</span><span className="text-right">{credit.name}</span></div>)}
    {albumCredits.map((credit,index)=><div key={`album-${index}`} className="flex justify-between gap-4 py-2"><span className="text-muted">Album · {credit.role?.trim()||"Contributor"}</span><span className="text-right">{credit.name}</span></div>)}
   </div>
   {!songCredits.length&&!albumCredits.length&&<p className="mt-4 text-sm text-muted">No credits have been provided for this track.</p>}
  </>:<p className="text-sm text-muted">Track credits are unavailable.</p>}</Modal>}
 if(dialog==="premium"){
  const expires=premiumAccount?.plan_expires_at?Date.parse(premiumAccount.plan_expires_at):null;
  const currentPlanActive=Boolean(premiumAccount&&premiumAccount.plan!=="Free"&&(expires===null||(Number.isFinite(expires)&&expires>Date.now())));
  const offer=premiumPlans.find(plan=>plan.features.some(feature=>/download|offline/i.test(feature)))??premiumPlans[0];
  const amount=offer?new Intl.NumberFormat("en",{style:"currency",currency:offer.currency,maximumFractionDigits:0}).format(offer.amount):"";
  const dateLabel=expires!==null&&Number.isFinite(expires)?new Date(expires).toLocaleDateString():"";
  return <Modal title={currentPlanActive?"Your Premium subscription":"Listen offline with Premium"} onClose={close}>
   {premiumLoading?<p className="text-sm text-muted">Loading current subscription and available plans…</p>:<>
    {user&&premiumAccount&&<p className="text-sm text-muted">Current plan: <span className="font-semibold text-white">{premiumAccount.plan==="Free"?"Scooobi Free":premiumAccount.plan}</span>{premiumAccount.plan!=="Free"&&dateLabel&&<span>{currentPlanActive?" · active until ":" · expired "}{dateLabel}</span>}</p>}
    {user&&premiumAccountError&&<p role="alert" className="mt-2 text-sm text-amber-300">{premiumAccountError}</p>}
    {!user&&<p className="text-sm text-muted">Sign in to check the plan linked to your account.</p>}
    {offer&&<section className="mt-4 rounded-lg bg-white/5 p-4">
     <p className="text-xs font-bold uppercase tracking-wide text-muted">Available plan from Scooobi</p>
     <p className="mt-1 font-semibold">{offer.name}</p>
     <p className="text-sm text-muted">{amount} every {offer.period_days} days</p>
     <ul className="mt-3 space-y-1 text-sm text-muted">{offer.features.slice(0,3).map((feature,index)=><li key={`${offer.id}-${index}`}>{feature}</li>)}</ul>
    </section>}
    {premiumPlansError&&<p role="alert" className="mt-3 text-sm text-amber-300">Plans unavailable: {premiumPlansError}</p>}
    {!premiumPlansError&&!premiumPlans.length&&!premiumLoading&&<p className="mt-3 text-sm text-muted">There are no active subscription plans right now.</p>}
    <p className="mt-3 text-xs text-muted">Offline saving is not available in the app yet. Plan details and pricing shown here come from Scooobi’s active subscription offers.</p>
   </>}
   <div className="mt-6 flex justify-end gap-3"><button onClick={close} className="px-4 font-bold text-muted hover:text-white">Not now</button><button onClick={()=>{close();r.push(currentPlanActive?"/account":"/premium")}} className="rounded-full bg-white px-8 py-3 font-bold text-black transition hover:scale-105">{currentPlanActive?"Manage account":"Explore Premium"}</button></div>
  </Modal>;
 }
 if(dialog==="cookies") return <CookieSettings onClose={close}/>;
 if(dialog==="login") return <Modal title="Create a playlist" onClose={close}><p className="text-muted">Log in to create and share playlists.</p>
  <div className="flex flex-wrap justify-end gap-3 mt-8"><button onClick={close} className="font-bold text-muted hover:text-white px-4">Not now</button>
   <button onClick={()=>{const k=pending;close();if(k)create(k,true)}} className="border border-white/40 hover:border-white rounded-full px-5 py-3 font-bold">Continue as guest (demo)</button>
   <button onClick={()=>{close();r.push("/login")}} className="bg-white text-black font-bold rounded-full px-8 py-3 hover:scale-105 transition">Log in</button></div></Modal>;
 if(dialog==="shortcuts") return <Modal title="Keyboard shortcuts" onClose={close}><div className="space-y-5">{KEY_GROUPS.map(group=><section key={group.title}><h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-muted">{group.title}</h3><div className="divide-y divide-white/10">{group.rows.map(([key,label])=><div key={key} className="flex items-center justify-between gap-4 py-2.5"><span className="text-sm">{label}</span><kbd className="shrink-0 rounded border border-white/25 bg-black/20 px-2 py-1 font-mono text-xs text-white/80">{key}</kbd></div>)}</div></section>)}</div><p className="mt-5 border-t border-white/10 pt-4 text-xs text-muted">Shortcuts pause while you type or use a form. Video controls work when video playback is active.</p></Modal>;
 if(dialog==="about") return <Modal title="About Scooobi" onClose={close}><p className="text-muted">Scooobi is a frontend-only music app prototype. It has no backend, no real accounts and no licensed music. Version 0.1 (demo).</p></Modal>;
 if(dialog==="share") return <Modal title="Share" onClose={()=>{close();setCopied(false)}}><div className="flex gap-2"><input readOnly value={shareUrl} onFocus={e=>e.target.select()} className="flex-1 min-w-0 bg-white/10 rounded px-3 py-2 outline-none"/>
  <button onClick={async()=>{try{await navigator.clipboard.writeText(shareUrl);setCopied(true)}catch{notify("Could not copy the link. Select it and copy it manually.")}}} className="bg-white text-black font-bold rounded-full px-5">{copied?"Copied":"Copy link"}</button></div></Modal>;
 return null}
