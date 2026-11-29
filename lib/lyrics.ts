import type { Track } from "./data";
export type LyricLine={t:number;l:string};
export function lyricsFor(t:Track):LyricLine[]{
 if(t.timed&&t.timed.length)return t.timed.map(x=>({t:x.t,l:x.l}));
 const src=t.lyrics??[];
 if(!src.length)return [];
 const step=Math.max(1,(t.duration-16)/src.length);
 return src.map((l,i)=>({t:Math.round(8+i*step),l}));}
