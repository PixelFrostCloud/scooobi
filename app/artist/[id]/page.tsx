"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Check, Disc3, ExternalLink, MoreHorizontal, Pause, Play, Shuffle } from "lucide-react";
import { ApiError, getListenerArtistProfile, getMediaUrl } from "@/lib/api";
import { artists, type Artist, type ArtistInfo, type Track } from "@/lib/data";
import { getArtistReleases, getArtistTracks } from "@/lib/artistDiscography";
import { syncListenerCatalog } from "@/lib/catalog";
import { useCatalog } from "@/store/catalog";
import { useLibrary } from "@/store/library";
import { usePlayer } from "@/store/player";
import { useMounted } from "@/hooks/useMounted";
import ImagePlaceholder from "@/components/ImagePlaceholder";
import PlayAllButton from "@/components/PlayAllButton";
import CoverCard from "@/components/CoverCard";
import ArtistMenu from "@/components/ArtistMenu";
import TrackMenu from "@/components/TrackMenu";

const formatDuration = (seconds: number) => (
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
);
const formatCount = (count: number) => new Intl.NumberFormat().format(count);
const formatCompactCount = (count: number) => new Intl.NumberFormat(undefined, {
  notation: "compact",
  maximumFractionDigits: 1,
}).format(count);
const safeExternalHref = (value: string) => /^https?:\/\//i.test(value) ? value : `https://${value}`;
type VerifiedArtistRoute = { routeId: string; artist: Artist; profile: ArtistInfo };

function PopularRow({ track, index }: { track: Track; index: number }) {
  const { current, playing, play, toggle } = usePlayer();
  const isCurrent = current === track.id;
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const openMenu = (x: number, y: number) => setMenu({ x, y });

  return (
    <div
      className="group grid grid-cols-[32px_minmax(0,1fr)_auto_auto] items-center gap-3 rounded-md px-3 py-2 hover:bg-white/10 md:grid-cols-[32px_minmax(0,4fr)_2fr_1fr_auto]"
      onDoubleClick={() => play(track.id)}
      onContextMenu={event => {
        event.preventDefault();
        openMenu(event.clientX, event.clientY);
      }}
    >
      <button
        type="button"
        aria-label={isCurrent && playing ? `Pause ${track.title}` : `Play ${track.title}`}
        title={isCurrent && playing ? "Pause" : "Play"}
        onClick={() => isCurrent && playing ? toggle() : play(track.id)}
        className="grid h-8 w-8 place-items-center text-muted hover:text-white"
      >
        <span className={`group-hover:hidden ${isCurrent ? "text-accent" : ""}`}>{index + 1}</span>
        <span className="hidden group-hover:inline">
          {isCurrent && playing ? <Pause size={16} fill="currentColor"/> : <Play size={16} fill="currentColor"/>}
        </span>
      </button>
      <div className="flex min-w-0 items-center gap-3">
        <ImagePlaceholder src={track.cover} color={track.color} className="w-10"/>
        <div className="min-w-0">
          <Link href={`/track/${track.id}`} className={`block truncate hover:underline ${isCurrent ? "text-accent" : ""}`}>
            {track.title}
          </Link>
          <p className="truncate text-sm text-muted">{track.artist}</p>
        </div>
      </div>
      <p className="hidden text-right text-sm text-muted md:block">{formatCount(track.plays ?? 0)}</p>
      <p className="whitespace-nowrap text-right text-sm text-muted">{formatDuration(track.duration)}</p>
      <button
        type="button"
        aria-label={`More options for ${track.title}`}
        title="More options"
        onClick={event => {
          const rect = event.currentTarget.getBoundingClientRect();
          openMenu(rect.right, rect.bottom);
        }}
        className="grid h-9 w-9 place-items-center rounded-full text-muted opacity-100 hover:bg-white/10 hover:text-white md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
      >
        <MoreHorizontal size={20}/>
      </button>
      {menu && <TrackMenu t={track} x={menu.x} y={menu.y} onClose={() => setMenu(null)}/>}
    </div>
  );
}

