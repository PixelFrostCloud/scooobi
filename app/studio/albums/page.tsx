"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStudio } from "@/store/studio";
import { dateStr } from "@/lib/studio/util";
import { btnPrimary, card, Chip, CoverThumb, Empty, PageTitle } from "@/components/studio/ui";
export default function Albums(){
 const {albums,addAlbum}=useStudio();const r=useRouter();const create=()=>r.push("/studio/album/"+addAlbum());
 return <div><PageTitle title="Albums" sub="Group songs into albums, EPs and singles." right={<button onClick={create} className={btnPrimary}>New album</button>}/>
  <div className={card+" overflow-hidden"}>{albums.length===0?<Empty title="No albums yet" text="Create an album to manage its tracklist, artwork, videos and lyrics together." action={<button onClick={create} className={btnPrimary}>New album</button>}/>
   :<div className="divide-y divide-white/10">{albums.map(a=><Link key={a.id} href={"/studio/album/"+a.id} className="flex items-center gap-4 p-4 hover:bg-white/5"><CoverThumb id={a.coverId} size={64}/><div className="min-w-0 flex-1"><p className="font-bold truncate">{a.title}</p><p className="text-sm text-muted">{a.kind} • {a.songIds.length} songs • {dateStr(a.releaseDate)}</p></div><Chip tone={a.visibility==="public"?"green":"gray"}>{a.visibility}</Chip></Link>)}</div>}</div></div>}
