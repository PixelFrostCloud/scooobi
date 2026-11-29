import { albums, artists, slug, stations, tracks, videos } from "./data";
import { useStudio } from "@/store/studio";
import { useCatalog } from "@/store/catalog";
import { useAdmin } from "@/store/admin";
import { urlFor } from "./studio/blob";
import { getListenerCatalog, getListenerStations, getMediaUrl } from "./api";
import { useLibrary } from "@/store/library";
// Publishes studio songs into the listener catalog: tracks[], videos[], albums[], artists[] and radio stations.
// Audio and video renditions of the same song are linked (Video.linkedTrack) with a sync offset so listeners can switch freely.
let last="";let listenerCatalogSync:Promise<void>|null=null;const COLORS=["#5b4b8a","#a0522d","#2f6f7e","#8a3045","#55703a","#8a6d2b"];
const pick=(id:string)=>COLORS[[...id].reduce((a,c)=>a+c.charCodeAt(0),0)%COLORS.length];
const RADIO_COLORS=["#D8FF69","#D7A6FF","#93E8D8","#FF786A","#FFD66E","#9DD8FF","#F2A5D4"];
const radioPick=(id:string)=>RADIO_COLORS[[...id].reduce((a,c)=>a+c.charCodeAt(0),0)%RADIO_COLORS.length];
export async function registerFromStudio(){
 const st=useStudio.getState();const p=st.profile;const now=Date.now();
 const lstatus=useAdmin.getState().localArtist; const live=st.songs.filter(s=>p.active&&lstatus==="active"&&s.review!=="pending"&&s.review!=="rejected"&&!s.takedown&&(s.audioId||s.videoId)&&(s.visibility==="public"||(s.visibility==="scheduled"&&s.publishAt&&Date.parse(s.publishAt)<=now)));
 const key=JSON.stringify([lstatus,p.artistName,p.radioOn,live.map(s=>[s.id,s.title,s.mediaType,s.audioId,s.videoId,s.coverId,s.offset,s.albumId,s.duration,s.videoDuration,s.releaseDate,s.lyrics.map(l=>[l.t,l.l]),s.credits,Object.values(st.stats[s.id]??{}).reduce((total,bucket)=>total+bucket.streams,0)]),st.albums.map(a=>[a.id,a.title,a.visibility,a.songIds,a.kind,a.releaseDate,a.coverId,a.desc,a.label,a.credits])]);
 if(key===last)return;last=key;
 for(let i=tracks.length-1;i>=0;i--)if(tracks[i].songId)tracks.splice(i,1);
 for(let i=videos.length-1;i>=0;i--)if(videos[i].linkedTrack?.startsWith("u_"))videos.splice(i,1);
 for(let i=albums.length-1;i>=0;i--)if(albums[i].id.startsWith("ua-"))albums.splice(i,1);
 for(let i=artists.length-1;i>=0;i--)if(artists[i].id.startsWith("ua-"))artists.splice(i,1);
 if(live.length&&p.artistName){
  const aid=slug(p.artistName);const exists=artists.some(a=>a.id===aid);if(!exists)artists.push({id:aid,name:p.artistName,color:pick(aid)});
  const pubAlbums=st.albums.filter(a=>a.visibility==="public");
  const ordered=[...live].sort((a,b)=>{const ai=pubAlbums.findIndex(x=>x.id===a.albumId),bi=pubAlbums.findIndex(x=>x.id===b.albumId);if(ai!==bi)return (ai<0?99:ai)-(bi<0?99:bi);const al=pubAlbums.find(x=>x.id===a.albumId);return al?al.songIds.indexOf(a.id)-al.songIds.indexOf(b.id):0});
  for(const s of ordered){
   const alb=pubAlbums.find(a=>a.id===s.albumId);const cover=await urlFor(s.coverId||alb?.coverId);const audio=await urlFor(s.audioId);const video=s.videoId?await urlFor(s.videoId):undefined;const color=pick(s.id);
   const timed=s.lyrics.filter(l=>l.t!=null&&l.l.trim()).map(l=>({t:l.t as number,l:l.l})).sort((a,b)=>a.t-b.t);
   const plays=Object.values(st.stats[s.id]??{}).reduce((total,bucket)=>total+bucket.streams,0);
   if(s.mediaType==="video"){
    if(video)videos.push({id:"uv_"+s.id,title:s.title,artist:p.artistName,duration:Math.round(s.videoDuration)||180,color,src:video,poster:cover,desc:s.desc||`Video for "${s.title}" by ${p.artistName}.`,offset:s.offset});
   }else{
    tracks.push({id:"u_"+s.id,title:s.title,artist:p.artistName,album:alb?alb.title:`${s.title} (Single)`,albumId:alb?.id,genre:s.genre,duration:Math.round(s.duration||s.videoDuration)||180,color,src:audio,cover,video,offset:s.offset,songId:s.id,explicit:s.explicit,plays,releaseDate:s.releaseDate,timed:timed.length>2?timed:undefined,lyrics:timed.length>2?undefined:s.lyrics.map(l=>l.l).filter(Boolean).slice(0,8),mediaType:s.mediaType,credits:s.credits??[],albumCredits:alb?.credits??[]});
    if(video)videos.push({id:"uv_"+s.id,title:s.title,artist:p.artistName,duration:Math.round(s.videoDuration)||Math.round(s.duration)||180,color,src:video,poster:cover,desc:s.desc||`Video for "${s.title}" by ${p.artistName}.`,linkedTrack:"u_"+s.id,offset:s.offset});
   }}
  for(const a of pubAlbums)albums.push({id:"ua-"+a.id,name:a.title,artist:p.artistName,color:pick(a.id),databaseId:a.id,image:await urlFor(a.coverId),kind:a.kind,releaseDate:a.releaseDate,description:a.desc,label:a.label});
 }
 useCatalog.getState().bump()}

