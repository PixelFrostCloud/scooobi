"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ExternalLink } from "lucide-react";
import { useAuth } from "@/store/auth";
import { useMounted } from "@/hooks/useMounted";
import BrandLogo from "./BrandLogo";

const OPEN=["/settings","/help","/premium","/download"];

export default function LoginGate(){
 const {user,ready}=useAuth();const m=useMounted();const path=usePathname();
 const [guest,setGuest]=useState(()=>{try{return typeof window!=="undefined"&&sessionStorage.getItem("sonora-guest")==="1"}catch{return false}});
 if(!m||!ready||user||guest||OPEN.includes(path)) return null;
 const cont=()=>{try{sessionStorage.setItem("sonora-guest","1")}catch{}setGuest(true)};
 return <div className="fixed inset-0 z-[120] bg-black/65 backdrop-blur-sm grid place-items-center p-4" role="dialog" aria-modal="true" aria-label="Log in to Scooobi">
  <div className="bg-[#121212] rounded-2xl w-full max-w-[1120px] grid md:grid-cols-2 overflow-hidden shadow-2xl">
   <section className="flex flex-col p-7 sm:p-10 md:p-12 min-h-[540px]">
    <Link href="/" aria-label="Scooobi home" className="inline-flex items-center gap-3 self-start">
     <BrandLogo className="w-10 h-10"/><img src="/logo%20icon%205.png" alt="" aria-hidden="true" className="h-9 w-auto object-contain"/>
    </Link>
    <div className="flex-1 flex flex-col justify-center py-12 md:py-10">
     <h1 className="text-4xl sm:text-5xl font-extrabold leading-[1.08] tracking-tight">Millions of songs.<br/>Free on Scooobi.</h1>
     <div className="mt-9 max-w-[360px] space-y-3">
      <Link href="/login" className="bg-accent text-black font-bold rounded-full px-8 h-14 w-full inline-flex items-center justify-center gap-3 hover:brightness-110 transition">Log in<ExternalLink size={18}/></Link>
      <button onClick={cont} className="rounded-full px-6 h-14 w-full inline-flex items-center justify-center gap-2 border border-white/40 bg-white/5 text-white font-bold hover:bg-white/10 hover:border-white transition">Continue as a guest<ArrowRight size={18}/></button>
     </div>
     <p className="mt-6 text-sm text-white/65">New to Scooobi? <Link href="/signup" className="text-white font-bold hover:underline inline-flex items-center gap-1">Sign up free<ExternalLink size={14}/></Link></p>
    </div>
   </section>
   <div className="hidden md:flex min-h-[540px] bg-[#36b34a] overflow-hidden items-center justify-center" aria-label="Scooobi brand artwork">
    <img src="/assets/images/scooobi-brand.jpg" alt="Scooobi mascot and music symbols on a green background" className="w-full h-full min-h-[540px] object-contain"/>
   </div>
  </div>
 </div>
}
