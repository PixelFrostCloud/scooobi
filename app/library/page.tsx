"use client";
import { useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, ChevronUp, Folder, Heart, LayoutGrid, List, MoreHorizontal, Plus, Search } from "lucide-react";
import { isDatabaseTrackId, tracks } from "@/lib/data";
import { getMediaUrl } from "@/lib/api";
import { useLibrary, Playlist } from "@/store/library";
import { usePlayer } from "@/store/player";
import { useCatalog } from "@/store/catalog";
import { useMounted } from "@/hooks/useMounted";
import { useCreateItem } from "@/hooks/useCreateItem";
import ImagePlaceholder from "@/components/ImagePlaceholder";
import CreatePlaylistMenu from "@/components/CreatePlaylistMenu";
import LibraryItemMenu, { CtxItem } from "@/components/LibraryItemMenu";
import RenameModal from "@/components/RenameModal";
import ConfirmModal from "@/components/ConfirmModal";

type LibraryItem = {
  id: string;
  name: string;
  kind: string;
  sub: string;
  color: string;
  added: number;
  image?: string;
  target?: string;
};

const FILTERS = ["All", "Playlists", "Albums", "Artists", "Recent", "Searches", "Videos", "For You"];
const SORTS = ["Recents", "Recently Added", "Alphabetical", "Creator"] as const;
type Sort = typeof SORTS[number];
type View = "List" | "Grid";

const itemHref = (item: LibraryItem) => item.id === "liked" ? "/liked-songs"
  : item.kind === "Playlist" || item.kind === "Folder" ? `/playlist/${item.id}`
  : item.kind === "Artist" ? `/artist/${item.id}`
  : item.kind === "Album" ? `/album/${item.id}`
  : item.kind === "Song" ? `/track/${item.id}`
  : item.kind === "Video" ? `/video/${item.id}`
  : item.kind === "Search" ? `/search?q=${encodeURIComponent(item.target ?? item.name)}`
  : "/";

