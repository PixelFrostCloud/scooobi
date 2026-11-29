"use client";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Play } from "lucide-react";
import { tracks, genres, slug, type Track } from "@/lib/data";
import { usePlayer } from "@/store/player";
import { useLibrary } from "@/store/library";
import { getMediaUrl, recordListenerSearch, searchListenerCatalog, type ListenerCatalogSearchResponse } from "@/lib/api";
import { useAuth } from "@/store/auth";
import { useSettings } from "@/store/settings";
import { useUI } from "@/store/ui";
import { useMounted } from "@/hooks/useMounted";
import { syncListenerCatalog } from "@/lib/catalog";
import TrackRow from "@/components/TrackRow";
import ImagePlaceholder from "@/components/ImagePlaceholder";
import BrowseAll from "@/components/BrowseAll";

function TopResult({title,type,href,color,image,round,onPlay}:{title:string;type:string;href:string;color:string;image?:string|null;round?:boolean;onPlay?:()=>void}){
 const r=useRouter();
 return <div role="link" tabIndex={0} onClick={()=>r.push(href)} onKeyDown={e=>{if(e.key==="Enter")r.push(href)}} className="group relative cursor-pointer rounded-md p-5 transition-colors hover:bg-[#1f1f1f]">
  <ImagePlaceholder src={image??undefined} color={color} className="w-28" rounded={round?"rounded-full":"rounded-md"}/><p className="mt-5 truncate text-3xl font-bold">{title}</p><p className="mt-2 text-sm text-muted">{type}</p>
  {onPlay&&<button aria-label={`Play ${title}`} title="Play" onClick={e=>{e.stopPropagation();onPlay()}} className="absolute bottom-5 right-5 grid h-12 w-12 place-items-center rounded-full bg-accent text-black opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"><Play fill="currentColor" size={20}/></button>}</div>
}

