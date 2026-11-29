"use client";
import { useRef, useState } from "react";
import { Camera } from "lucide-react";
import { readImage } from "@/lib/readImage";
import ImagePlaceholder from "./ImagePlaceholder";
export default function ImagePicker({value,onChange,onFile,color="#282828",round,className="w-32"}:{value?:string;onChange:(v?:string)=>void;onFile?:(file?:File)=>void;color?:string;round?:boolean;className?:string}){
 const ref=useRef<HTMLInputElement>(null);const [err,setErr]=useState("");
 const pick=async(f?:File)=>{if(!f)return;if(!f.type.startsWith("image/")){setErr("Choose an image file.");return}try{onChange(await readImage(f));onFile?.(f);setErr("")}catch{setErr("Could not read that image.")}};
 return <div className={className}><button type="button" aria-label="Choose photo" title="Choose photo" onClick={()=>ref.current?.click()} className="group relative block w-full rounded-[inherit]">
  <ImagePlaceholder color={color} src={value} className="w-full" rounded={round?"rounded-full":"rounded-md"}/>
  <span className={`absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition grid place-items-center text-xs font-bold ${round?"rounded-full":"rounded-md"}`}><span className="flex flex-col items-center gap-1"><Camera size={22}/>Choose photo</span></span></button>
  <input ref={ref} type="file" accept="image/*" hidden onChange={e=>{pick(e.target.files?.[0]);e.target.value=""}}/>
  {value&&<button type="button" onClick={()=>{onChange(undefined);onFile?.()}} className="mt-2 text-xs text-muted hover:text-white underline">Remove photo</button>}{err&&<p className="text-xs text-red-400 mt-1">{err}</p>}</div>}
