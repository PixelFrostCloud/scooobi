"use client";
import { useCallback, useEffect, useState } from "react";
import { ApiError, AdminLibraryItem, getAdminListenerLibrary } from "@/lib/api";
import { Chip, PageTitle } from "@/components/studio/ui";

export default function AdminListenerLibrary() {
  const [items, setItems] = useState<AdminLibraryItem[]>([]);
  const [counts, setCounts] = useState({ playlists: 0, albums: 0, artists: 0, likedSongs: 0, recentPlays: 0, recentSearches: 0, videoPlays: 0 });
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try {
      const snapshot = await getAdminListenerLibrary();
      setItems(snapshot.items);
      setCounts(snapshot.counts);
      setError("");
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "Could not load listener library records.");
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => { void refresh(); }, 30000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const visible = items.filter(item => filter === "all" || item.kind === filter);
  const cards = [
    ["Playlists & folders", counts.playlists],
    ["Saved albums", counts.albums],
    ["Followed artists", counts.artists],
    ["Liked songs", counts.likedSongs],
    ["Recently played", counts.recentPlays],
    ["Recent searches", counts.recentSearches],
    ["Video plays", counts.videoPlays],
  ] as const;
  return <div>
    <PageTitle title="Listener library" sub="Monitor account-owned library items, listening history, searches, and video activity." />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 mb-6">
      {cards.map(([label, count]) => <div key={label} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
        <p className="text-sm text-muted">{label}</p><p className="mt-2 text-2xl font-bold">{count.toLocaleString()}</p>
      </div>)}
    </div>
    <div className="flex flex-wrap gap-2 mb-4">
      {["all", "Playlist", "Folder", "Album", "Artist", "Liked song", "Recently played", "Search query", "Song search", "Artist search", "Video play"].map(kind =>
        <button key={kind} onClick={() => setFilter(kind)} className={`rounded-full px-4 h-9 text-sm font-bold ${filter === kind ? "bg-white text-black" : "bg-white/10 hover:bg-white/15"}`}>
          {kind === "all" ? "All activity" : kind}
        </button>)}
    </div>
    {error && <p role="alert" className="mb-4 text-sm text-red-300">{error}</p>}
    <div className="overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full text-sm">
        <thead className="bg-white/[0.04] text-left text-muted"><tr>
          {["Library item", "Type", "Artist / creator", "Account", "Added"].map(label => <th key={label} className="px-4 py-3 font-medium">{label}</th>)}
        </tr></thead>
        <tbody>{visible.map(item => <tr key={item.id} className="border-t border-white/10">
          <td className="px-4 py-3 font-semibold">{item.item}</td>
          <td className="px-4 py-3"><Chip tone="gray">{item.kind}</Chip></td>
          <td className="px-4 py-3 text-muted">{item.creator || "—"}</td>
          <td className="px-4 py-3">{item.ownerName}<span className="block text-xs text-muted">{item.ownerEmail}</span></td>
          <td className="px-4 py-3 text-muted">{new Date(item.createdAt).toLocaleString()}</td>
        </tr>)}</tbody>
      </table>
      {visible.length === 0 && !error && <p className="p-8 text-center text-sm text-muted">No library records match this filter.</p>}
    </div>
  </div>;
}
