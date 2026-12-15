"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { isCatalogVideoId, videos } from "@/lib/data";
import { useCatalog } from "@/store/catalog";
import VideoCard from "@/components/VideoCard";
import { usePlan } from "@/store/plan";
import { canWatchVideos } from "@/lib/entitlements";
import Link from "next/link";

export default function Videos() {
  const catalogVersion = useCatalog((state) => state.ver);
  const plan = usePlan((state) => state.plan);
  const expiresAt = usePlan((state) => state.expiresAt);
  const entitlements = usePlan((state) => state.entitlements);
  const videoAccess = canWatchVideos(entitlements, plan, expiresAt);
  void catalogVersion;
  const catalogVideos = videos.filter((video,index,all) => isCatalogVideoId(video.id)&&all.findIndex(candidate=>candidate.id===video.id)===index);
  const artists = [...new Set(catalogVideos.map((video) => video.artist))].sort((a, b) => a.localeCompare(b));
  const [artistFilter, setArtistFilter] = useState("All");
  const [query, setQuery] = useState("");
  const visibleVideos = artistFilter === "All"
    ? catalogVideos
    : catalogVideos.filter((video) => video.artist === artistFilter);
  const search = query.trim().toLowerCase();
  const filteredVideos = visibleVideos.filter((video) => !search || `${video.title} ${video.artist}`.toLowerCase().includes(search));

  if (!videoAccess) {
    return (
      <div className="mx-auto max-w-[760px] px-5 py-16 text-center">
        <h1 className="text-3xl font-extrabold">Music videos are a Premium feature</h1>
        <p className="mt-3 text-white/65">Subscribe to a Premium plan to watch music videos and visual stories from Scooobi artists.</p>
        <Link href="/premium" className="mt-6 inline-flex rounded-full bg-white px-7 py-3 font-bold text-black hover:bg-white/90">Explore Premium plans</Link>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 max-w-full overflow-x-clip p-4 sm:p-6 md:p-8">
      <header className="mb-6">
        <h1 className="text-3xl font-bold">Sound in Motion</h1>
        <p className="mt-2 text-sm text-muted">Discover music videos and visual stories from Scooobi artists.</p>
      </header>

      <form onSubmit={(event) => event.preventDefault()} role="search" className="mb-5 flex h-11 items-center gap-3 rounded-full bg-[#1f1f1f] px-4 focus-within:ring-2 focus-within:ring-white xl:hidden">
        <Search size={19} aria-hidden="true" className="shrink-0 text-muted"/>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search videos"
          aria-label="Search videos"
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
        />
      </form>

      {catalogVideos.length > 0 ? (
        <section aria-label="All music videos">
          <div className="mb-4">
            <div className="no-sb flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Filter videos by artist">
              {["All", ...artists].map((artist) => (
                <button
                  key={artist}
                  type="button"
                  aria-pressed={artistFilter === artist}
                  onClick={() => setArtistFilter(artist)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                    artistFilter === artist ? "bg-white text-black" : "bg-white/10 hover:bg-white/20"
                  }`}
                >
                  {artist === "All" ? "All videos" : artist}
                </button>
              ))}
            </div>
          </div>
          <div className="mb-3 flex min-w-0 items-baseline justify-between">
            {artistFilter !== "All" && <h2 className="truncate text-xl font-bold">{artistFilter} videos</h2>}
          </div>
          {filteredVideos.length ? (
            <div className="grid min-w-0 grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-5">
              {filteredVideos.map((video) => <VideoCard key={video.id} v={video} />)}
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-muted">No videos match your search. Try another title or artist.</p>
          )}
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
