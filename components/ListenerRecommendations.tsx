"use client";

import { getMediaUrl } from "@/lib/api";
import { tracks } from "@/lib/data";
import { Card, Item, Shelf } from "@/components/Shelf";
import { trkItem } from "@/lib/homeItems";
import { useCatalog } from "@/store/catalog";
import { useLibrary } from "@/store/library";
import { useAuth } from "@/store/auth";
import Link from "next/link";

function useMadeForYouItems(): Item[] {
  const recommendations = useLibrary((state) => state.recommendations);
  const catalogVersion = useCatalog((state) => state.ver);
  void catalogVersion;

  const songItems = recommendations.songs.filter((song) => /^b_[0-9a-f-]{36}$/i.test(song.id)).map((song) => {
    const track = tracks.find((candidate) => candidate.id === song.id);
    const item = track ? trkItem(track) : {
          id: song.id,
          title: song.title,
          sub: song.artist,
          href: `/track/${song.id}`,
          color: "#333",
          image: song.imageId ? getMediaUrl(song.imageId) : undefined,
          play: song.id,
        };
    return { ...item, sub: song.artist, reason: song.reason ?? "A fresh pick for you" };
  });
  const artistItems = recommendations.artists.filter((artist) => artist.routeId.startsWith("b-")).map((artist) => {
    const track = tracks.find((candidate) => candidate.id.startsWith("b_") && candidate.artistInfo?.id === artist.id);
    return {
      id: artist.routeId,
      title: artist.name,
      sub: "Artist discovery",
      reason: artist.reason ?? "Based on your listening",
      href: `/artist/${artist.routeId}`,
      color: track?.color ?? "#333",
      image: artist.imageId ? getMediaUrl(artist.imageId) : track?.artistInfo?.avatar,
      round: true,
      play: track?.id,
    };
  });

  if (!songItems.length && !artistItems.length) {
    return tracks
      .filter((track) => /^b_[0-9a-f-]{36}$/i.test(track.id))
      .slice(0, 6)
      .map((track) => ({ ...trkItem(track), reason: "Available in the Scooobi catalog" }));
  }

  const mixed: Item[] = [];
  let artistIndex = 0;
  songItems.forEach((song, index) => {
    mixed.push(song);
    if ((index + 1) % 2 === 0 && artistIndex < artistItems.length) {
      mixed.push(artistItems[artistIndex++]);
    }
  });
  mixed.push(...artistItems.slice(artistIndex));
  return mixed;
}

export function MadeForYouShelf() {
  const items = useMadeForYouItems();
  const user = useAuth((state) => state.user);
  const authReady = useAuth((state) => state.ready);
  const remoteReady = useLibrary((state) => state.remoteReady);
  const catalogStatus = useCatalog((state) => state.status);
  if (!authReady || !remoteReady || catalogStatus !== "ready") return null;
  return (
    <Shelf title="Made for you" kicker="Personalized picks and published releases to explore." href="/section/recommended">
      {items.length
        ? items.map((item) => <Card key={item.id} item={item} />)
        : user
          ? <p className="px-3 py-6 text-sm text-muted">Personalized picks will appear when music is available in the catalog.</p>
          : <p className="px-3 py-6 text-sm text-muted"><Link href="/login" className="font-bold text-white hover:underline">Sign in</Link> to get recommendations from your listening and searches.</p>}
    </Shelf>
  );
}

export function RecommendedTracksPage() {
  const items = useMadeForYouItems();
  const user = useAuth((state) => state.user);
  const authReady = useAuth((state) => state.ready);
  const remoteReady = useLibrary((state) => state.remoteReady);
  const catalogStatus = useCatalog((state) => state.status);
  if (!authReady || !remoteReady || catalogStatus !== "ready") return null;
  return (
    <div className="p-6">
      <h1 className="mb-4 text-3xl font-bold">Made for you</h1>
      {items.length
        ? <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(clamp(128px,14vw,192px),1fr))" }}>
            {items.map((item) => <Card key={item.id} item={item} fluid />)}
          </div>
        : <p className="py-6 text-sm text-muted">{user ? "Personalized picks will appear when music is available in the catalog." : <> <Link href="/login" className="font-bold text-white hover:underline">Sign in</Link> to get recommendations from your listening and searches.</>}</p>}
    </div>
  );
}
