import Link from "next/link";
import { ChevronLeft, ChevronRight, CircleHelp } from "lucide-react";
import { HELP } from "@/lib/helpData";
export default async function Topic({params}:{params:Promise<{topic:string}>}){
 const {topic}=await params;const h=HELP.find(x=>x.id===topic);
 if(!h) return <div className="p-10 text-center"><h1 className="text-2xl font-bold">Topic not found</h1><Link href="/help" className="underline">Support home</Link></div>;
 const index=HELP.findIndex(x=>x.id===topic);const prev=HELP[index-1];const next=HELP[index+1];
 return <main className="mx-auto max-w-[820px] px-4 py-8 md:px-8 md:py-12">
  <Link href="/help" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-muted hover:text-white"><ChevronLeft size={16}/>Support home</Link>
  <header className="mb-8"><p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-muted"><CircleHelp size={14}/>Help article</p><h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{h.title}</h1></header>
  <div className="overflow-hidden rounded-md">{h.qa.map(([q,a])=><details key={q} className="group mb-2 rounded-md bg-[#181818] last:mb-0 open:bg-[#1f1f1f]"><summary className="cursor-pointer list-none px-5 py-5 font-bold [&::-webkit-details-marker]:hidden"><span className="flex items-center justify-between gap-4"><span>{q}</span><ChevronRight size={18} className="shrink-0 text-muted transition-transform group-open:rotate-90"/></span></summary><div className="px-5 pb-5"><p className="max-w-[680px] leading-7 text-muted">{a}</p></div></details>)}</div>
  <footer className="mt-8 flex items-center justify-between border-t border-white/10 pt-6"><div>{prev&&<Link href={"/help/"+prev.id} className="text-sm text-muted hover:text-white">← {prev.title}</Link>}</div><div>{next&&<Link href={"/help/"+next.id} className="text-sm font-bold text-white hover:underline">{next.title} →</Link>}</div></footer>
 </main>}
