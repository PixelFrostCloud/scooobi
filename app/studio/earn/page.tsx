"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MIN_PAYOUT, RATE, songStats, totalStreams, useStudio } from "@/store/studio";
import { lastDays, num, ugx } from "@/lib/studio/util";
import { series, sumB } from "@/lib/studio/agg";
import { StudioSplitEarning, StudioSplitInvitation, ApiError, getStudioSnapshot, requestCreatorPayout, respondToStudioSplitInvitation } from "@/lib/api";
import { btn, btnPrimary, card, Chip, Empty, PageTitle, Stat, Tabs, input } from "@/components/studio/ui";
import Modal from "@/components/Modal";

type BackendEarnings = {
  ready: boolean;
  earned: number;
  balance: number;
  rate: number;
  minimum: number;
  minStreamSeconds: number;
  last30Days: number;
  payouts: any[];
  invitations: StudioSplitInvitation[];
  songEarnings: StudioSplitEarning[];
};

export default function Earn() {
  const { songs, stats, withdrawals, profile } = useStudio();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState("Overview");
  const [open, setOpen] = useState(false);
  const [amt, setAmt] = useState("");
  const [err, setErr] = useState("");
  const [pageError, setPageError] = useState("");
  const [busyInvitation, setBusyInvitation] = useState("");
  const [invitationError, setInvitationError] = useState("");
  const [backend, setBackend] = useState<BackendEarnings>({
    ready: false,
    earned: 0,
    balance: 0,
    rate: RATE(),
    minimum: MIN_PAYOUT(),
    minStreamSeconds: 30,
    last30Days: 0,
    payouts: [],
    invitations: [],
    songEarnings: [],
  });

  const refresh = async () => {
    try {
      const snapshot = await getStudioSnapshot();
      setBackend({
        ready: true,
        earned: snapshot.earnedUgx ?? 0,
        balance: snapshot.availableUgx ?? 0,
        rate: snapshot.rateUgx ?? RATE(),
        minimum: snapshot.minPayoutUgx ?? MIN_PAYOUT(),
        minStreamSeconds: snapshot.minStreamSeconds ?? 30,
        last30Days: (snapshot.splitEarnings ?? []).reduce((sum, item) => sum + item.last30DaysUgx, 0),
        payouts: snapshot.payouts ?? [],
        invitations: snapshot.splitInvitations ?? [],
        songEarnings: snapshot.splitEarnings ?? [],
      });
      setPageError("");
    } catch (reason) {
      setPageError(reason instanceof ApiError ? reason.message : "Could not load earnings and split agreements.");
    }
  };

  useEffect(() => { void refresh(); }, []);
  useEffect(() => {
    if (searchParams.get("tab") === "Invitations") setTab("Invitations");
  }, [searchParams]);

  const creatorPct = (song: { splits?: { name: string; pct: number }[] }) => song.splits?.length
    ? song.splits.filter((split) => split.name.trim().toLowerCase() === profile.artistName.trim().toLowerCase())
      .reduce((sum, split) => sum + split.pct, 0)
    : 100;
  const total = backend.ready ? backend.earned : totalStreams(stats) * RATE();
  const balance = backend.ready ? backend.balance : total - withdrawals.reduce((sum, withdrawal) => sum + withdrawal.amount, 0);
  const month = backend.ready
    ? backend.last30Days
    : Math.floor(songs.reduce((sum, song) => sum + sumB(series(stats, [song.id], lastDays(30))).streams * creatorPct(song) / 100, 0) * RATE());
  const streams = backend.ready
    ? backend.songEarnings.reduce((sum, item) => sum + item.streams, 0)
    : totalStreams(stats);
  const songRows: StudioSplitEarning[] = backend.ready
    ? backend.songEarnings
    : songs.map((song) => {
      const streamCount = songStats(stats, song.id).streams;
      return {
        songId: song.id,
        title: song.title,
        streams: streamCount,
        earnedUgx: Math.floor(streamCount * RATE() * creatorPct(song) / 100),
        last30DaysUgx: Math.floor(sumB(series(stats, [song.id], lastDays(30))).streams * RATE() * creatorPct(song) / 100),
      };
    });

  const submit = async () => {
    const amount = Math.floor(Number(amt));
    if (!profile.payout) {
      setErr("Add your personal payout number in Settings > Payout first.");
      return;
    }
    if (!amount || amount < (backend.minimum || MIN_PAYOUT())) {
      setErr(`Minimum payout is ${ugx(backend.minimum || MIN_PAYOUT())}.`);
      return;
    }
    if (amount > balance) {
      setErr("That is more than your available balance.");
      return;
    }
    try {
      await requestCreatorPayout(amount);
      await refresh();
      setOpen(false);
      setAmt("");
      setErr("");
    } catch (reason) {
      setErr(reason instanceof ApiError ? reason.message : "Payout request could not be saved.");
    }
  };

  const respond = async (id: string, response: "accept" | "decline") => {
    setBusyInvitation(id);
    setInvitationError("");
    try {
      await respondToStudioSplitInvitation(id, response);
      await refresh();
    } catch (reason) {
      setInvitationError(reason instanceof ApiError ? reason.message : "Could not update this split invitation.");
    } finally {
      setBusyInvitation("");
    }
  };

  return (
    <div>
      <PageTitle
        title="Earn"
        sub={`Scooobi currently estimates each counted stream at ${ugx(backend.rate || RATE())}.`}
        right={<button type="button" onClick={() => { setOpen(true); setErr(""); }} className={btnPrimary}>Request payout</button>}
      />
      {pageError && <p role="alert" className="mb-4 text-sm text-amber-300">{pageError} Earnings may be outdated until your connection is restored.</p>}
      <Tabs tabs={["Overview", "Per song", "Invitations", "Payouts"]} value={tab} onChange={setTab}/>

      {tab === "Overview" && (
        <>
          <div className={`${card} mb-5 grid grid-cols-2 divide-x divide-white/10 md:grid-cols-4`}>
            <Stat label="Total earned" value={ugx(total)}/>
            <Stat label="Available balance" value={ugx(balance)}/>
            <Stat label="Last 30 days" value={ugx(month)}/>
            <Stat label="Attributed streams" value={num(streams)}/>
          </div>
          <div className={`${card} p-5`}>
            <h3 className="mb-2 font-bold">How collaborator payments work</h3>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted">
              <li>A stream counts after {backend.minStreamSeconds} seconds of listening or watching.</li>
              <li>Audio and video of the same song count once per listener, song, and day.</li>
              <li>Only accepted split agreements accrue shares. Each holder&apos;s balance is calculated from their accepted percentage.</li>
              <li>Minimum payout: {ugx(backend.minimum || MIN_PAYOUT())}. Each holder requests payment to their own payout number.</li>
            </ul>
            <p className="mt-3 border-t border-white/10 pt-3 text-xs text-muted">
              Transfers are not automatic: Scooobi admins review payout requests and record the external transfer reference after payment is sent.
            </p>
          </div>
        </>
      )}

      {tab === "Per song" && (
        <div className={`${card} overflow-x-auto`}>
          {songRows.length === 0
            ? <Empty title="No song earnings yet" text="Your accepted share earnings will appear here."/>
            : <table className="w-full min-w-[560px] text-sm">
              <thead className="text-xs text-muted">
                <tr className="border-b border-white/10 text-left"><th className="p-3">Song</th><th className="text-right">Attributed streams</th><th className="text-right pr-3">Earned</th></tr>
              </thead>
              <tbody>{songRows.map((item) => (
                <tr key={item.songId} className="border-b border-white/5">
                  <td className="max-w-[300px] truncate p-3">{item.title}</td>
                  <td className="text-right">{num(item.streams)}</td>
                  <td className="text-right pr-3">{ugx(item.earnedUgx)}</td>
                </tr>
              ))}</tbody>
            </table>}
        </div>
      )}

      {tab === "Invitations" && (
        <div className="space-y-3">
          {invitationError && <p role="alert" className="text-sm text-red-300">{invitationError}</p>}
          {backend.invitations.length === 0
            ? <Empty title="No pending split proposals" text="New proposals addressed to your Creator account will appear here."/>
            : backend.invitations.map((invitation) => (
              <article key={invitation.id} className={`${card} p-5`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold">{invitation.songTitle}</h2>
                    <p className="mt-1 text-sm text-muted">
                      {invitation.owner} proposed {invitation.percentage}% as {invitation.role} · agreement v{invitation.version}
                    </p>
                  </div>
                  <Chip tone="amber">Awaiting your response</Chip>
                </div>
                <div className="mt-4 overflow-x-auto rounded-lg border border-white/10">
                  <table className="w-full min-w-[420px] text-sm">
                    <thead className="bg-white/5 text-left text-xs text-muted"><tr><th className="p-2.5">Rights holder</th><th>Role</th><th className="text-right p-2.5">Share</th></tr></thead>
                    <tbody>{invitation.participants.map((participant) => (
                      <tr key={participant.id} className="border-t border-white/5">
                        <td className="p-2.5">{participant.name}</td>
                        <td>{participant.role}</td>
                        <td className="text-right p-2.5">{participant.percentage}%</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
                <p className="mt-3 text-xs text-muted">
                  Accepting records your agreement to this version. It takes effect the day after everyone accepts; earlier earnings remain under the previous agreement. Your share accrues to your Scooobi balance and is paid only after you request a payout.
                </p>
                {!profile.payout && (
                  <p className="mt-2 text-sm text-amber-300">
                    Add your own payout number before accepting. <Link href="/studio/settings" className="underline">Open payout settings</Link>.
                  </p>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" disabled={busyInvitation === invitation.id || !profile.payout} onClick={() => void respond(invitation.id, "accept")} className={btnPrimary}>
                    {busyInvitation === invitation.id ? "Saving…" : "Accept split"}
                  </button>
                  <button type="button" disabled={busyInvitation === invitation.id} onClick={() => void respond(invitation.id, "decline")} className={btn}>Decline</button>
                </div>
              </article>
            ))}
        </div>
      )}

      {tab === "Payouts" && (
        <div className={`${card} overflow-x-auto`}>
          {backend.payouts.length === 0
            ? <Empty title="No payout requests yet" text="Your payout request history appears here."/>
            : <table className="w-full text-sm">
              <thead className="text-xs text-muted"><tr className="border-b border-white/10 text-left"><th className="p-3">Date</th><th>Destination</th><th>Status</th><th className="text-right pr-3">Amount</th></tr></thead>
              <tbody>{backend.payouts.map((payout) => (
                <tr key={payout.id} className="border-b border-white/5">
                  <td className="p-3">{new Date(payout.created).toLocaleDateString()}</td>
                  <td>{payout.number || "Personal payout number"}</td>
                  <td><Chip tone={payout.status === "paid" ? "green" : payout.status === "rejected" ? "red" : payout.status === "approved" ? "blue" : "amber"}>{payout.status}</Chip></td>
                  <td className="text-right pr-3">{ugx(payout.amount)}</td>
                </tr>
              ))}</tbody>
            </table>}
        </div>
      )}

      {open && (
        <Modal title="Request payout" onClose={() => setOpen(false)}>
          <p className="mb-3 text-sm text-muted">Available: <b className="text-white">{ugx(balance)}</b> · To your payout number: {profile.payout || "not set"}</p>
          <input inputMode="numeric" value={amt} onChange={(event) => setAmt(event.target.value)} placeholder="e.g. 25000" aria-label="Amount in UGX" className={input}/>
          {err && <p role="alert" className="mt-2 text-sm text-red-400">{err}</p>}
          <p className="mt-2 text-xs text-muted">Transfers are reviewed and sent manually. A request does not trigger an automatic transfer.</p>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={() => setOpen(false)} className={btn}>Cancel</button>
            <button type="button" onClick={() => void submit()} className={btnPrimary}>Submit request</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
