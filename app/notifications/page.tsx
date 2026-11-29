"use client";
import Link from "next/link";
import { Check, CheckCheck, Mail, Trash2 } from "lucide-react";
import ImagePlaceholder from "@/components/ImagePlaceholder";
import { useListenerNotifications } from "@/hooks/useListenerNotifications";
import { getMediaUrl } from "@/lib/api";
import { useAuth } from "@/store/auth";
import { useMounted } from "@/hooks/useMounted";
export default function Notifications(){
 const {user}=useAuth();const mounted=useMounted();const feed=useListenerNotifications(mounted&&!!user);
 return <div className="max-w-[900px] p-4 sm:p-6">
  <div className="mb-6 flex items-start justify-between gap-4"><div><h1 className="text-3xl font-bold">What&apos;s New</h1><p className="mt-1 text-sm text-muted">New releases from artists you follow.</p></div>
   {feed.notifications.length>0&&<div className="flex shrink-0 gap-2"><button onClick={()=>void feed.markAllRead()} disabled={feed.unreadCount===0} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-2 text-sm text-muted hover:border-white/40 hover:text-white disabled:opacity-40"><CheckCheck size={16}/> <span className="hidden sm:inline">Mark all read</span></button><button onClick={()=>void feed.clear()} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-2 text-sm text-muted hover:border-red-400/60 hover:text-red-300"><Trash2 size={16}/> <span className="hidden sm:inline">Clear all</span></button></div>}
  </div>
  {!mounted?<p className="py-12 text-center text-muted">Loading your notifications…</p>:!user?<div className="border-t border-white/10 py-14 text-center"><h2 className="font-semibold">Sign in to see your notifications</h2><p className="mt-1 text-sm text-muted">Your release updates are tied to your Scooobi account.</p><Link href="/login" className="mt-4 inline-block text-sm font-semibold text-accent hover:underline">Log in</Link></div>:
  <>{feed.error&&<div role="alert" className="mb-4 rounded-lg border border-red-400/30 bg-red-950/30 p-3 text-sm text-red-200"><p>{feed.error}</p><button onClick={()=>void feed.refresh()} className="mt-2 font-semibold underline">Try again</button></div>}
  {feed.loading?<p className="py-12 text-center text-muted">Loading your notifications…</p>:feed.notifications.length===0?<div className="border-t border-white/10 py-14 text-center"><div className="mx-auto mb-4 grid h-12 w-12 place-items-center text-muted"><Mail size={22}/></div><h2 className="font-semibold">You&apos;re all caught up</h2><p className="mt-1 text-sm text-muted">New releases from artists you follow will appear here.</p><Link href="/artists" className="mt-4 inline-block text-sm font-semibold text-accent hover:underline">Discover artists</Link></div>:
   <div className="divide-y divide-white/10">
    {feed.notifications.map(notification=><article key={notification.id} className="flex items-center gap-3 p-3 sm:gap-4 sm:p-4">
     <ImagePlaceholder src={notification.imageId?getMediaUrl(notification.imageId):undefined} color="#343434" className="w-14 sm:w-16"/>
     <div className="min-w-0 flex-1"><Link href={notification.targetUrl} onClick={()=>{if(!notification.readAt)void feed.markRead(notification.id,true)}} className={`block truncate hover:underline ${notification.readAt?"":"font-semibold"}`}>{notification.title}</Link><p className="mt-1 truncate text-sm text-muted">{notification.body}</p><time dateTime={notification.createdAt} className="mt-1 block text-xs text-muted">{new Date(notification.createdAt).toLocaleDateString()}</time></div>
     <div className="flex shrink-0 items-center gap-1">
      <button aria-label={notification.readAt?"Mark as unread":"Mark as read"} title={notification.readAt?"Mark as unread":"Mark as read"} onClick={()=>void feed.markRead(notification.id,!notification.readAt)} className="rounded-full p-2 text-muted hover:bg-white/10 hover:text-white">{notification.readAt?<Mail size={18}/>:<Check size={18}/>}</button>
      <button aria-label="Delete notification" title="Delete notification" onClick={()=>void feed.dismiss(notification.id)} className="rounded-full p-2 text-muted hover:bg-white/10 hover:text-red-300"><Trash2 size={18}/></button>
     </div>
    </article>)}
   </div>}</>}
 </div>}
