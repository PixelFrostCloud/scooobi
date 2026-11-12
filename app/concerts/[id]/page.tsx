"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { EVENTS } from "@/lib/events";
import { useUI } from "@/store/ui";
import FollowButton from "@/components/FollowButton";
export default function Event(){const {id}=useParams<{id:string}>();const e=EVENTS.find(x=>x.id===id);const ui=useUI();
 if(!e) return <div className="p-10 text-center"><h1 className="text-2xl font-bold">Event not found</h1><Link href="/concerts" className="underline">Live events</Link></div>;
 return <div className="p-6 max-w-[760px]"><Link href="/concerts" className="text-sm text-muted hover:text-white">← Live events</Link>
  <div className="flex gap-6 items-center my-6"><div className="w-24 h-24 rounded-lg bg-[#5b4b8a] text-center grid place-content-center"><p className="text-xs uppercase">{e.mo}</p><p className="text-4xl font-extrabold">{e.d}</p></div><div><h1 className="text-4xl font-extrabold">{e.name}</h1><p className="text-muted mt-1">{e.venue} • {e.time}</p></div></div>
  <p className="text-muted mb-6">{e.desc}</p><div className="flex gap-3"><button onClick={()=>ui.open("tickets")} className="bg-accent text-black font-bold rounded-full px-8 py-3 hover:scale-105 transition">Get tickets</button><FollowButton id={"ev-"+e.id} on="Interested" off="I'm interested"/></div></div>}
