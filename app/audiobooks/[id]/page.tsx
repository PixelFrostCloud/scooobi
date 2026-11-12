import Link from "next/link";
import { audiobooks } from "@/lib/data";
import ShowDetail from "@/components/ShowDetail";
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;const s=audiobooks.find(x=>x.id===id);
 if(!s) return <div className="p-10 text-center"><h1 className="text-2xl font-bold">Not found</h1><Link href="/audiobooks" className="underline">Back</Link></div>;
 return <ShowDetail s={s} kind="Audiobook" unit="Chapter" base="audiobooks"/>}
