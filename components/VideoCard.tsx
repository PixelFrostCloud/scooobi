import Link from "next/link";
import { Video } from "@/lib/data";
import VideoPreview from "./VideoPreview";
const fmt=(s:number)=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
export default function VideoCard({v,row}:{v:Video;row?:boolean}){
 if(row) return <Link href={`/video/${v.id}`} className="group flex gap-3 p-2 rounded-lg hover:bg-hover"><div className="relative w-[168px] shrink-0"><VideoPreview v={v}/><span className="absolute bottom-1.5 right-1.5 text-xs bg-black/70 rounded px-1.5">{fmt(v.duration)}</span></div>
  <div className="min-w-0 py-1"><p className="font-bold text-sm line-clamp-2">{v.title}</p><p className="text-xs text-muted mt-1 truncate">{v.artist}</p></div></Link>;
 return <Link href={`/video/${v.id}`} className="group block p-3 rounded-lg hover:bg-hover"><div className="relative"><VideoPreview v={v}/><span className="absolute bottom-2 right-2 text-xs bg-black/70 rounded px-1.5">{fmt(v.duration)}</span></div>
  <p className="font-bold mt-3 truncate">{v.title}</p><p className="text-sm text-muted truncate">{v.artist} • Video</p></Link>}
