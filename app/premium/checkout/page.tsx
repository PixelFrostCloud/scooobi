"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PLANS } from "@/lib/plans";
import { usePlan } from "@/store/plan";
import { Field, inputCls } from "@/components/AuthCard";
function Inner(){
 const id=useSearchParams().get("plan");const plan=PLANS.find(p=>p.id===id);const {setPlan}=usePlan();
 const [f,setF]=useState({name:"",num:"",exp:"",cvc:""});const [e,setE]=useState<Record<string,string>>({});const [done,setDone]=useState(false);
 if(!plan) return <div className="p-10 text-center"><h1 className="text-2xl font-bold mb-3">Choose a plan first</h1><Link href="/premium" className="underline">See plans</Link></div>;
 if(done) return <div className="p-10 text-center max-w-[520px] mx-auto"><h1 className="text-3xl font-extrabold mb-3">You&apos;re on {plan.name} (demo)</h1><p className="text-muted mb-6">No payment was taken and no card details were stored.</p><Link href="/account" className="bg-white text-black font-bold rounded-full px-8 py-3">Go to account</Link></div>;
 const set=(k:string)=>(x:React.ChangeEvent<HTMLInputElement>)=>setF({...f,[k]:x.target.value});
 const pay=(x:React.FormEvent)=>{x.preventDefault();const n:Record<string,string>={};
  if(!f.name.trim())n.name="Enter the name on the card.";if(!/^\d{13,19}$/.test(f.num.replace(/\s/g,"")))n.num="Enter a valid card number.";
  if(!/^(0[1-9]|1[0-2])\/\d{2}$/.test(f.exp))n.exp="Use MM/YY.";if(!/^\d{3,4}$/.test(f.cvc))n.cvc="Enter 3 or 4 digits.";
  setE(n);if(Object.keys(n).length)return;setPlan(plan.name);setDone(true)};
 return <div className="p-6 max-w-[560px] mx-auto"><h1 className="text-3xl font-extrabold mb-1">Checkout</h1><p className="text-muted mb-6">{plan.name} • {plan.price}{plan.per}</p>
  <p className="text-xs text-amber-300 mb-4">Demo only. Do not enter a real card. Nothing is sent or stored.</p>
  <form onSubmit={pay} noValidate><Field label="Name on card" error={e.name}><input value={f.name} onChange={set("name")} autoComplete="off" className={inputCls}/></Field>
   <Field label="Card number" error={e.num}><input inputMode="numeric" value={f.num} onChange={set("num")} autoComplete="off" className={inputCls}/></Field>
   <div className="grid grid-cols-2 gap-4"><Field label="Expiry (MM/YY)" error={e.exp}><input value={f.exp} onChange={set("exp")} autoComplete="off" className={inputCls}/></Field><Field label="CVC" error={e.cvc}><input inputMode="numeric" value={f.cvc} onChange={set("cvc")} autoComplete="off" className={inputCls}/></Field></div>
   <button className="w-full bg-accent text-black font-bold rounded-full py-3 mt-2 hover:scale-[1.02] transition">Start {plan.name} (demo)</button></form></div>}
export default function Checkout(){return <Suspense fallback={<p className="p-6 text-muted">Loading…</p>}><Inner/></Suspense>}
