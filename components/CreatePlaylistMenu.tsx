"use client";
import { ListPlus, SlidersHorizontal, Blend, Folder } from "lucide-react";
const items=[{i:ListPlus,t:"Playlist",d:"Create a playlist with songs or episodes"},{i:SlidersHorizontal,t:"Mixed Playlist",d:"Mix songs with smooth transitions",beta:true},{i:Blend,t:"Blend",d:"Combine your friends' tastes into a playlist"},{i:Folder,t:"Folder",d:"Organize your playlists",sep:true}];
export default function CreatePlaylistMenu({onPick,align="left"}:{onPick:(t:string)=>void;align?:"left"|"right"}){
 return <div className={`absolute ${align==="right"?"right-0":"left-[-16px]"} top-full mt-2 z-50 w-[367px] max-w-[90vw] bg-[#282828] rounded-lg p-2 shadow-2xl`}>
  {items.map(x=><div key={x.t}>{x.sep&&<div className="h-px bg-white/10 my-1 mx-3"/>}
   <button onClick={()=>onPick(x.t)} className="w-full flex gap-3 items-center p-2 rounded-md hover:bg-white/10 text-left">
    <span className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center"><x.i size={20}/></span>
    <span><span className="font-bold flex gap-2 items-center">{x.t}{x.beta&&<span className="text-[10px] bg-accent text-black px-1.5 rounded">Beta</span>}</span><span className="text-sm text-muted">{x.d}</span></span></button></div>)}</div>}
