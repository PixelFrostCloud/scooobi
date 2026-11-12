import Link from "next/link";
import { Music2 } from "lucide-react";
const COLS:[string,[string,string][]][]=[["Company",[["About","/about"],["Legal","/legal"]]],["Useful links",[["Support","/help"],["Contact us","/help/contact"],["Web player","/"],["Download","/download"]]],["Plans",[["Premium plans","/premium"],["Free","/signup"]]]];
export default function PublicLayout({children}:{children:React.ReactNode}){
 return <div className="min-h-full flex flex-col bg-black">
  <header className="sticky top-0 z-20 bg-black/90 backdrop-blur border-b border-white/10"><div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center gap-6">
   <Link href="/welcome" className="flex items-center gap-2 text-xl font-extrabold"><Music2 className="text-accent"/>Sonora</Link>
   <nav className="hidden md:flex gap-6 text-sm font-bold text-muted"><Link href="/premium" className="hover:text-white">Premium</Link><Link href="/help" className="hover:text-white">Support</Link><Link href="/download" className="hover:text-white">Download</Link></nav>
   <div className="ml-auto flex items-center gap-4 text-sm font-bold"><Link href="/signup" className="text-muted hover:text-white">Sign up</Link><Link href="/login" className="bg-white text-black rounded-full px-5 py-2 hover:scale-105 transition">Log in</Link></div></div></header>
  <main className="flex-1">{children}</main>
  <footer className="bg-[#121212] mt-16"><div className="max-w-[1200px] mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
   <div><Link href="/welcome" className="flex items-center gap-2 text-xl font-extrabold"><Music2 className="text-accent"/>Sonora</Link><p className="text-xs text-muted mt-3">Frontend prototype. No real accounts, payments or licensed music.</p></div>
   {COLS.map(([h,l])=><div key={h}><p className="text-xs uppercase tracking-wide text-muted mb-3">{h}</p>{l.map(([n,u])=><Link key={n} href={u} className="block text-sm py-1 hover:underline">{n}</Link>)}</div>)}</div>
   <div className="border-t border-white/10 text-xs text-muted text-center py-6">© 2026 Sonora demo</div></footer></div>}
