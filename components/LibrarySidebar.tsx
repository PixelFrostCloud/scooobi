"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Plus, X, Maximize2, Minimize2, Search, List, Heart, Library, Folder, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Check, LayoutGrid, AlignJustify } from "lucide-react";
import { tracks } from "@/lib/data";
import { getMediaUrl } from "@/lib/api";
import { useCatalog } from "@/store/catalog";
import { usePlayer } from "@/store/player";
import { Playlist, useLibrary } from "@/store/library";
import { useAuth } from "@/store/auth";
import { useUI } from "@/store/ui";
import { useSettings } from "@/store/settings";
import { useMounted } from "@/hooks/useMounted";
import { useCreateItem } from "@/hooks/useCreateItem";
import ImagePlaceholder from "./ImagePlaceholder";
import CreatePlaylistMenu from "./CreatePlaylistMenu";
import LibraryItemMenu, { CtxItem } from "./LibraryItemMenu";
import RenameModal from "./RenameModal";
import ConfirmModal from "./ConfirmModal";
import { usePlan } from "@/store/plan";
import { canWatchVideos } from "@/lib/entitlements";

const SORTS = ["Recents", "Recently Added", "Alphabetical", "Creator"] as const;
type Sort = typeof SORTS[number];
type View = "Compact" | "List" | "Grid";
const VIEWS: [View, typeof List][] = [["Compact", AlignJustify], ["List", List], ["Grid", LayoutGrid]];
type It = { id: string; name: string; kind: string; sub: string; color: string; added: number; image?: string; target?: string };
const FILTERS = ["All", "Playlists", "Albums", "Artists", "Recent", "Searches", "Videos", "For You"];

