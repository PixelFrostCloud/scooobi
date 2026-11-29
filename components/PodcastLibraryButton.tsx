"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/auth";
import { useLibrary } from "@/store/library";
import { useUI } from "@/store/ui";
import { setListenerPodcastEpisodeSaved, setListenerPodcastFollow } from "@/lib/api";

type Props = {
  showId: string;
  episodeId?: string;
  initialActive: boolean;
  activeLabel: string;
  inactiveLabel: string;
};

export default function PodcastLibraryButton({ showId, episodeId, initialActive, activeLabel, inactiveLabel }: Props) {
  const router = useRouter();
  const user = useAuth(state => state.user);
  const notify = useUI(state => state.notify);
  const setPodcastFollow = useLibrary(state => state.setPodcastFollow);
  const setPodcastEpisodeSaved = useLibrary(state => state.setPodcastEpisodeSaved);
  const [active, setActive] = useState(initialActive);
  const [saving, setSaving] = useState(false);

  useEffect(() => setActive(initialActive), [showId, episodeId, initialActive]);

  const toggle = async () => {
    if (saving) return;
    if (!user) {
      const next = window.location.pathname + window.location.search;
      router.push(`/login?next=${encodeURIComponent(next)}`);
      return;
    }

    setSaving(true);
    try {
      if (episodeId) {
        const result = await setListenerPodcastEpisodeSaved(episodeId, !active);
        setActive(result.saved);
        setPodcastEpisodeSaved(episodeId, result.saved);
      } else {
        const result = await setListenerPodcastFollow(showId, !active);
        setActive(result.following);
        setPodcastFollow(showId, result.following);
      }
    } catch (error) {
      notify(error instanceof Error ? error.message : "Your podcast library could not be updated.");
    } finally {
      setSaving(false);
    }
  };

  return <button type="button" aria-pressed={active} disabled={saving} onClick={() => void toggle()} className="border border-white/40 hover:border-white rounded-full px-4 py-1.5 text-sm font-bold disabled:opacity-60">
    {saving ? "Saving…" : active ? activeLabel : inactiveLabel}
  </button>;
}
