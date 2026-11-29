import type { LyricLine } from "./types";
import { MUSIC_GENRES } from "../musicGenres";
export const uid=(p="x")=>p+"_"+Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-3);
export const ugx=(n:number)=>"UGX "+Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,",");
export const num=(n:number)=>Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,",");
export const dur=(s:number)=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;
export const hours=(s:number)=>(s/3600).toFixed(s>=36000?0:1);
export const dateStr=(t:number|string)=>new Date(t).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
export const GENRES=[...MUSIC_GENRES,"Other"];
export const LANGS=["English","Luganda","Swahili","French","Kinyarwanda","Other"];
export const ROLES=["Performer","Featured artist","Writer","Composer","Producer","Mixing engineer","Mastering engineer","Vocalist","Instrumentalist","Label","Manager"];
export const LICENSES=["All rights reserved","Creative Commons BY","Creative Commons BY-NC","Public domain"];
export const isrcFor=(n:number)=>`UG-SNR-${String(new Date().getFullYear()).slice(2)}-${String(n).padStart(5,"0")}`;
export const lastDays=(n:number)=>Array.from({length:n},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(n-1-i));return d.toISOString().slice(0,10)});
export const mmss=(t:number)=>`${String(Math.floor(t/60)).padStart(2,"0")}:${(t%60).toFixed(2).padStart(5,"0")}`;
export const parseTime=(s:string):number|null=>{const m=/^(\d+):(\d{1,2}(?:\.\d{1,2})?)$/.exec(s.trim());if(!m)return null;const minutes=parseInt(m[1],10),seconds=parseFloat(m[2]);return Number.isFinite(minutes)&&Number.isFinite(seconds)&&seconds>=0&&seconds<60?minutes*60+seconds:null};
export const toLrc=(l:LyricLine[])=>l.filter(x=>x.l.trim()).map(x=>`${x.t==null?"":`[${mmss(x.t)}]`}${x.l}`).join("\n");
export const fromLrc=(text:string):LyricLine[]=>text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean).map(line=>{const m=/^\[(\d+):(\d+(?:\.\d+)?)\](.*)$/.exec(line);const time=m?parseTime(`${m[1]}:${m[2]}`):null;return m&&time!=null?{id:uid("l"),t:time,l:m[3].trim()}:{id:uid("l"),t:null,l:line}});
export async function readProgress(file:File,cb:(p:number)=>void){const r=file.stream().getReader();let n=0;for(;;){const {done,value}=await r.read();if(done)break;n+=value.byteLength;cb(Math.min(1,n/Math.max(1,file.size)))}cb(1)}
export function probe(file:Blob,kind:"audio"|"video"):Promise<number>{return new Promise(res=>{const u=URL.createObjectURL(file);const el=document.createElement(kind);el.preload="metadata";el.onloadedmetadata=()=>{const d=el.duration;URL.revokeObjectURL(u);res(isFinite(d)?d:0)};el.onerror=()=>{URL.revokeObjectURL(u);res(0)};el.src=u})}
export function imageSize(file:Blob):Promise<{w:number;h:number}>{return new Promise(res=>{const u=URL.createObjectURL(file);const i=new Image();i.onload=()=>{URL.revokeObjectURL(u);res({w:i.width,h:i.height})};i.onerror=()=>{URL.revokeObjectURL(u);res({w:0,h:0})};i.src=u})}
export function extractVideoThumbnail(file:Blob):Promise<File|null>{return new Promise(resolve=>{const u=URL.createObjectURL(file);const v=document.createElement("video");v.preload="metadata";v.muted=true;v.playsInline=true;
 v.onloadedmetadata=()=>{v.currentTime=Math.min(10,Math.max(0,(v.duration||0)*0.1))};v.onseeked=()=>{const w=v.videoWidth,h=v.videoHeight;if(!w||!h){URL.revokeObjectURL(u);resolve(null);return}const scale=Math.min(1,1280/Math.max(w,h));const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));const ctx=canvas.getContext("2d");if(!ctx){URL.revokeObjectURL(u);resolve(null);return}ctx.drawImage(v,0,0,canvas.width,canvas.height);canvas.toBlob(blob=>{URL.revokeObjectURL(u);resolve(blob?new File([blob],"video-thumbnail.jpg",{type:"image/jpeg"}):null)},"image/jpeg",0.86)};
 v.onerror=()=>{URL.revokeObjectURL(u);resolve(null)};v.src=u})}
// Audio fingerprint alignment: compares loudness envelopes (100 Hz) of the song's audio and the video's soundtrack
// and finds the lag with the highest normalised cross-correlation. Returned offset: videoTime = audioTime + offset.
async function envelope(blob:Blob,maxSec=150){const AC=window.AudioContext||(window as unknown as {webkitAudioContext:typeof AudioContext}).webkitAudioContext;const ctx=new AC();
 try{const buf=await ctx.decodeAudioData(await blob.arrayBuffer());const ch=buf.getChannelData(0);const hop=Math.floor(buf.sampleRate/100);const n=Math.min(Math.floor(ch.length/hop),maxSec*100);const env=new Float32Array(n);
  for(let i=0;i<n;i++){let s=0;for(let j=0;j<hop;j++){const v=ch[i*hop+j];s+=v*v}env[i]=Math.sqrt(s/hop)}
  let mean=0;for(let i=0;i<n;i++)mean+=env[i];mean/=n||1;for(let i=0;i<n;i++)env[i]-=mean;return env}finally{ctx.close()}}
export async function autoAlign(audio:Blob,video:Blob):Promise<{offset:number;confidence:number}>{
 const A=await envelope(audio),V=await envelope(video);const max=600;let best=-Infinity,bestLag=0;
 for(let lag=-max;lag<=max;lag+=1){let s=0,a2=0,v2=0;const start=Math.max(0,-lag),end=Math.min(A.length,V.length-lag);
  for(let i=start;i<end;i++){const a=A[i],v=V[i+lag];s+=a*v;a2+=a*a;v2+=v*v}
  const c=a2>0&&v2>0&&end-start>500?s/Math.sqrt(a2*v2):-1;if(c>best){best=c;bestLag=lag}}
 return {offset:bestLag/100,confidence:Math.max(0,Math.min(1,best))}}
