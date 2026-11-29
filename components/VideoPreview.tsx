"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { Video } from "@/lib/data";
import VideoPlaceholder from "./VideoPlaceholder";
import { demoFallback } from "@/lib/demoMedia";

const START = 0;
const END = 6;

export default function VideoPreview({ v, className = "" }: { v: Video; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const el = useRef<HTMLVideoElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [previewReady, setPreviewReady] = useState(false);
  const [err, setErr] = useState(false);
  const tried = useRef(new Set<string>());
  const wantRef = useRef(false);

  useEffect(() => {
    const element = wrap.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShouldLoad(true);
        observer.disconnect();
      }
    }, { root: document.getElementById("main"), rootMargin: "160px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => {
    const video = el.current;
    if (!video) return;
    video.pause();
  }, []);

  const playPreview = (video: HTMLVideoElement) => {
    void video.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setErr(true);
    });
  };

  if (!v.src || err) return <VideoPlaceholder color={v.color} label="Preview unavailable"/>;

  return (
    <div
      ref={wrap}
      className={`relative w-full aspect-video overflow-hidden rounded-md bg-black ${className}`}
      style={{ backgroundColor: v.color }}
      onMouseEnter={() => {
        wantRef.current = true;
        setShouldLoad(true);
        const video = el.current;
        if (video) playPreview(video);
      }}
      onMouseLeave={() => {
        wantRef.current = false;
        el.current?.pause();
      }}
    >
      {!previewReady && (
        <div className="absolute inset-0 grid place-items-center" style={{ backgroundColor: v.color }}>
          <Play className="text-white/70" size={40} fill="currentColor"/>
        </div>
      )}
      <video
        ref={el}
        src={shouldLoad ? v.src : undefined}
        poster={v.poster}
        muted
        loop={false}
        playsInline
        preload={shouldLoad ? "metadata" : "none"}
        tabIndex={-1}
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full object-cover transition-opacity ${previewReady ? "opacity-100" : "opacity-0"}`}
        onLoadedData={() => setPreviewReady(true)}
        onCanPlay={(event) => {
          setPreviewReady(true);
          if (wantRef.current) playPreview(event.currentTarget);
        }}
        onError={(event) => {
          const video = event.currentTarget;
          const current = video.getAttribute("src") || "";
          if (!current) return;
          if (!current.startsWith("blob:") && !tried.current.has(current)) {
            tried.current.add(current);
            void demoFallback(current).then((fallback) => {
              if (!fallback) {
                setErr(true);
                return;
              }
              if (!wantRef.current) return;
              video.src = fallback;
              video.load();
            }).catch(() => setErr(true));
          } else {
            setErr(true);
          }
        }}
        onLoadedMetadata={(event) => { event.currentTarget.currentTime = START; }}
        onTimeUpdate={(event) => {
          const video = event.currentTarget;
          if (video.currentTime >= END) {
            video.currentTime = START;
            if (wantRef.current) {
              playPreview(video);
            }
          }
        }}
      />
    </div>
  );
}
