import { Clock } from "lucide-react";
export default function TrackListHeader(){
 return <div className="grid grid-cols-[32px_1fr_auto] md:grid-cols-[32px_4fr_3fr_auto] gap-4 px-3 py-2 mb-2 text-xs uppercase tracking-wide text-muted border-b border-white/10"><span className="text-center">#</span><span>Title</span><span className="hidden md:block">Album</span><span className="w-[116px] flex justify-end"><Clock size={16} aria-label="Duration"/></span></div>}