export function syncListenerCatalog(){
 if(listenerCatalogSync)return listenerCatalogSync;
 listenerCatalogSync=syncListenerCatalogData().finally(()=>{listenerCatalogSync=null});
 return listenerCatalogSync;
}
async function syncListenerCatalogData(){
 const result=await getListenerCatalog();
 for(let i=tracks.length-1;i>=0;i--)if(tracks[i].id.startsWith("b_"))tracks.splice(i,1);
 for(let i=videos.length-1;i>=0;i--)if(videos[i].linkedTrack?.startsWith("b_"))videos.splice(i,1);
 for(let i=albums.length-1;i>=0;i--)if(albums[i].id.startsWith("b-"))albums.splice(i,1);
 for(let i=artists.length-1;i>=0;i--)if(artists[i].id.startsWith("b-"))artists.splice(i,1);
 const listed=result.songs;const names=[...new Set(listed.map(s=>s.artist as string))];
 names.forEach(name=>{const song=listed.find(item=>item.artist===name)!;const aid="b-"+slug(name);const avatar=song.artistInfo?.avatarId;const existing=artists.find(a=>a.id===aid);
  if(existing){existing.creatorId=song.artistId;existing.image=avatar?getMediaUrl(avatar):undefined}else artists.push({id:aid,name,color:pick(aid),creatorId:song.artistId,image:avatar?getMediaUrl(avatar):undefined})});
 const catalogAlbums=new Map<string,typeof listed[number]>();
 listed.forEach(song=>{if(song.albumId&&!catalogAlbums.has(song.albumId))catalogAlbums.set(song.albumId,song)});
 catalogAlbums.forEach((song,albumId)=>{const info=song.albumInfo;albums.push({id:"b-"+albumId,databaseId:albumId,name:song.album,artist:song.artist,color:pick(albumId),image:info?.coverId?getMediaUrl(info.coverId):song.coverId?getMediaUrl(song.coverId):undefined,kind:info?.kind??"Album",releaseDate:info?.releaseDate??"",description:info?.description??"",label:info?.label??"",stats:info?.stats})});
 for(const s of listed){const id="b_"+s.id;const artist=s.artist;const aid="b-"+slug(artist);const c=pick(id);const lyricLines=(s.lyrics??[]).filter(line=>line.l.trim());const timed=lyricLines.filter(line=>line.t!=null).map(line=>({t:line.t as number,l:line.l})).sort((a,b)=>a.t-b.t);
  if(s.mediaType==="video"){
   if(s.videoId)videos.push({id:"bv_"+s.id,title:s.title,artist,duration:s.videoDuration||s.duration||180,color:c,src:getMediaUrl(s.videoId),poster:s.coverId?getMediaUrl(s.coverId):undefined,desc:s.desc||`Video for ${s.title} by ${artist}`,offset:s.offset});
   continue;
  }
  tracks.push({id,title:s.title,artist,album:s.album,albumId:s.albumId,genre:s.genre,duration:s.duration||s.videoDuration||180,color:c,src:s.audioId?getMediaUrl(s.audioId):undefined,cover:s.coverId?getMediaUrl(s.coverId):undefined,video:s.videoId?getMediaUrl(s.videoId):undefined,offset:s.offset,songId:s.id,explicit:s.explicit,listeners:s.listeners,plays:s.plays,releaseDate:s.releaseDate,timed:timed.length>2?timed:undefined,lyrics:lyricLines.map(line=>line.l),mediaType:s.mediaType,credits:s.credits??[],albumCredits:s.albumCredits??[],
   artistInfo:s.artistInfo?{id:s.artistInfo.id,bio:s.artistInfo.bio,avatar:s.artistInfo.avatarId?getMediaUrl(s.artistInfo.avatarId):undefined,banner:s.artistInfo.bannerId?getMediaUrl(s.artistInfo.bannerId):undefined,verified:s.artistInfo.verified,monthlyListeners:s.artistInfo.monthlyListeners,followers:s.artistInfo.followers,isFollowing:s.artistInfo.isFollowing,links:s.artistInfo.links}:undefined});
  if(s.videoId)videos.push({id:"bv_"+s.id,title:s.title,artist,duration:s.videoDuration||s.duration||180,color:c,src:getMediaUrl(s.videoId),poster:s.coverId?getMediaUrl(s.coverId):undefined,desc:s.desc||`Video for ${s.title} by ${artist}`,linkedTrack:id,offset:s.offset})
 }
 for(const artist of useLibrary.getState().libraryArtists)if(!artists.some(item=>item.id===artist.id))artists.push(artist);
 for(const album of useLibrary.getState().libraryAlbums)if(!albums.some(item=>item.id===album.id))albums.push(album);
 useCatalog.getState().bump();
}

export async function syncListenerStations(){
 const result=await getListenerStations();
 stations.splice(0,stations.length,...result.stations.map(station=>({
  id:station.id,creatorId:station.creatorId,name:station.name,artistName:station.artistName,description:station.description,
  color:radioPick(station.id),image:station.avatarId?getMediaUrl(station.avatarId):station.fallbackImageId?getMediaUrl(station.fallbackImageId):undefined,
  trackIds:station.trackIds,
 })));
 useCatalog.getState().bump();
}
