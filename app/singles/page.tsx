"use client";
import { tracks } from "@/lib/data";
import TrackRow from "@/components/TrackRow";
export default function Singles(){return <div className="p-6"><h1 className="text-3xl font-bold mb-4">Singles</h1>{tracks.map((t,i)=><TrackRow key={t.id} t={t} i={i}/>)}</div>}
