"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Card, Shelf } from "@/components/Shelf";
import { artists, slug, tracks } from "@/lib/data";
import type { Artist } from "@/lib/data";
import { getMediaUrl } from "@/lib/api";
import type { ListenerRecentSearch } from "@/lib/api";
import { useCatalog } from "@/store/catalog";
import { useLibrary } from "@/store/library";
import { usePlayer } from "@/store/player";
import { useAuth } from "@/store/auth";

type FavoriteArtist = Artist & { reason: string; score: number };

function useFavoriteArtists(): FavoriteArtist[] {
  const followed = useLibrary((state) => state.libraryArtists);
  const albums = useLibrary((state) => state.libraryAlbums);
  const recentlyPlayed = useLibrary((state) => state.recentlyPlayed);
  const recentSearches = useLibrary((state) => state.recentSearches);
  const recentVideos = useLibrary((state) => state.recentVideos);
  const localRecent = usePlayer((state) => state.recent);
  const liked = usePlayer((state) => state.liked);
  const catalogVersion = useCatalog((state) => state.ver);

  return useMemo(() => {
    const ranked = new Map<string, FavoriteArtist>();
    const systemArtists = artists.filter((artist) => artist.creatorId != null || artist.id.startsWith("b-"));
    const systemTracks = tracks.filter((track) => /^b_[0-9a-f-]{36}$/i.test(track.id));
    const add = (
      name: string,
      score: number,
      reason: string,
      preferredId?: string,
      image?: string,
      creatorId?: number,
    ) => {
      const cleanName = name.trim();
      if (!cleanName) return;
      const current = systemArtists.find((artist) => (
        artist.id === preferredId || artist.name.toLocaleLowerCase() === cleanName.toLocaleLowerCase()
      ));
      const id = current?.id ?? preferredId ?? `b-${slug(cleanName)}`;
      if (!id.startsWith("b-") && current?.creatorId == null) return;
      const existing = ranked.get(id);
      const track = systemTracks.find((candidate) => (
        candidate.artist.toLocaleLowerCase() === cleanName.toLocaleLowerCase()
        || (creatorId != null && candidate.artistInfo?.id === creatorId)
      ));
      const topReason = !existing || score > existing.score ? reason : existing.reason;
      ranked.set(id, {
        id,
        name: current?.name ?? cleanName,
        color: current?.color ?? track?.color ?? "#333",
        image: image ? getMediaUrl(image) : current?.image ?? track?.artistInfo?.avatar,
        creatorId: current?.creatorId ?? creatorId ?? track?.artistInfo?.id,
        added: current?.added,
        score: (existing?.score ?? 0) + score,
        reason: topReason,
      });
    };
    const recency = (createdAt: string) => {
      const age = Math.max(0, Date.now() - (Date.parse(createdAt) || 0));
      return Math.exp(-age / (60 * 24 * 60 * 60 * 1000));
    };
    const isSystemTrack = (trackId: string) => /^b_[0-9a-f-]{36}$/i.test(trackId);
    const artistForTrack = (trackId: string) => (
      isSystemTrack(trackId) ? systemTracks.find((track) => track.id === trackId) : undefined
    );

    followed.filter((artist) => artist.creatorId != null || artist.id.startsWith("b-"))
      .forEach((artist) => add(artist.name, 20, "Following", artist.id, artist.image, artist.creatorId));
    recentlyPlayed.filter((entry) => isSystemTrack(entry.id)).forEach((entry) => add(
      entry.artist,
      Math.log1p(entry.playCount ?? 1) * 2.5 * recency(entry.createdAt),
      "Played recently",
      entry.artistRouteId,
      artistForTrack(entry.id)?.artistInfo?.avatar,
      artistForTrack(entry.id)?.artistInfo?.id,
    ));
    recentVideos.filter((entry) => isSystemTrack(entry.id)).forEach((entry) => add(
      entry.artist,
      Math.log1p(entry.playCount) * 1.5 * recency(entry.createdAt),
      "Watched recently",
      entry.artistRouteId,
      artistForTrack(entry.id)?.artistInfo?.avatar,
      artistForTrack(entry.id)?.artistInfo?.id,
    ));
    liked.forEach((trackId) => {
      if (!isSystemTrack(trackId)) return;
      const track = artistForTrack(trackId);
      if (track) add(track.artist, 2, "Because you liked their music", `b-${slug(track.artist)}`, track.artistInfo?.avatar, track.artistInfo?.id);
    });
    localRecent.forEach((trackId) => {
      if (!isSystemTrack(trackId)) return;
      const track = artistForTrack(trackId);
      if (track) add(track.artist, 1, "Played recently", `b-${slug(track.artist)}`, track.artistInfo?.avatar, track.artistInfo?.id);
    });
    albums.filter((album) => album.databaseId && album.id.startsWith("b-"))
      .forEach((album) => add(album.artist, 2, "From an album you saved", `b-${slug(album.artist)}`));
    recentSearches.forEach((search: ListenerRecentSearch) => {
      if (search.kind === "artist" && search.id.startsWith("b-")) {
        add(search.name, 3 * recency(search.createdAt), "From your recent searches", search.id, search.imageId ?? undefined);
      } else if (search.kind === "song" && isSystemTrack(search.id)) {
        const track = artistForTrack(search.id);
        add(search.artist, 1.25 * recency(search.createdAt), "From your recent searches", search.artistRouteId, track?.artistInfo?.avatar, track?.artistInfo?.id);
      } else {
        const terms = new Set(search.name.toLocaleLowerCase().split(/\W+/).filter((term) => term.length > 2));
        systemArtists.forEach((artist) => {
          if (artist.name.toLocaleLowerCase().split(/\W+/).some((term) => terms.has(term))) {
            add(artist.name, 0.75 * recency(search.createdAt), "Related to a search", artist.id, artist.image, artist.creatorId);
          }
        });
      }
    });

    void catalogVersion;
    return [...ranked.values()].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)).slice(0, 12);
  }, [followed, albums, recentlyPlayed, recentSearches, recentVideos, localRecent, liked, catalogVersion]);
}