export default function LibraryPage() {
  const router = useRouter();
  const lib = useLibrary();
  const liked = usePlayer(state => state.liked);
  const recent = usePlayer(state => state.recent);
  const mounted = useMounted();
  const create = useCreateItem();
  const catalogVersion = useCatalog(state => state.ver);
  void catalogVersion;

  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState<Sort>("Recents");
  const [view, setView] = useState<View>("List");
  const [query, setQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [openFolders, setOpenFolders] = useState<string[]>([]);
  const [context, setContext] = useState<{ x: number; y: number; item: CtxItem } | null>(null);
  const [renaming, setRenaming] = useState<Playlist | null>(null);
  const [deleting, setDeleting] = useState<Playlist | null>(null);

  const owner = "You";
  const realLiked = liked.filter(isDatabaseTrackId);
  const firstLiked = tracks.find(track => realLiked.includes(track.id) && track.cover);
  const folders = lib.playlists.filter(playlist => playlist.kind === "Folder");
  const nestedPlaylistIds = new Set(folders.flatMap(folder => folder.tracks));
  const playlists: LibraryItem[] = lib.playlists.filter(playlist => !nestedPlaylistIds.has(playlist.id)).map(playlist => ({
    id: playlist.id,
    name: playlist.name,
    kind: playlist.kind === "Folder" ? "Folder" : "Playlist",
    sub: playlist.kind === "Folder" ? `${playlist.tracks.length} playlists` : `Playlist • ${playlist.ownerName ?? owner}`,
    color: playlist.color,
    image: playlist.image,
    added: Date.parse(playlist.updatedAt ?? playlist.createdAt ?? "") || 0,
  }));
  const savedAlbums: LibraryItem[] = lib.libraryAlbums.map(album => ({
    id: album.id, name: album.name, kind: "Album", sub: `Album • ${album.artist}`,
    color: album.color, image: album.image, added: album.added ?? 0,
  }));
  const followedArtists: LibraryItem[] = lib.libraryArtists.map(artist => ({
    id: artist.id, name: artist.name, kind: "Artist", sub: "Artist",
    color: artist.color, image: artist.image, added: artist.added ?? 0,
  }));
  const base: LibraryItem[] = [
    { id: "liked", name: "Liked Songs", kind: "Playlist", sub: `${realLiked.length} songs`, color: "#5146a5", image: firstLiked?.cover, added: 0 },
    ...savedAlbums,
    ...followedArtists,
  ];
  const recentPlays: LibraryItem[] = lib.recentlyPlayed.map(item => ({
    id: item.id, name: item.title, kind: "Song", sub: `Recently played • ${item.artist}`,
    color: tracks.find(track => track.id === item.id)?.color ?? "#333",
    image: item.imageId ? getMediaUrl(item.imageId) : tracks.find(track => track.id === item.id)?.cover,
    added: Date.parse(item.createdAt) || 0,
  }));
  const remoteRecentIds = new Set(recentPlays.map(item => item.id));
  const localRecentPlays: LibraryItem[] = recent.flatMap((id, index) => {
    const track = tracks.find(candidate => candidate.id === id);
    if (!track || !isDatabaseTrackId(id) || remoteRecentIds.has(id)) return [];
    return [{
      id, name: track.title, kind: "Song", sub: `Recently played • ${track.artist}`,
      color: track.color, image: track.cover, added: Number.MAX_SAFE_INTEGER - index,
    }];
  });
  const recentVideos: LibraryItem[] = lib.recentVideos.map(item => ({
    id: item.videoId, name: item.title, kind: "Video", sub: `Video • ${item.artist}`,
    color: tracks.find(track => track.id === item.id)?.color ?? "#333",
    image: item.imageId ? getMediaUrl(item.imageId) : tracks.find(track => track.id === item.id)?.cover,
    added: Date.parse(item.createdAt) || 0,
  }));
  const recentSearches: LibraryItem[] = lib.recentSearches.map((item, index) => ({
    id: item.kind === "query" ? `search:${Date.parse(item.createdAt)}:${index}` : item.kind === "artist" ? item.artistRouteId : item.id,
    name: item.kind === "query" ? item.query ?? item.name : item.name, kind: item.kind === "artist" ? "Artist" : item.kind === "song" ? "Song" : "Search",
    sub: item.kind === "artist" ? "Searched artist" : item.kind === "song" ? `Searched song • ${item.artist}` : "Recent search",
    color: tracks.find(track => track.id === item.id)?.color ?? "#333",
    image: item.imageId ? getMediaUrl(item.imageId) : tracks.find(track => track.id === item.id)?.cover,
    added: Date.parse(item.createdAt) || 0,
    target: item.kind === "query" ? item.query ?? item.name : undefined,
  }));
  const recommendations: LibraryItem[] = [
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
  const remoteSearchQueries = new Set(recentSearches.filter(item => item.kind === "query").map(item => item.name.trim().toLocaleLowerCase()));
  const localSearches: LibraryItem[] = lib.history.flatMap((name, index) => {
    const search = name.trim();
    if (!search || remoteSearchQueries.has(search.toLocaleLowerCase())) return [];
    return [{
      id: `local-search:${index}:${search.toLocaleLowerCase()}`, name: search, kind: "Search",
      sub: "Recent search", color: "#333", added: Number.MAX_SAFE_INTEGER - index, target: search,
    }];
  });

  const unique = new Set<string>();
  const allItems = [...playlists, ...base, ...recentPlays, ...recentVideos, ...recentSearches, ...localRecentPlays, ...localSearches, ...recommendations].filter(item => {
    const identity = item.kind === "Search"
      ? `${item.kind}:${(item.target ?? item.name).trim().toLocaleLowerCase()}`
      : `${item.kind}:${item.id}`;
    if (unique.has(identity)) return false;
    unique.add(identity);
    return true;
  });
  const sourceItems = filter === "Recent" ? [...recentPlays, ...localRecentPlays, ...recentVideos]
    : filter === "Searches" ? [...recentSearches, ...localSearches]
    : filter === "Videos" ? recentVideos
    : filter === "For You" ? recommendations
    : filter === "All" ? allItems
    : [...playlists, ...base];
  const ownerOf = (item: LibraryItem) => item.kind === "Artist" ? item.name : item.sub.split("• ").pop() ?? "";
  const items = sourceItems.filter(item => {
    const matchesKind = filter === "All" || filter === "Recent" || filter === "Searches" || filter === "Videos" || filter === "For You"
      || (filter === "Playlists" ? item.kind === "Playlist" || item.kind === "Folder" : item.kind === filter.slice(0, -1));
    return matchesKind && item.name.toLocaleLowerCase().includes(query.toLocaleLowerCase());
  }).sort((a, b) => sort === "Alphabetical" ? a.name.localeCompare(b.name)
    : sort === "Creator" ? ownerOf(a).localeCompare(ownerOf(b)) || a.name.localeCompare(b.name)
    : b.added - a.added);

  const imageFor = (item: LibraryItem) => {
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
      return playlist?.tracks.map(id => tracks.find(track => track.id === id)).find(Boolean)?.cover;
    }
    return undefined;
  };
  const cover = (item: LibraryItem, large = false) => item.id === "liked" && !imageFor(item)
    ? <div className={`grid shrink-0 place-items-center rounded-md bg-[#5146a5] ${large ? "aspect-square w-full" : "h-14 w-14"}`}><Heart size={large ? 30 : 20} fill="white"/></div>
    : item.kind === "Folder"
      ? <div className={`grid shrink-0 place-items-center rounded-md bg-[#282828] text-white/65 ${large ? "aspect-square w-full" : "h-14 w-14"}`}><Folder size={large ? 30 : 22}/></div>
      : <ImagePlaceholder src={imageFor(item)} color={item.color} className={large ? "w-full" : "w-14"} rounded={item.kind === "Artist" ? "rounded-full" : "rounded-md"}/>;
  const contextOf = (item: LibraryItem) => (event: MouseEvent) => {
    event.preventDefault();
    setContext({ x: event.clientX, y: event.clientY, item });
  };
  const openItem = (item: LibraryItem) => {
    if (item.kind === "Song") usePlayer.getState().play(item.id);
    else router.push(itemHref(item));
  };
  const toggleFolder = (id: string) => setOpenFolders(current => current.includes(id) ? current.filter(folderId => folderId !== id) : [...current, id]);
  const renderRow = (item: LibraryItem, child = false): ReactNode => {
    const isFolder = item.kind === "Folder";
    const folderOpen = openFolders.includes(item.id);
    const children = isFolder
      ? (lib.playlists.find(playlist => playlist.id === item.id)?.tracks ?? [])
        .map(id => lib.playlists.find(playlist => playlist.id === id)).filter((playlist): playlist is Playlist => Boolean(playlist))
      : [];
    return <div key={item.id}>
      <div className={`group flex min-w-0 items-center gap-2 rounded-lg border-b border-white/5 px-2 py-2 ${child ? "ml-5 sm:ml-8" : ""} hover:bg-white/[0.04]`}>
        <button type="button" onClick={() => openItem(item)} onContextMenu={contextOf(item)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left">
          {cover(item)}
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium">{item.name}</span>
            <span className="block truncate text-sm text-muted">{item.sub}</span>
          </span>
        </button>
        {isFolder && <button type="button" aria-label={folderOpen ? `Collapse ${item.name}` : `Expand ${item.name}`} onClick={() => toggleFolder(item.id)}
          className="rounded-full p-2 text-muted hover:bg-white/10 hover:text-white">{folderOpen ? <ChevronUp size={18}/> : <ChevronDown size={18}/>}</button>}
        <button type="button" aria-label={`More options for ${item.name}`} title="More options" onClick={event => {
          const rect = event.currentTarget.getBoundingClientRect();
          setContext({ x: rect.right, y: rect.bottom, item });
        }} className="rounded-full p-2 text-muted opacity-70 hover:bg-white/10 hover:text-white sm:opacity-0 sm:group-hover:opacity-100">
          <MoreHorizontal size={18}/>
        </button>
      </div>
      {isFolder && folderOpen && children.map(playlist => renderRow({
        id: playlist.id, name: playlist.name, kind: "Playlist", sub: `Playlist • ${owner}`,
        color: playlist.color, image: playlist.image, added: Date.parse(playlist.updatedAt ?? "") || 0,
      }, true))}
    </div>;
  };
  const renderTile = (item: LibraryItem) => <article key={item.id} onContextMenu={contextOf(item)} className="group min-w-0 rounded-lg p-2 transition-colors hover:bg-white/[0.04]">
    <button type="button" onClick={() => openItem(item)} className="block w-full min-w-0 text-left">
      <div className="aspect-square">{cover(item, true)}</div>
      <span className="mt-3 block truncate font-semibold">{item.name}</span>
      <span className="mt-1 block truncate text-sm text-muted">{item.sub}</span>
    </button>
    <button type="button" aria-label={`More options for ${item.name}`} title="More options" onClick={event => {
      const rect = event.currentTarget.getBoundingClientRect();
      setContext({ x: rect.right, y: rect.bottom, item });
    }} className="mt-2 rounded-full p-2 text-muted opacity-70 hover:bg-white/10 hover:text-white sm:opacity-0 sm:group-hover:opacity-100">
      <MoreHorizontal size={18}/>
    </button>
  </article>;

  const emptyTitle = query ? "No matching items"
    : filter === "All" ? "Your library is ready"
    : filter === "Playlists" ? "No playlists or folders yet"
    : filter === "Recent" ? "Nothing played recently"
    : filter === "Searches" ? "No recent searches"
    : filter === "Videos" ? "No videos yet"
    : filter === "For You" ? "No recommendations yet"
    : filter === "Artists" ? "No followed artists yet"
    : "No saved albums yet";
  const emptyMessage = query ? "Try a different search term."
    : filter === "Recent" ? "Songs and videos you play will appear here."
    : filter === "Searches" ? "Recent searches will appear here."
    : filter === "Videos" ? "Videos you watch will appear here."
    : filter === "For You" ? "Recommendations will appear as you explore Scooobi."
    : filter === "Albums" ? "Albums you save will appear here."
    : filter === "Artists" ? "Artists you follow will appear here."
    : filter === "Playlists" ? "Create a playlist or folder to start organizing your library."
    : "Your library is ready. Save albums, follow artists, or create a playlist.";
  const menu = <>{context && <LibraryItemMenu it={context.item} url={itemHref({ ...context.item, sub: "", color: "#333", added: 0 })}
      x={context.x} y={context.y} onClose={() => setContext(null)} onRename={setRenaming} onDelete={setDeleting}/>}
    {renaming && <RenameModal p={renaming} onClose={() => setRenaming(null)}/>}
    {deleting && <ConfirmModal title="Delete from Your Library?" body={`This will delete ${deleting.name} from Your Library. You can recover it from Account.`}
      confirm="Delete" onConfirm={() => { lib.remove(deleting.id); setDeleting(null); }} onClose={() => setDeleting(null)}/>}
  </>;

  if (!mounted) return <main className="p-5 text-sm text-muted">Loading your library…</main>;
  return <main className="min-h-full p-4 sm:p-6 lg:p-8">
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Your Library</h1>
        <p className="mt-1 text-sm text-muted">{items.length} {items.length === 1 ? "item" : "items"} from your Scooobi account</p></div>
      <div className="relative">
        <button type="button" aria-label="Create" aria-expanded={createOpen} title="Create a playlist, mixed playlist, Blend, or folder"
          onClick={() => setCreateOpen(open => !open)} className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-bold text-black hover:bg-white/90">
          {createOpen ? <Check size={18}/> : <Plus size={18}/>}<span>Create</span>
        </button>
        {createOpen && <><button type="button" aria-label="Close create menu" className="fixed inset-0 z-40 cursor-default" onClick={() => setCreateOpen(false)}/>
          <CreatePlaylistMenu align="right" onPick={kind => { setCreateOpen(false); void create(kind); }}/>
        </>}
      </div>
    </header>

    <section aria-label="Library controls" className="mb-5 space-y-3">
      <div className="flex min-w-0 items-center gap-2">
        <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto no-sb py-1">
          {FILTERS.map(label => <button key={label} type="button" onClick={() => setFilter(label)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-sm ${filter === label ? "bg-white text-black" : "bg-white/10 text-white hover:bg-white/15"}`}>{label}</button>)}
        </div>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full bg-white/[0.07] px-3 focus-within:ring-2 focus-within:ring-white">
          <Search size={17} className="shrink-0 text-muted"/>
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search your library" aria-label="Search your library"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"/>
        </label>
        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <div className="flex rounded-full bg-white/[0.07] p-1">
            {(["List", "Grid"] as View[]).map(option => <button key={option} type="button" aria-label={`${option} view`} aria-pressed={view === option}
              onClick={() => setView(option)} className={`grid h-8 w-9 place-items-center rounded-full ${view === option ? "bg-white text-black" : "text-muted hover:text-white"}`}>
              {option === "List" ? <List size={17}/> : <LayoutGrid size={17}/>}
            </button>)}
          </div>
          <div className="relative">
            <button type="button" aria-haspopup="menu" aria-expanded={sortOpen} onClick={() => setSortOpen(open => !open)}
              className="rounded-full px-3 py-2 text-sm text-muted hover:bg-white/10 hover:text-white">Sort: {sort}</button>
            {sortOpen && <><button type="button" aria-label="Close sort menu" className="fixed inset-0 z-40 cursor-default" onClick={() => setSortOpen(false)}/>
              <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-48 rounded-lg bg-[#282828] p-1 shadow-xl">
                {SORTS.map(option => <button key={option} type="button" role="menuitem" onClick={() => { setSort(option); setSortOpen(false); }}
                  className="flex w-full items-center justify-between rounded px-3 py-2 text-left text-sm hover:bg-white/10">{option}{sort === option && <Check size={15}/>}</button>)}
              </div>
            </>}
          </div>
        </div>
      </div>
    </section>

    {items.length === 0
      ? <section className="rounded-lg border border-white/10 px-5 py-10 text-center sm:px-8">
        <h2 className="text-lg font-bold">{emptyTitle}</h2><p className="mt-2 text-sm text-muted">{emptyMessage}</p>
        {(filter === "All" || filter === "Playlists") && !query && <button type="button" onClick={() => setCreateOpen(true)} className="mt-5 rounded-full bg-white px-5 py-2 text-sm font-bold text-black">Create a playlist or folder</button>}
      </section>
      : <section aria-label={`${filter} in your library`}>
        {view === "Grid"
          ? <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">{items.map(renderTile)}</div>
          : <div className="divide-y divide-white/5">{items.map(item => renderRow(item))}</div>}
      </section>}
    {menu}
  </main>;
}
