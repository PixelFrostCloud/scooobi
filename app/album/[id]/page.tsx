"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { MoreHorizontal } from "lucide-react";
import { albums, artists, slug, tracks } from "@/lib/data";
import { syncListenerCatalog } from "@/lib/catalog";
import { useCatalog } from "@/store/catalog";
import { usePlayer } from "@/store/player";
import { useUI } from "@/store/ui";
import { useLibrary } from "@/store/library";
import { useMounted } from "@/hooks/useMounted";
import CoverCard from "@/components/CoverCard";
import PageHeader from "@/components/PageHeader";
import PlayAllButton from "@/components/PlayAllButton";
import TrackListHeader from "@/components/TrackListHeader";
import TrackRow from "@/components/TrackRow";

export default function AlbumPage() {
  const { id } = useParams<{ id: string }>();
  const catalogVersion = useCatalog(state => state.ver);
  const player = usePlayer();
  const ui = useUI();
  const library = useLibrary();
  const mounted = useMounted();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setError("");
    void syncListenerCatalog()
      .catch(cause => {
        if (active) setError(cause instanceof Error ? cause.message : "The release catalog could not be loaded.");
      });
    return () => { active = false; };
  }, [retry]);

  const album = useMemo(() => albums.find(item => item.id === id), [id, catalogVersion]);
  const releaseTracks = useMemo(() => album ? tracks.filter(track => album.databaseId
    ? track.albumId === album.databaseId
    : track.album === album.name && track.artist === album.artist) : [], [album, catalogVersion]);
  const relatedAlbums = useMemo(() => albums.filter(item => item.id !== album?.id && item.artist === album?.artist
    && (item.databaseId || item.id.startsWith("ua-"))), [album, catalogVersion]);
  const isSaved = mounted && !!album && library.saved.includes(album.id);
  const artistHasCatalogProfile = !!releaseTracks.find(track => track.artistInfo)?.artistInfo;
  const artistRoute = album
    ? artistHasCatalogProfile ? `b-${slug(album.artist)}` : artists.find(item => item.name === album.artist)?.id ?? slug(album.artist)
    : "";

  if (loading) {
    return <p className="p-10 text-center text-sm text-muted" role="status">Loading release catalog…</p>;
  }
  if (error) {
    return (
      <div className="mx-auto max-w-xl p-10 text-center" role="alert">
        <h1 className="text-2xl font-bold">Release unavailable</h1>
        <p className="mt-2 text-sm text-muted">{error}</p>
        <button type="button" onClick={() => setRetry(value => value + 1)} className="mt-5 rounded-full bg-white px-5 py-2 text-sm font-bold text-black">
          Try again
        </button>
      </div>
    );
  }
  if (!album) {
    return (
      <div className="p-10 text-center">
        <h1 className="text-2xl font-bold">Release not found</h1>
        <p className="mt-2 text-sm text-muted">This release is no longer available in the catalog.</p>
      </div>
    );
  }

  const releaseDetails = [
    album.kind ?? "Album",
    album.releaseDate ? new Date(`${album.releaseDate}T00:00:00`).getFullYear() : "",
    `${releaseTracks.length} tracks`,
    album.label,
  ].filter(Boolean).join(" · ");

  return (
    <div>
      <PageHeader color={album.color} image={album.image} kind={album.kind ?? "Album"} title={album.name} meta={`${album.artist} · ${releaseDetails}`}/>
      <div className="flex flex-wrap items-center gap-4 p-6">
        <PlayAllButton firstId={releaseTracks[0]?.id} trackIds={releaseTracks.map(track => track.id)}/>
        <button
          type="button"
          aria-pressed={isSaved}
          onClick={() => library.toggleSave(album.id)}
          className="rounded-full border border-white/40 px-4 py-2 text-sm font-bold hover:border-white"
        >
          {isSaved ? "Saved to library" : "Save to library"}
        </button>
        <button type="button" onClick={() => ui.open("premium")} className="text-sm text-muted hover:text-white">
          Download
        </button>
        <div className="relative">
          <button
            type="button"
            aria-label="More release options"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(value => !value)}
            className="rounded-full p-2 text-muted hover:bg-white/10 hover:text-white"
          >
            <MoreHorizontal size={26}/>
          </button>
          {menuOpen && (
            <>
              <button type="button" aria-label="Close release options" className="fixed inset-0 z-40 cursor-default" onClick={() => setMenuOpen(false)}/>
              <div role="menu" className="absolute right-0 top-12 z-50 w-[min(220px,calc(100vw-32px))] rounded-lg bg-[#282828] p-1 shadow-2xl sm:left-0 sm:right-auto">
                <button role="menuitem" className="w-full rounded p-3 text-left text-sm hover:bg-white/10" onClick={() => {
                  player.set({ queue: [...player.queue, ...releaseTracks.map(track => track.id)] });
                  ui.notify("Added release to queue");
                  setMenuOpen(false);
                }}>
                  Add to queue
                </button>
                <button role="menuitem" className="w-full rounded p-3 text-left text-sm hover:bg-white/10" onClick={() => {
                  setMenuOpen(false);
                  ui.share();
                }}>
                  Share release
                </button>
                <Link href={`/artist/${artistRoute}`} onClick={() => setMenuOpen(false)} className="block rounded p-3 text-sm hover:bg-white/10">
                  Go to artist
                </Link>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="px-3">
        <TrackListHeader/>
        {releaseTracks.map((track, index) => <TrackRow key={track.id} t={track} i={index}/>)}
      </div>
      {album.description && <p className="max-w-3xl px-6 pb-4 pt-7 text-sm leading-6 text-muted">{album.description}</p>}
      {relatedAlbums.length > 0 && (
        <section className="px-6 pb-8 pt-8" aria-labelledby="more-releases-heading">
          <h2 id="more-releases-heading" className="mb-3 text-2xl font-bold">More releases by {album.artist}</h2>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-6">
            {relatedAlbums.slice(0, 6).map(item => (
              <CoverCard
                key={item.id}
                href={`/album/${item.id}`}
                title={item.name}
                sub={item.kind ?? "Album"}
                color={item.color}
                src={item.image}
                playId={tracks.find(track => item.databaseId
                  ? track.albumId === item.databaseId
                  : track.album === item.name && track.artist === item.artist)?.id}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
