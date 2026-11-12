"use client";
export default function ErrorPage({reset}:{error:Error;reset:()=>void}){return <div className="p-10 text-center"><h1 className="text-3xl font-extrabold mb-2">Something went wrong</h1><p className="text-muted mb-6">An unexpected error occurred in this page.</p><button onClick={reset} className="bg-white text-black font-bold rounded-full px-8 py-3">Try again</button></div>}
