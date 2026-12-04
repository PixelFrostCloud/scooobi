"use client";
import { useEffect, useState } from "react";
import { Card, Shelf } from "@/components/Shelf";
import { getMediaUrl, getRecommendedPublicPlaylists, RemotePlaylist } from "@/lib/api";
import { playlistPlayId } from "@/lib/homeItems";
import { tracks } from "@/lib/data";
import { useCatalog } from "@/store/catalog";

export default function PublicPlaylistsShelf() {
  const catalogVersion = useCatalog((state) => state.ver);
  void catalogVersion;
  const [playlists, setPlaylists] = useState<RemotePlaylist[]>([]);
  const [personalized, setPersonalized] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getRecommendedPublicPlaylists().then(({ playlists: rows, personalized: isPersonalized }) => {
      setPlaylists(rows);
      setPersonalized(isPersonalized);
    }).catch((reason: unknown) => {
      setError(reason instanceof Error ? reason.message : "Could not load public playlists.");
    });
  }, []);

  const visible = playlists.filter((playlist): playlist is RemotePlaylist & { imageId: string } => Boolean(playlist.imageId)).map((playlist) => {
    const ids = playlist.tracks.filter((id) => /^b_[0-9a-f-]{36}$/i.test(id) && tracks.some((track) => track.id === id));
    return {
      id: playlist.id,
      title: playlist.name,
      sub: ids.length
        ? `${playlist.ownerName ?? "Scooobi listener"} · ${ids.length} songs`
        : playlist.ownerName ?? "Scooobi listener",
      href: `/playlist/${playlist.id}`,
      color: playlist.color,
      kind: "playlist" as const,
      image: getMediaUrl(playlist.imageId),
      play: playlistPlayId(ids),
      playIds: ids,
    };
  });

  if (error) return <p className="mt-8 text-sm text-muted">{error}</p>;
  if (!visible.length) return null;
  return (
    <Shelf
      kicker={personalized ? "Based on your listening, searches and time spent with music" : "Photo-covered playlists from Scooobi listeners"}
      title={personalized ? "Playlists for you" : "Popular public playlists"}
      href="/playlists"
    >
      {visible.slice(0, 12).map((item) => <Card key={item.id} item={item} />)}
    </Shelf>
  );
}
