"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useStudio, useStudioSaveStatus } from "@/store/studio";
import { btn, Chip, CoverThumb, Crumb, Tabs } from "@/components/studio/ui";
import DetailsTab from "@/components/studio/song/DetailsTab";
import MediaTab from "@/components/studio/song/MediaTab";
import LyricsTab from "@/components/studio/song/LyricsTab";
import CreditsTab from "@/components/studio/song/CreditsTab";
import RightsTab from "@/components/studio/song/RightsTab";
import PromoTab from "@/components/studio/song/PromoTab";
import SongAnalytics from "@/components/studio/song/SongAnalytics";
import VisibilityTab from "@/components/studio/song/VisibilityTab";
const TABS=["Details","Media & sync","Lyrics","Credits","Splits & rights","Radio & promo","Analytics","Visibility"];
function Inner(){
 const {id}=useParams<{id:string}>();const sp=useSearchParams();const init=sp.get("tab")??"";const song=useStudio(s=>s.songs.find(x=>x.id===id));const saveStatus=useStudioSaveStatus(s=>s.songs[id]);const [tab,setTab]=useState(TABS.includes(init)?init:"Details");
 useEffect(()=>setTab(TABS.includes(init)?init:"Details"),[id,init]);
 if(!song) return <div className="py-16 text-center"><h1 className="text-2xl font-bold mb-3">Song not found</h1><Link href="/studio/content" className={btn}>Back to content</Link></div>;
 return <div><Crumb href="/studio/content" label="Content"/>
  <div className="flex items-center gap-4 my-4"><CoverThumb id={song.coverId} size={72}/><div className="min-w-0 flex-1"><h1 className="text-2xl font-extrabold truncate">{song.title}</h1><div className="flex gap-2 mt-1.5 flex-wrap"><Chip tone={song.visibility==="public"?"green":"gray"}>{song.visibility}</Chip>{song.audioId&&song.videoId&&<Chip tone={song.aligned?"green":"amber"}>{song.aligned?"Audio + video synced":"Check sync"}</Chip>}<Chip tone={saveStatus?.state==="saving"||saveStatus?.state==="error"?"amber":"green"}>{saveStatus?.state==="saving"?"Saving…":saveStatus?.state==="error"?"Save failed":"Saved automatically"}</Chip></div>{saveStatus?.state==="error"&&<p role="alert" className="mt-2 text-sm text-amber-300">{saveStatus.message}</p>}</div>
   {song.visibility==="public"&&<Link href={"/track/u_"+song.id} className={btn}>View on Scooobi</Link>}</div>
  <Tabs tabs={TABS.filter(t=>!(song.mediaType==="video"&&(t==="Lyrics"||t==="Radio & promo")))} value={tab} onChange={setTab}/>
  {tab==="Details"&&<DetailsTab song={song}/>}{tab==="Media & sync"&&<MediaTab song={song}/>}{tab==="Lyrics"&&song.mediaType!=="video"&&<LyricsTab song={song}/>}{tab==="Credits"&&<CreditsTab song={song}/>}
  {tab==="Splits & rights"&&<RightsTab song={song}/>}{tab==="Radio & promo"&&<PromoTab song={song}/>}{tab==="Analytics"&&<SongAnalytics song={song}/>}{tab==="Visibility"&&<VisibilityTab song={song}/>}</div>}

export default function SongEditor(){return <Suspense fallback={null}><Inner/></Suspense>}
