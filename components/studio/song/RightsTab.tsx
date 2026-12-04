"use client";

import { useEffect, useState } from "react";
import { useStudio, RATE, songStats } from "@/store/studio";
import type { Song, Split } from "@/lib/studio/types";
import { LICENSES, ROLES, isrcFor, ugx, uid } from "@/lib/studio/util";
import { ApiError, proposeStudioSongSplits } from "@/lib/api";
import { btn, btnPrimary, card, Chip, Field, input, Switch } from "../ui";

const PRESETS: [string, { name: string; role: string; pct: number }[]][] = [
  ["Solo", [{ name: "", role: "Performer", pct: 100 }]],
  ["50 / 50", [{ name: "", role: "Performer", pct: 50 }, { name: "", role: "Writer", pct: 50 }]],
  ["Artist 70 / Producer 30", [{ name: "", role: "Performer", pct: 70 }, { name: "", role: "Producer", pct: 30 }]],
];

export default function RightsTab({ song }: { song: Song }) {
  const { updateSong, stats, profile } = useStudio();
  const set = (patch: Partial<Song>) => updateSong(song.id, patch);
  const [draftSplits, setDraftSplits] = useState(song.splits);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setDraftSplits(song.splits);
    setMessage("");
    setError("");
  }, [song.id, song.splits]);

  const original = JSON.stringify(song.splits);
  const dirty = JSON.stringify(draftSplits) !== original;
  const identifiedOwnerIndex = draftSplits.findIndex((split) => split.isOwner);
  const ownerIndex = identifiedOwnerIndex >= 0
    ? identifiedOwnerIndex
    : Math.max(0, draftSplits.findIndex((split) => split.name.trim().toLowerCase() === profile.artistName.trim().toLowerCase()));
  const total = Math.round(draftSplits.reduce((sum, split) => sum + (Number(split.pct) || 0), 0) * 100) / 100;
  const grossEstimated = songStats(stats, song.id).streams * RATE();
  const isRemoteSong = /^[0-9a-f-]{36}$/i.test(song.id);

  const updateSplit = (id: string, patch: Partial<Split>) => {
    setDraftSplits((current) => current.map((split) => split.id === id ? { ...split, ...patch } : split));
    setMessage("");
    setError("");
  };

  const setPreset = (preset: { name: string; role: string; pct: number }[]) => {
    setDraftSplits(preset.map((split, index) => ({
      id: uid("sp"),
      email: "",
      ...split,
      name: index === 0 ? profile.artistName : "",
      isOwner: index === 0,
    })));
    setMessage("");
    setError("");
  };

  const normalize = () => {
    if (!total) return;
    let allocated = 0;
    setDraftSplits((current) => current.map((split, index) => {
      const pct = index === current.length - 1
        ? Math.round((100 - allocated) * 100) / 100
        : Math.round((split.pct / total) * 10000) / 100;
      allocated += pct;
      return { ...split, pct };
    }));
    setMessage("");
  };

  const splitEqually = () => {
    const count = draftSplits.length;
    if (!count) return;
    const base = Math.floor((100 / count) * 100) / 100;
    setDraftSplits((current) => current.map((split, index) => ({
      ...split,
      pct: index === count - 1 ? Math.round((100 - base * (count - 1)) * 100) / 100 : base,
    })));
    setMessage("");
  };

  const propose = async () => {
    if (total !== 100) {
      setError("Split percentages must total exactly 100% before you send a proposal.");
      return;
    }
    if (draftSplits.some((split, index) => !split.role.trim() || (index !== ownerIndex && (!split.name.trim() || !split.email.trim())))) {
      setError("Add a name, role, and account email for every collaborator.");
      return;
    }

    const proposal = draftSplits.map((split, index) => ({
      ...split,
      isOwner: index === ownerIndex,
      ...(index === ownerIndex ? { name: profile.artistName } : {}),
    }));
    setBusy(true);
    setError("");
    try {
      if (!isRemoteSong) {
        updateSong(song.id, { splits: proposal });
        setDraftSplits(proposal);
        setMessage("Saved to this local demo only. It does not create payable balances or transfer money.");
        return;
      }

      const result = await proposeStudioSongSplits(song.id, proposal);
      setDraftSplits(result.song.splits as Split[]);
      useStudio.setState((state) => ({
        songs: state.songs.map((item) => item.id === song.id ? { ...item, splits: result.song.splits as Split[] } : item),
      }));
      setMessage(result.agreement.status === "active"
        ? `All rights holders accepted. This split becomes effective ${result.agreement.effectiveFrom ?? "on the scheduled date"}.`
        : `Split proposal v${result.agreement.version} sent. It becomes effective only after every rights holder accepts.`);
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "Could not send this split proposal.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[1.3fr_1fr]">
      <div>
        <div className="mb-1 flex items-center gap-3">
          <h3 className="font-bold">Share splits</h3>
          <Chip tone={total === 100 ? "green" : "red"}>{total}% allocated</Chip>
        </div>
        <p className="mb-4 text-sm text-muted">
          Allocate this recording&apos;s master revenue. A counted stream is currently estimated at {ugx(RATE())}.
          A proposed split is not payable until every rights holder accepts it.
        </p>

        <div className={card + " overflow-x-auto"}>
          <table className="w-full min-w-[690px] text-sm">
            <thead className="text-xs text-muted">
              <tr className="border-b border-white/10 text-left">
                <th className="p-3">Rights holder</th>
                <th>Role</th>
                <th>Creator account email</th>
                <th className="w-24">Share %</th>
                <th className="text-right pr-3">Est. share</th>
                <th className="pr-2">Agreement</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {draftSplits.map((split, index) => {
                const isOwner = index === ownerIndex;
                const estimated = grossEstimated * split.pct / 100;
                return (
                  <tr key={split.id} className="border-b border-white/5">
                    <td className="p-2">
                      <input
                        value={isOwner ? profile.artistName : split.name}
                        onChange={(event) => updateSplit(split.id, { name: event.target.value })}
                        aria-label={`Rights holder ${index + 1}`}
                        className={input}
                        readOnly={isOwner}
                      />
                    </td>
                    <td className="p-2">
                      <select value={split.role} onChange={(event) => updateSplit(split.id, { role: event.target.value })} aria-label={`Role for rights holder ${index + 1}`} className={input}>
                        {ROLES.map((role) => <option key={role}>{role}</option>)}
                      </select>
                    </td>
                    <td className="p-2">
                      <input
                        type="email"
                        value={isOwner ? "" : split.email}
                        onChange={(event) => updateSplit(split.id, { email: event.target.value })}
                        aria-label={`Creator account email for rights holder ${index + 1}`}
                        placeholder={isOwner ? "Your creator account" : "name@example.com"}
                        className={input}
                        readOnly={isOwner}
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        min={0.01}
                        max={100}
                        step="0.01"
                        value={split.pct}
                        placeholder="e.g. 50"
                        onChange={(event) => updateSplit(split.id, { pct: Math.max(0, Math.min(100, Number(event.target.value) || 0)) })}
                        aria-label={`Share percentage for rights holder ${index + 1}`}
                        className={input}
                      />
                    </td>
                    <td className="whitespace-nowrap text-right pr-3">{ugx(estimated)}</td>
                    <td className="whitespace-nowrap pr-2">
                      {dirty
                        ? <Chip tone="amber">Changed</Chip>
                        : <Chip tone={split.status === "accepted" ? "green" : "amber"}>{split.status === "accepted" ? "Accepted" : "Not accepted"}</Chip>}
                    </td>
                    <td className="pr-2">
                      <button
                        type="button"
                        aria-label={`Remove rights holder ${index + 1}`}
                        title={isOwner ? "Your account must remain in the split" : "Remove rights holder"}
                        disabled={isOwner}
                        onClick={() => setDraftSplits((current) => current.filter((item) => item.id !== split.id))}
                        className="px-2 text-muted hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => setDraftSplits((current) => [...current, {
            id: uid("sp"), name: "", role: "Producer", pct: 0, email: "", isOwner: false,
          }])} className={btnPrimary}>Add rights holder</button>
          <button type="button" onClick={splitEqually} disabled={!draftSplits.length} className={btn}>Split equally</button>
          <button type="button" onClick={normalize} disabled={!total} className={btn}>Normalize to 100%</button>
          {PRESETS.map(([label, preset]) => <button type="button" key={label} onClick={() => setPreset(preset)} className={btn}>{label}</button>)}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => void propose()} disabled={busy || !dirty || total !== 100} className={btnPrimary}>
            {busy ? "Sending proposal…" : "Save & send proposal"}
          </button>
          {message && <p role="status" aria-live="polite" className="text-sm text-muted">{message}</p>}
          {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
        </div>
        <div className={`${card} mt-4 p-4 text-sm text-muted`}>
          <h4 className="mb-1 font-bold text-white">How collaborator payments work</h4>
          <p>Each collaborator needs an active Creator account and must accept the exact split. Accepted changes take effect the next day; earlier earnings stay under the agreement active at that time. Each person requests payment to their own payout number. Scooobi admins review requests and record transfers after they are sent; this setup does not move money automatically.</p>
        </div>

        <p className="mt-4 text-xs text-muted">Only enter shares you are authorized to grant. Publishing requires a complete 100% allocation and an accepted agreement.</p>
      </div>

      <div>
        <h3 className="mb-3 font-bold">Ownership and rights</h3>
        <Field label="Master recording owner (℗)"><input value={song.owner} onChange={(event) => set({ owner: event.target.value })} placeholder="e.g. SLB" className={input}/></Field>
        <Field label="Composition / publishing owner"><input value={song.pline} onChange={(event) => set({ pline: event.target.value })} placeholder="Writer(s) or publisher" className={input}/></Field>
        <Field label="License"><select value={song.license} onChange={(event) => set({ license: event.target.value })} className={input}>{LICENSES.map((license) => <option key={license}>{license}</option>)}</select></Field>
        <Field label="ISRC"><div className="flex gap-2"><input value={song.isrc} onChange={(event) => set({ isrc: event.target.value.toUpperCase() })} placeholder="e.g. UGABC2600001" className={input}/><button type="button" onClick={() => set({ isrc: isrcFor(Math.floor(Math.random() * 99999)) })} className={btn}>New</button></div></Field>
        <Switch on={song.rightsConfirmed} onChange={(value) => set({ rightsConfirmed: value })} label="I own or control all rights to this recording and composition" desc="Required to publish. Uploading music you do not have rights to is not allowed."/>
      </div>
    </div>
  );
}
