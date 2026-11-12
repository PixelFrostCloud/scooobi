"use client";
import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { HELP } from "@/lib/helpData";
export default function Help(){const [q,setQ]=useState("");const ql=q.trim().toLowerCase();
 const hits=ql?HELP.flatMap(h=>h.qa.filter(x=>(x[0]+x[1]).toLowerCase().includes(ql)).map(x=>({q:x[0],a:x[1],topic:h.id}))):[];
 return <div className="p-6 max-w-[900px]"><h1 className="text-4xl font-extrabold mb-4">Sonora Support</h1>
  <label className="flex items-center gap-3 bg-[#2a2a2a] rounded px-3 h-12 mb-6 focus-within:ring-2 ring-white"><Search size={20} className="text-muted"/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search help articles" className="bg-transparent outline-none flex-1 placeholder:text-muted"/></label>
  {ql?<div>{hits.length===0&&<p className="text-muted">No articles found for &quot;{q}&quot;.</p>}{hits.map((h,i)=><div key={i} className="mb-4"><Link href={"/help/"+h.topic} className="font-bold hover:underline">{h.q}</Link><p className="text-muted text-sm">{h.a}</p></div>)}</div>
  :<div className="grid sm:grid-cols-2 gap-3">{HELP.map(h=><Link key={h.id} href={"/help/"+h.id} className="bg-card hover:bg-hover rounded-lg p-5 font-bold">{h.title}</Link>)}</div>}
  <p className="mt-10 text-sm text-muted"><Link href="/help/contact" className="underline text-white">Contact us</Link> • See also <Link href="/legal" className="underline">Legal and privacy</Link>.</p></div>}
