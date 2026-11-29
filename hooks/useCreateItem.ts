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
 return async (kind:string,force=false)=>{
  if(!user&&!force){ui.ask(kind);return}
  if(kind==="Blend"&&!user){ui.notify("Log in to create and invite people to a Blend.");r.push("/login");return}
  const n=lib.counter+1;
  const picked=kind==="Mixed Playlist"?tracks.filter(t=>/^b_[0-9a-f-]{36}$/i.test(t.id)).sort(()=>Math.random()-0.5).map(t=>t.id):[];
  try{const id=user?await lib.createRemote({name:`${kind==="Mixed Playlist"?"Mixed Playlist":kind==="Blend"?"Blend":kind==="Folder"?"New Folder":"My Playlist"} #${n}`,desc:"",public:false,color:"#282828",kind},picked):lib.create({name:`${kind==="Folder"?"New Folder":kind} #${n}`,desc:"",public:true,color:"#282828",kind});
   if(!user&&picked.length){picked.forEach(t=>lib.addTrack(id,t,true))}
   if(kind==="Folder")return;
   if(kind==="Blend")r.push(`/blend?playlist=${encodeURIComponent(id)}`);else r.push("/playlist/"+id)
  }catch(e){ui.notify(e instanceof Error?e.message:"Could not create this item.")}}
}
