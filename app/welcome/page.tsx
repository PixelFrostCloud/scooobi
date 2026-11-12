import Link from "next/link";
import { Headphones, ListMusic, Mic2 } from "lucide-react";
import PublicLayout from "@/components/PublicLayout";
import { PLANS } from "@/lib/plans";
const FEATURES=[[ListMusic,"Build your library","Create playlists, follow artists and save albums."],[Headphones,"Listen your way","Queue, shuffle and repeat with a player that follows you across pages."],[Mic2,"Podcasts and audiobooks","Browse shows and chapters alongside your music."]] as const;
export default function Welcome(){return <PublicLayout>
 <section className="max-w-[1200px] mx-auto px-6 pt-20 pb-16 text-center"><h1 className="text-5xl md:text-7xl font-extrabold leading-tight">All your music,<br/>in one place.</h1>
  <p className="text-lg text-muted mt-6 max-w-[560px] mx-auto">Sonora is a frontend prototype of a music streaming app. Explore it free, no account needed.</p>
  <div className="flex gap-3 justify-center mt-8 flex-wrap"><Link href="/signup" className="bg-accent text-black font-bold rounded-full px-8 py-3 hover:scale-105 transition">Get started</Link><Link href="/" className="border border-white/40 hover:border-white font-bold rounded-full px-8 py-3">Open web player</Link></div></section>
 <section className="max-w-[1200px] mx-auto px-6 grid md:grid-cols-3 gap-4">{FEATURES.map(([I,t,d])=><div key={t} className="bg-card rounded-lg p-6"><I className="text-accent mb-4"/><h2 className="font-bold text-lg">{t}</h2><p className="text-muted text-sm mt-1">{d}</p></div>)}</section>
 <section className="max-w-[1200px] mx-auto px-6 mt-16"><h2 className="text-3xl font-extrabold mb-6">Pick a plan (demo)</h2><div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{PLANS.map(p=><div key={p.id} className="bg-card rounded-lg p-5"><p className="font-bold">{p.name}</p><p className="text-2xl font-extrabold my-2">{p.price}<span className="text-sm text-muted font-normal">{p.per}</span></p><Link href={`/premium/checkout?plan=${p.id}`} className="inline-block mt-2 bg-white text-black font-bold rounded-full px-5 py-2 text-sm">Get started</Link></div>)}</div></section></PublicLayout>}
