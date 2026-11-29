"use client";

import Link from "next/link";
import { artists, genres, slug, tracks } from "@/lib/data";

export default function BrowseAll({ compact = false }: { compact?: boolean }) {
  const coverForGenre=(genreName:string,position:number)=>{
    const needle=genreName.toLowerCase();
    const match=tracks.filter(track=>(track.genre??"").toLowerCase()===needle).sort((a,b)=>(b.plays??b.listeners??0)-(a.plays??a.listeners??0))[position];
    const artist=match?artists.find(item=>item.name===match.artist):undefined;
    return match?.cover||artist?.image||undefined;
  };
  return (
    <div className={compact ? "space-y-7" : "px-4 py-6 md:px-8 md:py-8"}>
      <section aria-labelledby="browse-genres">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 id="browse-genres" className="mt-1 text-xl font-extrabold">Browse genres</h2>
          </div>
          <span className="text-xs text-muted">{genres.length} genres</span>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {genres.map(([name, color]) => {
            return (
              <Link
                key={name}
                href={`/genre/${slug(name)}`}
                className="group relative isolate h-36 overflow-hidden rounded-md p-4 text-left transition-transform duration-200 hover:-translate-y-0.5 md:h-44"
                style={{ backgroundColor: color }}
              >
                <span className="relative z-10 block pr-12 text-xl font-extrabold leading-tight md:text-2xl">{name}</span>
                {coverForGenre(name,0)&&<img
                  src={coverForGenre(name,0)}
                  alt=""
                  loading="lazy"
                  className="absolute -bottom-7 -right-7 h-[112px] w-[112px] rotate-[25deg] rounded-md object-cover shadow-[0_10px_24px_rgba(0,0,0,.28)] md:h-[128px] md:w-[128px]"
                />}
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
