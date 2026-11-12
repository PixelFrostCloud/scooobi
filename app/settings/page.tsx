"use client";
import Link from "next/link";
import Toggle from "@/components/Toggle";
import DataTools from "@/components/DataTools";
import { useSettings } from "@/store/settings";
import { useAuth } from "@/store/auth";
import { useMounted } from "@/hooks/useMounted";
const rows=[["autoplay","Autoplay","Keep playing similar songs when your music ends."],["crossfade","Crossfade songs","Allows you to mix one song into the next."],["explicit","Allow explicit content","Turn on to play explicit content."],["normalize","Normalize volume","Set the same volume level for all songs."]] as const;
export default function Settings(){const s=useSettings();const {user,logout}=useAuth();const m=useMounted();
 return <div className="p-6 max-w-[760px]"><h1 className="text-3xl font-bold mb-4">Settings</h1><div className="flex gap-4 text-sm mb-6"><Link href="/account" className="underline">Account</Link><Link href="/settings/playback" className="underline">Playback</Link></div>
  <h2 className="font-bold mb-2">Account</h2><p className="text-muted text-sm mb-6">{m&&user?<>Signed in as {user} (demo). <button onClick={logout} className="underline text-white">Log out</button></>:<>Not signed in. <Link href="/login" className="underline text-white">Log in</Link></>}</p>
  <h2 className="font-bold mb-2">Listening activity</h2><Toggle k="showActivity" title="Share my listening activity" desc="Let friends and followers see what you listen to. Demo only: no real friends."/><h2 className="font-bold mb-2 mt-6">Playback</h2>{rows.map(([k,t,d])=><div key={k} className="flex justify-between items-center py-3"><div><p>{t}</p><p className="text-sm text-muted">{d}</p></div>
   <button role="switch" aria-checked={m&&s[k]} aria-label={t} onClick={()=>s.toggle(k)} className={`w-11 h-6 rounded-full relative transition ${m&&s[k]?"bg-accent":"bg-white/30"}`}><span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all ${m&&s[k]?"left-[22px]":"left-0.5"}`}/></button></div>)}<DataTools/></div>}
