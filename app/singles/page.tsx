"use client";

import { useEffect, useMemo, useState } from "react";
import { albums, isDatabaseTrackId, tracks } from "@/lib/data";
import { syncListenerCatalog } from "@/lib/catalog";
import { useCatalog } from "@/store/catalog";
import TrackRow from "@/components/TrackRow";

export default function Singles() {
  const catalogVersion = useCatalog((state) => state.ver);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    void syncListenerCatalog()
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Singles unavailable.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [retry]);

  const singles = useMemo(() => tracks.filter((track) => {
    if (!isDatabaseTrackId(track.id)) return false;
    if (!track.albumId) return true;
    return albums.find((album) => album.databaseId === track.albumId)?.kind?.toLowerCase() === "single";
  }), [catalogVersion]);

  return (
    <div className="p-6">
      <h1 className="mb-4 text-3xl font-bold">Singles</h1>
      {loading && <p role="status" className="py-6 text-center text-sm text-muted">Loading singles…</p>}
      {error && (
        <div role="alert" className="py-6 text-center">
          <p className="text-sm text-red-300">Singles unavailable.</p>
          <button type="button" onClick={() => setRetry((value) => value + 1)} className="mt-3 text-sm font-semibold underline">
            Try again
          </button>
        </div>
      )}
      {!loading && !error && singles.length === 0 && (
        <p className="py-6 text-center text-sm text-muted">No singles available.</p>
      )}
      {!loading && !error && singles.map((track, index) => (
        <TrackRow key={track.id} t={track} i={index}/>
      ))}
    </div>
  );
}
