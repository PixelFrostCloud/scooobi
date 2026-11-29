"use client";
import { stations } from "@/lib/data";
import { useCatalog } from "@/store/catalog";
import RadioStationCard from "@/components/RadioStationCard";
export default function Radio(){
 useCatalog(state=>state.ver);
 return <div className="p-6"><h1 className="text-3xl font-bold mb-4">Radio Stations</h1>
  {stations.length===0?<p className="text-sm text-muted">No creator radio stations are available yet.</p>
   :<div className="grid grid-cols-2 md:grid-cols-4 gap-4">{stations.map(station=><RadioStationCard key={station.id} station={station} fluid/>)}</div>}
 </div>
}
