import { Music } from "lucide-react";
export default function ImagePlaceholder({color="#333",label,ratio="1/1",rounded="rounded-md",className="",src}:{color?:string;label?:string;ratio?:string;rounded?:string;className?:string;src?:string}){
 return <div className={`relative overflow-hidden shrink-0 flex items-center justify-center ${rounded} ${className}`} style={{aspectRatio:ratio,background:color}}>
  {src?<img src={src} alt={label??""} className="absolute inset-0 w-full h-full object-cover"/>:<><Music className="w-1/3 h-1/3 opacity-40"/>{label&&<span className="absolute bottom-1 left-2 text-[10px] opacity-70">{label}</span>}</>}</div>}