export default function ArtistPage() {
  const { id } = useParams<{ id: string }>();
  const catalogVersion = useCatalog(state => state.ver);
  const library = useLibrary();
  const player = usePlayer();
  const mounted = useMounted();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [verifiedArtist, setVerifiedArtist] = useState<VerifiedArtistRoute | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setVerifiedArtist(null);
    void syncListenerCatalog()
      .then(async () => {
        if (!active) return;
        const catalogArtist = artists.find(item => item.id === id);
        if (catalogArtist && getArtistTracks(catalogArtist).length > 0) return;
        try {
          const result = await getListenerArtistProfile(id);
          if (!active) return;
          const existingArtist = artists.find(item => item.creatorId === result.artist.id);
          setVerifiedArtist({
            routeId: id,
            artist: {
              id,
              creatorId: result.artist.id,
              name: result.artist.name,
              color: existingArtist?.color ?? "#5b4b8a",
              image: result.profile.avatarId ? getMediaUrl(result.profile.avatarId) : undefined,
            },
            profile: {
              id: result.profile.id,
              bio: result.profile.bio,
              avatar: result.profile.avatarId ? getMediaUrl(result.profile.avatarId) : undefined,
              banner: result.profile.bannerId ? getMediaUrl(result.profile.bannerId) : undefined,
              verified: result.profile.verified,
              monthlyListeners: result.profile.monthlyListeners,
              followers: result.profile.followers,
              isFollowing: result.profile.isFollowing,
              links: result.profile.links,
            },
          });
        } catch (cause) {
          if (!(cause instanceof ApiError && cause.status === 404)) throw cause;
        }
      })
      .catch(cause => {
        if (active) setError(cause instanceof Error ? cause.message : "The artist catalog could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [id, retry]);

  const fallbackArtist = verifiedArtist?.routeId === id ? verifiedArtist : null;
  const artist = useMemo(
    () => fallbackArtist?.artist ?? artists.find(item => item.id === id),
    [id, catalogVersion, fallbackArtist],
  );
  const artistTracks = useMemo(() => artist ? getArtistTracks(artist) : [], [artist, catalogVersion]);
  const releases = useMemo(() => artist ? getArtistReleases(artist, artistTracks) : [], [artist, artistTracks]);
  const profile = artistTracks.find(track => track.artistInfo)?.artistInfo ?? fallbackArtist?.profile;
  const popularTracks = useMemo(
    () => [...artistTracks].sort((a, b) => (b.plays ?? 0) - (a.plays ?? 0)),
    [artistTracks],
  );
  const following = mounted && !!artist && library.followed.includes(artist.id);

  const shuffle = () => {
    const ids = popularTracks.map(track => track.id);
    if (!ids.length) return;
    const shouldShuffle = !player.shuffle;
    if (shouldShuffle) {
      for (let index = ids.length - 1; index > 0; index -= 1) {
        const other = Math.floor(Math.random() * (index + 1));
        [ids[index], ids[other]] = [ids[other], ids[index]];
      }
    }
    player.set({ shuffle: shouldShuffle });
    player.startPlaylist(ids);
  };

  if (loading) {
    return <p className="p-10 text-center text-sm text-muted" role="status">Loading artist catalog…</p>;
  }
  if (error) {
    return (
      <div className="mx-auto max-w-xl p-10 text-center" role="alert">
        <h1 className="text-2xl font-bold">Artist catalog unavailable</h1>
        <p className="mt-2 text-sm text-muted">{error}</p>
        <button type="button" onClick={() => setRetry(value => value + 1)} className="mt-5 rounded-full bg-white px-5 py-2 text-sm font-bold text-black">
          Try again
        </button>
      </div>
    );
  }
  if (!artist || (!artistTracks.length && !profile)) {
    return (
      <div className="mx-auto max-w-xl p-10 text-center">
        <h1 className="text-2xl font-bold">Artist not available</h1>
        <p className="mt-2 text-sm text-muted">This artist has no currently published releases in the catalog.</p>
        <Link href="/artists" className="mt-5 inline-flex rounded-full bg-white px-5 py-2 text-sm font-bold text-black">
          Browse artists
        </Link>
      </div>
    );
  }

  const latestRelease = releases[0];
  const artistImage = profile?.avatar ?? artist.image ?? artistTracks[0]?.cover;
  const profileLinks = Object.entries(profile?.links ?? {}).filter(([, url]) => url.trim());

  return (
    <div className="min-h-full bg-panel">
      <header className="relative isolate flex min-h-[300px] items-end overflow-hidden px-6 pb-7 pt-14 md:min-h-[360px] md:px-10">
        {profile?.banner && (
          <img src={profile.banner} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover"/>
        )}
        <div className={`absolute inset-0 -z-10 ${profile?.banner ? "bg-[#121212]/70" : "bg-[#121212]"}`}/>
        <div className="flex w-full flex-col items-start gap-5 md:flex-row md:items-end md:gap-7">
          <ImagePlaceholder
            src={artistImage}
            color={artist.color}
            className="w-36 shadow-2xl md:w-56"
            rounded="rounded-full"
          />
          <div className="min-w-0 pb-1">
            {profile?.verified && (
              <p className="mb-3 flex items-center gap-2 text-sm font-bold">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-[#9ee493] text-black">
                  <Check size={13} strokeWidth={3.5}/>
                </span>
                Verified artist
              </p>
            )}
            <h1 className="break-words text-5xl font-extrabold leading-none tracking-tight md:text-7xl">{artist.name}</h1>
            {profile && (
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <span>{formatCompactCount(profile.monthlyListeners)} monthly listeners</span>
                <span className="text-white/70">{formatCount(profile.followers)} followers</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="bg-black/35">
        <div className="relative flex flex-wrap items-center gap-4 px-6 py-6 md:gap-6">
          <PlayAllButton
            firstId={popularTracks[0]?.id}
            trackIds={popularTracks.map(track => track.id)}
          />
          {latestRelease ? (
            <Link
              href={latestRelease.href}
              aria-label={`Open latest release: ${latestRelease.name}`}
              title={`Latest release: ${latestRelease.name}`}
              className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-md bg-white/10"
            >
              {latestRelease.image
                ? <img src={latestRelease.image} alt="" className="h-full w-full object-cover"/>
                : <Disc3 size={25} className="text-white/70"/>}
            </Link>
          ) : (
            <Link href={`/artist/${artist.id}/discography`} aria-label="Open discography" title="Discography" className="grid h-14 w-14 place-items-center rounded-md bg-white/10">
              <Disc3 size={25}/>
            </Link>
          )}
          <button
            type="button"
            aria-label="Shuffle artist releases"
            aria-pressed={player.shuffle}
            title="Shuffle artist releases"
            disabled={!popularTracks.length}
            onClick={shuffle}
            className={`rounded-full p-2 transition hover:bg-white/10 disabled:opacity-40 ${player.shuffle ? "text-accent" : "text-muted hover:text-white"}`}
          >
            <Shuffle size={27} strokeWidth={1.7}/>
          </button>
          <button
            type="button"
            aria-pressed={following}
            onClick={() => library.toggleFollow(artist.id)}
            className="rounded-full border border-white/40 px-4 py-2 text-sm font-bold transition hover:border-white hover:bg-white/10"
          >
            {following ? "Following" : "Follow"}
          </button>
          <button
            type="button"
            aria-label={`More options for ${artist.name}`}
            title="More options"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(value => !value)}
            className="rounded-full p-2 text-muted hover:bg-white/10 hover:text-white"
          >
            <MoreHorizontal size={28}/>
          </button>
          {menuOpen && <ArtistMenu a={artist} onClose={() => setMenuOpen(false)}/>}
        </div>

        <section className="px-3 pb-6" aria-labelledby="popular-heading">
          <h2 id="popular-heading" className="mb-3 px-3 text-2xl font-bold">Popular</h2>
          <div className="hidden grid-cols-[32px_minmax(0,4fr)_2fr_1fr_auto] gap-3 border-b border-white/10 px-3 pb-2 text-xs uppercase tracking-wider text-muted md:grid">
            <span>#</span><span>Title</span><span className="text-right">Streams</span><span className="text-right">Duration</span><span/>
          </div>
          {popularTracks.map((track, index) => (
            <PopularRow key={track.id} track={track} index={index}/>
          ))}
        </section>
      </div>

      {releases.length > 0 && (
        <section className="mt-8 px-6" aria-labelledby="discography-preview-heading">
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 id="discography-preview-heading" className="text-2xl font-bold">Discography</h2>
              <p className="mt-1 text-sm text-muted">{releases.length} releases · {artistTracks.length} tracks</p>
            </div>
            <Link href={`/artist/${artist.id}/discography`} className="shrink-0 text-sm font-bold text-muted hover:text-white hover:underline">
              Show all
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-6">
            {releases.slice(0, 6).map(release => (
              <CoverCard
                key={release.id}
                href={release.href}
                title={release.name}
                sub={`${release.kind} · ${release.releaseDate ? release.releaseDate.slice(0, 4) : `${release.tracks.length} tracks`}`}
                color={release.color}
                src={release.image}
                playId={release.tracks[0]?.id}
              />
            ))}
          </div>
        </section>
      )}

      {(profile?.verified || profile?.bio || profileLinks.length > 0) && (
        <section className="px-6 pb-10 pt-8" aria-labelledby="artist-about-heading">
          <h2 id="artist-about-heading" className="mb-3 text-2xl font-bold">About</h2>
          <div className="max-w-3xl rounded-xl bg-card p-5 md:p-6">
            {profile?.verified && (
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#9ee493]/15 px-3 py-1 text-xs font-bold text-[#9ee493]">
                <Check size={14} strokeWidth={3} aria-hidden="true"/>
                Verified artist
              </span>
            )}
            {profile?.bio && <p className="whitespace-pre-line text-sm leading-6 text-white/75">{profile.bio}</p>}
            {profileLinks.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {profileLinks.map(([label, url]) => (
                  <a
                    key={label}
                    href={safeExternalHref(url)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-2 text-sm hover:border-white/50"
                  >
                    {label === "x" ? "X" : label[0].toUpperCase() + label.slice(1)}
                    <ExternalLink size={14}/>
                  </a>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
