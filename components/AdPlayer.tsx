"use client";

import { useEffect, useRef } from "react";
import { ExternalLink } from "lucide-react";
import { getAdCampaigns } from "@/lib/api";
import { useAd } from "@/store/ad";
import { useUI } from "@/store/ui";

export default function AdPlayer() {
  const audio = useRef<HTMLAudioElement>(null);
  const campaign = useAd((state) => state.campaign);
  const playing = useAd((state) => state.playing);
  const position = useAd((state) => state.position);
  const duration = useAd((state) => state.duration);
  const setAvailable = useAd((state) => state.setAvailable);
  const setProgress = useAd((state) => state.setProgress);
  const finish = useAd((state) => state.finish);

  useEffect(() => {
    let active = true;
    void getAdCampaigns()
      .then((result) => { if (active) setAvailable(result.campaigns); })
      .catch(() => { if (active) setAvailable([]); });
    return () => { active = false; };
  }, [setAvailable]);

  useEffect(() => {
    const element = audio.current;
    if (!element || !playing || !campaign) return;
    element.play().catch(() => {
      useUI.getState().notify("This ad could not be played.");
      finish();
    });
  }, [campaign, finish, playing]);

  if (!playing || !campaign) return null;

  const progress = duration > 0 ? Math.min(100, position / duration * 100) : 0;
  return (
    <aside aria-label="Advertisement" className="fixed bottom-24 left-1/2 z-[80] w-[min(440px,calc(100vw-24px))] -translate-x-1/2 rounded-xl border border-white/15 bg-[#242424] p-4 shadow-2xl">
      <audio
        ref={audio}
        src={campaign.audioUrl}
        preload="auto"
        onTimeUpdate={(event) => setProgress(event.currentTarget.currentTime, event.currentTarget.duration)}
        onLoadedMetadata={(event) => setProgress(0, event.currentTarget.duration)}
        onEnded={finish}
        onError={() => {
          useUI.getState().notify("This ad could not be loaded.");
          finish();
        }}
      />
      <div className="flex items-start gap-3">
        {campaign.imageUrl && <img src={campaign.imageUrl} alt="" className="h-14 w-14 rounded-lg object-cover" />}
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-white/55">Advertisement · {campaign.advertiser}</p>
          <p className="mt-1 font-bold">{campaign.title}</p>
          {campaign.body && <p className="mt-1 line-clamp-2 text-xs text-white/65">{campaign.body}</p>}
          {campaign.destinationUrl && (
            <a href={campaign.destinationUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-bold underline">
              Learn more <ExternalLink size={12} />
            </a>
          )}
        </div>
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/15">
        <div className="h-full bg-accent" style={{ width: `${progress}%` }} />
      </div>
    </aside>
  );
}
