import Link from "next/link";
import BrandLogo from "./BrandLogo";
export default function AuthCard({title,subtitle,wide=false,children}:{title:string;subtitle?:string;wide?:boolean;children:React.ReactNode}){
 return <div className="min-h-full flex items-center justify-center p-4 sm:p-8"><div className={`w-full ${wide?"max-w-3xl":"max-w-[460px]"} rounded-2xl border border-white/10 bg-[#0b0b0b] p-5 shadow-xl sm:p-8`}>
  <div className="flex items-center justify-center gap-2 mb-7"><BrandLogo className="w-8 h-8"/><Link href="/" className="text-2xl font-extrabold">Scooobi</Link></div>
  <h1 className="text-2xl font-bold text-center sm:text-3xl">{title}</h1>{subtitle&&<p className="mx-auto mt-2 mb-7 max-w-xl text-center text-sm leading-6 text-muted">{subtitle}</p>}{!subtitle&&<div className="mb-6"/>}{children}
  <p className="mt-7 text-xs leading-5 text-muted text-center">Your account is managed securely by the Scooobi backend.</p></div></div>}
export const inputCls="w-full bg-[#121212] border border-white/40 hover:border-white focus:border-white rounded px-3 py-3 outline-none";
export const Field=({id,label,error,children}:{id?:string;label:string;error?:string;children:React.ReactNode})=>{
 const content=<>{id?<label htmlFor={id} className="block text-sm font-semibold mb-2">{label}</label>:<span className="block text-sm font-bold mb-1.5">{label}</span>}{children}{error&&<span id={id?`${id}-error`:undefined} aria-live="polite" className="text-red-400 text-sm mt-1.5 block">{error}</span>}</>;
 return id?<div className="block mb-5">{content}</div>:<label className="block mb-4">{content}</label>;
};