function FilterChips({ filter, setFilter, filters }: { filter: string | null; setFilter: (filter: string | null) => void; filters:string[] }) {
  const viewport = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const update = () => {
      setCanScrollLeft(element.scrollLeft > 0);
      setCanScrollRight(element.scrollLeft + element.clientWidth < element.scrollWidth - 1);
    };
    update();
    element.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => {
      element.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);

  const scroll = (direction: -1 | 1) => viewport.current?.scrollBy({ left: direction * 128, behavior: "smooth" });

  return <div className="group/filter-nav relative min-w-0 flex-1">
    {canScrollLeft && <button type="button" aria-label="Scroll filters left" title="Scroll left" onClick={() => scroll(-1)}
      className="absolute left-0 top-1/2 z-10 -translate-y-1/2 rounded-full bg-[#292929] p-1 text-white opacity-0 shadow-md transition-opacity group-hover/filter-nav:opacity-100 group-focus-within/filter-nav:opacity-100">
      <ChevronLeft size={16} />
    </button>}
    <div ref={viewport} className="flex gap-2 overflow-x-auto no-sb scroll-smooth">
      {filters.map(label => <button key={label} onClick={() => setFilter(label === "All" || filter === label ? null : label)}
        className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap ${filter === label || (label === "All" && !filter) ? "bg-white text-black" : "bg-white/10 hover:bg-white/20"}`}>{label}</button>)}
    </div>
    {canScrollRight && <button type="button" aria-label="Scroll filters right" title="Scroll right" onClick={() => scroll(1)}
      className="absolute right-0 top-1/2 z-10 -translate-y-1/2 rounded-full bg-[#292929] p-1 text-white opacity-0 shadow-md transition-opacity group-hover/filter-nav:opacity-100 group-focus-within/filter-nav:opacity-100">
      <ChevronRight size={16} />
    </button>}
  </div>;
}

const href = (item: It) => item.id === "liked" ? "/liked-songs"
  : item.kind === "Playlist" || item.kind === "Folder" ? "/playlist/" + item.id
  : item.kind === "Artist" ? "/artist/" + item.id
  : item.kind === "Album" ? "/album/" + item.id
  : item.kind === "Song" ? "/track/" + item.id
  : item.kind === "Video" ? "/video/" + item.id
  : item.kind === "Search" ? "/search?q=" + encodeURIComponent(item.target ?? item.name) : "/";

export default function LibrarySidebar() {
  const { libCollapsed, libExpanded, libWidth, set } = usePlayer();
  const liked = usePlayer(state => state.liked);
  const localRecent = usePlayer(state => state.recent);
  const router = useRouter();
  const path = usePathname();
  const lib = useLibrary();
  const { user } = useAuth();
  const notify = useUI(state => state.notify);
  const mounted = useMounted();
  const create = useCreateItem();
  const plan=usePlan(state=>state.plan);const expiresAt=usePlan(state=>state.expiresAt);const entitlements=usePlan(state=>state.entitlements);const videoAccess=canWatchVideos(entitlements,plan,expiresAt);
  const filters=videoAccess?FILTERS:FILTERS.filter(label=>label!== "Videos");
  useCatalog(state => state.ver);
  const [filter, setFilter] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("Recents");
  const [view, setView] = useState<View>("List");
  const [sortOpen, setSortOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openFolders, setOpenFolders] = useState<string[]>([]);
  const [context, setContext] = useState<{ x: number; y: number; it: CtxItem } | null>(null);
  const [renaming, setRenaming] = useState<Playlist | null>(null);
  const [deleting, setDeleting] = useState<Playlist | null>(null);

  useEffect(() => setView(libExpanded ? "Grid" : "List"), [libExpanded]);
  useEffect(() => {
    if (!user) return;
    let active = true;
    let warned = false;
    const timer = window.setInterval(() => {
      void useLibrary.getState().refreshRemote().then(library => {
        if (active && library && !useSettings.getState().privateSession) usePlayer.getState().set({ liked: library.likedTrackIds });
      }).catch(error => {
          if (!active || warned) return;
          warned = true;
          notify(error instanceof Error ? error.message : "Could not refresh Your Library.");
        });
    }, 30000);
    return () => { active = false; window.clearInterval(timer); };
  }, [notify, user]);

  const owner = mounted && user ? user : "You";
  const folders = lib.playlists.filter(playlist => playlist.kind === "Folder");
  const inFolders = new Set(folders.flatMap(folder => folder.tracks));
  const mine: It[] = mounted ? lib.playlists.filter(playlist => !inFolders.has(playlist.id)).map(playlist => ({
    id: playlist.id,
    name: playlist.name,
    kind: playlist.kind === "Folder" ? "Folder" : "Playlist",
    sub: playlist.kind === "Folder" ? `${playlist.tracks.length} playlists` : `Playlist • ${owner}`,
    color: playlist.color,
    image: playlist.image,
    added: Date.parse(playlist.updatedAt ?? "") || 0,
  })) : [];
  const savedAlbums: It[] = lib.libraryAlbums.map(album => ({
    id: album.id, name: album.name, kind: "Album", sub: `Album • ${album.artist}`,
    color: album.color, image: album.image, added: album.added ?? 0,
  }));
  const followedArtists: It[] = lib.libraryArtists.map(artist => ({
    id: artist.id, name: artist.name, kind: "Artist", sub: "Artist",
    color: artist.color, image: artist.image, added: artist.added ?? 0,
  }));
  const firstLiked = tracks.find(track => liked.includes(track.id) && track.cover);
  const base: It[] = [
    { id: "liked", name: "Liked Songs", kind: "Playlist", sub: `${liked.length} songs`, color: "#5146a5", image: firstLiked?.cover, added: 0 },
    ...savedAlbums,
    ...followedArtists,
  ];
  const recentPlays: It[] = lib.recentlyPlayed.map(item => ({
    id: item.id, name: item.title, kind: "Song", sub: `Recently played • ${item.artist}`,
    color: tracks.find(track => track.id === item.id)?.color ?? "#333",
    image: item.imageId ? getMediaUrl(item.imageId) : tracks.find(track => track.id === item.id)?.cover,
    added: Date.parse(item.createdAt) || 0,
  }));
  const recentVideos: It[] = videoAccess?lib.recentVideos.map(item => ({
    id: item.videoId, name: item.title, kind: "Video", sub: `Video • ${item.artist}`,
    color: tracks.find(track => track.id === item.id)?.color ?? "#333",
    image: item.imageId ? getMediaUrl(item.imageId) : tracks.find(track => track.id === item.id)?.cover,
    added: Date.parse(item.createdAt) || 0,
  })):[];
  const recentSearches: It[] = lib.recentSearches.map((item, index) => ({
    id: item.kind === "query" ? `search:${Date.parse(item.createdAt)}:${index}` : item.id,
    name: item.name, kind: item.kind === "artist" ? "Artist" : item.kind === "song" ? "Song" : "Search",
    sub: item.kind === "artist" ? "Searched artist" : item.kind === "song" ? `Searched song • ${item.artist}` : "Recent search",
    color: tracks.find(track => track.id === item.id)?.color ?? "#333",
    image: item.imageId ? getMediaUrl(item.imageId) : tracks.find(track => track.id === item.id)?.cover,
    added: Date.parse(item.createdAt) || 0,
    target: item.kind === "query" ? item.name : undefined,
  }));
  const recommendations: It[] = [
    ...lib.recommendations.songs.map(item => ({
      id: item.id, name: item.title, kind: "Song", sub: `Recommended song • ${item.artist}`,
      color: tracks.find(track => track.id === item.id)?.color ?? "#333",
      image: item.imageId ? getMediaUrl(item.imageId) : tracks.find(track => track.id === item.id)?.cover,
      added: 0,
    })),
    ...lib.recommendations.artists.map(item => ({
      id: item.routeId, name: item.name, kind: "Artist", sub: "Recommended artist",
      color: "#333", image: item.imageId ? getMediaUrl(item.imageId) : undefined, added: 0,
    })),
  ];
  const remoteRecentIds = new Set(recentPlays.map(item => item.id));
  const localRecentPlays: It[] = localRecent.flatMap((id, index) => {
    const track = tracks.find(candidate => candidate.id === id);
    if (!track || remoteRecentIds.has(id)) return [];
    return [{
      id,
      name: track.title,
      kind: "Song",
      sub: `Recently played • ${track.artist}`,
      color: track.color,
      image: track.cover,
      added: Number.MAX_SAFE_INTEGER - index,
    }];
  });
  const remoteSearchQueries = new Set(recentSearches
    .filter(item => item.kind === "query")
    .map(item => item.name.trim().toLocaleLowerCase()));
  const localSearches: It[] = lib.history.flatMap((name, index) => {
    const query = name.trim();
    if (!query || remoteSearchQueries.has(query.toLocaleLowerCase())) return [];
    return [{
      id: `local-search:${index}:${query.toLocaleLowerCase()}`,
      name: query,
      kind: "Search",
      sub: "Recent search",
      color: "#333",
      added: Number.MAX_SAFE_INTEGER - index,
      target: query,
    }];
  });
  const allItemKeys = new Set<string>();
  const allItems = [...mine, ...base, ...recentPlays, ...recentVideos, ...recentSearches,
    ...localRecentPlays, ...localSearches, ...recommendations].filter(item => {
    const identity = item.kind === "Search"
      ? `${item.kind}:${(item.target ?? item.name).trim().toLocaleLowerCase()}`
      : `${item.kind}:${item.id}`;
    if (allItemKeys.has(identity)) return false;
    allItemKeys.add(identity);
    return true;
  });
  const ownerOf = (item: It) => item.kind === "Artist" ? item.name : item.sub.split("• ").pop() ?? "";
  const compare = (a: It, b: It) => sort === "Alphabetical" ? a.name.localeCompare(b.name)
    : sort === "Creator" ? ownerOf(a).localeCompare(ownerOf(b)) || a.name.localeCompare(b.name)
    : b.added - a.added;
  const sourceItems = filter === "Recent" ? [...recentPlays, ...recentVideos]
    : filter === "Searches" ? recentSearches
    : filter === "Videos" ? recentVideos
    : filter === "For You" ? recommendations
    : filter ? [...mine, ...base] : allItems;
  const items = sourceItems.filter(item => {
    const matchesFilter = !filter || ["Recent", "Searches", "Videos", "For You"].includes(filter)
      || (filter === "Playlists" ? item.kind === "Playlist" || item.kind === "Folder" : item.kind === filter.slice(0, -1));
    return matchesFilter && item.name.toLowerCase().includes(query.toLowerCase());
  }).sort(compare);

  const imageFor = (item: It) => {
    if (item.image) return item.image;
    if (item.id === "liked") return firstLiked?.cover;
    if (item.kind === "Album") {
      const album = lib.libraryAlbums.find(candidate => candidate.id === item.id);
      return tracks.find(track => track.albumId === album?.databaseId && track.cover)?.cover;
    }
    if (item.kind === "Artist") {
      const artist = lib.libraryArtists.find(candidate => candidate.id === item.id);
      return tracks.find(track => track.artistInfo?.id === artist?.creatorId)?.artistInfo?.avatar;
    }
    if (item.kind === "Playlist") {
      const playlist = lib.playlists.find(candidate => candidate.id === item.id);
      const firstTrack = playlist?.tracks.map(id => tracks.find(track => track.id === id)).find(Boolean);
      return firstTrack?.cover ?? firstTrack?.artistInfo?.avatar;
    }
    return undefined;
  };
  const cover = (item: It) => item.id === "liked" && !imageFor(item)
    ? <div className="w-12 h-12 shrink-0 rounded-md grid place-items-center bg-gradient-to-br from-indigo-600 to-indigo-300"><Heart size={18} fill="white" /></div>
    : item.kind === "Folder"
      ? <div className="w-12 h-12 shrink-0 rounded-md grid place-items-center bg-[#282828] text-muted"><Folder size={22} /></div>
      : <ImagePlaceholder color={item.color} src={imageFor(item)} className="w-12" rounded={item.kind === "Artist" ? "rounded-full" : "rounded-md"} />;
  const contextOf = (item: It) => (event: React.MouseEvent) => {
    event.preventDefault();
    setContext({ x: event.clientX, y: event.clientY, it: item });
  };
  const openItem = (item: It) => {
    if (item.kind === "Song") usePlayer.getState().play(item.id);
    else router.push(href(item));
  };
  const row = (item: It, child = false): React.ReactNode => {
    const isFolder = item.kind === "Folder";
    const active = path === href(item);
    const isOpen = openFolders.includes(item.id);
    const kids = isFolder
      ? (lib.playlists.find(playlist => playlist.id === item.id)?.tracks ?? [])
        .map(id => lib.playlists.find(playlist => playlist.id === id)).filter(Boolean)
      : [];
    return <div key={item.id}>
      <div role="button" tabIndex={0} onContextMenu={contextOf(item)} onClick={() => openItem(item)}
        onKeyDown={event => event.key === "Enter" && openItem(item)}
        className={`w-full flex gap-3 items-center ${view === "Compact" ? "p-1.5" : "p-2"} rounded-md text-left cursor-pointer ${active ? "bg-[#2a2a2a]" : "hover:bg-hover"} ${child ? "pl-8" : ""}`}>
        {view !== "Compact" && cover(item)}
        <span className="min-w-0 flex-1">{view === "Compact"
          ? <span className="block truncate text-sm">{item.name} <span className="text-muted">• {item.sub}</span></span>
          : <><span className="block truncate">{item.name}</span><span className="block text-sm text-muted truncate">{item.sub}</span></>}
        </span>
        {isFolder && <button aria-label={isOpen ? "Collapse folder" : "Expand folder"} title={isOpen ? "Collapse folder" : "Expand folder"}
          onClick={event => { event.stopPropagation(); setOpenFolders(current => isOpen ? current.filter(id => id !== item.id) : [...current, item.id]); }}
          className="p-2 text-muted hover:text-white">{isOpen ? <ChevronUp size={18} fill="currentColor" /> : <ChevronDown size={18} fill="currentColor" />}</button>}
      </div>
      {isFolder && isOpen && kids.map(playlist => playlist && row({
        id: playlist.id, name: playlist.name, kind: "Playlist", sub: `Playlist • ${owner}`,
        color: playlist.color, image: playlist.image, added: Date.parse(playlist.updatedAt ?? "") || 0,
      }, true))}
    </div>;
  };
  const tile = (item: It, big = false) => <button key={item.id} onClick={() => openItem(item)} onContextMenu={contextOf(item)}
    className={`text-left rounded hover:bg-hover ${big ? "p-3 rounded-lg" : "p-1"}`}>
    <div className="aspect-square [&>*]:w-full [&>*]:h-full">{cover(item)}</div>
    {big ? <><p className="font-bold truncate mt-3">{item.name}</p><p className="text-sm text-muted truncate">{item.sub}</p></>
      : <span className="block text-xs truncate mt-1">{item.name}</span>}
  </button>;
  const chips = <FilterChips filter={filter} setFilter={setFilter} filters={filters} />;
  const sortMenu = <div className="relative">
    <button onClick={() => setSortOpen(open => !open)} aria-haspopup="menu" aria-expanded={sortOpen} title="Sort and view"
      className="flex gap-2 items-center text-sm text-muted hover:text-white">{sort}{view === "Grid" ? <LayoutGrid size={16} /> : view === "Compact" ? <AlignJustify size={16} /> : <List size={16} />}</button>
    {sortOpen && <><div className="fixed inset-0 z-40" onClick={() => setSortOpen(false)} /><div role="menu" className="absolute right-0 top-8 z-50 w-[210px] bg-[#282828] rounded-md p-1 shadow-2xl text-white">
      <p className="px-3 pt-2 pb-1 text-xs text-muted">Sort by</p>
      {SORTS.map(option => <button key={option} role="menuitem" onClick={() => { setSort(option); setSortOpen(false); }}
        className={`w-full flex justify-between items-center px-3 py-2 rounded text-sm hover:bg-white/10 ${sort === option ? "text-accent" : ""}`}>{option}{sort === option && <Check size={14} />}</button>)}
      <div className="h-px bg-white/10 my-1" /><p className="px-3 pt-1 pb-1 text-xs text-muted">View as</p>
      {VIEWS.map(([option, Icon]) => <button key={option} role="menuitem" onClick={() => { setView(option); setSortOpen(false); }}
        className={`w-full flex justify-between items-center px-3 py-2 rounded text-sm hover:bg-white/10 ${view === option ? "text-accent" : ""}`}>
        <span className="flex items-center gap-2"><Icon size={14} />{option}</span>{view === option && <Check size={14} />}
      </button>)}
    </div></>}
  </div>;
  const modals = <>{context && <LibraryItemMenu it={context.it} url={href({ ...context.it, sub: "", color: "", added: 0 })}
    x={context.x} y={context.y} onClose={() => setContext(null)} onRename={setRenaming} onDelete={setDeleting} />}
    {renaming && <RenameModal p={renaming} onClose={() => setRenaming(null)} />}
    {deleting && <ConfirmModal title="Delete from Your Library?" body={`This will delete ${deleting.name} from Your Library. You can recover it from Account.`}
      confirm="Delete" onConfirm={() => lib.remove(deleting.id)} onClose={() => setDeleting(null)} />}
  </>;
  const emptyMessage = filter === "Recent" ? "Songs and videos you play will appear here."
    : filter === "Searches" ? "Artists and songs you select in search will appear here."
    : filter === "Videos" ? "Videos you watch will appear here."
    : filter === "For You" ? "Recommendations will appear as you explore Scooobi."
    : user ? "Your library is empty. Follow artists or save albums to see them here." : "Log in to sync your library across devices.";
  const empty = items.length === 0 && <p className="p-4 text-muted text-sm">{emptyMessage}</p>;

  if (libCollapsed) return <aside className="w-[72px] bg-panel rounded-lg p-2 flex flex-col items-center gap-3 shrink-0">
    <button onClick={() => set({ libCollapsed: false })} title="Expand Your Library" aria-label="Expand Your Library" className="p-3 text-muted hover:text-white"><Library /></button>
    <button aria-label="Create playlist" title="Create playlist" onClick={() => create("Playlist")} className="h-10 w-10 flex-none aspect-square rounded-full bg-white/10 grid place-items-center"><Plus size={18} /></button>
    <div className="scroll overflow-y-auto flex flex-col gap-3">{items.map(item => <button key={item.id} aria-label={item.name} title={item.name}
      onClick={() => router.push(href(item))} onContextMenu={contextOf(item)}>{cover(item)}</button>)}</div>{modals}
  </aside>;
  if (libExpanded) return <aside className="w-full flex-1 bg-panel rounded-lg flex flex-col min-h-0 min-w-0">
    <div className="flex items-center justify-between px-5 pt-4 pb-2"><h2 className="font-bold text-base">Your Library</h2>
      <div className="flex items-center gap-3 relative"><button aria-label="Create" title="Create a playlist, blend or folder" onClick={() => setCreateOpen(open => !open)}
        className="flex items-center gap-2 bg-white/10 hover:bg-white/20 rounded-full px-4 h-10 font-bold text-sm">{createOpen ? <X size={18} /> : <Plus size={18} />}Create</button>
        <button aria-label="Collapse Your Library" title="Collapse Your Library" onClick={() => set({ libExpanded: false })}
          className="w-9 h-9 rounded-full hover:bg-hover grid place-items-center text-muted hover:text-white"><Minimize2 size={16} /></button>
        {createOpen && <><div className="fixed inset-0 z-40" onClick={() => setCreateOpen(false)} /><CreatePlaylistMenu align="right" onPick={kind => { setCreateOpen(false); create(kind); }} /></>}
      </div>
    </div>
    <div className="flex items-center justify-between px-5 py-3">{chips}<div className="flex items-center gap-5">
      <label className="flex items-center gap-2 bg-white/10 rounded px-3 h-10 focus-within:ring-2 ring-white"><Search size={18} className="text-muted" />
        <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search in Your Library" aria-label="Search in Your Library" className="bg-transparent outline-none text-sm w-44 placeholder:text-muted" /></label>{sortMenu}
    </div></div>
    <div className="scroll overflow-y-auto flex-1 px-3 pb-4">{empty}{view === "Grid"
      ? <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))" }}>{items.map(item => tile(item, true))}</div>
      : items.map(item => row(item))}</div>{modals}
  </aside>;
  return <aside className="bg-panel rounded-lg flex flex-col shrink-0 min-h-0" style={{ width: libWidth }}>
    <div className="flex items-center justify-between p-4 pb-2 relative"><button onClick={() => set({ libCollapsed: true })} title="Collapse Your Library"
      className="font-bold text-white text-base hover:underline">Your Library</button>
      <div className="flex gap-2 relative"><button aria-label="Create" title="Create a playlist, blend or folder" onClick={() => setCreateOpen(open => !open)}
        className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 grid place-items-center">{createOpen ? <X size={18} /> : <Plus size={18} />}</button>
        <button aria-label="Expand Your Library" title="Expand Your Library" onClick={() => set({ libExpanded: true })}
          className="w-9 h-9 rounded-full hover:bg-hover grid place-items-center text-muted hover:text-white"><Maximize2 size={16} /></button>
        {createOpen && <><div className="fixed inset-0 z-40" onClick={() => setCreateOpen(false)} /><CreatePlaylistMenu onPick={kind => { setCreateOpen(false); create(kind); }} /></>}
      </div>
    </div>
    <div className="px-4 py-2">{chips}</div>
    <div className="flex items-center justify-between px-4 py-2 text-muted">
      {searchOpen ? <input autoFocus value={query} onChange={event => setQuery(event.target.value)} onBlur={() => !query && setSearchOpen(false)}
        placeholder="Search in Your Library" className="bg-white/10 rounded px-2 py-1 text-sm text-white outline-none" />
        : <button onClick={() => setSearchOpen(true)} aria-label="Search in Your Library" title="Search in Your Library"><Search size={16} /></button>}
      {sortMenu}
    </div>
    <div className="scroll overflow-y-auto flex-1 px-2 pb-2">{empty}{view === "Grid"
      ? <div className="grid grid-cols-3 gap-1 p-1">{items.map(item => tile(item))}</div>
      : items.map(item => row(item))}</div>{modals}
  </aside>;
}
