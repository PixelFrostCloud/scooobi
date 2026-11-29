"use client";
import { useState } from "react";
import Link from "next/link";
import { artists } from "@/lib/data";
import { useAuth } from "@/store/auth";
import { useLibrary } from "@/store/library";
import { usePlayer } from "@/store/player";
import { useMounted } from "@/hooks/useMounted";
import { playlistCoverImages, playlistPlayId } from "@/lib/homeItems";
import PageHeader from "@/components/PageHeader";
import CoverCard from "@/components/CoverCard";
import EditProfileModal from "@/components/EditProfileModal";
export default function Profile(){const {user,photo}=useAuth();const {playlists,followed}=useLibrary();const {liked}=usePlayer();const m=useMounted();const [edit,setEdit]=useState(false);
 if(!m) return <p className="p-6 text-muted">Loading…</p>;
 const pub=playlists.filter(p=>p.public&&p.kind!=="Folder"&&Boolean(p.image));const fol=artists.filter(a=>followed.includes(a.id));
 return <div><PageHeader image={m?photo:undefined} color="#ea580c" kind="Profile" title={user??"Guest"} round meta={`${pub.length} public playlists • ${followed.length} following • ${liked.length} liked`}>{user&&<button onClick={()=>setEdit(true)} className="mt-3 border border-white/40 hover:border-white rounded-full px-4 py-1.5 text-sm font-bold">Edit profile</button>}</PageHeader>
  <div className="p-6">{!user&&<p className="text-muted mb-4">You are browsing as a guest. <Link href="/login" className="underline text-white">Log in</Link></p>}
   <h2 className="text-2xl font-bold mb-3">Public playlists</h2>{pub.length===0&&<p className="text-muted mb-8">No public playlists yet.</p>}
   <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-2 mb-8">{pub.map(p=><CoverCard key={p.id} href={"/playlist/"+p.id} title={p.name} sub="Playlist" color={p.color} src={p.image} images={playlistCoverImages(p.tracks)} playId={playlistPlayId(p.tracks)}/>)}</div>
   <h2 className="text-2xl font-bold mb-3">Following</h2>{fol.length===0&&<p className="text-muted">Artists you follow will appear here.</p>}
   <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-2">{fol.map(a=><CoverCard key={a.id} href={"/artist/"+a.id} title={a.name} sub="Artist" color={a.color} src={a.image} round/>)}</div></div>
  {edit&&<EditProfileModal onClose={()=>setEdit(false)}/>}</div>}
