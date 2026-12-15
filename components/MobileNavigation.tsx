"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, Library, Film, Podcast } from "lucide-react";
import { usePlan } from "@/store/plan";
import { canWatchVideos } from "@/lib/entitlements";
const items=[{h:"/",l:"Home",i:Home},{h:"/search",l:"Search",i:Search},{h:"/library",l:"Your Library",i:Library},{h:"/video",l:"Videos",i:Film},{h:"/podcasts",l:"Podcasts",i:Podcast}];
export default function MobileNavigation(){const p=usePathname();const plan=usePlan(s=>s.plan);const expiresAt=usePlan(s=>s.expiresAt);const entitlements=usePlan(s=>s.entitlements);const videoAccess=canWatchVideos(entitlements,plan,expiresAt);
 const visibleItems=videoAccess?items:items.filter(item=>item.h!=="/video");
 return <nav className="mobile-navigation lg:hidden flex bg-black/95 shrink-0">{visibleItems.map(x=><Link key={x.h} href={x.h} aria-current={p===x.h||p.startsWith(x.h+"/")?"page":undefined} className={`flex-1 flex flex-col items-center justify-center text-[11px] gap-0.5 ${p===x.h||p.startsWith(x.h+"/")?"text-white":"text-muted"}`}><x.i size={22}/>{x.l}</Link>)}</nav>}
