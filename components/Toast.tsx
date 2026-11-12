"use client";
import { useUI } from "@/store/ui";
export default function Toast(){const t=useUI(s=>s.toast);if(!t)return null;
 return <div role="status" aria-live="polite" className="fixed z-[135] left-1/2 -translate-x-1/2 bottom-24 md:bottom-28 bg-[#2e77d0] text-white font-bold text-sm rounded-md px-5 py-3 shadow-2xl">{t}</div>}
