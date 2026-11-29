"use client";
import { Play } from "lucide-react";
import { usePlayer } from "@/store/player";
export default function PlayAllButton({firstId,trackIds,transitionSeconds=0}:{firstId?:string;trackIds?:string[];transitionSeconds?:number}){const startPlaylist=usePlayer(s=>s.startPlaylist);const play=usePlayer(s=>s.play);
 return <button disabled={!firstId} aria-label="Play" onClick={()=>firstId&&(trackIds?.length?startPlaylist(trackIds,transitionSeconds):play(firstId))} className="w-14 h-14 rounded-full bg-accent text-black grid place-items-center hover:scale-105 transition disabled:opacity-40"><Play fill="black"/></button>}
