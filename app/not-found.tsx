import Link from "next/link";
export default function NotFound(){return <div className="p-10 text-center"><h1 className="text-4xl font-extrabold mb-2">Page not found</h1><p className="text-muted mb-6">We can't find the page you're looking for.</p><Link href="/" className="bg-white text-black font-bold rounded-full px-8 py-3 inline-block">Home</Link></div>}
