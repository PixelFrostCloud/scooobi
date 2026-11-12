import Link from "next/link";
import { HELP } from "@/lib/helpData";
export default async function Topic({params}:{params:Promise<{topic:string}>}){
 const {topic}=await params;const h=HELP.find(x=>x.id===topic);
 if(!h) return <div className="p-10 text-center"><h1 className="text-2xl font-bold">Topic not found</h1><Link href="/help" className="underline">Support home</Link></div>;
 return <div className="p-6 max-w-[760px]"><Link href="/help" className="text-sm text-muted hover:text-white">← Support</Link><h1 className="text-3xl font-bold my-4">{h.title}</h1>
  {h.qa.map(([q,a])=><details key={q} className="border-b border-white/10 py-3"><summary className="cursor-pointer font-bold">{q}</summary><p className="text-muted mt-2">{a}</p></details>)}</div>}
