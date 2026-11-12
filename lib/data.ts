import { AUDIO_BASE } from "./audioConfig";
export type Track={id:string;title:string;artist:string;album:string;duration:number;color:string;src?:string;lyrics?:string[];songId?:string;cover?:string;video?:string;offset?:number;timed?:{t:number;l:string}[]};
export type LibItem={id:string;name:string;kind:"Playlist"|"Album"|"Artist";sub:string;color:string;added:number};
const C=["#5b4b8a","#a0522d","#2f6f7e","#8a3045","#55703a","#8a6d2b","#2f7068","#58468a"];
export const tracks:Track[]=[
 ["Golden Hour","Nova Reyes","Daylight",211],["Night Drive","Kilo Verde","Neon Roads",245],["Slow Tide","Mara Quinn","Harbor",198],
 ["Static Bloom","Orbit Club","Signal",233],["Paper Moons","Nova Reyes","Daylight",187],["Low Fires","Kilo Verde","Neon Roads",276],
 ["Afterglow","Juno Park","Afterglow",204],["Weekend Code","Orbit Club","Signal",219]
].map((t,i)=>({id:"t"+i,title:t[0] as string,artist:t[1] as string,album:t[2] as string,duration:t[3] as number,color:C[i%C.length],
 // src: AUDIO_BASE+`track${i}.mp3`  <- uncomment when files exist
}));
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
export const stations=[{n:"Nova Reyes",d:"With Mara Quinn, Juno Park and more",c:"#d8b4fe"},{n:"Kilo Verde",d:"With Orbit Club, Nova Reyes and more",c:"#bef264"},{n:"Orbit Club",d:"With Kilo Verde, Juno Park and more",c:"#d8b4fe"},{n:"Mara Quinn",d:"With Nova Reyes, Orbit Club and more",c:"#93c5fd"},{n:"Juno Park",d:"With Kilo Verde, Orbit Club and more",c:"#8ab4f8"}];
export const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-");
export const artists=[...new Set([...tracks.map(t=>t.artist),"Tavi Moreau","Jaro Lindt","Sela Brook","Dax Ferro"])].map((n,i)=>({id:slug(n),name:n,color:C[(i*3)%C.length]}));
export const albums=[...new Set(tracks.map(t=>t.album+"|"+t.artist))].map((k,i)=>{const [n,a]=k.split("|");return{id:slug(n),name:n,artist:a,color:C[(i*2+1)%C.length]}});
export const genres=[["Pop","#8d67ab"],["Hip-Hop","#ba5d07"],["Afro","#8c1932"],["Dance","#477d95"],["Rock","#e61e32"],["Chill","#1e3264"],["Love","#dc148c"],["Focus","#503750"]] as const;
export type Video={id:string;title:string;artist:string;duration:number;color:string;desc:string;src?:string;poster?:string;linkedTrack?:string;offset?:number};
// Set `src` to a file in /public/assets/video (e.g. "/assets/video/golden-hour.mp4") to enable playback.
export const videos:Video[]=[
 ["Golden Hour","Nova Reyes",14],["Night Drive","Kilo Verde",16],["Slow Tide","Mara Quinn",18],["Static Bloom","Orbit Club",20],["Afterglow","Juno Park",15],["Behind the Scenes: Signal","Orbit Club",24]
].map((v,i)=>({id:"v"+i,title:v[0] as string,artist:v[1] as string,duration:v[2] as number,color:C[(i+2)%C.length],src:`/assets/video/v${i}.mp4`,poster:`/assets/video/v${i}.jpg`,desc:`Official video for "${v[0]}" by ${v[1]}. Demo clip generated for this prototype; replace the files in public/assets/video with your own.`}));
export type Show={id:string;title:string;by:string;color:string;desc:string;items:string[];audio?:string[]};
export const podcasts:Show[]=[["Studio Sessions","Ada Lindqvist"],["The Mix Down","Theo Marsh"],["Crate Diggers","Lola Okoye"],["Soundcheck Weekly","Ravi Mehta"]].map((x,i)=>({id:slug(x[0]),title:x[0],by:x[1],color:C[(i*2)%C.length],desc:"Demo podcast. Replace with your own show details.",items:["Episode 1: Getting started","Episode 2: The first mix","Episode 3: Listener questions"]}));
export const audiobooks:Show[]=[["The Quiet Harbor","M. Alder"],["Ten Thousand Streets","J. Navarro"],["Paper Lanterns","S. Okafor"],["Winter Cartography","L. Brandt"]].map((x,i)=>({id:slug(x[0]),title:x[0],by:x[1],color:C[(i*2+1)%C.length],desc:"Demo audiobook. Replace with your own title details.",items:["Chapter 1","Chapter 2","Chapter 3"]}));
export const friends=[{id:"alex",name:"Alex",color:C[0]},{id:"sam",name:"Sam",color:C[2]},{id:"priya",name:"Priya",color:C[4]},{id:"jordan",name:"Jordan",color:C[6]}];

// Demo: songs and videos with the same title are linked, so Audio | Video switching works out of the box.
// The song plays the video file's soundtrack. Replace with your own audio files.
videos.forEach(v=>{const t=tracks.find(x=>x.title===v.title);if(t){v.linkedTrack=t.id;v.offset=0;t.src=v.src;t.duration=v.duration}});
