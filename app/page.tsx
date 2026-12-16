"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { albums, stations, tracks, videos } from "@/lib/data";
import { usePlayer } from "@/store/player";
import { useLibrary } from "@/store/library";
import { useMounted } from "@/hooks/useMounted";
import BrandLogo from "@/components/BrandLogo";
import VideoCard from "@/components/VideoCard";
import HomeBanner from "@/components/HomeBanner";
import { Card, Item, Shelf } from "@/components/Shelf";
import { albItem, trkItem } from "@/lib/homeItems";
import { useCatalog } from "@/store/catalog";
import RadioStationCard from "@/components/RadioStationCard";
import { TopMixesShelf } from "@/components/PersonalizedMixes";
import { MadeForYouShelf } from "@/components/ListenerRecommendations";
import { FavoriteArtistsShelf } from "@/components/FavoriteArtistsShelf";
import PopularArtistsShelf from "@/components/PopularArtistsShelf";
import { JumpBackInShelf, LikedAlbumsShelf } from "@/components/HomeLibraryShelves";
import { getMediaUrl } from "@/lib/api";
import PublicPlaylistsShelf from "@/components/PublicPlaylistsShelf";
import Scooobi100Shelf from "@/components/Scooobi100Shelf";
import { usePlan } from "@/store/plan";
import { canWatchVideos } from "@/lib/entitlements";
export default function Home(){
 const {liked}=usePlayer();const {playlists,recentlyPlayed,libraryAlbums}=useLibrary();const m=useMounted();
 const catalogVersion=useCatalog(s=>s.ver);const catalogStatus=useCatalog(s=>s.status);const catalogError=useCatalog(s=>s.error);const retryCatalog=useCatalog(s=>s.retry);void catalogVersion;
 const plan=usePlan(s=>s.plan);const expiresAt=usePlan(s=>s.expiresAt);const entitlements=usePlan(s=>s.entitlements);const videoAccess=canWatchVideos(entitlements,plan,expiresAt);
 const [tab,setTab]=useState("All");const root=useRef<HTMLDivElement>(null);const [sy,setSy]=useState(0);
 useEffect(()=>{const sc=root.current?.closest("main");if(!sc)return;const h=()=>setSy(sc.scrollTop);sc.addEventListener("scroll",h,{passive:true});return()=>sc.removeEventListener("scroll",h)},[]);
 const k=Math.min(1,sy/300);
 const mix=(a:number,b:number)=>Math.round(a+(b-a)*k);const hdr=`rgba(${mix(79,18)},${mix(79,18)},${mix(79,18)},${Math.min(1,sy/40)})`;
 const realLiked=liked.filter(id=>/^b_[0-9a-f-]{36}$/i.test(id));
 const catalogSongs=tracks.filter(t=>t.id.startsWith("b_")&&t.mediaType!=="video");
 const playlistItems:Item[]=m?playlists.filter(p=>/^[0-9a-f-]{36}$/i.test(p.id)&&p.public&&p.image).slice(0,2).map(p=>({
  id:p.id,title:p.name,sub:"Public playlist",href:"/playlist/"+p.id,color:p.color,image:p.image,kind:"playlist",
  playIds:p.tracks.filter(id=>/^b_[0-9a-f-]{36}$/i.test(id)),
 })): [];
 const playedItems:Item[]=recentlyPlayed.filter(item=>/^b_[0-9a-f-]{36}$/i.test(item.id)).slice(0,5).map(item=>{
  const track=tracks.find(candidate=>candidate.id===item.id);
  return track?trkItem(track):{id:item.id,title:item.title,sub:item.artist,href:"/track/"+item.id,color:"#333",image:item.imageId?getMediaUrl(item.imageId):undefined,play:item.id};
 });
 const savedAlbumItems:Item[]=libraryAlbums.filter(album=>album.databaseId&&album.id.startsWith("b-")).slice(0,4).map(album=>({id:album.id,title:album.name,sub:album.artist,href:"/album/"+album.id,color:album.color,image:album.image}));
 const catalogAlbums=albums.filter(album=>album.databaseId&&album.id.startsWith("b-")&&album.kind!=="Single");
 const albumScore=(album:typeof albums[number])=>{
  const stats=album.stats??{plays:0,listeners:0,likes:0,saves:0};
  const releaseDate=album.releaseDate||tracks
   .filter(track=>track.albumId===album.databaseId&&track.releaseDate)
   .map(track=>track.releaseDate!)
   .sort((a,b)=>Date.parse(b)-Date.parse(a))[0]||"";
  const ageDays=releaseDate&&Number.isFinite(Date.parse(releaseDate))?Math.max(0,(Date.now()-Date.parse(releaseDate))/86400000):365;
  const recency=1/(1+ageDays/30);
  return Math.log1p(stats.plays)*4+Math.log1p(stats.listeners)*2+Math.log1p(stats.likes)*1.5+Math.log1p(stats.saves)*2+recency;
 };
 const popularAlbums=[...catalogAlbums].sort((a,b)=>albumScore(b)-albumScore(a)).slice(0,10);
 const albumReleaseDate=(album:typeof albums[number])=>album.releaseDate||tracks
  .filter(track=>track.albumId===album.databaseId&&track.releaseDate)
  .map(track=>track.releaseDate!)
  .sort((a,b)=>Date.parse(b)-Date.parse(a))[0]||"";
 const newestAlbums=[...catalogAlbums].sort((a,b)=>Date.parse(albumReleaseDate(b))-Date.parse(albumReleaseDate(a))).slice(0,10);
 const recents:Item[]=[
  ...playlistItems,
  ...(realLiked.length?[{id:"liked",title:"Liked Songs",sub:`${realLiked.length} songs`,href:"/liked-songs",color:"#4f46e5",kind:"liked" as const}]:[]),
  ...playedItems,
  ...savedAlbumItems,
 ].slice(0,10);
 const catalogVideos=videos.filter((video,index,all)=>/^bv_[0-9a-f-]{36}$/i.test(video.id)&&all.findIndex(candidate=>candidate.id===video.id)===index);
 const videosWithTrack=catalogVideos.flatMap(video=>{
  const track=tracks.find(candidate=>candidate.id===video.linkedTrack);
  return track?[{video,track}]:[];
 });
 const trendingVideos=videosWithTrack.filter(({track})=>typeof track.plays==="number"&&track.plays>0)
  .sort((a,b)=>(b.track.plays??0)-(a.track.plays??0));
 const newestVideos=videosWithTrack.filter(({track})=>Boolean(track.releaseDate&&Number.isFinite(Date.parse(track.releaseDate))))
  .sort((a,b)=>Date.parse(b.track.releaseDate!)-Date.parse(a.track.releaseDate!)).map(({video})=>video);
 return <div ref={root}>
  <div className="sticky top-0 z-10 px-4 md:px-10 pt-5 pb-4" style={{backgroundColor:hdr}}><div className="flex gap-2">{["All","Music"].map(x=><button key={x} onClick={()=>setTab(x)} className={`px-3 h-8 rounded-full text-sm ${tab===x?"bg-white text-black":"bg-white/10 hover:bg-white/20"}`}>{x}</button>)}<Link href="/friend-activity" className="px-3 h-8 rounded-full text-sm bg-white/10 hover:bg-white/20 inline-flex items-center">Friend Activity</Link><Link href="/podcasts" className="px-3 h-8 rounded-full text-sm bg-white/10 hover:bg-white/20 inline-flex items-center">Podcasts</Link></div></div>
  <div className="px-4 md:px-10 pb-8">{catalogStatus==="ready"&&!catalogSongs.length?
   <section role="status" className="grid min-h-[60vh] place-content-center justify-items-center px-6 py-12 text-center">
    <BrandLogo className="h-16 w-16 md:h-20 md:w-20"/>
    <h1 className="mt-5 text-2xl font-bold">No songs available</h1>
   </section>
   :<><HomeBanner/>
   {catalogStatus==="error"&&<div role="alert" className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-400/20 bg-red-400/10 p-4 text-sm"><p className="text-red-200">The music catalog could not be loaded. {catalogError}</p><button type="button" onClick={retryCatalog} className="font-bold underline underline-offset-4">Retry</button></div>}
   <Scooobi100Shelf/>
   {catalogStatus==="ready"&&popularAlbums.length>0&&<Shelf kicker="Albums listeners are streaming" title="Popular Albums" href="/albums">{popularAlbums.map(album=><Card key={album.id} item={albItem(album)}/>)}</Shelf>}
   {catalogStatus==="ready"&&newestAlbums.length>0&&<Shelf kicker="Full-length releases and EPs from Scooobi artists" title="New Albums & EPs" href="/albums">{newestAlbums.map(album=><Card key={album.id} item={albItem(album)}/>)}</Shelf>}
   {stations.length>0&&<Shelf kicker="Non-stop music from Scooobi artists." title="Recommended Stations" href="/radio">{stations.map(s=><RadioStationCard key={s.id} station={s}/>)}</Shelf>}
   {catalogSongs.length>0&&<Shelf kicker="Fresh music from Scooobi artists" title="New releases" href="/singles">{catalogSongs.map(t=><Card key={t.id} item={trkItem(t)}/>)}</Shelf>}
   <FavoriteArtistsShelf/>
   <PopularArtistsShelf/>
   <PublicPlaylistsShelf/>
   <MadeForYouShelf/>
   {recents.length>0&&<Shelf title="Recents" href="/recently-played">{recents.map(i=><Card key={i.id} item={i}/>)}</Shelf>}
   <JumpBackInShelf/>
   <LikedAlbumsShelf/>
   <TopMixesShelf/>
   {videoAccess&&catalogVideos.length>0&&<Shelf title="Sound in Motion" href="/video">{catalogVideos.slice(0,3).map(v=><VideoCard key={`sound-${v.id}`} v={v} carousel/>)}</Shelf>}
   {videoAccess&&trendingVideos.length>1&&<Shelf kicker="Popular with listeners" title="Trending visuals" href="/video">{trendingVideos.slice(0,8).map(({video,track})=><VideoCard key={`trending-${video.id}`} v={video} carousel listeners={track.listeners??0} scooobiTag/>)}</Shelf>}
   {videoAccess&&newestVideos.length>1&&<Shelf kicker="Fresh visuals from the catalog" title="New visual drops" href="/video">{newestVideos.slice(0,8).map(v=><VideoCard key={`new-${v.id}`} v={v} carousel/>)}</Shelf>}</>}</div></div>}
