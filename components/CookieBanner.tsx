"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useUI } from "@/store/ui";
export default function CookieBanner(){
 const [show,setShow]=useState(false);const ui=useUI();
 useEffect(()=>{try{if(!localStorage.getItem("sonora-consent"))setShow(true)}catch{}},[]);
 if(!show) return null;
 const save=(v:string)=>{try{localStorage.setItem("sonora-consent",v)}catch{}setShow(false)};
 return <div role="dialog" aria-label="Storage notice" className="fixed z-[130] left-4 right-4 md:right-auto bottom-20 md:bottom-24 md:w-[380px] bg-[#282828] rounded-lg p-5 shadow-2xl">
  <p className="font-bold mb-1">Your data stays in your browser</p>
  <p className="text-sm text-muted">This demo saves your playlists, likes and settings in your browser's local storage. No tracking cookies are used. <Link href="/legal" className="underline text-white">Learn more</Link></p>
  <div className="flex gap-2 mt-4"><button onClick={()=>save("accepted")} className="bg-white text-black font-bold rounded-full px-5 py-2 text-sm hover:scale-105 transition">Got it</button><button onClick={()=>ui.open("cookies")} className="border border-white/40 hover:border-white rounded-full px-5 py-2 text-sm font-bold">Settings</button><button onClick={()=>save("dismissed")} className="border border-white/40 hover:border-white rounded-full px-5 py-2 text-sm font-bold">Dismiss</button></div></div>}
