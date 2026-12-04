"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, ListPlus, MoreHorizontal, Pause, Play, Share2, Trash2, UserRound } from "lucide-react";
import { slug, tracks, type Video } from "@/lib/data";
import VideoPreview from "./VideoPreview";
import { useVideo } from "@/store/video";
import { useLibrary } from "@/store/library";
import { useUI } from "@/store/ui";
import { useMounted } from "@/hooks/useMounted";
import { useViewportMenuPosition } from "@/hooks/useViewportMenuPosition";

const fmt = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
const fmtListeners = (count: number) => `${new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(count)} monthly listener${count === 1 ? "" : "s"}`;

function Thumbnail({ video, scooobiTag = false }: { video: Video; scooobiTag?: boolean }) {
  return (
    <div className="relative overflow-hidden rounded-md">
      <VideoPreview v={video} />
      {scooobiTag && (
        <span title="Featured by Scooobi" className="absolute left-1.5 top-1.5 inline-flex items-center rounded-full bg-accent px-1.5 py-0.5 text-[9px] font-bold leading-tight text-black shadow">
          Scooobi
        </span>
      )}
      <span className="pointer-events-none absolute bottom-2 right-2 rounded-sm bg-black/85 px-1.5 py-0.5 text-xs">
        {fmt(video.duration)}
      </span>
      <span className="pointer-events-none absolute inset-0 grid place-items-center opacity-0 transition-opacity group-hover:opacity-100">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-black">
          <Play size={19} fill="currentColor" />
        </span>
      </span>
    </div>
  );
}

