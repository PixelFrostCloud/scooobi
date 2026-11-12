import { Play } from "lucide-react";
export default function VideoPlaceholder({color="#333",label="Video unavailable",className=""}:{color?:string;label?:string;className?:string}){
 return <div className={`relative w-full aspect-video flex items-center justify-center rounded-lg overflow-hidden ${className}`} style={{background:color}}><Play className="opacity-40" size={40}/><span className="absolute bottom-2 left-3 text-xs opacity-70">{label}</span></div>}
