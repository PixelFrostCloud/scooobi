"use client";
import { useRouter } from "next/navigation";
import { tracks } from "@/lib/data";
import { useLibrary } from "@/store/library";
import { useAuth } from "@/store/auth";
import { useUI } from "@/store/ui";
// Creates items straight from the "+" menu, like Spotify: no modal.
// Logged-out visitors get a login prompt first (they can still continue as a demo guest).
export function useCreateItem(){
 const r=useRouter();const lib=useLibrary();const {user}=useAuth();const ui=useUI();
 return (kind:string,force=false)=>{
  if(kind==="Blend"){r.push("/blend");return}
  if(!user&&!force){ui.ask(kind);return}
  if(kind==="Folder"){lib.create({name:"New Folder",desc:"",public:true,color:"#282828",kind:"Folder"});return}
  const n=lib.counter+1;
  const id=lib.create({name:`${kind==="Mixed Playlist"?"Mixed Playlist":"My Playlist"} #${n}`,desc:"",public:true,color:"#282828",kind});
  if(kind==="Mixed Playlist")[...tracks].sort(()=>Math.random()-0.5).forEach(t=>lib.addTrack(id,t.id,true));
  r.push("/playlist/"+id)}}