export default function VideoCard({ v, row, carousel = false, listeners, scooobiTag = false }: {
  v: Video;
  row?: boolean;
  carousel?: boolean;
  listeners?: number;
  scooobiTag?: boolean;
}) {
  if (row) {
    return (
      <Link href={`/video/${v.id}`} className="group flex gap-3 rounded-md p-2 transition-colors hover:bg-[#1f1f1f]">
        <div className="w-[168px] shrink-0">
          <Thumbnail video={v} scooobiTag={scooobiTag} />
        </div>
        <div className="min-w-0 py-1">
          <p className="line-clamp-2 text-sm font-bold">{v.title}</p>
          <p className="mt-1 truncate text-xs text-muted">{v.artist}</p>
          {listeners !== undefined && <p className="mt-1 text-xs text-muted">{fmtListeners(listeners)}</p>}
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/video/${v.id}`} className={carousel ? "group block shrink-0 rounded-md p-2 transition-colors hover:bg-[#1f1f1f] sm:p-2.5 md:w-[160px] md:p-3 lg:w-[176px] xl:w-[192px] 2xl:w-[208px] w-[128px] sm:w-[144px]" : "group block min-w-0 bg-transparent"}>
      <Thumbnail video={v} scooobiTag={scooobiTag} />
      <p className="mt-3 truncate font-bold">{v.title}</p>
      <p className="mt-1 truncate text-sm text-muted">{v.artist}</p>
      {listeners !== undefined && <p className="mt-1 text-xs text-muted">{fmtListeners(listeners)}</p>}
    </Link>
  );
}

  export function VideoQueueRow({ v, index, queued = false }: { v: Video; index: number; queued?: boolean }) {
    const router = useRouter();
    const currentId = useVideo((state) => state.id);
    const isPlaying = useVideo((state) => state.playing);
    const saved = useLibrary((state) => state.saved.includes(`vid-${v.id}`));
    const toggleSave = useLibrary((state) => state.toggleSave);
    const ui = useUI();
    const mounted = useMounted();
    const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
    const { ref: menuRef, style: menuPosition } = useViewportMenuPosition(menu?.x ?? 8, menu?.y ?? 8);
    const isSaved = mounted && saved;
    const linkedTrack = tracks.find((track) => track.id === v.linkedTrack);
    const artistRouteId = linkedTrack?.artistInfo ? `b-${slug(v.artist)}` : slug(v.artist);
    const open = () => {
      const state = useVideo.getState();
      if (state.id === v.id) state.set({ mini: false, playing: true });
      else state.open(v.id);
      router.push(`/video/${v.id}`);
    };
    const showMenu = (x: number, y: number) => {
      setMenu({ x, y });
    };
    const run = (action: () => void) => () => {
      action();
      setMenu(null);
    };
    const menuItem = "flex min-h-10 w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-white/90 hover:bg-white/10";

    return (
      <div
        className="group flex items-center gap-2 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.06] sm:gap-3 sm:px-3"
        onContextMenu={(event) => {
          event.preventDefault();
          showMenu(event.clientX, event.clientY);
        }}
      >
        <button
          type="button"
          aria-label={currentId === v.id && isPlaying ? `Pause ${v.title}` : `Play ${v.title}`}
          onClick={() => {
            if (currentId === v.id && isPlaying) useVideo.getState().set({ playing: false });
            else open();
          }}
          className="group/play grid h-8 w-5 shrink-0 place-items-center text-xs text-white/55 sm:w-6 sm:text-sm"
        >
          <span className={`group-hover/play:hidden ${currentId === v.id ? "font-bold text-accent" : ""}`}>{index}</span>
          <span className="hidden group-hover/play:block text-white">{currentId === v.id && isPlaying ? <Pause size={16} fill="white" /> : <Play size={16} fill="white" />}</span>
        </button>
        <Link
          href={`/video/${v.id}`}
          onClick={(event) => {
            event.preventDefault();
            open();
          }}
          className="flex min-w-0 flex-1 items-center gap-2 text-left sm:gap-4"
        >
          <div className="w-24 shrink-0 sm:w-36 md:w-44"><VideoPreview v={v} /></div>
          <span className="min-w-0 flex-1">
            <span className={`block truncate text-sm font-bold sm:text-base ${currentId === v.id ? "text-accent" : "text-white"}`}>{v.title}</span>
            <span className="mt-1 block truncate text-xs text-white/60 sm:text-sm">{v.artist}</span>
          </span>
        </Link>
        {queued && <span className="hidden shrink-0 text-xs text-accent sm:block">In queue</span>}
        <span className="hidden w-12 shrink-0 text-right text-xs text-white/50 sm:block">{fmt(v.duration)}</span>
        <button
          type="button"
          aria-label={`More options for ${v.title}`}
          title="More options"
          onClick={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            showMenu(bounds.right - 240, bounds.bottom);
          }}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-white/55 transition hover:bg-white/10 hover:text-white sm:h-9 sm:w-9 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
        >
          <MoreHorizontal size={19} />
        </button>
        {menu && (
          <>
            <div className="fixed inset-0 z-[110]" onClick={() => setMenu(null)} onContextMenu={(event) => { event.preventDefault(); setMenu(null); }} />
            <div ref={menuRef} role="menu" className="fixed z-[111] max-h-[calc(100dvh-16px)] w-[min(248px,calc(100vw-16px))] overflow-y-auto scroll rounded-xl border border-white/10 bg-[#242424] p-1.5 shadow-2xl shadow-black/50" style={menuPosition}>
              <button role="menuitem" className={menuItem} onClick={run(open)}><Play size={17} />Play video</button>
              <button role="menuitem" className={menuItem} onClick={run(() => useVideo.getState().playNext(v.id))}><ListPlus size={17} />Play next</button>
              <button role="menuitem" className={menuItem} onClick={run(() => useVideo.getState().addToQueue(v.id))}><ListPlus size={17} />Add to video queue</button>
              {queued && <button role="menuitem" className={menuItem + " text-red-300"} onClick={run(() => useVideo.getState().removeFromQueue(v.id))}><Trash2 size={17} />Remove from queue</button>}
              <button role="menuitem" className={menuItem} onClick={run(() => toggleSave(`vid-${v.id}`))}><Bookmark size={17} fill={isSaved ? "currentColor" : "none"} />{isSaved ? "Remove from Your Library" : "Save to Your Library"}</button>
              <button role="menuitem" className={menuItem} onClick={run(() => router.push(`/artist/${artistRouteId}`))}><UserRound size={17} />Go to artist</button>
              <button role="menuitem" className={menuItem} onClick={run(() => ui.share(`${location.origin}/video/${v.id}`))}><Share2 size={17} />Share video</button>
            </div>
          </>
        )}
      </div>
    );
  }
