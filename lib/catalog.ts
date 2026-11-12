import { albums, artists, slug, stations, tracks, videos } from "./data";
import { useStudio } from "@/store/studio";
import { useCatalog } from "@/store/catalog";
import { urlFor } from "./studio/blob";
// Publishes studio songs into the listener catalog: tracks[], videos[], albums[], artists[] and radio stations.
// Audio and video renditions of the same song are linked (Video.linkedTrack) with a sync offset so listeners can switch freely.
let last="";const COLORS=["#5b4b8a","#a0522d","#2f6f7e","#8a3045","#55703a","#8a6d2b"];
const pick=(id:string)=>COLORS[[...id].reduce((a,c)=>a+c.charCodeAt(0),0)%COLORS.length];
export async function registerFromStudio(){
 const st=useStudio.getState();const p=st.profile;const now=Date.now();
 const live=st.songs.filter(s=>p.active&&s.audioId&&(s.visibility==="public"||(s.visibility==="scheduled"&&s.publishAt&&Date.parse(s.publishAt)<=now)));
 const key=JSON.stringify([p.artistName,p.radioOn,live.map(s=>[s.id,s.title,s.audioId,s.videoId,s.coverId,s.offset,s.albumId,s.duration,s.videoDuration,s.lyrics.map(l=>[l.t,l.l])]),st.albums.map(a=>[a.id,a.title,a.visibility,a.songIds])]);
 if(key===last)return;last=key;
 for(let i=tracks.length-1;i>=0;i--)if(tracks[i].songId)tracks.splice(i,1);
 for(let i=videos.length-1;i>=0;i--)if(videos[i].linkedTrack?.startsWith("u_"))videos.splice(i,1);
 for(let i=albums.length-1;i>=0;i--)if(albums[i].id.startsWith("ua-"))albums.splice(i,1);
 for(let i=artists.length-1;i>=0;i--)if(artists[i].id.startsWith("ua-"))artists.splice(i,1);
 for(let i=stations.length-1;i>=0;i--)if(stations[i].d.startsWith("Artist radio"))stations.splice(i,1);
 if(live.length&&p.artistName){
  const aid=slug(p.artistName);const exists=artists.some(a=>a.id===aid);if(!exists)artists.push({id:aid,name:p.artistName,color:pick(aid)});
  const pubAlbums=st.albums.filter(a=>a.visibility==="public");
  const ordered=[...live].sort((a,b)=>{const ai=pubAlbums.findIndex(x=>x.id===a.albumId),bi=pubAlbums.findIndex(x=>x.id===b.albumId);if(ai!==bi)return (ai<0?99:ai)-(bi<0?99:bi);const al=pubAlbums.find(x=>x.id===a.albumId);return al?al.songIds.indexOf(a.id)-al.songIds.indexOf(b.id):0});
  for(const s of ordered){
   const alb=pubAlbums.find(a=>a.id===s.albumId);const cover=await urlFor(s.coverId||alb?.coverId);const audio=await urlFor(s.audioId);const video=s.videoId?await urlFor(s.videoId):undefined;const color=pick(s.id);
   const timed=s.lyrics.filter(l=>l.t!=null&&l.l.trim()).map(l=>({t:l.t as number,l:l.l})).sort((a,b)=>a.t-b.t);
   tracks.push({id:"u_"+s.id,title:s.title,artist:p.artistName,album:alb?alb.title:`${s.title} (Single)`,duration:Math.round(s.duration)||180,color,src:audio,cover,video,offset:s.offset,songId:s.id,timed:timed.length>2?timed:undefined,lyrics:timed.length>2?undefined:s.lyrics.map(l=>l.l).filter(Boolean).slice(0,8)});
   if(video)videos.push({id:"uv_"+s.id,title:s.title,artist:p.artistName,duration:Math.round(s.videoDuration)||Math.round(s.duration)||180,color,src:video,poster:cover,desc:s.desc||`Video for "${s.title}" by ${p.artistName}.`,linkedTrack:"u_"+s.id,offset:s.offset})}
  for(const a of pubAlbums)albums.push({id:"ua-"+a.id,name:a.title,artist:p.artistName,color:pick(a.id)});
  if(p.radioOn)stations.push({n:p.artistName,d:`Artist radio with ${live.slice(0,2).map(s=>s.title).join(", ")}${live.length>2?" and more":""}`,c:"#d8b4fe"})}
 useCatalog.getState().bump()}