function Inner(){
 const q=(useSearchParams().get("q")??"").trim();const ql=q.toLowerCase();const [filter,setFilter]=useState("All");const [results,setResults]=useState<ListenerCatalogSearchResponse|null>(null);const [loading,setLoading]=useState(false);
 const {history,addHistory,clearHistory}=useLibrary();const mounted=useMounted();const user=useAuth(state=>state.user);const privateSession=useSettings(state=>state.privateSession);const notify=useUI(state=>state.notify);
 const refreshSearches=useCallback(()=>void useLibrary.getState().refreshActivityRemote().catch(error=>notify(error instanceof Error?error.message:"Could not refresh recent searches.")),[notify]);
 useEffect(()=>{if(!q){setResults(null);return}let current=true;setLoading(true);void searchListenerCatalog(q).then(data=>{if(current)setResults(data)}).catch(error=>{if(current)notify(error instanceof Error?error.message:"Search could not reach the catalog.")}).finally(()=>{if(current)setLoading(false)});return()=>{current=false}},[q,notify]);
 useEffect(()=>{if(!q)return;addHistory(q);if(user&&!privateSession)void recordListenerSearch({query:q,kind:"query"}).then(result=>{if(result.recorded)refreshSearches()}).catch(error=>notify(error instanceof Error?error.message:"Could not save this recent search."))},[q,user,privateSession,addHistory,notify,refreshSearches]);
 const saveSongSelection=useCallback((songId:string,title:string)=>{if(!user||privateSession)return;void recordListenerSearch({query:title,kind:"song",targetId:songId.slice(2)}).then(result=>{if(result.recorded)refreshSearches()}).catch(error=>notify(error instanceof Error?error.message:"Could not save this recent search."))},[user,privateSession,notify,refreshSearches]);
 const saveArtistSelection=useCallback((artistId:number,name:string)=>{if(!user||privateSession)return;void recordListenerSearch({query:name,kind:"artist",targetId:String(artistId)}).then(result=>{if(result.recorded)refreshSearches()}).catch(error=>notify(error instanceof Error?error.message:"Could not save this recent search."))},[user,privateSession,notify,refreshSearches]);
 const playSong=useCallback(async(id:string)=>{try{if(!tracks.some(track=>track.id===id))await syncListenerCatalog();if(!tracks.some(track=>track.id===id)){notify("This song is no longer available in the catalog.");return}usePlayer.getState().play(id)}catch(error){notify(error instanceof Error?error.message:"Could not load this song from the catalog.")}},[notify]);
 const catalog=useMemo(()=>{
  const songs=(results?.songs??[]).map((song,index):Track=>({id:song.id,title:song.title,artist:song.artist,album:song.album,duration:song.duration,color:["#5b4b8a","#a0522d","#2f6f7e","#8a3045"][index%4],cover:song.imageId?getMediaUrl(song.imageId):undefined,explicit:song.explicit}));
  const artists=(results?.artists??[]).map((artist,index)=>({...artist,color:["#2f6f7e","#8a3045","#55703a"][index%3]}));
  const albums=(results?.albums??[]).map((album,index)=>({...album,color:["#a0522d","#58468a","#2f7068"][index%3]}));
  const playlists=results?.playlists??[];
  return{songs,artists,albums,playlists,genres:genres.filter(([name])=>name.toLowerCase().includes(ql))};
 },[results,ql]);
 if(!q)return <div className="pb-8">
  {mounted&&history.length>0&&<section className="mx-4 mt-5 rounded-xl border border-white/10 bg-[#181818] p-4 md:mx-8"><div className="flex justify-between mb-3"><h2 className="font-extrabold">Recent searches</h2><button onClick={clearHistory} className="text-sm text-muted hover:text-white hover:underline">Clear</button></div><div className="no-sb flex gap-2 overflow-x-auto pb-1">{history.map(search=><Link key={search} href={`/search?q=${encodeURIComponent(search)}`} className="shrink-0 rounded-full bg-white/10 px-4 py-2 text-sm hover:bg-white/20">{search}</Link>)}</div></section>}
  <BrowseAll compact/></div>;
 const none=!catalog.songs.length&&!catalog.artists.length&&!catalog.albums.length&&!catalog.playlists.length&&!catalog.genres.length;
 const show=(kind:string)=>filter==="All"||filter===kind;
 const topArtist=catalog.artists[0];const topSong=catalog.songs[0];const topAlbum=catalog.albums[0];
 const top=topArtist?{title:topArtist.name,type:"Artist",href:"/artist/"+topArtist.routeId,color:topArtist.color,image:topArtist.imageId?getMediaUrl(topArtist.imageId):null,round:true}:topSong?{title:topSong.title,type:"Song",href:"/track/"+topSong.id,color:topSong.color,image:topSong.cover}:topAlbum?{title:topAlbum.name,type:"Album",href:"/album/"+topAlbum.routeId,color:topAlbum.color,image:topAlbum.imageId?getMediaUrl(topAlbum.imageId):null}:null;
 return <div className="p-6 space-y-8">
  <div className="flex gap-2">{["All","Artists","Playlists","Songs","Albums"].map(kind=><button key={kind} onClick={()=>setFilter(kind)} className={`px-4 py-1.5 rounded-full text-sm ${filter===kind?"bg-white text-black":"bg-white/10 hover:bg-white/20"}`}>{kind}</button>)}</div>
  {loading&&<p className="text-sm text-muted">Searching the catalog…</p>}
  {!loading&&none&&<div className="text-center py-20"><h2 className="text-2xl font-bold">No results found for &quot;{q}&quot;</h2><p className="text-muted mt-2">Check your spelling, or try fewer or different keywords.</p></div>}
  {filter==="All"&&top&&<div className="grid lg:grid-cols-[minmax(0,2fr)_3fr] gap-6"><section><h2 className="text-2xl font-bold mb-3">Top result</h2><TopResult {...top} onPlay={top.type==="Song"&&topSong?()=>{saveSongSelection(topSong.id,topSong.title);void playSong(topSong.id)}:undefined}/></section>{catalog.songs.length>0&&<section><h2 className="text-2xl font-bold mb-3">Songs</h2>{catalog.songs.slice(0,4).map((song,index)=><TrackRow key={song.id} t={song} i={index} onSelect={()=>saveSongSelection(song.id,song.title)} onPlay={()=>{saveSongSelection(song.id,song.title);void playSong(song.id)}}/>)}</section>}</div>}
  {show("Songs")&&catalog.songs.length>0&&<section><h2 className="text-2xl font-bold mb-2">Songs</h2>{catalog.songs.map((song,index)=><TrackRow key={song.id} t={song} i={index} onSelect={()=>saveSongSelection(song.id,song.title)} onPlay={()=>{saveSongSelection(song.id,song.title);void playSong(song.id)}}/>)}</section>}
  {show("Artists")&&catalog.artists.length>0&&<section><h2 className="text-2xl font-bold mb-3">Artists</h2><div className="flex gap-2 flex-wrap">{catalog.artists.map(artist=><Link key={artist.id} href={`/artist/${artist.routeId}`} onClick={()=>saveArtistSelection(artist.id,artist.name)} className="group w-[170px] rounded-md p-3 transition-colors hover:bg-[#1f1f1f]"><ImagePlaceholder src={artist.imageId?getMediaUrl(artist.imageId):undefined} color={artist.color} className="w-full" rounded="rounded-full"/><p className="mt-3 truncate font-bold">{artist.name}</p><p className="mt-1 text-sm text-muted">Artist</p></Link>)}</div></section>}
  {show("Albums")&&catalog.albums.length>0&&<section><h2 className="text-2xl font-bold mb-3">Albums</h2><div className="flex gap-2 flex-wrap">{catalog.albums.map(album=><Link key={album.id} href={`/album/${album.routeId}`} className="group w-[170px] rounded-md p-3 transition-colors hover:bg-[#1f1f1f]"><ImagePlaceholder src={album.imageId?getMediaUrl(album.imageId):undefined} color={album.color} className="w-full"/><p className="mt-3 truncate font-bold">{album.name}</p><p className="mt-1 truncate text-sm text-muted">{album.artist}</p></Link>)}</div></section>}
  {show("Playlists")&&catalog.playlists.length>0&&<section><h2 className="text-2xl font-bold mb-3">Playlists</h2><div className="flex gap-2 flex-wrap">{catalog.playlists.map(playlist=><Link key={playlist.id} href={`/playlist/${playlist.id}`} className="w-[170px] rounded-md p-3 transition-colors hover:bg-[#1f1f1f]"><div className="grid aspect-square place-items-center rounded-md" style={{backgroundColor:playlist.color}}><span className="text-5xl font-extrabold tracking-tight text-white/90">{playlist.name.trim().split(/\s+/).slice(0,2).map(word=>word[0]).join("").toUpperCase()}</span></div><p className="mt-3 truncate font-bold">{playlist.name}</p><p className="mt-1 truncate text-sm text-muted">Playlist · {playlist.ownerName}</p></Link>)}</div></section>}
  {filter==="All"&&catalog.genres.length>0&&<section><h2 className="text-2xl font-bold mb-3">Genres</h2><div className="flex gap-2 flex-wrap">{catalog.genres.map(([name,color])=><Link key={name} href={`/genre/${slug(name)}`} className="rounded-full px-4 py-1.5 font-bold" style={{background:color}}>{name}</Link>)}</div></section>}
 </div>
}

export default function Page(){return <Suspense fallback={<p className="p-6 text-muted">Loading…</p>}><Inner/></Suspense>}
