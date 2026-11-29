"use client";

import { useState } from "react";
import { isCatalogVideoId, videos } from "@/lib/data";
import { useCatalog } from "@/store/catalog";
import VideoCard from "@/components/VideoCard";

export default function Videos() {
  const catalogVersion = useCatalog((state) => state.ver);
  void catalogVersion;
  const catalogVideos = videos.filter((video,index,all) => isCatalogVideoId(video.id)&&all.findIndex(candidate=>candidate.id===video.id)===index);
  const artists = [...new Set(catalogVideos.map((video) => video.artist))].sort((a, b) => a.localeCompare(b));
  const [artistFilter, setArtistFilter] = useState("All");
  const visibleVideos = artistFilter === "All"
    ? catalogVideos
    : catalogVideos.filter((video) => video.artist === artistFilter);

  return (
    <div className="p-6 md:p-8">
      <header className="mb-7">
        <h1 className="text-3xl font-bold">Sound in Motion</h1>
        <p className="mt-2 text-sm text-muted">Discover music videos and visual stories from Scooobi artists.</p>
      </header>

      {catalogVideos.length > 0 ? (
        <section aria-label="All music videos">
          <div className="mb-4">
            <p className="mb-2 text-sm font-bold text-muted">Browse by artist</p>
            <div className="no-sb flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Filter videos by artist">
              {["All", ...artists].map((artist) => (
                <button
                  key={artist}
                  type="button"
                  aria-pressed={artistFilter === artist}
                  onClick={() => setArtistFilter(artist)}
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                    artistFilter === artist ? "bg-white text-black" : "bg-white/10 hover:bg-white/20"
                  }`}
                >
                  {artist === "All" ? "All videos" : artist}
                </button>
              ))}
            </div>
          </div>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-xl font-bold">{artistFilter === "All" ? "All videos" : `${artistFilter} videos`}</h2>
            <p className="text-sm text-muted">{visibleVideos.length} videos</p>
          </div>
          <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 2xl:grid-cols-3">
            {visibleVideos.map((video) => <VideoCard key={video.id} v={video} />)}
          </div>
        </section>
      ) : (
        <div className="py-16 text-center">
          <h2 className="text-xl font-bold">No videos available yet</h2>
          <p className="mt-2 text-sm text-muted">Published music videos will appear here as they are added to the catalog.</p>
        </div>
      )}
    </div>
  );
}
