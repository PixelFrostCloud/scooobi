import Link from "next/link";
import { audiobooks } from "@/lib/data";
import EpisodeView from "@/components/EpisodeView";
export default async function Page({params}:{params:Promise<{id:string;ep:string}>}){
 const {id,ep}=await params;const s=audiobooks.find(x=>x.id===id);const n=Number(ep);
 if(!s||!Number.isInteger(n)||n<0||n>=s.items.length) return <div className="p-10 text-center"><h1 className="text-2xl font-bold">Not found</h1><Link href="/audiobooks" className="underline">Back</Link></div>;
 return <EpisodeView s={s} ep={n} base="audiobooks" unit="Chapter"/>}
