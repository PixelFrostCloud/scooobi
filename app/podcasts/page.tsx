import Link from "next/link";
import { podcasts } from "@/lib/data";
import CoverCard from "@/components/CoverCard";
export default function Page(){return <div className="p-6"><div className="flex justify-between items-end mb-4"><h1 className="text-3xl font-bold">Podcasts</h1><span className="flex gap-4"><Link href="/episodes" className="text-sm font-bold text-muted hover:underline hover:text-white">Your episodes</Link><Link href="/shows" className="text-sm font-bold text-muted hover:underline hover:text-white">Your shows</Link></span></div><div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-2">{podcasts.map(s=><CoverCard key={s.id} href={"/podcasts/"+s.id} title={s.title} sub={s.by} color={s.color}/>)}</div></div>}
