import Link from "next/link";
import { Music2 } from "lucide-react";
export default function AuthCard({title,children}:{title:string;children:React.ReactNode}){
 return <div className="min-h-full grid place-items-center p-4"><div className="w-full max-w-[460px] bg-black rounded-xl p-8">
  <div className="flex items-center justify-center gap-2 mb-6"><Music2 className="text-accent" size={32}/><Link href="/" className="text-2xl font-extrabold">Sonora</Link></div>
  <h1 className="text-3xl font-bold text-center mb-6">{title}</h1>{children}
  <p className="mt-6 text-xs text-muted text-center">Frontend demo only. No real account is created and no password is stored or verified.</p></div></div>}
export const inputCls="w-full bg-[#121212] border border-white/40 hover:border-white focus:border-white rounded px-3 py-3 outline-none";
export const Field=({label,error,children}:{label:string;error?:string;children:React.ReactNode})=><label className="block mb-4"><span className="block text-sm font-bold mb-1.5">{label}</span>{children}{error&&<span className="text-red-400 text-sm mt-1 block">{error}</span>}</label>;
