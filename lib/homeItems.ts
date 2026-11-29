import { albums, artists, tracks } from "./data";
import type { Item } from "@/components/Shelf";
export const playlistCoverImages=(ids:string[]):string[]=>{
 const covers:string[]=[];
 for(const id of ids){
  const cover=tracks.find(t=>t.id===id)?.cover;
  if(cover)covers.push(cover);
  if(covers.length===4)break;
 }
 return covers;
};
export const playlistPlayId=(ids:string[]):string|undefined=>ids.find(id=>tracks.some(t=>t.id===id));
export const artItem=(a:typeof artists[number]):Item=>({id:a.id,title:a.name,sub:"Artist",href:"/artist/"+a.id,color:a.color,round:true,play:tracks.find(t=>t.id.startsWith("b_")&&(t.artistInfo?.id===a.creatorId||t.artist===a.name))?.id});
export const albItem=(a:typeof albums[number]):Item=>({image:a.image,id:a.id,title:a.name,sub:a.artist,href:"/album/"+a.id,color:a.color,play:a.databaseId?tracks.find(t=>t.id.startsWith("b_")&&t.albumId===a.databaseId)?.id:undefined});
export const trkItem=(t:typeof tracks[number]):Item=>({image:t.cover,id:t.id,title:t.title,sub:t.artist,href:"/track/"+t.id,color:t.color,play:t.id});
const catalogTracks=()=>tracks.filter(t=>/^b_[0-9a-f-]{36}$/i.test(t.id));
const catalogArtists=()=>artists.filter(a=>a.creatorId!=null||a.id.startsWith("b-"));
const catalogAlbums=()=>albums.filter(a=>Boolean(a.databaseId));
export const SECTIONS:Record<string,{title:string;items:()=>Item[]}>={
 "favorite-artists":{title:"Your favorite artists",items:()=>catalogArtists().map(artItem)},
 "jump-back-in":{title:"Jump back in",items:()=>catalogTracks().map(trkItem)},
 "albums":{title:"Albums featuring songs you like",items:()=>catalogAlbums().map(albItem)},
 "recommended":{title:"Recommended for today",items:()=>catalogTracks().map(trkItem)}};
