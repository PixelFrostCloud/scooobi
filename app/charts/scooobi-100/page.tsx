"use client";

import { useEffect, useMemo, useState } from "react";
import { ApiError, getListenerTop100, type ListenerTop100Song } from "@/lib/api";
import { tracks } from "@/lib/data";
import { useCatalog } from "@/store/catalog";
import TrackListHeader from "@/components/TrackListHeader";
import TrackRow from "@/components/TrackRow";

type ChartResult = Awaited<ReturnType<typeof getListenerTop100>>;

const selectClass = "h-11 min-w-0 rounded-md border border-white/15 bg-[#181818] px-3 text-sm text-white focus:border-white/50 focus:outline-none";

export default function Scooobi100Page() {
  const catalogVersion = useCatalog((state) => state.ver);
  const [period, setPeriod] = useState<"week" | "month">("week");
  const [country, setCountry] = useState("");
  const [genre, setGenre] = useState("");
  const [chart, setChart] = useState<ChartResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getListenerTop100({ period, country, genre })
      .then((result) => { if (active) setChart(result); })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof ApiError ? cause.message : "The Scooobi 100 could not be loaded.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [period, country, genre]);

  const rankedTracks = useMemo(() => (chart?.songs ?? []).flatMap((song: ListenerTop100Song) => {
    const track = tracks.find((candidate) => candidate.id === song.id);
    return track ? [{ song, track }] : [];
  }), [chart, catalogVersion]);

  return (
    <div className="pb-10">
      <header className="border-b border-white/10 bg-[#151515] px-5 py-10 md:px-10">
        <p className="text-sm font-semibold text-muted">Scooobi Charts</p>
        <h1 className="mt-2 text-4xl font-extrabold md:text-6xl">Scooobi 100</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
          The releases listeners are streaming most on Scooobi. Refine the chart by country, genre, or time period.
        </p>
      </header>

      <section className="px-4 pt-6 md:px-10">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1.5 text-xs font-semibold text-muted">
            Country
            <select className={selectClass} value={country} onChange={(event) => setCountry(event.target.value)}>
              <option value="">All countries</option>
              {(chart?.countries ?? []).map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label className="grid gap-1.5 text-xs font-semibold text-muted">
            Genre
            <select className={selectClass} value={genre} onChange={(event) => setGenre(event.target.value)}>
              <option value="">All genres</option>
              {(chart?.genres ?? []).map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label className="grid gap-1.5 text-xs font-semibold text-muted">
            Period
            <select className={selectClass} value={period} onChange={(event) => setPeriod(event.target.value as "week" | "month")}>
              <option value="week">Last 7 days</option>
              <option value="month">Last 30 days</option>
            </select>
          </label>
        </div>

        <div className="mt-8">
          {loading && <p role="status" className="py-8 text-center text-sm text-muted">Loading the Scooobi 100…</p>}
          {error && <p role="alert" className="py-8 text-center text-sm text-red-300">{error}</p>}
          {!loading && !error && chart?.songs.length === 0 && (
            <p className="py-12 text-center text-sm text-muted">No counted streams match these chart filters yet.</p>
          )}
          {!loading && !error && rankedTracks.length > 0 && (
            <>
              <div className="mb-3 flex items-end justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">{country || "All countries"} · {genre || "All genres"}</h2>
                  <p className="mt-1 text-sm text-muted">Top {rankedTracks.length} · {chart?.days}-day chart</p>
                </div>
                <p className="hidden text-xs text-muted sm:block">Updated from counted Scooobi streams</p>
              </div>
              <TrackListHeader/>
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
