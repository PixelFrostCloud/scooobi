"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import { usePlayer } from "@/store/player";
import PlaylistArtwork from "./PlaylistArtwork";

type Props = {
  href: string;
  title: string;
  sub: string;
  color: string;
  src?: string;
  images?: string[];
  round?: boolean;
  playId?: string;
  playIds?: string[];
  kind?: "playlist";
};

export default function CoverCard({ href, title, sub, color, src, images, round, playId, playIds, kind }: Props) {
  const play = usePlayer((state) => state.play);
  const startPlaylist = usePlayer((state) => state.startPlaylist);
  const initials = title
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  const shape = round ? "rounded-full" : "rounded-md";
  const covers = images?.filter(Boolean).slice(0, 4) ?? [];

  return (
    <article className="group rounded-md p-2 transition-colors hover:bg-[#1f1f1f] sm:p-2.5 md:p-3">
      <div className="relative">
        <Link
          href={href}
          aria-label={`Open ${title}`}
          className={`relative block aspect-square overflow-hidden ${shape} bg-[#282828]`}
          style={{ backgroundColor: color }}
        >
          {src ? (
            <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
          ) : covers.length > 1 ? (
            <div className="grid h-full w-full grid-cols-2 grid-rows-2">
              {covers.map((image, index) => (
                <img key={`${image}-${index}`} src={image} alt="" loading="lazy" className="h-full w-full object-cover" />
              ))}
            </div>
          ) : covers.length === 1 ? (
            <img src={covers[0]} alt="" loading="lazy" className="h-full w-full object-cover" />
          ) : kind === "playlist" ? (
            <PlaylistArtwork className="h-full" />
          ) : (
            <div className={`grid h-full w-full place-items-center ${shape}`} style={{ backgroundColor: color }}>
              <span className="select-none text-5xl font-extrabold tracking-tight text-white/90">
                {initials || title.slice(0, 1).toUpperCase()}
              </span>
            </div>
          )}
        </Link>
        {(playId || playIds?.length) && (
          <button
            type="button"
            aria-label={`Play ${title}`}
            title={`Play ${title}`}
            onClick={() => playIds?.length ? startPlaylist(playIds) : play(playId)}
            className={`absolute z-10 grid h-10 w-10 translate-y-2 place-items-center rounded-full bg-accent text-black opacity-0 shadow-lg transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 hover:scale-105 sm:h-11 sm:w-11 lg:h-12 lg:w-12 ${round ? "-bottom-1 -right-1" : "bottom-2 right-2"}`}
          >
            <Play size={20} fill="currentColor" />
          </button>
        )}
      </div>
      <Link href={href} className="block pt-3">
        <p className="truncate font-bold">{title}</p>
        <p className="mt-1 truncate text-sm text-muted">{sub}</p>
      </Link>
    </article>
  );
}
