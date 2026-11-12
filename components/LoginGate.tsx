"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Music2, ExternalLink } from "lucide-react";
import { useAuth } from "@/store/auth";
import { useMounted } from "@/hooks/useMounted";
const N=25;
const finder=(x:number,y:number)=>{for(const [ox,oy] of [[0,0],[N-7,0],[0,N-7]]){const dx=x-ox,dy=y-oy;if(dx>=0&&dx<7&&dy>=0&&dy<7){const edge=dx===0||dx===6||dy===0||dy===6;const core=dx>=2&&dx<=4&&dy>=2&&dy<=4;return edge||core?1:0}}return -1};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const cells:[number,number][]=[];
for(let y=0;y<N;y++)for(let x=0;x<N;x++){const f=finder(x,y);const nearLogo=Math.abs(x-12)<4&&Math.abs(y-12)<4;if(f===1||(f===-1&&!nearLogo&&rnd()>0.5))cells.push([x,y])}
function DemoQR(){return <svg viewBox={`0 0 ${N} ${N}`} className="w-full h-full" role="img" aria-label="Decorative demo code, not scannable"><rect width={N} height={N} fill="#fff"/>{cells.map(([x,y])=><rect key={x+"-"+y} x={x} y={y} width="1" height="1" fill="#000"/>)}<circle cx="12.5" cy="12.5" r="3" fill="#121212"/></svg>}
const OPEN=["/settings","/help","/premium","/download"];
export default function LoginGate(){
 const {user}=useAuth();const m=useMounted();const path=usePathname();
 const [guest,setGuest]=useState(()=>{try{return typeof window!=="undefined"&&sessionStorage.getItem("sonora-guest")==="1"}catch{return false}});
 if(!m||user||guest||OPEN.includes(path)) return null;
 const cont=()=>{try{sessionStorage.setItem("sonora-guest","1")}catch{}setGuest(true)};
 return <div className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-[2px] grid place-items-center p-4" role="dialog" aria-modal="true" aria-label="Log in to Sonora">
  <div className="bg-[#121212] rounded-xl w-full max-w-[1150px] grid md:grid-cols-2 gap-0 overflow-hidden shadow-2xl">
   <div className="flex flex-col items-center justify-center text-center p-10 md:border-r border-white/10">
    <div className="flex items-center gap-2 mb-8"><span className="w-12 h-12 rounded-full bg-white text-black grid place-items-center"><Music2/></span><span className="text-4xl font-extrabold">Sonora</span></div>
    <h2 className="text-3xl font-extrabold leading-tight mb-8">Millions of songs.<br/>Free on Sonora.</h2>
    <Link href="/login" className="bg-accent text-black font-bold rounded-full px-10 py-3.5 inline-flex items-center gap-3 hover:scale-105 transition">Log in<ExternalLink size={20}/></Link>
    <p className="mt-6 text-muted">New to Sonora? <Link href="/signup" className="text-white font-bold inline-flex items-center gap-1">Sign up free<ExternalLink size={16}/></Link></p>
    <div className="mt-6 flex gap-5 text-sm font-bold text-muted"><Link href="/settings" className="hover:text-white">Settings</Link><Link href="/welcome" className="hover:text-white">About Sonora</Link></div>
    <button onClick={cont} className="mt-4 text-xs text-muted underline hover:text-white">Continue as guest (demo)</button></div>
   <div className="hidden md:flex flex-col items-center justify-center text-center p-10">
    <div className="w-[240px] h-[240px] rounded-xl overflow-hidden bg-white p-2 mb-6"><DemoQR/></div>
    <h3 className="text-2xl font-extrabold mb-2">Scan code to log in</h3>
    <p className="text-muted max-w-[360px]">On your mobile phone, open the camera or the QR scanner app to scan this code.</p>
    <p className="text-xs text-muted mt-3">Demo only: this code is decorative and cannot be scanned.</p></div></div></div>}
