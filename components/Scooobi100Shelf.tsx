"use client";

import { getListenerTop100 } from "@/lib/api";
import { tracks } from "@/lib/data";
import { Card, Shelf } from "@/components/Shelf";
import { trkItem } from "@/lib/homeItems";
import { useCatalog } from "@/store/catalog";
import { useEffect, useState } from "react";

export default function Scooobi100Shelf() {
  const catalogVersion = useCatalog((state) => state.ver);
  const [songIds, setSongIds] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getListenerTop100({ period: "week" })
      .then((result) => {
        if (active) {
          setSongIds(result.songs.slice(0, 10).map((song) => song.id));
          setError("");
        }
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "The Scooobi 100 could not be loaded.");
      });
    return () => { active = false; };
  }, []);

  const items = songIds.flatMap((id) => {
    const track = tracks.find((candidate) => candidate.id === id);
    return track ? [trkItem(track)] : [];
  });
  void catalogVersion;

  if (error) return <p role="status" className="mt-8 text-sm text-muted">{error}</p>;
  if (!items.length) return null;

  return (
    <Shelf kicker="The most-streamed Scooobi releases from the last 7 days" title="Scooobi 100" href="/charts/scooobi-100">
      {items.map((item) => <Card key={item.id} item={item}/>)}
    </Shelf>
  );
}
