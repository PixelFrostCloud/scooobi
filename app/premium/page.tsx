import Link from "next/link";
import { Check } from "lucide-react";
import { PLANS } from "@/lib/plans";
export default function Premium(){return <div className="p-6"><h1 className="text-4xl font-extrabold mb-2">Pick your Premium</h1><p className="text-muted mb-8">Demo pricing. No payments are processed.</p>
 <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">{PLANS.map(p=><div key={p.id} className="bg-card rounded-lg p-6 flex flex-col"><h2 className="text-xl font-bold">{p.name}</h2><p className="text-3xl font-extrabold my-3">{p.price}<span className="text-sm text-muted font-normal">{p.per}</span></p>
  <ul className="text-sm text-muted space-y-2 mb-6 flex-1">{p.perks.map(k=><li key={k} className="flex gap-2"><Check size={16} className="text-accent shrink-0 mt-0.5"/>{k}</li>)}</ul>
  <Link href={`/premium/checkout?plan=${p.id}`} className="text-center bg-white text-black font-bold rounded-full py-2.5 hover:scale-[1.02] transition">Get {p.name.replace("Premium ","")}</Link></div>)}</div></div>}
