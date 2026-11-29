import { Clock } from "lucide-react";
export default function TrackListHeader(){
 return <div className="grid grid-cols-[32px_minmax(0,1fr)_auto] gap-2 px-2 py-2 mb-2 text-xs uppercase tracking-wide text-muted border-b border-white/10 sm:grid-cols-[32px_1fr_auto] sm:gap-4 sm:px-3 md:grid-cols-[32px_4fr_3fr_auto]"><span className="text-center">#</span><span>Title</span><span className="hidden md:block">Album</span><span className="w-[116px] flex justify-end"><Clock size={16} aria-label="Duration"/></span></div>}
