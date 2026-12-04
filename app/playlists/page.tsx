"use client";
import { useLibrary } from "@/store/library";
import { useMounted } from "@/hooks/useMounted";
import { useCreateItem } from "@/hooks/useCreateItem";
import CollectionGrid from "@/components/CollectionGrid";
import { useEffect, useState } from "react";
import { getMediaUrl, getPublicPlaylists, RemotePlaylist } from "@/lib/api";
import { playlistCoverImages, playlistPlayId } from "@/lib/homeItems";
import { useCatalog } from "@/store/catalog";
export default function Playlists(){const {playlists}=useLibrary();const m=useMounted();const create=useCreateItem();const [publicRows,setPublicRows]=useState<RemotePlaylist[]>([]);
 const catalogVersion=useCatalog(state=>state.ver);void catalogVersion;
 const [error,setError]=useState("");
 useEffect(()=>{getPublicPlaylists().then(x=>setPublicRows(x.playlists)).catch(e=>setError(e instanceof Error?e.message:"Could not load community playlists."))},[]);
 const mine=(m?playlists:[]).map(p=>{const ids=p.tracks.filter(id=>/^b_[0-9a-f-]{36}$/i.test(id));return{id:p.id,title:p.name,sub:p.kind==="Folder"?"Folder":"Playlist",href:"/playlist/"+p.id,color:p.color,src:p.image,images:p.image?undefined:playlistCoverImages(ids),playId:playlistPlayId(ids),playIds:ids,kind:"playlist" as const}});
 const mineIds=new Set(mine.map(p=>p.id));const all=publicRows.filter((p):p is RemotePlaylist&{imageId:string}=>!mineIds.has(p.id)&&Boolean(p.imageId)).map(p=>{const ids=p.tracks.filter(id=>/^b_[0-9a-f-]{36}$/i.test(id));return{id:p.id,title:p.name,sub:ids.length?`${p.ownerName??"Scooobi listener"} · ${ids.length} tracks`:p.ownerName??"Scooobi listener",href:"/playlist/"+p.id,color:p.color,src:getMediaUrl(p.imageId),playId:playlistPlayId(ids),playIds:ids,kind:"playlist" as const}});
 return <><CollectionGrid title="Playlists" mine={mine} mineLabel="Your playlists" emptyText="You haven't created any playlists yet." all={all} allLabel="Scooobi community" action={<button onClick={()=>create("Playlist")} className="bg-white text-black font-bold rounded-full px-5 py-2 text-sm hover:scale-105 transition">Create playlist</button>}/>{error&&<p className="px-6 pb-6 text-sm text-red-400">{error}</p>}</>}
