"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useStudio } from "@/store/studio";
import type { LyricLine, Song } from "@/lib/studio/types";
import { useAssetUrl } from "@/lib/studio/blob";
import { dur, fromLrc, mmss, parseTime, toLrc, uid } from "@/lib/studio/util";
import { btn, btnPrimary, card, Chip, input } from "../ui";
import Slider from "@/components/Slider";

export default function LyricsTab({ song }: { song: Song }) {
  if (song.mediaType === "video") {
    return (
      <div className={`${card} p-5`}>
        <h3 className="font-bold">Lyrics unavailable</h3>
        <p className="mt-1 text-sm text-muted">Standalone video releases do not use lyrics or audio playback.</p>
      </div>
    );
  }

  return <LyricsEditor song={song} />;
}

function LyricsEditor({ song }: { song: Song }) {
  const updateSong = useStudio((state) => state.updateSong);
  const url = useAssetUrl(song.audioId);
  const audio = useRef<HTMLAudioElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const stampRef = useRef<() => void>(() => undefined);
  const [text, setText] = useState(song.lyrics.map((line) => line.l).join("\n"));
  const [tapSync, setTapSync] = useState(false);
  const [pointer, setPointer] = useState(0);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(song.duration);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [message, setMessage] = useState("");
  const lines = song.lyrics;
  const maxDuration = duration || song.duration;
  const synced = lines.filter((line) => line.t != null).length;
  const firstUnsynced = (source: LyricLine[] = lines, start = 0) => (
    source.findIndex((line, index) => index >= start && line.t == null)
  );
  const saveLines = (next: LyricLine[]) => updateSong(song.id, { lyrics: next });

  useEffect(() => {
    setText(song.lyrics.map((line) => line.l).join("\n"));
    setTapSync(false);
    setPointer(0);
    setMessage("");
  }, [song.id]);

  useEffect(() => {
    setPlaying(false);
    setPosition(0);
    setDuration(song.duration);
    setMuted(false);
    const element = audio.current;
    if (!element) return;
    element.pause();
    element.currentTime = 0;
    element.muted = false;
  }, [song.id, song.duration, url]);
  useEffect(() => () => audio.current?.pause(), []);

  const stamp = () => {
    const element = audio.current;
    if (!url || !element) {
      setMessage("Upload audio before timestamping lyrics.");
      return;
    }

    const target = pointer >= 0 && lines[pointer]?.t == null ? pointer : firstUnsynced();
    if (target < 0 || !lines[target]) {
      setTapSync(false);
      setPointer(-1);
      setMessage("All lyric lines already have timestamps.");
      return;
    }

    const time = Math.round(element.currentTime * 100) / 100;
    saveLines(lines.map((line, index) => index === target ? { ...line, t: time } : line));
    setPosition(time);
    const next = firstUnsynced(lines, target + 1);
    setPointer(next);
    if (next < 0) {
      setTapSync(false);
      setMessage("All lyric lines are timestamped.");
    } else {
      setMessage(`Line ${target + 1} timestamped at ${mmss(time)}.`);
    }
  };
  stampRef.current = stamp;

  useEffect(() => {
    if (!tapSync) return;
    const handleKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        event.key !== "Enter"
        || event.repeat
        || target?.isContentEditable
        || ["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName ?? "")
      ) return;
      event.preventDefault();
      stampRef.current();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [tapSync]);

  const createLines = () => {
    const nextTextLines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    if (!nextTextLines.length) {
      setMessage("Enter at least one lyric line first.");
      return;
    }

    const previousTimes = new Map<string, (number | null)[]>();
    lines.forEach((line) => previousTimes.set(line.l, [...(previousTimes.get(line.l) ?? []), line.t]));
    const usedTimes = new Map<string, number>();
    const nextLines = nextTextLines.map((line) => {
      const index = usedTimes.get(line) ?? 0;
      usedTimes.set(line, index + 1);
      return { id: uid("l"), t: previousTimes.get(line)?.[index] ?? null, l: line };
    });

    saveLines(nextLines);
    setTapSync(false);
    setPointer(firstUnsynced(nextLines));
    setMessage(`${nextLines.length} lyric lines created.`);
  };

  const spreadEvenly = () => {
    if (!lines.length) {
      setMessage("Create lyric lines before spreading timestamps.");
      return;
    }
    if (!maxDuration) {
      setMessage("Upload audio or set its duration before spreading timestamps.");
      return;
    }

    const start = maxDuration > 10 ? 5 : 0;
    const end = maxDuration > 10 ? maxDuration - 5 : maxDuration;
    const step = lines.length > 1 ? (end - start) / (lines.length - 1) : 0;
    saveLines(lines.map((line, index) => ({ ...line, t: Math.round((start + index * step) * 100) / 100 })));
    setTapSync(false);
    setPointer(-1);
    setMessage("Timestamps spread across the track. Fine-tune each line below.");
  };

  const clearTimes = () => {
    saveLines(lines.map((line) => ({ ...line, t: null })));
    setPointer(0);
    setTapSync(false);
    setMessage("All timestamps cleared.");
  };

  const exportLrc = () => {
    const blobUrl = URL.createObjectURL(new Blob([toLrc(lines)], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = `${song.title || "lyrics"}.lrc`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  };

  const importLrc = async (selectedFile?: File) => {
    if (!selectedFile) return;
    try {
      const imported = fromLrc(await selectedFile.text());
      if (!imported.length) {
        setMessage("The selected file did not contain any lyric lines.");
        return;
      }
      saveLines(imported);
      setText(imported.map((line) => line.l).join("\n"));
      setTapSync(false);
      setPointer(firstUnsynced(imported));
      setMessage(`${imported.length} lyric lines imported.`);
    } catch (error) {
      setMessage(error instanceof Error ? `Could not import LRC: ${error.message}` : "Could not import this LRC file.");
    }
  };

  const seek = (time: number | null) => {
    if (time == null || !audio.current) return;
    audio.current.currentTime = time;
    setPosition(time);
  };

  const setLineTime = (lineId: string, value: string) => {
    const trimmed = value.trim();
    if (!trimmed) {
      saveLines(lines.map((line) => line.id === lineId ? { ...line, t: null } : line));
      setMessage("");
      return;
    }
    const time = parseTime(trimmed);
    if (time == null || (maxDuration > 0 && time > maxDuration)) {
      setMessage("Enter a valid time in mm:ss.xx format within the audio duration.");
      return;
    }
    saveLines(lines.map((line) => line.id === lineId ? { ...line, t: time } : line));
    setMessage("");
  };

  const setToNow = (lineId: string) => {
    const time = Math.round((audio.current?.currentTime ?? 0) * 100) / 100;
    saveLines(lines.map((line) => line.id === lineId ? { ...line, t: time } : line));
    setMessage(`Timestamp set to ${mmss(time)}.`);
  };

  const nudgeTime = (lineId: string, amount: number) => {
    saveLines(lines.map((line) => {
      if (line.id !== lineId || line.t == null) return line;
      const adjusted = Math.max(0, Math.min(maxDuration || Infinity, line.t + amount));
      return { ...line, t: Math.round(adjusted * 100) / 100 };
    }));
    setMessage("");
  };

  const toggleTapSync = () => {
    if (tapSync) {
      setTapSync(false);
      return;
    }
    if (!url) {
      setMessage("Upload audio before using tap sync.");
      return;
    }
    if (!lines.length) {
      setMessage("Create lyric lines before using tap sync.");
      return;
    }
    const next = firstUnsynced();
    if (next < 0) {
      setMessage("All lyric lines already have timestamps.");
      return;
    }
    setPointer(next);
    setTapSync(true);
    setMessage("Play the audio, then press Enter or Stamp line when each line begins.");
  };

  const active = lines.reduce((activeIndex, line, index) => (
    line.t != null && line.t <= position && (activeIndex < 0 || line.t >= (lines[activeIndex].t ?? 0))
      ? index
      : activeIndex
  ), -1);

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <div>
        <p className="mb-3 text-xs text-muted">Only add lyrics you wrote or have the right to use.</p>
        <label className="mb-1.5 block text-sm font-bold">Lyrics (one line per row)</label>
        <textarea
          rows={14}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className={`${input} resize-y`}
          placeholder="Paste or type your lyrics here"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={createLines} className={btnPrimary}>Create timed lines</button>
          <button onClick={() => file.current?.click()} className={btn}>Import LRC</button>
          <button disabled={!lines.length} onClick={exportLrc} className={btn}>Export LRC</button>
        </div>
        <input
          ref={file}
          type="file"
          accept=".lrc,.txt,text/plain"
          hidden
          onChange={(event) => {
            void importLrc(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        {message && <p className="mt-3 text-sm text-muted" role="status" aria-live="polite">{message}</p>}
      </div>

      <div>
        <div className={`${card} mb-4 p-4`}>
          {url ? (
            <>
              <audio
                ref={audio}
                src={url}
                preload="metadata"
                className="sr-only"
                aria-hidden="true"
                onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)}
                onLoadedMetadata={(event) => {
                  setDuration(event.currentTarget.duration);
                  setPosition(event.currentTarget.currentTime);
                }}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onEnded={() => setPlaying(false)}
                onError={() => {
                  setPlaying(false);
                  setMessage("This audio preview could not be loaded. Check the audio file and try again.");
                }}
              />
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label={playing ? "Pause audio preview" : "Play audio preview"}
                  onClick={async () => {
                    if (!audio.current) return;
                    if (audio.current.paused) {
                      try {
                        if (audio.current.ended) audio.current.currentTime = 0;
                        await audio.current.play();
                      } catch (error) {
                        setMessage(error instanceof Error ? `Could not play audio preview: ${error.message}` : "Could not play audio preview.");
                      }
                    } else {
                      audio.current.pause();
                    }
                  }}
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-black transition hover:brightness-110"
                >
                  {playing ? <Pause size={18} fill="currentColor"/> : <Play size={18} fill="currentColor"/>}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex justify-between gap-3 text-xs tabular-nums text-muted">
                    <span>Audio preview</span>
                    <span>{dur(position)} / {dur(maxDuration)}</span>
                  </div>
                  <Slider
                    label="Audio preview position"
                    value={Math.min(position, maxDuration || position)}
                    max={maxDuration || 1}
                    disabled={!maxDuration}
                    onChange={seek}
                  />
                </div>
                <button
                  type="button"
                  aria-label={muted ? "Unmute audio preview" : "Mute audio preview"}
                  onClick={() => {
                    if (!audio.current) return;
                    audio.current.muted = !audio.current.muted;
                    setMuted(audio.current.muted);
                  }}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted transition hover:bg-white/10 hover:text-white"
                >
                  {muted ? <VolumeX size={18}/> : <Volume2 size={18}/>}
                </button>
              </div>
            </>
          )           : (
            <p className="text-sm text-muted">
              {song.audioId
                ? "The audio preview could not be loaded. Check the Media tab and try again."
                : "Upload the song's audio on the Media tab to sync lyrics to it."}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" onClick={toggleTapSync} aria-pressed={tapSync} className={tapSync ? btnPrimary : btn}>
              {tapSync ? "Tap sync: ON" : "Tap sync"}
            </button>
            {tapSync && (
              <button type="button" onClick={stamp} disabled={pointer < 0} className={btnPrimary} aria-keyshortcuts="Enter">
                {pointer < 0 ? "All lines synced" : `Stamp line ${pointer + 1} (Enter)`}
              </button>
            )}
            <button type="button" onClick={spreadEvenly} disabled={!lines.length || !maxDuration} className={btn}>Spread evenly</button>
            <button type="button" onClick={clearTimes} disabled={!synced} className={btn}>Clear times</button>
            {lines.length > 0 && <Chip tone={synced === lines.length ? "green" : "amber"}>{synced}/{lines.length} synced</Chip>}
            <span className="ml-auto text-xs tabular-nums text-muted">{dur(position)} / {dur(maxDuration)}</span>
          </div>
          {tapSync && <p className="mt-2 text-xs text-muted">Play the song and stamp each highlighted line as it begins. Enter works when focus is outside an input.</p>}
        </div>

        {lines.length === 0 ? (
          <p className="text-sm text-muted">Create timed lines to start syncing.</p>
        ) : (
          <ol className="space-y-2">
            {lines.map((line, index) => (
              <li
                key={line.id}
                className={`grid grid-cols-1 items-center gap-2 rounded-xl p-3 sm:grid-cols-[minmax(0,1fr)_7rem_auto] ${
                  index === active
                    ? "bg-accent/15 ring-1 ring-accent/50"
                    : index === pointer && tapSync
                      ? "bg-white/10"
                      : "bg-[#161616]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => seek(line.t)}
                  disabled={line.t == null || !url}
                  title={line.t == null ? "Add a timestamp before previewing this line" : "Jump to this line"}
                  className="min-w-0 text-left text-sm leading-snug disabled:cursor-default disabled:opacity-70"
                  aria-current={index === active ? "time" : undefined}
                >
                  {line.l}
                </button>
                <input
                  key={`${line.id}-${line.t}`}
                  type="text"
                  inputMode="decimal"
                  defaultValue={line.t == null ? "" : mmss(line.t)}
                  placeholder="mm:ss.xx"
                  aria-label={`Time for line ${index + 1}`}
                  onBlur={(event) => setLineTime(line.id, event.target.value)}
                  className="h-9 w-full rounded-lg border border-white/15 bg-[#1f1f1f] px-2 text-xs font-mono hover:border-white/40 focus:border-white focus:outline-none sm:w-28"
                />
                <div className="flex items-center justify-end gap-1">
                  <button type="button" onClick={() => setToNow(line.id)} disabled={!url} className="rounded px-2 py-2 text-xs text-muted hover:bg-white/10 hover:text-white disabled:opacity-40" title="Set to current audio time">Now</button>
                  <button type="button" onClick={() => nudgeTime(line.id, -0.1)} disabled={line.t == null} className="rounded px-2 py-2 text-xs text-muted hover:bg-white/10 hover:text-white disabled:opacity-40" aria-label="Earlier 0.1 seconds" title="Earlier 0.1 seconds">−0.1</button>
                  <button type="button" onClick={() => nudgeTime(line.id, 0.1)} disabled={line.t == null} className="rounded px-2 py-2 text-xs text-muted hover:bg-white/10 hover:text-white disabled:opacity-40" aria-label="Later 0.1 seconds" title="Later 0.1 seconds">+0.1</button>
                  <button type="button" onClick={() => {
                    const next = lines.filter((item) => item.id !== line.id);
                    saveLines(next);
                    if (next.length === 0) setPointer(-1);
                    else if (pointer > index) setPointer(pointer - 1);
                    else if (pointer === index) setPointer(Math.min(index, next.length - 1));
                    setMessage("Lyric line deleted.");
                  }} className="rounded px-2 py-2 text-sm text-muted hover:bg-red-500/10 hover:text-red-300" aria-label={`Delete line ${index + 1}`} title="Delete line">×</button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
