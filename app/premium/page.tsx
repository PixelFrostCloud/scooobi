"use client";
import Link from "next/link";
import { Check } from "lucide-react";
import { usePlans } from "@/lib/plansLive";
import { useMounted } from "@/hooks/useMounted";
import { useAuth } from "@/store/auth";
const format=(amount:number,currency:string)=>new Intl.NumberFormat("en",{style:"currency",currency,maximumFractionDigits:0}).format(amount);
export default function Premium(){const {plans,loading,error}=usePlans();const mounted=useMounted();const {user}=useAuth();
 return <main className="p-5 sm:p-7 max-w-[1120px] mx-auto"><div className="mb-7"><p className="text-accent text-xs font-bold uppercase tracking-[0.16em]">Scooobi subscriptions</p><h1 className="text-3xl sm:text-4xl font-extrabold mt-2 mb-2">Choose a plan that fits</h1><p className="text-muted">Secure checkout, clear pricing, and plan access tied to your account.</p></div>
  {mounted&&plans.length===0&&<div className="rounded-xl bg-card p-5 text-muted">{loading?"Loading available plans from Scooobi…":error?"Plans could not be loaded from Scooobi. Refresh and try again.":"There are no active subscription plans right now."}</div>}
  {mounted&&plans.length>0&&<div className="grid grid-cols-1 sm:grid-cols-2 gap-5 lg:gap-6">{plans.map(p=><article key={p.id} className="bg-card border border-white/5 rounded-2xl p-5 sm:p-6 flex flex-col min-h-[300px]"><div className="flex items-start justify-between gap-3"><div><h2 className="text-xl font-bold">{p.name}</h2><p className="text-sm text-muted mt-1">Billed every {p.period_days} days</p></div><span className="rounded-full bg-white/10 px-3 py-1 text-xs text-muted">{p.period}</span></div><p className="text-3xl sm:text-4xl font-extrabold my-5">{format(p.amount,p.currency)}<span className="text-sm text-muted font-normal"> / {p.period_days===30?"month":`${p.period_days} days`}</span></p><ul className="text-sm text-muted space-y-3 mb-7">{p.features.map(feature=><li key={feature} className="flex gap-2.5"><Check size={17} className="text-accent shrink-0 mt-0.5"/><span>{feature}</span></li>)}</ul><Link href={user?`/premium/checkout?plan=${encodeURIComponent(p.id)}`:`/login?next=${encodeURIComponent(`/premium/checkout?plan=${p.id}`)}`} className="mt-auto text-center bg-white text-black font-bold rounded-full py-3 px-5 hover:bg-white/90 transition">Choose {p.name.replace("Premium ","")}</Link></article>)}</div>}
  <div className="mt-7 rounded-xl bg-white/5 border border-white/5 p-4 text-sm text-muted"><p className="font-semibold text-white mb-1">Payment options vary by country</p><p>Mobile money is available through ioTec Pay for supported markets. Flutterwave bank transfer is offered only where the selected plan currency is supported.</p></div>
 </main>
}
