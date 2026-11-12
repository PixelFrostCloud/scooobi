"use client";
import { useEffect, useState } from "react";
import { demoFallback } from "@/lib/demoMedia";
export default function PosterImg({src,className=""}:{src?:string;className?:string}){
 const [s,setS]=useState(src);const [tried,setTried]=useState(false);
 useEffect(()=>{setS(src);setTried(false)},[src]);
 if(!s) return <span className={className+" bg-[#2a2a2a] block"}/>;
 return <img src={s} alt="" className={className} onError={()=>{if(!tried&&src){setTried(true);demoFallback(src).then(u=>setS(u))}else setS(undefined)}}/>}
