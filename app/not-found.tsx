import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";

export default function NotFound(){
 return <main className="min-h-[calc(100dvh-4rem)] grid place-items-center p-6 text-center">
  <div className="flex flex-col items-center">
   <BrandLogo className="w-14 h-14 mb-5"/>
   <h1 className="text-4xl font-extrabold mb-2">Page not found</h1>
   <p className="text-muted mb-6">We can't find the page you're looking for.</p>
   <Link href="/" className="bg-white text-black font-bold rounded-full px-8 py-3 inline-block">Home</Link>
  </div>
 </main>
}
