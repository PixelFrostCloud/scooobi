"use client";

import { useEffect, useMemo, useState } from "react";
import { ApiError, getListenerTop100, type ListenerTop100Song } from "@/lib/api";
import { tracks } from "@/lib/data";
import { useCatalog } from "@/store/catalog";
import TrackRow from "@/components/TrackRow";

type ChartResult = Awaited<ReturnType<typeof getListenerTop100>>;

export default function Scooobi100Page() {
  const catalogVersion = useCatalog((state) => state.ver);
  const [chart, setChart] = useState<ChartResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getListenerTop100({ period: "week" })
      .then((result) => { if (active) setChart(result); })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof ApiError ? cause.message : "The Scooobi 100 could not be loaded.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const rankedTracks = useMemo(() => (chart?.songs ?? []).flatMap((song: ListenerTop100Song) => {
    const track = tracks.find((candidate) => candidate.id === song.id);
    return track ? [{ song, track }] : [];
  }), [chart, catalogVersion]);

  return (
    <div className="pb-10">
      <section className="px-4 py-6 md:px-10">
        <h1 className="mb-6 text-3xl font-extrabold md:text-4xl">Scooobi 100</h1>
        <div>
          {loading && <p role="status" className="py-8 text-center text-sm text-muted">Loading the Scooobi 100…</p>}
          {error && <p role="alert" className="py-8 text-center text-sm text-red-300">{error}</p>}
          {!loading && !error && chart?.songs.length === 0 && (
            <p className="py-12 text-center text-sm text-muted">No counted streams match these chart filters yet.</p>
          )}
          {!loading && !error && rankedTracks.length > 0 && (
            <>
              {rankedTracks.map(({ song, track }) => (
                <TrackRow key={song.id} t={track} i={song.rank - 1}>
                  <span className="whitespace-nowrap text-xs text-muted">{song.streams.toLocaleString()} streams</span>
                </TrackRow>
              ))}
            </>
          )}
          {!loading && !error && (chart?.songs.length ?? 0) > 0 && rankedTracks.length === 0 && (
            <p role="status" className="py-8 text-center text-sm text-muted">Loading chart releases from the catalog…</p>
          )}
        </div>
      </section>
    </div>
  );
}
