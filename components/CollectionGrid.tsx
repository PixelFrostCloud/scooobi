"use client";
import Link from "next/link";
import CoverCard from "./CoverCard";
export type CItem={src?:string;images?:string[];playId?:string;id:string;title:string;sub:string;href:string;color:string;round?:boolean};
export default function CollectionGrid({title,mine,all,emptyText,mineLabel,allLabel,action}:{title:string;mine:CItem[];all?:CItem[];emptyText:string;mineLabel:string;allLabel?:string;action?:React.ReactNode}){
 const grid="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2";
 return <div className="p-6"><div className="flex justify-between items-center mb-4"><h1 className="text-3xl font-bold">{title}</h1>{action}</div>
  <h2 className="font-bold mb-2">{mineLabel}</h2>{mine.length===0?<p className="text-muted text-sm mb-8">{emptyText}</p>:<div className={grid+" mb-8"}>{mine.map(i=><CoverCard key={i.id} {...i}/>)}</div>}
  {all&&all.length>0&&<><h2 className="font-bold mb-2">{allLabel}</h2><div className={grid}>{all.map(i=><CoverCard key={i.id} {...i}/>)}</div></>}</div>}
