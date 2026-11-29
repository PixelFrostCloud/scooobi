"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAdmin } from "@/store/admin";
import { useMounted } from "@/hooks/useMounted";
import { getPublicPlatformContent, trackPublicBannerEvent } from "@/lib/api";
// Admin-managed promotional banner (Admin > Banners). Counts impressions and clicks.
export default function HomeBanner(){
 const banners=useAdmin(s=>s.banners);const m=useMounted();const r=useRouter();const seen=useRef("");const [error,setError]=useState("");const today=new Date().toISOString().slice(0,10);
 const b=banners.find(x=>x.status==="active"&&x.placement==="home"&&x.start<=today&&x.end>=today);
 useEffect(()=>{let alive=true;getPublicPlatformContent().then(content=>{if(alive)useAdmin.getState().set({banners:content.banners})}).catch(e=>{if(alive)setError(e instanceof Error?e.message:"Promotional content could not be loaded.")});return()=>{alive=false}},[]);
 useEffect(()=>{if(b&&seen.current!==b.id){seen.current=b.id;void trackPublicBannerEvent(b.id,"impression").then(({record})=>useAdmin.getState().patch("banners",b.id,record)).catch(e=>setError(e instanceof Error?e.message:"Banner impression could not be recorded."))}},[b]);
 if(!m) return null;
 if(error)return <p role="alert" className="text-xs text-red-300 mb-3">{error}</p>;
 if(!b)return null;
 return <div className="rounded-xl p-4 md:p-5 mb-5 flex flex-wrap items-center gap-4" style={{background:b.color}}><div className="flex-1 min-w-[200px]"><p className="text-lg md:text-xl font-extrabold">{b.title}</p><p className="text-sm opacity-90">{b.subtitle}</p></div>
  <button onClick={()=>{void trackPublicBannerEvent(b.id,"click").then(({record})=>useAdmin.getState().patch("banners",b.id,record)).catch(e=>setError(e instanceof Error?e.message:"Banner click could not be recorded."));r.push(b.href||"/")}} className="bg-white text-black font-bold rounded-full px-5 py-2 text-sm hover:scale-105 transition">{b.cta||"Learn more"}</button></div>}
