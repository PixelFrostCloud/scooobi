import type { Station } from "@/lib/data";
import { playlistCoverImages, playlistPlayId } from "@/lib/homeItems";
import CoverCard from "./CoverCard";

export default function RadioStationCard({ station, fluid = false }: { station: Station; fluid?: boolean }) {
  const images = playlistCoverImages(station.trackIds);

  return (
    <div className={fluid ? "w-full" : "w-[128px] shrink-0 sm:w-[144px] md:w-[160px] lg:w-[176px] xl:w-[192px] 2xl:w-[208px]"}>
      <CoverCard
        href={`/radio/${station.id}`}
        title={station.name}
        sub={station.description || `${station.artistName} Radio`}
        color={station.color}
        src={images.length ? undefined : station.image}
        images={images}
        playId={playlistPlayId(station.trackIds)}
      />
    </div>
  );
}
