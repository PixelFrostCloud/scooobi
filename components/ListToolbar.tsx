"use client";
import { Search } from "lucide-react";
import { SortKey } from "@/lib/sort";
export default function ListToolbar({q,setQ,sort,setSort}:{q:string;setQ:(v:string)=>void;sort:SortKey;setSort:(v:SortKey)=>void}){
 return <div className="flex items-center justify-between gap-3"><label className="flex items-center gap-2 bg-white/10 rounded px-3 h-9 focus-within:ring-2 ring-white"><Search size={16} className="text-muted"/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search in list" aria-label="Search in list" className="bg-transparent outline-none text-sm w-40 placeholder:text-muted"/></label>
  <label className="flex items-center gap-2 text-sm text-muted">Sort by<select value={sort} onChange={e=>setSort(e.target.value as SortKey)} aria-label="Sort by" className="bg-[#2a2a2a] text-white rounded px-2 h-9 outline-none"><option value="custom">Custom order</option><option value="title">Title</option><option value="artist">Artist</option><option value="album">Album</option></select></label></div>}
