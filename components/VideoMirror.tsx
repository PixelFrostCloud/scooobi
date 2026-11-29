"use client";
import { videos } from "@/lib/data";
import { useVideo } from "@/store/video";
import PosterImg from "./PosterImg";

export default function VideoMirror({className=""}:{className?:string}){
 const v=useVideo();const vid=videos.find(x=>x.id===v.id);
 return <PosterImg src={vid?.poster} className={className+" object-cover"}/>;
}
