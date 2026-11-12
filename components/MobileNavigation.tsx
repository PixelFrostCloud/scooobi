"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, Library, Video } from "lucide-react";
const items=[{h:"/",l:"Home",i:Home},{h:"/search",l:"Search",i:Search},{h:"/library",l:"Your Library",i:Library},{h:"/video",l:"Videos",i:Video}];
export default function MobileNavigation(){const p=usePathname();
 return <nav className="md:hidden h-14 flex bg-black/95 shrink-0">{items.map(x=><Link key={x.h} href={x.h} className={`flex-1 flex flex-col items-center justify-center text-[11px] gap-0.5 ${p===x.h?"text-white":"text-muted"}`}><x.i size={22}/>{x.l}</Link>)}</nav>}
