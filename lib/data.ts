import { AUDIO_BASE } from "./audioConfig";
import { genreColor, MUSIC_GENRES } from "./musicGenres";
export type TrackCredit={name:string;role:string};
export type ArtistInfo={id:number;bio:string;avatar?:string;banner?:string;verified:boolean;monthlyListeners:number;followers:number;isFollowing:boolean;links:{instagram:string;x:string;youtube:string;website:string}};
export type Track={id:string;title:string;artist:string;album:string;albumId?:string|null;genre?:string;duration:number;color:string;src?:string;lyrics?:string[];songId?:string;cover?:string;video?:string;offset?:number;timed?:{t:number;l:string}[];explicit?:boolean;listeners?:number;plays?:number;releaseDate?:string;artistInfo?:ArtistInfo;credits?:TrackCredit[];albumCredits?:TrackCredit[];mediaType?: "audio"|"video"|"audio_video"};
export type Artist={id:string;name:string;color:string;creatorId?:number;image?:string;added?:number};
export type Album={id:string;name:string;artist:string;color:string;databaseId?:string;image?:string;added?:number;kind?:string;releaseDate?:string;description?:string;label?:string;stats?:{plays:number;listeners:number;likes:number;saves:number}};
export type Station={id:string;creatorId:number;name:string;artistName:string;description:string;color:string;image?:string;trackIds:string[]};
export type LibItem={id:string;name:string;kind:"Playlist"|"Album"|"Artist";sub:string;color:string;added:number};
const C=["#5b4b8a","#a0522d","#2f6f7e","#8a3045","#55703a","#8a6d2b","#2f7068","#58468a"];
export const tracks:Track[]=[
 ["Golden Hour","Nova Reyes","Daylight",211],["Night Drive","Kilo Verde","Neon Roads",245],["Slow Tide","Mara Quinn","Harbor",198],
 ["Static Bloom","Orbit Club","Signal",233],["Paper Moons","Nova Reyes","Daylight",187],["Low Fires","Kilo Verde","Neon Roads",276],
 ["Afterglow","Juno Park","Afterglow",204],["Weekend Code","Orbit Club","Signal",219]
].map((t,i)=>({id:"t"+i,title:t[0] as string,artist:t[1] as string,album:t[2] as string,duration:t[3] as number,color:C[i%C.length],
 genre:["Pop","Electronic","Ambient","Rock","Pop","Rock","R&B","Hip-Hop"][i],
 // src: AUDIO_BASE+`track${i}.mp3`  <- uncomment when files exist
}));
export const isDatabaseTrackId=(id:string)=>/^[bu]_[0-9a-f-]{36}$/i.test(id);
export const libraryItems:LibItem[]=[
 {id:"liked",name:"Liked Songs",kind:"Playlist",sub:"Playlist • You",color:"#4f46e5",added:8},
 {id:"a1",name:"Nova Reyes",kind:"Artist",sub:"Artist",color:C[0],added:7},
 {id:"p1",name:"Late Night Mix",kind:"Playlist",sub:"Playlist • You",color:C[2],added:6},
 {id:"al1",name:"Neon Roads",kind:"Album",sub:"Album • Kilo Verde",color:C[1],added:5},
 {id:"a2",name:"Orbit Club",kind:"Artist",sub:"Artist",color:C[3],added:4},
 {id:"al2",name:"Harbor",kind:"Album",sub:"Album • Mara Quinn",color:C[4],added:3},
 {id:"a3",name:"Juno Park",kind:"Artist",sub:"Artist",color:C[6],added:2},
];
export const quickPicks=libraryItems.slice(0,6).concat(libraryItems.slice(0,2));
export const stations:Station[]=[];
export const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-");
export const artists:Artist[]=[...new Set([...tracks.map(t=>t.artist),"Tavi Moreau","Jaro Lindt","Sela Brook","Dax Ferro"])].map((n,i)=>({id:slug(n),name:n,color:C[(i*3)%C.length]}));
export const albums:Album[]=[...new Set(tracks.map(t=>t.album+"|"+t.artist))].map((k,i)=>{const [n,a]=k.split("|");return{id:slug(n),name:n,artist:a,color:C[(i*2+1)%C.length]}});
export const genres=MUSIC_GENRES.map(name=>[name,genreColor(name)] as const);
export type Video={id:string;title:string;artist:string;duration:number;color:string;desc:string;src?:string;poster?:string;linkedTrack?:string;offset?:number};
export const isCatalogVideoId=(id:string)=>/^(?:bv|uv)_[0-9a-f-]{36}$/i.test(id);
// Set `src` to a file in /public/assets/video (e.g. "/assets/video/golden-hour.mp4") to enable playback.
export const videos:Video[]=[
 ["Golden Hour","Nova Reyes",14],["Night Drive","Kilo Verde",16],["Slow Tide","Mara Quinn",18],["Static Bloom","Orbit Club",20],["Afterglow","Juno Park",15],["Behind the Scenes: Signal","Orbit Club",24]
].map((v,i)=>({id:"v"+i,title:v[0] as string,artist:v[1] as string,duration:v[2] as number,color:C[(i+2)%C.length],src:`/assets/video/v${i}.mp4`,poster:`/assets/video/v${i}.jpg`,desc:`Official video for "${v[0]}" by ${v[1]}. Demo clip generated for this prototype; replace the files in public/assets/video with your own.`}));
export type Show={id:string;title:string;by:string;color:string;desc:string;items:string[];audio?:string[]};
// Demo: songs and videos with the same title are linked, so Audio | Video switching works out of the box.
// The song plays the video file's soundtrack. Replace with your own audio files.
videos.forEach(v=>{const t=tracks.find(x=>x.title===v.title);if(t){v.linkedTrack=t.id;v.offset=0;t.src=v.src;t.duration=v.duration}});
