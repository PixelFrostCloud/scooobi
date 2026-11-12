import { Track } from "./data";
export type SortKey="custom"|"title"|"artist"|"album";
export function applyView(list:Track[],q:string,sort:SortKey):Track[]{
 const ql=q.trim().toLowerCase();const f=ql?list.filter(t=>(t.title+t.artist+t.album).toLowerCase().includes(ql)):list;
 return sort==="custom"?f:[...f].sort((a,b)=>a[sort].localeCompare(b[sort]));}
