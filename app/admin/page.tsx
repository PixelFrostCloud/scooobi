"use client";
import Link from "next/link";
import { useAdmin } from "@/store/admin";
import { card, PageTitle } from "@/components/studio/ui";
import { Kpi } from "@/components/admin/parts";
import { nf } from "@/lib/admin/sim";

export default function Overview(){
 const a=useAdmin();
 const pendingSongs=a.songs.filter(song=>song.status==="pending");
 const pendingArtists=a.artists.filter(artist=>artist.status==="pending");
 const topArtists=[...a.artists].sort((x,y)=>y.streams-x.streams).slice(0,5);
 const recentSongs=[...a.songs].sort((x,y)=>y.submitted-x.submitted).slice(0,6);
 return <div><PageTitle title="Overview" sub="Current users, creators and catalog records from Django."/>
  <div className={card+" grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 divide-x divide-y xl:divide-y-0 divide-white/10 mb-5"}>
   <Kpi label="Users" value={nf(a.users.length)}/>
   <Kpi label="Artists" value={nf(a.artists.length)} sub={`${pendingArtists.length} pending`}/>
   <Kpi label="Songs" value={nf(a.songs.length)} sub={`${a.songs.filter(song=>song.status==="live").length} live`}/>
   <Kpi label="Videos" value={nf(a.videos.length)}/>
   <Kpi label="Lyrics" value={nf(a.lyrics.length)}/>
   <Kpi label="Pending releases" value={nf(pendingSongs.length)} sub="Needs review"/>
  </div>
  <div className="grid lg:grid-cols-2 gap-5">
   <section className={card+" p-5"}><div className="flex items-center justify-between mb-3"><h2 className="font-bold">Needs review</h2><Link href="/admin/approvals" className="text-xs underline text-muted">Open approvals</Link></div>
    <ul className="divide-y divide-white/10">
     <li><Link href="/admin/songs?status=pending" className="flex justify-between py-3 text-sm hover:text-accent"><span>Song releases</span><b>{nf(pendingSongs.length)}</b></Link></li>
     <li><Link href="/admin/artists" className="flex justify-between py-3 text-sm hover:text-accent"><span>Creator applications</span><b>{nf(pendingArtists.length)}</b></Link></li>
     <li><Link href="/admin/artists" className="flex justify-between py-3 text-sm hover:text-accent"><span>Identity documents awaiting review</span><b>{nf(a.artists.filter(artist=>artist.identityStatus==="pending").length)}</b></Link></li>
    </ul>
   </section>
   <section className={card+" p-5"}><div className="flex items-center justify-between mb-3"><h2 className="font-bold">Top artists</h2><Link href="/admin/artists" className="text-xs underline text-muted">All artists</Link></div>
    {topArtists.length===0?<p className="text-sm text-muted">No creator accounts found.</p>:<ul className="divide-y divide-white/10">{topArtists.map(artist=><li key={artist.id}><Link href={`/admin/artists/${artist.id}`} className="flex justify-between gap-4 py-3 text-sm hover:text-accent"><span className="truncate">{artist.name}</span><span className="shrink-0 text-muted">{nf(artist.streams)} streams</span></Link></li>)}</ul>}
   </section>
   <section className={card+" p-5 lg:col-span-2"}><div className="flex items-center justify-between mb-3"><h2 className="font-bold">Recently submitted songs</h2><Link href="/admin/songs" className="text-xs underline text-muted">All songs</Link></div>
    {recentSongs.length===0?<p className="text-sm text-muted">No song releases found.</p>:<div className="overflow-x-auto"><table className="w-full min-w-[560px] text-sm"><thead className="text-xs text-muted"><tr className="text-left"><th className="py-2">Song</th><th className="py-2">Artist</th><th className="py-2">Status</th><th className="py-2">Submitted</th></tr></thead><tbody>{recentSongs.map(song=><tr key={song.id} className="border-t border-white/5"><td className="py-3"><Link href={`/admin/songs/${song.id}`} className="font-bold hover:underline">{song.title}</Link></td><td className="py-3">{song.artist}</td><td className="py-3 capitalize">{song.status}</td><td className="py-3">{song.submitted?new Date(song.submitted).toLocaleDateString():"—"}</td></tr>)}</tbody></table></div>}
   </section>
  </div></div>
}
