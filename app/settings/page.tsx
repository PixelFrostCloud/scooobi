"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import DataTools from "@/components/DataTools";
import { useMounted } from "@/hooks/useMounted";
import { AccountSnapshot, ApiError, getAccountSnapshot, saveAccountPreference } from "@/lib/api";
import { tracks } from "@/lib/data";
import { useAuth } from "@/store/auth";
import { usePlayer } from "@/store/player";
import { useSettings } from "@/store/settings";

type PreferenceKey = keyof AccountSnapshot["preferences"];
type BooleanPreferenceKey = {
  [K in PreferenceKey]: AccountSnapshot["preferences"][K] extends boolean ? K : never
}[PreferenceKey];

function stopExplicitPlayback() {
  const player = usePlayer.getState();
  const currentTrack = tracks.find((track) => track.id === player.current);
  player.set({
    ...(currentTrack?.explicit ? { playing: false, sequence: [], sequenceIndex: 0, transitionSeconds: 0 } : {}),
    queue: player.queue.filter((id) => !tracks.find((track) => track.id === id)?.explicit),
  });
}

export default function Settings() {
  const { user, email, logout, ready } = useAuth();
  const mounted = useMounted();
  const setPreferences = useSettings((state) => state.setPreferences);
  const [account, setAccount] = useState<AccountSnapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState<PreferenceKey | null>(null);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const loadAccount = useCallback(async (isActive: () => boolean = () => true) => {
    setLoading(true);
    setError("");
    try {
      const snapshot = await getAccountSnapshot();
      if (!isActive()) return;
      setAccount(snapshot);
      setPreferences(snapshot.preferences);
      if (!snapshot.preferences.allow_explicit) stopExplicitPlayback();
    } catch (reason) {
      if (isActive()) setError(reason instanceof ApiError ? reason.message : "Could not load your account settings.");
    } finally {
      if (isActive()) setLoading(false);
    }
  }, [setPreferences]);

  useEffect(() => {
    if (!mounted || !ready) return;
    if (!user) {
      setAccount(null);
      setLoading(false);
      setError("");
      return;
    }
    let active = true;
    void loadAccount(() => active);
    return () => { active = false; };
  }, [email, loadAccount, mounted, ready, user]);

  const savePreference = async <K extends PreferenceKey>(
    key: K,
    value: AccountSnapshot["preferences"][K],
  ) => {
    if (!account || saving) return;
    setSaving(key);
    setError("");
    setFeedback("");
    try {
      const next = await saveAccountPreference({ [key]: value } as Partial<AccountSnapshot["preferences"]>);
      setAccount(next);
      setPreferences(next.preferences);
      if (key === "allow_explicit" && value === false) stopExplicitPlayback();
      setFeedback("Saved to your Scooobi account.");
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "Could not save this setting.");
    } finally {
      setSaving(null);
    }
  };

  const toggle = (key: BooleanPreferenceKey, title: string, description: string) => {
    const enabled = Boolean(account?.preferences[key]);
    return (
      <div key={key} className="flex items-center justify-between gap-6 border-b border-white/10 py-4 last:border-b-0">
        <div className="min-w-0">
          <p className="font-medium">{title}</p>
          <p className="mt-1 text-sm leading-6 text-muted">{description}</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label={title}
          disabled={!account || loading || saving !== null}
          onClick={() => void savePreference(key, !enabled)}
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${enabled ? "bg-accent" : "bg-white/25"}`}
        >
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${enabled ? "left-[22px]" : "left-0.5"}`} />
        </button>
      </div>
    );
  };

  if (!mounted || !ready) return <p className="p-6 text-muted">Loading settings…</p>;

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="mt-3 text-muted">Sign in to manage preferences saved to your Scooobi account.</p>
        <Link href="/login" className="mt-5 inline-flex font-semibold text-accent hover:underline">Log in</Link>
      </main>
    );
  }

  const profile = account?.profile;

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-6">
        <h1 className="text-3xl font-bold sm:text-4xl">Settings</h1>
        <p className="mt-2 text-sm text-muted">Manage the preferences connected to your Scooobi account.</p>
      </header>

      <nav aria-label="Settings sections" className="mb-8 flex flex-wrap gap-x-6 gap-y-2 border-b border-white/10 pb-3 text-sm">
        <a href="#account" className="text-muted hover:text-white">Account</a>
        <a href="#privacy" className="text-muted hover:text-white">Privacy</a>
        <a href="#notifications" className="text-muted hover:text-white">Notifications</a>
        <a href="#playback" className="text-muted hover:text-white">Playback</a>
        <a href="#browser-data" className="text-muted hover:text-white">Browser data</a>
      </nav>

      {error && (
        <div role="alert" className="mb-5 border-l-2 border-red-400 py-2 pl-4 text-sm text-red-300">
          <p>{error}</p>
          <button type="button" onClick={() => void loadAccount()} className="mt-2 underline underline-offset-4">Try again</button>
        </div>
      )}
      {feedback && <p role="status" className="mb-5 text-sm text-emerald-400">{feedback}</p>}
      {loading && !account && <p className="py-8 text-sm text-muted">Loading your account settings…</p>}

      {account && (
        <>
          <section id="account" className="scroll-mt-6 border-b border-white/10 pb-8">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">Account</h2>
                <p className="mt-1 text-sm text-muted">Your Scooobi identity and current membership.</p>
              </div>
              <Link href="/account" className="text-sm font-semibold text-white underline underline-offset-4 hover:text-accent">Manage account</Link>
            </div>
            <div className="grid gap-x-8 sm:grid-cols-2">
              <div className="border-b border-white/10 py-3">
                <p className="text-xs uppercase tracking-wide text-muted">Signed in as</p>
                <p className="mt-1 break-words">{profile?.display_name || user}</p>
              </div>
              <div className="border-b border-white/10 py-3">
                <p className="text-xs uppercase tracking-wide text-muted">Email</p>
                <p className="mt-1 break-words">{profile?.email || "Not available"}</p>
              </div>
              <div className="border-b border-white/10 py-3">
                <p className="text-xs uppercase tracking-wide text-muted">Account type</p>
                <p className="mt-1 capitalize">{account.account_type}</p>
              </div>
              <div className="border-b border-white/10 py-3">
                <p className="text-xs uppercase tracking-wide text-muted">Plan</p>
                <p className="mt-1">{account.plan}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <Link href="/account" className="text-muted underline underline-offset-4 hover:text-white">Profile and security</Link>
              <Link href="/premium" className="text-muted underline underline-offset-4 hover:text-white">Manage plan</Link>
              <button type="button" onClick={logout} className="text-muted underline underline-offset-4 hover:text-white">Log out</button>
            </div>
          </section>

          <section id="privacy" className="scroll-mt-6 border-b border-white/10 py-8">
            <h2 className="text-xl font-semibold">Privacy &amp; social</h2>
            <p className="mb-2 mt-1 text-sm text-muted">These controls are stored on your account and apply across signed-in sessions.</p>
            {toggle("private_session", "Private session", "Pause recording new plays for your listening history, mixes, and shared activity across signed-in sessions. Operational stream metrics may still be processed.")}
            {toggle("share_activity", "Share listening activity", "Let listeners you follow see your recent plays. Private session pauses sharing.")}
          </section>

          <section id="notifications" className="scroll-mt-6 border-b border-white/10 py-8">
            <h2 className="text-xl font-semibold">Notifications</h2>
            <p className="mb-2 mt-1 text-sm text-muted">Choose which updates are associated with your account.</p>
            {toggle("release_notifications", "New releases", "Show in-app updates when artists you follow publish a release.")}
            {toggle("email_news", "Scooobi updates by email", "Product news and occasional offers. Email delivery is not currently enabled.")}
            {toggle("email_recommendations", "Music recommendations by email", "Personalized music updates. Email delivery is not currently enabled.")}
          </section>

          <section id="playback" className="scroll-mt-6 border-b border-white/10 py-8">
            <h2 className="text-xl font-semibold">Playback</h2>
            <p className="mb-2 mt-1 text-sm text-muted">Playback preferences sync with your account.</p>
            {toggle("autoplay", "Autoplay", "Continue with another available song when the current track ends.")}
            {toggle("allow_explicit", "Allow explicit music", "When off, explicit tracks are blocked in the Scooobi audio player.")}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 py-4">
              <div>
                <label htmlFor="fade-duration" className="font-medium">Fade at track transitions</label>
                <p className="mt-1 text-sm leading-6 text-muted">Fade out near the end when another song is due to play.</p>
              </div>
              <select
                id="fade-duration"
                value={account.preferences.fade_duration}
                disabled={loading || saving !== null}
                onChange={(event) => void savePreference("fade_duration", Number(event.target.value))}
                className="min-h-10 min-w-36 border-b border-white/25 bg-transparent px-2 text-sm text-white outline-none focus:border-accent disabled:opacity-50"
              >
                {[0, 2, 4, 6, 8, 10, 12].map((seconds) => (
                  <option key={seconds} value={seconds} className="bg-[#1a1a1a]">
                    {seconds === 0 ? "Off" : `${seconds} seconds`}
                  </option>
                ))}
              </select>
            </div>
          </section>

          <section id="browser-data" className="scroll-mt-6 py-8">
            <h2 className="text-xl font-semibold">Browser data</h2>
            <p className="mt-1 text-sm text-muted">Export or reset data stored in this browser. Account and synced data are managed separately.</p>
            <DataTools />
          </section>
        </>
      )}
    </main>
  );
}
