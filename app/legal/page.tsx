"use client";
import { useState } from "react";
import { useUI } from "@/store/ui";
const DOCS:Record<string,string[]>={Terms:["These terms are placeholder text for a frontend prototype.","Replace them with your real terms of use before publishing."],Privacy:["This prototype has no server and collects no data.","Playlists, likes and settings are stored only in your browser's localStorage."],Cookies:["This prototype does not set tracking cookies.","It uses localStorage and sessionStorage for your preferences and session."]};
export default function Legal(){const [t,setT]=useState("Terms");
 return <div className="p-6 max-w-[760px]"><h1 className="text-3xl font-bold mb-4">Legal</h1><div className="flex gap-2 mb-6">{Object.keys(DOCS).map(x=><button key={x} onClick={()=>setT(x)} className={`px-3 h-8 rounded-full text-sm ${t===x?"bg-white text-black":"bg-white/10 hover:bg-white/20"}`}>{x}</button>)}</div>
  <h2 className="text-xl font-bold mb-3">{t}</h2><button onClick={()=>useUI.getState().open("cookies")} className="mb-4 text-sm underline">Cookie settings</button>{DOCS[t].map((p,i)=><p key={i} className="text-muted mb-3">{p}</p>)}</div>}