function EmptyFavoriteArtists() {
  return (
    <div className="mx-3 my-2 max-w-md">
      <p className="font-semibold">No favorite artists yet</p>
      <p className="mt-1 text-sm text-muted">Follow an artist or listen to their music to keep a shortcut here.</p>
      <Link href="/artists" className="mt-3 inline-flex h-9 items-center rounded-full bg-white px-4 text-sm font-bold text-black transition hover:scale-[1.02]">
        Explore artists
      </Link>
    </div>
  );
}

function ArtistLinks({ fullPage = false }: { fullPage?: boolean }) {
  const favoriteArtists = useFavoriteArtists();
  const authReady = useAuth((state) => state.ready);
  const remoteReady = useLibrary((state) => state.remoteReady);
  const catalogStatus = useCatalog((state) => state.status);
  if (!authReady || !remoteReady || catalogStatus !== "ready") {
    return null;
  }
  if (!favoriteArtists.length) {
    return <EmptyFavoriteArtists />;
  }

  return (
    <div className={fullPage ? "grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6" : "flex"}>
      {favoriteArtists.map((artist) => (
        <Link
          key={artist.id}
          href={`/artist/${artist.id}`}
          aria-label={`Open ${artist.name} artist page`}
          className={`group ${fullPage ? "w-full" : "w-[128px] shrink-0 sm:w-[144px] md:w-[160px] lg:w-[176px] xl:w-[192px] 2xl:w-[208px]"} rounded-md p-2 sm:p-2.5 md:p-3 transition-colors hover:bg-[#1f1f1f] focus-visible:bg-[#1f1f1f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent`}
        >
          <div className="relative mx-auto aspect-square w-full max-w-[184px] overflow-hidden rounded-full bg-[#282828]">
            {artist.image
              ? <img src={artist.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              : <span aria-hidden="true" className="absolute inset-0 grid place-items-center text-3xl font-bold text-white/75" style={{ background: artist.color }}>
                  {artist.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toLocaleUpperCase()}
                </span>}
          </div>
          <p className="mt-3 truncate text-sm font-bold">{artist.name}</p>
          <p className="mt-1 line-clamp-2 text-sm text-muted">{artist.reason}</p>
        </Link>
      ))}
    </div>
  );
}

export function FavoriteArtistsShelf() {
  return (
    <Shelf title="Your favorite artists" kicker="Quick links to artists you follow and listen to." href="/section/favorite-artists">
      <ArtistLinks />
    </Shelf>
  );
}

export function FavoriteArtistsPage() {
  return (
    <div className="p-6">
      <div className="mb-5">
        <h1 className="text-3xl font-bold">Your favorite artists</h1>
        <p className="mt-1 text-sm text-muted">Quick links shaped by your follows, listening, likes, and searches.</p>
      </div>
      <ArtistLinks fullPage />
    </div>
  );
}
