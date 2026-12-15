"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, Item, Shelf } from "@/components/Shelf";
import { getListenerPopularArtists, getMediaUrl } from "@/lib/api";
import type { ListenerPopularArtist } from "@/lib/api";
import { tracks } from "@/lib/data";
import { useCatalog } from "@/store/catalog";

type Period = "day" | "week" | "month";

const periods: { value: Period; label: string; range: string }[] = [
  { value: "day", label: "Daily", range: "today" },
  { value: "week", label: "Weekly", range: "last 7 days" },
  { value: "month", label: "Monthly", range: "last 30 days" },
];

function PeriodControls({
  value,
  onChange,
}: {
  value: Period;
  onChange: (period: Period) => void;
}) {
  return (
    <div role="group" aria-label="Rank artists by period" className="flex items-center gap-1">
      {periods.map((period) => (
        <button
          key={period.value}
          type="button"
          aria-pressed={value === period.value}
          onClick={() => onChange(period.value)}
          className={`rounded-full px-2.5 py-1 text-xs font-bold transition ${
            value === period.value ? "bg-white text-black" : "bg-white/10 text-white hover:bg-white/20"
          }`}
        >
          {period.label}
        </button>
      ))}
    </div>
  );
}

function formatStreams(streams: number) {
  return new Intl.NumberFormat().format(streams);
}

export default function PopularArtistsShelf({ fullPage = false }: { fullPage?: boolean }) {
  const [period, setPeriod] = useState<Period>("week");
  const [artists, setArtists] = useState<ListenerPopularArtist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const catalogVersion = useCatalog((state) => state.ver);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getListenerPopularArtists(period)
      .then((result) => {
        if (active) setArtists(result.artists);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Popular artists could not be loaded.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [period, retry]);

  const items = useMemo<Item[]>(() => artists.map((artist) => {
    const track = tracks.find((candidate) => (
      candidate.id.startsWith("b_")
      && (candidate.artistInfo?.id === artist.id
        || candidate.artist.toLocaleLowerCase() === artist.name.toLocaleLowerCase())
    ));
    return {
      id: artist.routeId,
      title: artist.name,
      sub: `${formatStreams(artist.streams)} streams · ${periods.find((item) => item.value === period)?.range}`,
      href: `/artist/${artist.routeId}`,
      color: track?.color ?? "#333",
      image: artist.imageId ? getMediaUrl(artist.imageId) : track?.artistInfo?.avatar ?? track?.cover,
      round: true,
      play: track?.id,
    };
  }), [artists, period, catalogVersion]);

  const content = loading ? (
    <div
      role="status"
      aria-label="Loading popular artists"
      className={fullPage ? "grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6" : "flex gap-2"}
    >
      {Array.from({ length: fullPage ? 8 : 5 }, (_, index) => (
        <div key={index} aria-hidden="true" className={`animate-pulse ${fullPage ? "w-full" : "w-[128px] shrink-0 sm:w-[144px] md:w-[160px] lg:w-[176px] xl:w-[192px] 2xl:w-[208px]"} p-2 sm:p-2.5 md:p-3`}>
          <div className="aspect-square rounded-full bg-white/10" />
          <div className="mt-3 h-4 w-3/4 rounded bg-white/10" />
          <div className="mt-2 h-3 w-1/2 rounded bg-white/10" />
        </div>
      ))}
    </div>
  ) : error ? (
    <div className="flex items-center gap-3 px-3 py-6 text-sm" role="alert">
      <p className="text-muted">{error}</p>
      <button
        type="button"
        onClick={() => setRetry((current) => current + 1)}
        className="font-bold hover:underline"
      >
        Retry
      </button>
    </div>
  ) : items.length ? (
    fullPage ? (
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {items.map((item) => <Card key={item.id} item={item} fluid />)}
      </div>
    ) : (
      items.map((item) => <Card key={item.id} item={item} />)
    )
  ) : (
    <p className="px-3 py-6 text-sm text-muted">
      No verified streams in this period yet. Rankings update as eligible streams are counted.
    </p>
  );

  if (!loading && !error && !items.length) return null;

  if (fullPage) {
    return (
      <section className="p-6" aria-labelledby="popular-artists-heading">
        <div className="mb-5 flex flex-col items-start gap-3">
          <div className="w-full min-w-0">
            <h1 id="popular-artists-heading" className="text-3xl font-bold leading-tight">Popular artists</h1>
            <p className="mt-2 text-sm leading-5 text-muted">Ranked by verified streams in the selected period.</p>
          </div>
          <PeriodControls value={period} onChange={setPeriod} />
        </div>
        {content}
      </section>
    );
  }

  return (
    <Shelf
      title="Popular artists"
      kicker="Ranked by verified streams in the selected period."
      href="/artists"
      controls={<PeriodControls value={period} onChange={setPeriod} />}
    >
      {content}
    </Shelf>
  );
}
