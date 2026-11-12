"use client";
import { Play } from "lucide-react";
import { usePlayer } from "@/store/player";
export default function PlayAllButton({firstId}:{firstId?:string}){const {play}=usePlayer();
 return <button disabled={!firstId} aria-label="Play" onClick={()=>firstId&&play(firstId)} className="w-14 h-14 rounded-full bg-accent text-black grid place-items-center hover:scale-105 transition disabled:opacity-40"><Play fill="black"/></button>}
