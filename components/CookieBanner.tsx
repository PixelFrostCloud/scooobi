"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useUI } from "@/store/ui";
export default function CookieBanner(){
 const [show,setShow]=useState(false);const ui=useUI();
 useEffect(()=>{try{if(!localStorage.getItem("sonora-consent"))setShow(true)}catch{}},[]);
 if(!show) return null;
 const save=(v:string)=>{try{localStorage.setItem("sonora-consent",v)}catch{}setShow(false)};
 return <div role="dialog" aria-label="Cookies and browser storage notice" className="fixed z-[130] left-4 right-4 md:right-auto bottom-20 md:bottom-24 md:w-[400px] bg-[#282828] rounded-lg p-5 shadow-2xl">
  <p className="font-bold mb-1">Cookies and browser storage</p>
  <p className="text-sm leading-6 text-muted">Scooobi uses essential session and security cookies, plus browser storage for selected settings and local state. Account and synced creator data may be stored on Scooobi's servers. No optional advertising or third-party analytics cookies are currently configured. <Link href="/legal#Cookies" className="underline text-white">Read the policy</Link></p>
  <div className="flex flex-wrap gap-2 mt-4"><button onClick={()=>save("acknowledged")} className="bg-white text-black font-bold rounded-full px-5 py-2 text-sm hover:bg-white/90 transition">Got it</button><button onClick={()=>ui.open("cookies")} className="border border-white/40 hover:border-white rounded-full px-5 py-2 text-sm font-bold">Cookie details</button></div></div>}
