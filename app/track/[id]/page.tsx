"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ListMusic, Play } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import PlayAllButton from "@/components/PlayAllButton";
import { isDatabaseTrackId, slug, tracks } from "@/lib/data";
import { switchToVideo, videoFor } from "@/lib/sync";
import { useCatalog } from "@/store/catalog";
import { usePlayer } from "@/store/player";

export default function TrackPage() {
  const { id } = useParams<{ id: string }>();
  const catalogVersion = useCatalog((state) => state.ver);
  void catalogVersion;

  const track = tracks.find((item) => item.id === id);
  const { liked, toggleLike, addToQueue, playNext, play } = usePlayer();

  if (!track) {
    return <p className="p-10 text-center text-xl font-bold">Track not found</p>;
  }

  const relatedTracks = tracks
    .filter((item) => item.id !== track.id && isDatabaseTrackId(item.id) && Boolean(item.src))
    .map((item) => ({
      item,
      relatedness:
        (item.albumId && item.albumId === track.albumId ? 2 : 0) +
        (item.artist === track.artist ? 1 : 0),
    }))
    .sort((a, b) => b.relatedness - a.relatedness)
    .slice(0, 20)
    .map(({ item }) => item);

  return (
    <div>
      <PageHeader
        color={track.color}
        kind="Song"
        title={track.title}
        titleClassName={track.title.length > 26 ? "text-4xl md:text-5xl" : track.title.length > 18 ? "text-4xl md:text-6xl" : "text-4xl md:text-7xl"}
        image={track.cover}
        meta={`${track.artist} • ${track.album} • ${Math.floor(track.duration / 60)}:${String(track.duration % 60).padStart(2, "0")}`}
      />
      <div className="flex flex-wrap items-center gap-4 p-6">
        {track.mediaType==="video" && videoFor(track) ? (
          <button
            onClick={() => switchToVideo(track)}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-accent px-5 text-sm font-bold text-black hover:scale-[1.02]"
          >
            <Play size={16} fill="currentColor" /> Watch video
          </button>
        ) : (
          <PlayAllButton firstId={track.id} />
        )}
        <button
          onClick={() => toggleLike(track.id)}
          className="rounded-full border border-white/40 px-4 py-1.5 text-sm font-bold hover:border-white"
        >
          {liked.includes(track.id) ? "Liked" : "Like"}
        </button>
        <button
          onClick={() => addToQueue(track.id)}
          className="rounded-full border border-white/40 px-4 py-1.5 text-sm font-bold hover:border-white"
        >
          Add to queue
        </button>
        {videoFor(track) && (
          <button
            onClick={() => {
              usePlayer.getState().play(track.id);
              switchToVideo(track);
            }}
            className="rounded-full border border-white/40 px-4 py-1.5 text-sm font-bold hover:border-white"
          >
            Watch video
          </button>
        )}
        <Link href={"/artist/" + slug(track.artist)} className="text-muted underline">
          Artist
        </Link>
        <Link href={"/album/" + slug(track.album)} className="text-muted underline">
          Album
        </Link>
      </div>

      {relatedTracks.length > 0 && (
        <section className="px-6 pb-8" aria-labelledby="related-songs-heading">
          <h2 id="related-songs-heading" className="mb-4 text-2xl font-bold">
            Related songs
          </h2>
          <div className="no-sb flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4">
            {relatedTracks.map((related) => (
              <article
                key={related.id}
                className="w-48 shrink-0 snap-start rounded-lg bg-[#181818] p-3 transition-colors hover:bg-[#242424]"
              >
                <Link
                  href={"/track/" + related.id}
                  aria-label={`Open ${related.title}`}
                  className="mb-3 block aspect-square overflow-hidden rounded-md bg-[#282828]"
                  style={{ backgroundColor: related.color }}
                >
                  {related.cover ? (
                    <img
                      src={related.cover}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-4xl font-extrabold text-white/80">
                      {related.title.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                </Link>
                <Link href={"/track/" + related.id} className="block truncate font-bold hover:underline">
                  {related.title}
                </Link>
                <p className="mb-3 truncate text-sm text-muted">{related.artist}</p>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-label={`Play ${related.title}`}
                    title={`Play ${related.title}`}
                    onClick={() => play(related.id)}
                    className="grid h-9 w-9 place-items-center rounded-full bg-accent text-black hover:scale-105"
                  >
                    <Play size={16} fill="currentColor" />
                  </button>
                  <button
                    type="button"
                    onClick={() => playNext(related.id)}
                    className="flex items-center gap-1 rounded-full border border-white/30 px-3 py-1.5 text-xs font-bold hover:border-white"
                  >
                    <ListMusic size={14} />
                    Play next
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
