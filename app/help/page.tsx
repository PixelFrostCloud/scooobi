"use client";
import { useState } from "react";
import Link from "next/link";
import { ChevronRight, CircleHelp, LockKeyhole, Music2, Search, ShieldCheck, WalletCards, UserRound } from "lucide-react";
import { HELP } from "@/lib/helpData";
export default function Help(){const [q,setQ]=useState("");const ql=q.trim().toLowerCase();
 const hits=ql?HELP.flatMap(h=>h.qa.filter(x=>(x[0]+x[1]).toLowerCase().includes(ql)).map(x=>({q:x[0],a:x[1],topic:h.id}))):[];
 const icons=[UserRound,Music2,LockKeyhole,WalletCards,ShieldCheck];
 const popular=["I forgot my password","How do I create a playlist?","Why is music not playing?","How do I cancel a plan?"];
 return <main className="mx-auto max-w-[1120px] px-4 py-8 md:px-8 md:py-12">
  <header className="mb-8">
   <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-muted"><CircleHelp size={14}/>Support center</p>
   <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">How can we help?</h1>
  </header>
  <label className="mb-10 flex h-14 items-center gap-3 rounded-md bg-[#181818] px-4">
   <Search size={20} className="shrink-0 text-muted"/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search help articles" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"/>
  </label>
  {ql?<section>
   <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-extrabold">Search results</h2><span className="text-sm text-muted">{hits.length} {hits.length===1?"article":"articles"}</span></div>
   {hits.length===0?<div className="rounded-md bg-[#181818] px-6 py-12 text-center"><h3 className="font-bold">No articles found</h3><p className="mt-2 text-sm text-muted">Try another keyword or browse the categories below.</p></div>
   :<div className="overflow-hidden rounded-md">{hits.map((h,i)=><Link key={i} href={"/help/"+h.topic} className="group mb-2 flex items-start justify-between gap-4 rounded-md bg-[#181818] px-5 py-4 last:mb-0 hover:bg-[#242424]"><span className="min-w-0"><span className="block font-bold group-hover:underline">{h.q}</span><span className="mt-1 block line-clamp-2 text-sm text-muted">{h.a}</span></span><ChevronRight size={18} className="mt-1 shrink-0 text-muted"/></Link>)}</div>}
  </section>:<>
   <section aria-labelledby="help-categories" className="mb-10">
    <h2 id="help-categories" className="mb-4 text-xl font-extrabold">Browse by topic</h2>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{HELP.map((h,index)=>{
     const Icon=icons[index]??CircleHelp;
     return <Link key={h.id} href={"/help/"+h.id} className="group min-h-36 rounded-md bg-[#181818] p-5 transition-colors hover:bg-[#242424]"><span className="mb-5 grid h-10 w-10 place-items-center rounded-md bg-[#282828]"><Icon size={20} className="text-white"/></span><span className="block font-extrabold">{h.title}</span><span className="mt-1 flex items-center gap-1 text-sm text-muted">{h.qa.length} articles<ChevronRight size={14} className="transition-transform group-hover:translate-x-1"/></span></Link>
    })}</div>
   </section>
   <section aria-labelledby="popular-help" className="mb-10">
    <h2 id="popular-help" className="mb-4 text-xl font-extrabold">Popular articles</h2>
    <div className="overflow-hidden rounded-md">{popular.map((question,index)=>{
     const topic=question.includes("password")?"account":question.includes("playlist")?"playlists":question.includes("music")?"playing":"premium";
     return <Link key={question} href={"/help/"+topic} className="mb-2 flex items-center justify-between gap-4 rounded-md bg-[#181818] px-5 py-4 last:mb-0 hover:bg-[#242424]"><span className="flex items-center gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-[#282828] text-xs font-bold text-muted">{index+1}</span><span className="font-bold">{question}</span></span><ChevronRight size={18} className="shrink-0 text-muted"/></Link>
    })}</div>
   </section>
  </>}
  <footer className="flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between"><span>Still need help?</span><div className="flex gap-5"><Link href="/help/contact" className="font-bold text-white hover:underline">Contact support</Link><Link href="/legal" className="hover:text-white hover:underline">Legal and privacy</Link></div></footer>
 </main>}
