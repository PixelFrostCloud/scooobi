import { videos } from "@/lib/data";
import VideoCard from "@/components/VideoCard";
export default function Videos(){return <div className="p-6"><h1 className="text-3xl font-bold mb-4">Videos</h1><div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">{videos.map(v=><VideoCard key={v.id} v={v}/>)}</div></div>}
