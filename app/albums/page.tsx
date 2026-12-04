"use client";

import { useEffect, useMemo, useState } from "react";
import { albums, tracks, type Album } from "@/lib/data";
import { syncListenerCatalog } from "@/lib/catalog";
import { useCatalog } from "@/store/catalog";
import { useLibrary } from "@/store/library";
import { useMounted } from "@/hooks/useMounted";
import CoverCard from "@/components/CoverCard";

const releaseYear = (date?: string) => date?.match(/\b(?:19|20)\d{2}\b/)?.[0];

function albumSubtitle(album: Album) {
  return [album.artist, album.kind ?? "Album", releaseYear(album.releaseDate)].filter(Boolean).join(" · ");
}

export default function Albums() {
  const catalogVersion = useCatalog((state) => state.ver);
  const { saved } = useLibrary();
  const mounted = useMounted();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    void syncListenerCatalog()
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "The album catalog could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [retry]);

  const catalogAlbums = useMemo(() => albums
    .filter((album) => Boolean(album.databaseId))
    .sort((a, b) => (b.releaseDate ?? "").localeCompare(a.releaseDate ?? "") || a.name.localeCompare(b.name)),
  [catalogVersion]);
  const savedAlbums = useMemo(() => catalogAlbums.filter((album) => saved.includes(album.id)), [catalogAlbums, saved]);

  const renderAlbums = (items: Album[]) => (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
      {items.map((album) => (
        <CoverCard
          key={album.id}
          title={album.name}
          sub={albumSubtitle(album)}
          href={`/album/${album.id}`}
          color={album.color}
          src={album.image}
          playId={tracks.find((track) => track.albumId === album.databaseId)?.id}
        />
      ))}
    </div>
  );

  return (
    <main className="min-h-full px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-9">
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Albums</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Discover complete releases from artists on Scooobi, and keep the albums you love in your library.
        </p>
      </header>

      {loading && (
        <p role="status" className="py-10 text-center text-sm text-muted">Loading albums from the Scooobi catalog…</p>
      )}

      {error && (
        <div role="alert" className="mb-8 rounded-xl border border-red-400/20 bg-red-400/5 p-5">
          <h2 className="font-bold">Albums couldn’t be loaded</h2>
          <p className="mt-1 text-sm text-muted">{error}</p>
          <button
            type="button"
            onClick={() => setRetry((value) => value + 1)}
            className="mt-4 rounded-full bg-white px-4 py-2 text-sm font-bold text-black hover:bg-white/85"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          {mounted && savedAlbums.length > 0 && (
            <section className="mb-10">
              {renderAlbums(savedAlbums)}
            </section>
          )}

          <section id="browse-albums">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <span className="text-sm text-muted">{catalogAlbums.length} {catalogAlbums.length === 1 ? "release" : "releases"}</span>
            </div>
            {catalogAlbums.length > 0 ? (
              renderAlbums(catalogAlbums)
            ) : (
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-5 py-8 text-center">
                <h3 className="font-bold">No albums available yet</h3>
                <p className="mt-1 text-sm text-muted">New releases from Scooobi artists will appear here.</p>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
