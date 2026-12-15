"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Bookmark, ChevronLeft, Download, Share2 } from "lucide-react";
import { isCatalogVideoId, slug, tracks, videos } from "@/lib/data";
import { useCatalog } from "@/store/catalog";
import { useVideo } from "@/store/video";
import { usePlayer } from "@/store/player";
import { useUI } from "@/store/ui";
import { useLibrary } from "@/store/library";
import { useMounted } from "@/hooks/useMounted";
import { hasLinkedAudio, switchToVideo } from "@/lib/sync";
import { VideoQueueRow } from "@/components/VideoCard";
import ModeToggle from "@/components/ModeToggle";
import MobileVideoControls from "@/components/MobileVideoControls";
import { usePlan } from "@/store/plan";
import { canWatchVideos } from "@/lib/entitlements";

const formatDuration = (seconds: number) => (
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`
);

export default function VideoPage() {
  const { id } = useParams<{ id: string }>();
  const catalogVersion = useCatalog((state) => state.ver);
  void catalogVersion;
  const catalogVideos = videos.filter((video) => isCatalogVideoId(video.id));
  const video = catalogVideos.find((item) => item.id === id);
  const currentVideoId = useVideo((state) => state.id);
  const miniPlayer = useVideo((state) => state.mini);
  const queue = useVideo((state) => state.queue);
  const ui = useUI();
  const library = useLibrary();
  const mounted = useMounted();
  const plan = usePlan((state) => state.plan);
  const expiresAt = usePlan((state) => state.expiresAt);
  const entitlements = usePlan((state) => state.entitlements);
  const videoAccess = canWatchVideos(entitlements, plan, expiresAt);
  const [more, setMore] = useState(false);
  const setSlot = useCallback((element: HTMLDivElement | null) => {
    useVideo.getState().set({ pageSlot: element });
  }, []);

  useEffect(() => {
    if (!video || !videoAccess) return;
    const linkedTrack = video.linkedTrack
      ? tracks.find((track) => track.id === video.linkedTrack)
      : undefined;
    if (linkedTrack && hasLinkedAudio(video)) {
      const player = usePlayer.getState();
      if (player.current === linkedTrack.id && !player.playing) player.play(linkedTrack.id);
      switchToVideo(linkedTrack, player.current === linkedTrack.id ? undefined : 0, false);
    } else {
      useVideo.getState().open(video.id);
    }
  }, [video?.id, videoAccess]);

  useEffect(() => () => {
    setTimeout(() => {
      const state = useVideo.getState();
      if (state.pageSlot || !state.id) return;
      if (state.playing && window.innerWidth >= 768) state.set({ mini: true });
      else state.set({ playing: false });
    }, 0);
  }, []);

  if (!video) {
    return (
      <div className="p-10 text-center">
        <h1 className="text-2xl font-bold">Video not found</h1>
        <Link href="/video" className="mt-3 inline-block text-sm font-bold hover:underline">Browse videos</Link>
      </div>
    );
  }

  if (!videoAccess) {
    return (
      <div className="mx-auto max-w-[760px] px-5 py-16 text-center">
        <h1 className="text-3xl font-extrabold">Music videos start with Premium Duo</h1>
        <p className="mt-3 text-white/65">Upgrade to Premium Duo or Premium Family to watch music videos and unlock the video features included with those plans.</p>
        <Link href="/premium" className="mt-6 inline-flex rounded-full bg-white px-7 py-3 font-bold text-black hover:bg-white/90">Explore Premium plans</Link>
      </div>
    );
  }

  const track = video.linkedTrack
    ? tracks.find((item) => item.id === video.linkedTrack)
    : undefined;
  const artistRouteId = track?.artistInfo ? `b-${slug(video.artist)}` : slug(video.artist);
  const queuedIds = new Set(queue);
  const queuedVideos = queue
    .map((queuedId) => catalogVideos.find((item) => item.id === queuedId))
    .filter((item): item is typeof video => Boolean(item && item.id !== video.id));
  const upNext = [
    ...queuedVideos,
    ...catalogVideos.filter((item) => item.id !== video.id && !queuedIds.has(item.id)),
  ];
  const saved = mounted && library.saved.includes(`vid-${video.id}`);
  const active = currentVideoId === video.id;
  const inMiniPlayer = miniPlayer && active;
  const watch = () => {
    if (!videoAccess) return;
    const player = usePlayer.getState();
    if (track && hasLinkedAudio(video)) {
      if (player.current !== track.id || !player.playing) player.play(track.id);
      switchToVideo(track, undefined, false);
    } else {
      useVideo.getState().open(video.id);
    }
  };
  const actionClass = "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-white/10 bg-[#181818] px-4 text-sm font-bold transition-colors hover:bg-[#252525]";

  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 pb-12 pt-5 md:px-8 lg:pt-8">
      <Link href="/video" className="mb-5 inline-flex items-center gap-1.5 text-sm font-bold text-white/55 transition-colors hover:text-white">
        <ChevronLeft size={17} />All videos
      </Link>
      <div ref={setSlot} className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-black">
        {!active && (
          <div className="absolute inset-0 grid place-items-center bg-black/50 p-4 text-center">
            <div>
              <p className="mb-1 font-bold">Ready to watch?</p>
              <p className="mb-4 text-sm text-white/65">
                {track ? "Switch from audio to video." : "Start this video."}
              </p>
              <button onClick={watch} className="rounded-full bg-white px-6 py-2.5 text-sm font-bold text-black transition-colors hover:bg-white/85">
                Watch video
              </button>
            </div>
          </div>
        )}
        {inMiniPlayer && (
          <div className="absolute inset-0 grid place-items-center bg-black/70 p-4 text-center">
            <div>
              <p className="font-bold">Video is playing in the mini player</p>
              <button onClick={() => useVideo.getState().set({ mini: false })} className="mt-3 rounded-full bg-white px-5 py-2 text-sm font-bold text-black hover:bg-white/85">
                Return to video
              </button>
            </div>
          </div>
        )}
      </div>
      {active && <MobileVideoControls track={track} dur={video.duration} />}

      <div className="mt-7 flex flex-col gap-5">
        <div className="flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="break-words text-2xl font-extrabold leading-tight md:text-3xl">{video.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-white/65">
              <Link href={`/artist/${artistRouteId}`} className="font-bold text-white hover:underline">{video.artist}</Link>
              <span aria-hidden="true" className="text-white/35">•</span>
              <span>Video · {formatDuration(video.duration)}</span>
              {track && (
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className="text-white/35">•</span>
                  <span>Listen as</span>
                  <ModeToggle mode={active ? "video" : "audio"} track={track} mini={false} />
                </span>
              )}
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
            <button onClick={() => library.toggleSave(`vid-${video.id}`)} aria-pressed={saved} className={actionClass}>
              <Bookmark size={16} fill={saved ? "currentColor" : "none"} />
              {saved ? "Saved" : "Save"}
            </button>
            <button onClick={() => ui.share(location.href)} className={actionClass}>
              <Share2 size={16} />Share
            </button>
            <button onClick={() => ui.open("premium")} className={actionClass}>
              <Download size={16} />Download
            </button>
          </div>
        </div>

        <section aria-labelledby="video-about">
          <h2 id="video-about" className="text-sm font-bold">About this video</h2>
          <p className={`mt-2 text-sm leading-6 text-white/65 ${more ? "" : "line-clamp-2"}`}>{video.desc}</p>
          <button onClick={() => setMore((value) => !value)} className="mt-2 text-sm font-bold text-white/80 hover:text-white">
            {more ? "Show less" : "Show more"}
          </button>
        </section>
      </div>

      <section className="mt-10 border-t border-white/10 pt-6" aria-label="Up next videos">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Up next</h2>
            <p className="mt-1 text-sm text-white/55">
              {queue.length
                ? `${queue.length} queued · queued videos play first`
                : "More videos from the Scooobi catalog"}
            </p>
          </div>
          <Link href="/video" className="text-sm font-bold text-white/55 hover:text-white">Browse all videos</Link>
        </div>
        {upNext.length > 0 ? (
          <div className="mt-4 space-y-1">
            {upNext.map((item, index) => (
              <VideoQueueRow key={item.id} v={item} index={index + 1} queued={queuedIds.has(item.id)} />
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-white/10 bg-[#111] px-5 py-6">
            <p className="font-bold">You&apos;re all caught up</p>
            <p className="mt-1 text-sm text-white/55">New videos will appear here when they&apos;re added.</p>
          </div>
        )}
      </section>
    </div>
  );
}
