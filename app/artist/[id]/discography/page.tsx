"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Disc3 } from "lucide-react";
import CoverCard from "@/components/CoverCard";
import ImagePlaceholder from "@/components/ImagePlaceholder";
import { getArtistReleases, getArtistTracks } from "@/lib/artistDiscography";
import { syncListenerCatalog } from "@/lib/catalog";
import { artists } from "@/lib/data";
import { useCatalog } from "@/store/catalog";

type ReleaseFilter = "All" | "Albums" | "EPs" | "Singles";

const filters: ReleaseFilter[] = ["All", "Albums", "EPs", "Singles"];
const releaseCategory = (kind: string): ReleaseFilter => {
  if (kind.toLocaleLowerCase() === "ep") return "EPs";
  if (kind.toLocaleLowerCase() === "single") return "Singles";
  return "Albums";
};

export default function ArtistDiscographyPage() {
  const { id } = useParams<{ id: string }>();
  const catalogVersion = useCatalog(state => state.ver);
  const [filter, setFilter] = useState<ReleaseFilter>("All");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setError("");
    void syncListenerCatalog()
      .catch(cause => {
        if (active) setError(cause instanceof Error ? cause.message : "The artist catalog could not be loaded.");
      });
    return () => { active = false; };
  }, [retry]);

  const artist = useMemo(() => artists.find(item => item.id === id), [id, catalogVersion]);
  const songs = useMemo(() => artist ? getArtistTracks(artist) : [], [artist, catalogVersion]);
  const releases = useMemo(() => artist ? getArtistReleases(artist, songs) : [], [artist, songs]);
  const visibleReleases = filter === "All"
    ? releases
    : releases.filter(release => releaseCategory(release.kind) === filter);
  const profile = songs.find(song => song.artistInfo)?.artistInfo;
  const image = profile?.avatar ?? artist?.image ?? songs[0]?.cover;

  if (loading) {
    return <p className="p-10 text-center text-sm text-muted" role="status">Loading discography…</p>;
  }
  if (error) {
    return (
      <div className="mx-auto max-w-xl p-10 text-center" role="alert">
        <h1 className="text-2xl font-bold">Discography unavailable</h1>
        <p className="mt-2 text-sm text-muted">{error}</p>
        <button type="button" onClick={() => setRetry(value => value + 1)} className="mt-5 rounded-full bg-white px-5 py-2 text-sm font-bold text-black">
          Try again
        </button>
      </div>
    );
  }
  if (!artist || !songs.length) {
    return (
      <div className="mx-auto max-w-xl p-10 text-center">
        <h1 className="text-2xl font-bold">Discography not available</h1>
        <p className="mt-2 text-sm text-muted">This artist has no currently published releases in the catalog.</p>
        <Link href="/artists" className="mt-5 inline-flex rounded-full bg-white px-5 py-2 text-sm font-bold text-black">
          Browse artists
        </Link>
      </div>
    );
  }

  const counts = {
    Albums: releases.filter(release => releaseCategory(release.kind) === "Albums").length,
    EPs: releases.filter(release => releaseCategory(release.kind) === "EPs").length,
    Singles: releases.filter(release => releaseCategory(release.kind) === "Singles").length,
  };

  return (
    <div className="min-h-full">
      <header className="relative overflow-hidden px-6 pb-8 pt-6 md:px-10">
        {profile?.banner && <img src={profile.banner} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30"/>}
        <div className="absolute inset-0 bg-panel/80"/>
        <div className="relative">
          <Link href={`/artist/${artist.id}`} className="text-sm font-bold text-white/70 hover:text-white">
            ← Back to {artist.name}
          </Link>
          <div className="mt-8 flex items-center gap-5">
            {image
              ? <ImagePlaceholder src={image} color={artist.color} className="w-20 md:w-28" rounded="rounded-full"/>
              : <div className="grid aspect-square w-20 place-items-center rounded-full bg-white/10 md:w-28"><Disc3 size={34}/></div>}
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white/65">{artist.name}</p>
              <h1 className="mt-1 text-3xl font-extrabold md:text-5xl">Discography</h1>
              <p className="mt-2 text-sm text-white/65">{releases.length} releases · {songs.length} tracks</p>
            </div>
          </div>
        </div>
      </header>

      <main className="px-4 pb-10 md:px-8">
        <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter discography by release type">
          {filters.map(item => (
            <button
              key={item}
              type="button"
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                filter === item ? "bg-white text-black" : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              {item}{item !== "All" ? ` (${counts[item]})` : ""}
            </button>
          ))}
        </div>

        {visibleReleases.length ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {visibleReleases.map(release => (
              <CoverCard
                key={release.id}
                href={release.href}
                title={release.name}
                sub={`${release.kind} · ${release.releaseDate ? release.releaseDate.slice(0, 4) : `${release.tracks.length} tracks`}`}
                color={release.color}
                src={release.image}
                playId={release.tracks[0]?.id}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-lg bg-white/[0.04] px-4 py-8 text-center text-sm text-muted">
            No {filter.toLocaleLowerCase()} have been published yet.
          </p>
        )}
      </main>
    </div>
  );
}
