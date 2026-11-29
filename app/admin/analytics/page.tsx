"use client";
import { useMemo, useState } from "react";
import { useAdmin } from "@/store/admin";
import { card, PageTitle, Tabs } from "@/components/studio/ui";
import { Kpi } from "@/components/admin/parts";
import { compact, nf } from "@/lib/admin/sim";

export default function AdminAnalytics(){
 const a=useAdmin();
 const [tab,setTab]=useState("Overview");
 const liveSongs=a.songs.filter(song=>song.status==="live");
 const topSongs=[...liveSongs].sort((x,y)=>y.streams-x.streams).slice(0,8);
 const topArtists=[...a.artists].sort((x,y)=>y.streams-x.streams).slice(0,8);
 const genres=useMemo(()=>Object.entries(a.songs.reduce<Record<string,number>>((totals,song)=>{
  totals[song.genre]=(totals[song.genre]??0)+song.streams;return totals;
 },{})).sort((x,y)=>y[1]-x[1]),[a.songs]);
 const countries=useMemo(()=>Object.entries(a.users.reduce<Record<string,number>>((totals,user)=>{
  const country=user.country||"Not provided";totals[country]=(totals[country]??0)+1;return totals;
 },{})).sort((x,y)=>y[1]-x[1]),[a.users]);
 const accountTypes=[["Listeners",a.users.filter(user=>user.role==="listener").length],["Creator accounts",a.users.filter(user=>user.role==="artist").length]] as const;
 const accountStatus:[string,number][]=[["Active",a.users.filter(user=>user.status==="active").length],["Disabled",a.users.filter(user=>user.status!=="active").length]];
 const bar=(label:string,value:number,max:number,detail:string)=><div key={label} className="mb-3"><div className="flex justify-between gap-3 text-sm mb-1"><span>{label}</span><span className="text-muted">{detail}</span></div><div className="h-1.5 rounded bg-white/15"><div className="h-full rounded bg-accent" style={{width:`${max?value/max*100:0}%`}}/></div></div>;
 return <div><PageTitle title="Analytics" sub="Counts and stream totals calculated from current Django records."/>
  <div className={card+" grid grid-cols-2 md:grid-cols-6 divide-x divide-y md:divide-y-0 divide-white/10 mb-5"}>
   <Kpi label="Users" value={nf(a.users.length)}/><Kpi label="Artists" value={nf(a.artists.length)}/>
   <Kpi label="Songs" value={nf(a.songs.length)}/><Kpi label="Live songs" value={nf(liveSongs.length)}/>
   <Kpi label="Videos" value={nf(a.videos.length)}/><Kpi label="Lyrics" value={nf(a.lyrics.length)}/>
  </div>
  <Tabs tabs={["Overview","Content","Audience","Geography"]} value={tab} onChange={setTab}/>
  {tab==="Overview"&&<div className="grid lg:grid-cols-2 gap-5">
   <div className={card+" p-5"}><h2 className="font-bold mb-3">Catalog status</h2>{[["Live songs",liveSongs.length],["Pending songs",a.songs.filter(song=>song.status==="pending").length],["Pending creator applications",a.artists.filter(artist=>artist.status==="pending").length],["Videos with confirmed alignment",a.videos.filter(video=>video.synced).length]].map(([label,count])=><div key={label} className="flex justify-between border-b border-white/5 py-3 text-sm"><span>{label}</span><b>{nf(Number(count))}</b></div>)}</div>
   <div className={card+" p-5"}><h2 className="font-bold mb-3">Recorded streams by content type</h2><div className="flex justify-between border-b border-white/5 py-3 text-sm"><span>Audio streams</span><b>{compact(a.songs.reduce((total,song)=>total+song.streams,0))}</b></div><div className="flex justify-between py-3 text-sm"><span>Video plays recorded</span><b>{compact(a.videos.reduce((total,video)=>total+video.views,0))}</b></div><p className="text-xs text-muted mt-3">Video plays count authenticated listener history events; watch-time data is not collected.</p></div>
  </div>}
  {tab==="Content"&&<div className="grid lg:grid-cols-2 gap-5">
   <div className={card+" p-5"}><h2 className="font-bold mb-3">Top live songs</h2>{topSongs.length?topSongs.map(song=>bar(`${song.title} · ${song.artist}`,song.streams,topSongs[0].streams,nf(song.streams))):<p className="text-sm text-muted">No live songs found.</p>}</div>
   <div className={card+" p-5"}><h2 className="font-bold mb-3">Artists by recorded streams</h2>{topArtists.length?topArtists.map(artist=>bar(artist.name,artist.streams,topArtists[0].streams,nf(artist.streams))):<p className="text-sm text-muted">No creator accounts found.</p>}</div>
   <div className={card+" p-5 lg:col-span-2"}><h2 className="font-bold mb-3">Streams by genre</h2>{genres.length?genres.map(([genre,count])=>bar(genre,count,genres[0][1],compact(count))):<p className="text-sm text-muted">No song stream data found.</p>}</div>
  </div>}
  {tab==="Audience"&&<div className="grid lg:grid-cols-2 gap-5">
   <div className={card+" p-5"}><h2 className="font-bold mb-3">Accounts by type</h2>{accountTypes.map(([name,count])=>bar(name,count,a.users.length,nf(count)))}</div>
   <div className={card+" p-5"}><h2 className="font-bold mb-3">Account status</h2>{accountStatus.map(([name,count])=>bar(name,count,a.users.length,nf(count)))}</div>
  </div>}
  {tab==="Geography"&&<div className={card+" p-5"}><h2 className="font-bold mb-3">Users by country</h2>{countries.length?countries.map(([country,count])=>bar(country,count,countries[0][1],nf(count))):<p className="text-sm text-muted">No country information available.</p>}</div>}
 </div>
}
