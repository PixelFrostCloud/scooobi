"use client";
import { useState } from "react";
import { Plus, UserRound } from "lucide-react";
export default function Blend(){const [note,setNote]=useState("");
 const invite=async()=>{try{await navigator.clipboard.writeText(location.href);setNote("Invite link copied. Demo only: no friends are connected.")}catch{setNote("Demo only: no friends are connected.")}};
 return <div className="min-h-full bg-panel flex flex-col"><div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-10">
  <div className="flex mb-12"><span className="w-[128px] h-[128px] rounded-full bg-[#7a7a7a] grid place-items-center z-10"><UserRound size={56} className="text-white/80"/></span><span className="w-[128px] h-[128px] rounded-full bg-[#6a6a6a] grid place-items-center -ml-3"><Plus size={56} strokeWidth={1.25} className="text-white/80"/></span></div>
  <h1 className="text-2xl font-bold mb-3">Invite friends</h1><p className="text-muted max-w-[420px]">Pick a friend to create a Blend with—a playlist that shows how your music taste matches up.</p>
  <button onClick={invite} className="mt-8 bg-white text-black font-bold rounded-full px-8 h-12 hover:scale-105 transition">Invite</button>{note&&<p className="text-sm text-muted mt-4">{note}</p>}</div>
  <p className="bg-[#1a1a1a] text-muted text-xs text-center px-6 py-5">Note: You may invite up to 10 people. Connected people will see your profile picture and username. Inviting friends will create playlists and use other recommendation features that match your taste.</p></div>}
