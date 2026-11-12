import Link from "next/link";
import { podcasts } from "@/lib/data";
import ShowDetail from "@/components/ShowDetail";
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;const s=podcasts.find(x=>x.id===id);
 if(!s) return <div className="p-10 text-center"><h1 className="text-2xl font-bold">Not found</h1><Link href="/podcasts" className="underline">Back</Link></div>;
 return <ShowDetail s={s} kind="Podcast" unit="Episode" base="podcasts"/>}
