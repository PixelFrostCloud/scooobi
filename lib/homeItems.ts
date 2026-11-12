import { albums, artists, tracks, slug } from "./data";
import type { Item } from "@/components/Shelf";
const PAL=["#5b4b8a","#a0522d","#2f6f7e","#8a3045","#55703a","#8a6d2b"];
export const artItem=(a:typeof artists[number]):Item=>({id:a.id,title:a.name,sub:"Artist",href:"/artist/"+a.id,color:a.color,round:true,play:tracks.find(t=>t.artist===a.name)?.id});
export const albItem=(a:typeof albums[number]):Item=>({id:a.id,title:a.name,sub:a.artist,href:"/album/"+a.id,color:a.color,play:tracks.find(t=>t.album===a.name)?.id});
export const trkItem=(t:typeof tracks[number]):Item=>({image:t.cover,id:t.id,title:t.title,sub:t.artist,href:"/track/"+t.id,color:t.color,play:t.id});
export const MIXES:[string,string,string][]=[["Dance Mix","#cdf564","Orbit Club, Juno Park"],["Hip Hop Mix","#f06eb8","Kilo Verde, Nova Reyes"],["Chill Mix","#4aa3f0","Mara Quinn, Juno Park"],["Afro Mix","#b9a3e6","Nova Reyes, Kilo Verde"],["Pop Mix","#f2b24d","Juno Park, Mara Quinn"]];
export const mixItem=(i:number):Item=>({id:MIXES[i][0],title:"",sub:MIXES[i][2]+" and more",href:"/mix/"+slug(MIXES[i][0]),color:PAL[i%PAL.length],play:tracks[i%tracks.length].id,band:{label:MIXES[i][0],color:MIXES[i][1]}});
export const SECTIONS:Record<string,{title:string;items:()=>Item[]}>={
 "favorite-artists":{title:"Your favorite artists",items:()=>artists.map(artItem)},
 "jump-back-in":{title:"Jump back in",items:()=>[artItem(artists[2]),...albums.map(albItem)]},
 "albums":{title:"Albums featuring songs you like",items:()=>albums.map(albItem)},
 "recommended":{title:"Recommended for today",items:()=>tracks.map(trkItem)},
 "top-mixes":{title:"Your top mixes",items:()=>MIXES.map((_,i)=>mixItem(i))}};
