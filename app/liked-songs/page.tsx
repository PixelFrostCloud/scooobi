"use client";
import { useState } from "react";
import { tracks } from "@/lib/data";
import { applyView, SortKey } from "@/lib/sort";
import { usePlayer } from "@/store/player";
import { useMounted } from "@/hooks/useMounted";
import PageHeader from "@/components/PageHeader";import PlayAllButton from "@/components/PlayAllButton";import TrackRow from "@/components/TrackRow";import TrackListHeader from "@/components/TrackListHeader";import ListToolbar from "@/components/ListToolbar";
export default function Liked(){const {liked}=usePlayer();const m=useMounted();const [q,setQ]=useState("");const [s,setS]=useState<SortKey>("custom");
 const all=m?tracks.filter(t=>liked.includes(t.id)):[];const l=applyView(all,q,s);
 return <div><PageHeader color="#4f46e5" kind="Playlist" title="Liked Songs" meta={`${all.length} songs`}/><div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-6 sm:p-6"><PlayAllButton firstId={l[0]?.id}/>{all.length>1&&<div className="w-full min-w-0 sm:flex-1"><ListToolbar q={q} setQ={setQ} sort={s} setSort={setS}/></div>}</div>
  <div className="px-3">{all.length>0&&<TrackListHeader/>}{m&&all.length===0&&<p className="px-3 text-muted">Songs you like will appear here. Tap the plus on any track.</p>}{m&&all.length>0&&l.length===0&&<p className="px-3 text-muted">No songs match your search.</p>}{l.map((t,i)=><TrackRow key={t.id} t={t} i={i}/>)}</div></div>}
