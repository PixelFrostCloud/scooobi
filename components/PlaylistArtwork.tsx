import { Music2 } from "lucide-react";

export default function PlaylistArtwork({className=""}:{className?:string}){
  return (
    <div className={`grid aspect-square w-full place-items-center overflow-hidden bg-[#535353] text-white/70 ${className}`}>
      <Music2 size={42} strokeWidth={1.5}/>
    </div>
  );
}
