import type { Bucket, Stats } from "./types";
const z=():Bucket=>({streams:0,watchSec:0,shares:0,likes:0});
export const add=(a:Bucket,b:Bucket):Bucket=>({streams:a.streams+b.streams,watchSec:a.watchSec+b.watchSec,shares:a.shares+b.shares,likes:a.likes+b.likes,earnedUgx:(a.earnedUgx??0)+(b.earnedUgx??0)});
export const series=(stats:Stats,ids:string[],days:string[])=>days.map(d=>ids.reduce((a,id)=>{const b=stats[id]?.[d];return b?add(a,b):a},z()));
export const sumB=(s:Bucket[])=>s.reduce(add,z());
export const prevDays=(days:string[])=>{const n=days.length;return Array.from({length:n},(_,i)=>{const d=new Date(days[0]);d.setDate(d.getDate()-(n-i));return d.toISOString().slice(0,10)})};
export const pct=(cur:number,prev:number)=>prev===0?(cur>0?100:0):Math.round((cur-prev)/prev*100);
