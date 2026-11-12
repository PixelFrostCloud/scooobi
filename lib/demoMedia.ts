// Resolves a missing demo file (/assets/video/vN.mp4 or .jpg) to an embedded copy, served as a blob: URL (seekable).
const cache=new Map<string,string>();
export async function demoFallback(src:string|null|undefined):Promise<string|undefined>{
 const m=/\/assets\/video\/(v\d+)\.(mp4|jpg)$/.exec(src??"");if(!m)return undefined;
 const key=m[1],kind=m[2]==="mp4"?"video":"poster";const ck=key+kind;const hit=cache.get(ck);if(hit)return hit;
 const mod=await import("./demoMediaData");const b64=mod.DEMO[key]?.[kind];if(!b64)return undefined;
 const bin=atob(b64);const u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
 const url=URL.createObjectURL(new Blob([u8],{type:kind==="video"?"video/mp4":"image/jpeg"}));cache.set(ck,url);return url}
