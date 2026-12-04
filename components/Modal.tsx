"use client";
import { useEffect } from "react";
import { X } from "lucide-react";
export default function Modal({title,onClose,children,closeOnBackdrop=true}:{title:string;onClose:()=>void;children:React.ReactNode;closeOnBackdrop?:boolean}){
 useEffect(()=>{const h=(e:KeyboardEvent)=>e.key==="Escape"&&onClose();window.addEventListener("keydown",h);return()=>window.removeEventListener("keydown",h)},[onClose]);
 return <div className="fixed inset-0 z-[100] bg-black/70 grid place-items-center p-4" onClick={e=>{if(closeOnBackdrop&&e.target===e.currentTarget)onClose()}}>
  <div role="dialog" aria-modal="true" aria-label={title} className="min-w-0 max-h-[calc(100dvh-2rem)] overflow-y-auto bg-[#282828] rounded-lg w-full max-w-[520px] p-6" onClick={e=>e.stopPropagation()}>
   <div className="flex justify-between mb-4"><h2 className="text-2xl font-bold">{title}</h2><button aria-label="Close" onClick={onClose} className="text-muted hover:text-white"><X/></button></div>{children}</div></div>}
