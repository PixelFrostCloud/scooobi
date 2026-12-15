"use client";

import { useCallback, useEffect, useRef } from "react";
import { tracks, videos } from "@/lib/data";
import { audioRef } from "@/lib/audioRef";
import { demoFallback } from "@/lib/demoMedia";
import { meterTick } from "@/lib/meter";
import { useVideo } from "@/store/video";
import { useCatalog } from "@/store/catalog";
import { usePlayer } from "@/store/player";
import { useProgress } from "@/store/progress";
import { useSettings } from "@/store/settings";
import { useUI } from "@/store/ui";
import { useAd } from "@/store/ad";

function closeLinkedVideo(trackId: string) {
  const videoState = useVideo.getState();
  const video = videos.find((item) => item.id === videoState.id);
  if (video?.linkedTrack === trackId) videoState.close();
}

// One shared audio element powers the desktop and mobile players. Catalog
// entries are populated asynchronously from the platform catalog, so track/source changes
// must also react to catalog refreshes, not only player state changes.
export default function AudioEngine() {
  const player = usePlayer();
  const catalogVersion = useCatalog((state) => state.ver);
  const audio = useRef<HTMLAudioElement>(null);
  const loadedTrackKey = useRef("");
  const track = tracks.find((item) => item.id === player.current);
  const source = track?.src;
  const trackKey = `${player.current}:${source ?? ""}`;

  useEffect(() => {
    audioRef.el = audio.current;
    return () => {
      audioRef.el = null;
    };
  }, []);

  useEffect(() => {
    if (audio.current) audio.current.volume = player.volume;
  }, [player.volume]);

  useEffect(() => {
    const element = audio.current;
    if (!element) return;
    if (loadedTrackKey.current === trackKey) return;
    loadedTrackKey.current = trackKey;

    element.pause();
    // Crossfade lowers the element volume directly; restore the selected
    // player volume whenever a different song becomes active.
    element.volume = usePlayer.getState().volume;
    useProgress.getState().set({ pos: 0, dur: track?.duration ?? 0 });

    if (!source) {
      // Removing src alone can leave a browser decoder attached to the old
      // media resource. load() resets it before another track is selected.
      element.removeAttribute("src");
      element.load();
      if (usePlayer.getState().playing) usePlayer.getState().set({ playing: false });
      return;
    }

    if (element.src !== new URL(source, window.location.href).href) {
      element.src = source;
      element.load();
    }
    if (usePlayer.getState().playing) {
      element.play().catch(() => usePlayer.getState().set({ playing: false }));
    }
  }, [player.current, source, catalogVersion, track?.duration, trackKey]);

  useEffect(() => {
    const element = audio.current;
    if (!element || !source) return;

    if (player.playing) {
      element.play().catch(() => usePlayer.getState().set({ playing: false }));
    } else {
      element.pause();
    }
  }, [player.playing, source]);

  const handleError = useCallback((element: HTMLAudioElement) => {
    const currentSource = element.getAttribute("src");
    if (!currentSource) return;

    // Keep the existing embedded demo fallback for demo videos only. Uploaded
    // songs must never be replaced with unrelated sample media.
    demoFallback(currentSource).then((fallback) => {
      if (!fallback) {
        usePlayer.getState().set({ playing: false });
        useUI.getState().notify("This song could not be loaded. Please try again later.");
        return;
      }
      element.src = fallback;
      element.load();
      if (usePlayer.getState().playing) element.play().catch(() => usePlayer.getState().set({ playing: false }));
    });
  }, []);

  return (
    <audio
      ref={audio}
      preload="auto"
      onCanPlay={(event) => {
        if (usePlayer.getState().playing) {
          event.currentTarget.play().catch(() => usePlayer.getState().set({ playing: false }));
        }
      }}
      onTimeUpdate={(event) => {
        const element = event.currentTarget;
        useProgress.getState().set({ pos: element.currentTime });
        if (track?.songId) meterTick(track.songId, element.currentTime, "audio");

        const state = usePlayer.getState();
        const hasQueuedTrack = state.queue.some((id) => !tracks.find((item) => item.id === id)?.explicit || useSettings.getState().explicit);
        const hasSequenceTrack = state.sequence.slice(state.sequenceIndex + 1)
          .some((id) => !tracks.find((item) => item.id === id)?.explicit || useSettings.getState().explicit);
        const hasNext = hasQueuedTrack || hasSequenceTrack || useSettings.getState().autoplay;
        const fadeDuration = state.transitionSeconds || useSettings.getState().fadeDuration;
        if (fadeDuration > 0 && hasNext && Number.isFinite(element.duration)) {
          const remaining = element.duration - element.currentTime;
          element.volume = remaining < fadeDuration
            ? state.volume * Math.max(0, remaining / fadeDuration)
            : state.volume;
        }
      }}
      onLoadedMetadata={(event) => {
        useProgress.getState().set({ dur: event.currentTarget.duration });
      }}
      onError={(event) => handleError(event.currentTarget)}
      onEnded={() => {
        const element = audio.current;
        if (!element) return;
        const state = usePlayer.getState();
        const endedTrack = state.current;
        const resume = () => {
          const current = usePlayer.getState();
          if (current.repeat) {
            element.currentTime = 0;
            element.play().catch(() => usePlayer.getState().set({ playing: false }));
          } else if (useSettings.getState().autoplay || current.queue.length) {
            current.next();
            const nextState = usePlayer.getState();
            if (nextState.current === endedTrack && !nextState.playing) closeLinkedVideo(endedTrack);
          } else {
            current.set({ playing: false });
            closeLinkedVideo(endedTrack);
          }
        };
        if (state.repeat) {
          element.currentTime = 0;
          element.play().catch(() => usePlayer.getState().set({ playing: false }));
        } else {
          useAd.getState().request(resume);
        }
      }}
    />
  );
}
