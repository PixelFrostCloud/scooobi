"use client";

import { getMediaUrl } from "@/lib/api";
import type { ListenerRecentTrack } from "@/lib/api";
import { albums, tracks } from "@/lib/data";
import { albItem, trkItem } from "@/lib/homeItems";
import { Card, Item, Shelf } from "@/components/Shelf";
import { useCatalog } from "@/store/catalog";
import { useLibrary } from "@/store/library";
import { usePlayer } from "@/store/player";
import { useMemo } from "react";

const isCatalogTrack = (id: string) => /^b_[0-9a-f-]{36}$/i.test(id);

function useRecentItems(): Item[] {
  const recentlyPlayed = useLibrary((state) => state.recentlyPlayed);
  const catalogVersion = useCatalog((state) => state.ver);
  return useMemo(() => {
    const seen = new Set<string>();
    return recentlyPlayed.filter((entry) => isCatalogTrack(entry.id)).flatMap((entry: ListenerRecentTrack) => {
      if (seen.has(entry.id)) return [];
      seen.add(entry.id);
      const track = tracks.find((candidate) => candidate.id === entry.id);
      if (track) return [trkItem(track)];
      return [{
        id: entry.id,
        title: entry.title,
        sub: entry.artist,
        href: `/track/${entry.id}`,
        color: "#333",
        image: entry.imageId ? getMediaUrl(entry.imageId) : undefined,
        play: entry.id,
      }];
    });
  }, [recentlyPlayed, catalogVersion]);
}

function useLikedAlbumItems(): Item[] {
  const liked = usePlayer((state) => state.liked);
  const catalogVersion = useCatalog((state) => state.ver);
  return useMemo(() => {
    const likedTrackIds = new Set(liked.filter(isCatalogTrack));
    const likedAlbumIds = new Set(
      tracks
        .filter((track) => likedTrackIds.has(track.id) && isCatalogTrack(track.id))
        .map((track) => track.albumId)
        .filter((albumId): albumId is string => Boolean(albumId)),
    );
    return albums
      .filter((album) => Boolean(album.databaseId && likedAlbumIds.has(album.databaseId)))
      .map(albItem);
  }, [liked, catalogVersion]);
}

function EmptyShelf({ text }: { text: string }) {
  return <p className="px-3 py-6 text-sm text-muted">{text}</p>;
}

export function JumpBackInShelf() {
  const items = useRecentItems();
  if (!items.length) return null;
  return (
    <Shelf title="Jump back in" href="/section/jump-back-in">
      {items.map((item) => <Card key={item.id} item={item} />)}
    </Shelf>
  );
}

export function JumpBackInPage() {
  const items = useRecentItems();
  return (
    <div className="p-6">
      <h1 className="mb-4 text-3xl font-bold">Jump back in</h1>
      {items.length
        ? <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(clamp(128px,14vw,192px),1fr))" }}>
            {items.map((item) => <Card key={item.id} item={item} fluid />)}
          </div>
        : <EmptyShelf text="Your recently played catalog tracks will appear here." />}
    </div>
  );
}

export function LikedAlbumsShelf() {
  const items = useLikedAlbumItems();
  if (!items.length) return null;
  return (
    <Shelf title="Albums featuring songs you like" href="/section/albums">
      {items.map((item) => <Card key={item.id} item={item} />)}
    </Shelf>
  );
}

export function LikedAlbumsPage() {
  const items = useLikedAlbumItems();
  return (
    <div className="p-6">
      <h1 className="mb-4 text-3xl font-bold">Albums featuring songs you like</h1>
      {items.length
        ? <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(clamp(128px,14vw,192px),1fr))" }}>
            {items.map((item) => <Card key={item.id} item={item} fluid />)}
          </div>
        : <EmptyShelf text="Albums will appear here when you like songs from the catalog." />}
    </div>
  );
}
