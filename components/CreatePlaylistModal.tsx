"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLibrary } from "@/store/library";
import { usePlayer } from "@/store/player";
import { tracks } from "@/lib/data";
import Modal from "./Modal";
import ImagePlaceholder from "./ImagePlaceholder";
import { useAuth } from "@/store/auth";
import { useUI } from "@/store/ui";
import { getBlendInvite, updateListenerPlaylist, uploadListenerPlaylistCover } from "@/lib/api";
import ImagePicker from "./ImagePicker";
const COLORS=["#7c3aed","#ea580c","#0891b2","#be123c","#4d7c0f","#0f766e"];
export default function CreatePlaylistModal(){
 const {modal,openModal,create,createRemote,playlists,addTrack,importRemote}=useLibrary();const {liked}=usePlayer();const r=useRouter();const {user}=useAuth();const ui=useUI();
 const [name,setName]=useState("");const [desc,setDesc]=useState("");const [pub,setPub]=useState(true);const [ci,setCi]=useState(0);const [image,setImage]=useState<string|undefined>();const [coverFile,setCoverFile]=useState<File>();const [err,setErr]=useState("");const [busy,setBusy]=useState(false);
 if(!modal) return null;
 const close=()=>{openModal(null);setName("");setDesc("");setImage(undefined);setCoverFile(undefined);setPub(true);setErr("")};
 const submit=async()=>{const kind=modal;const n=name.trim()||`${kind==="Folder"?"New Folder":kind} #${playlists.length+1}`;if(n.length>100){setErr("Name must be 100 characters or fewer");return}
  if(pub&&(kind==="Playlist"||kind==="Mixed Playlist")&&(!image||(user&&!coverFile))){setErr("Add a cover photo before submitting a public playlist.");return}
  if(kind==="Blend"&&!user){close();ui.notify("Log in to invite people to a Blend.");r.push("/login");return}setBusy(true);const shuf=tracks.filter(t=>/^b_[0-9a-f-]{36}$/i.test(t.id)).sort(()=>Math.random()-0.5).map(t=>t.id);const ids=kind==="Mixed Playlist"?shuf:kind==="Blend"?[...new Set([...liked.filter(id=>/^b_[0-9a-f-]{36}$/i.test(id)),...shuf.slice(0,3)])]:[];
  try{
   const id=user?await createRemote({name:n,desc,public:false,color:COLORS[ci],kind},ids):create({name:n,desc,public:pub,color:COLORS[ci],kind,image});
   if(user&&coverFile){const result=await uploadListenerPlaylistCover(id,coverFile);importRemote([result.playlist])}
   if(user&&pub&&(kind==="Playlist"||kind==="Mixed Playlist")){const result=await updateListenerPlaylist(id,{public:true});importRemote([result.playlist])}
   if(!user)ids.forEach(t=>addTrack(id,t,true));close();if(kind==="Blend"&&user){const invite=await getBlendInvite(id);r.push(`/blend?playlist=${encodeURIComponent(id)}&invite=${encodeURIComponent(invite.token)}`)}else if(kind!=="Folder")r.push("/playlist/"+id)
  }catch(e){setErr(e instanceof Error?e.message:"Could not create this playlist.")}finally{setBusy(false)}};
 return <Modal title={modal==="Folder"?"Create folder":`Create ${modal.toLowerCase()}`} onClose={close}>
  <div className="flex gap-4"><div>{modal==="Folder"?<ImagePlaceholder color={COLORS[ci]} label="Folder" className="w-36" rounded="rounded-md"/>:<ImagePicker value={image} onChange={setImage} onFile={setCoverFile} color={COLORS[ci]} className="w-36"/>}
   <div className="flex gap-1 mt-2">{COLORS.map((c,i)=><button key={c} aria-label={"Cover color "+(i+1)} onClick={()=>setCi(i)} className={`w-5 h-5 rounded-full ${ci===i?"ring-2 ring-white":""}`} style={{background:c}}/>)}</div></div>
   <div className="flex-1 space-y-3"><input autoFocus value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submit()} placeholder="Name" className="w-full bg-white/10 rounded px-3 py-2 outline-none focus:ring-1 ring-white"/>
    <textarea value={desc} onChange={e=>setDesc(e.target.value)} placeholder="Add an optional description" rows={3} className="w-full bg-white/10 rounded px-3 py-2 outline-none resize-none"/>
    {modal==="Blend"&&<p className="text-xs text-muted">Invite up to 10 people. Their public playlists will shape the shared mix.</p>}{modal==="Mixed Playlist"&&<p className="text-xs text-muted">Songs are shuffled and saved with a 5 second fade transition.</p>}{(modal==="Playlist"||modal==="Mixed Playlist")&&<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={pub} onChange={e=>setPub(e.target.checked)}/>Submit for public listing review (cover required)</label>}</div></div>
  {err&&<p className="text-red-400 text-sm mt-2">{err}</p>}
  <div className="flex justify-end mt-6"><button disabled={busy} onClick={()=>void submit()} className="bg-white text-black font-bold rounded-full px-8 py-3 hover:scale-105 transition disabled:opacity-50">{busy?"Creating…":"Create"}</button></div></Modal>}
