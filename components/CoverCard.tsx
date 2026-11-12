import Link from "next/link";
import ImagePlaceholder from "./ImagePlaceholder";
export default function CoverCard({href,title,sub,color,round,src}:{src?:string;href:string;title:string;sub:string;color:string;round?:boolean}){
 return <Link href={href} className="block p-3 rounded-lg hover:bg-hover"><ImagePlaceholder src={src} color={color} rounded={round?"rounded-full":"rounded-md"} label={title}/><p className="font-bold mt-3 truncate">{title}</p><p className="text-sm text-muted truncate">{sub}</p></Link>}
