import type { Track } from "./data";
// ORIGINAL placeholder lines written for this prototype (not real song lyrics).
// To use real, licensed lyrics, set `lyrics: string[]` on a track in lib/data.ts.
const POOL=["We chase the light across the water","Every step a little closer","Hold the moment, let it ring","Carry me through the quiet hours","Open windows, open skies","Count the stars and call them home","Slow tide pulling at the shore","Say the words we never said","Turn it up and let it fade","Nothing here is out of reach","Dancing in the afterglow","Where the city sleeps, we wake","Paper moons and neon roads","Take the long way back to you","Let the static bloom and fade","Sing it softly, sing it loud"];
export type LyricLine={t:number;l:string};
export function lyricsFor(t:Track):LyricLine[]{
 if(t.timed&&t.timed.length)return t.timed.map(x=>({t:x.t,l:x.l}));
 const src=t.lyrics&&t.lyrics.length?t.lyrics:Array.from({length:14},(_,i)=>POOL[(i+(parseInt(t.id.slice(1))||0)*3)%POOL.length]);
 const step=Math.max(1,(t.duration-16)/src.length);
 return src.map((l,i)=>({t:Math.round(8+i*step),l}));}
