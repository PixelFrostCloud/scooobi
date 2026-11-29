# Scooobi architecture: Studio and audio/video continuity

## Domain model (`lib/studio/types.ts`, `store/studio.ts`)
A **Song** is one entity with up to two renditions: `audioId` and `videoId` (blobs in IndexedDB) plus
`offset` (seconds) and `aligned`. Timeline rule: `videoTime = audioTime + offset`.
Metadata is persisted in localStorage (`sonora-studio`); binary files live in IndexedDB (`lib/studio/blob.ts`).

## Linking audio and video
1. Artist uploads audio. Later uploads the video of the same song (Media & sync tab).
2. `autoAlign()` (`lib/studio/util.ts`) decodes both soundtracks, builds 100 Hz loudness envelopes and finds the lag with the
   highest normalised cross-correlation (+/-6 s). Result: `offset` and a confidence score. Manual nudges and an A/B preview remain.
3. `lib/catalog.ts` publishes a live song as `Track` (audio) and a `Video` with `linkedTrack` + `offset`.

## Switching without restarting (`lib/sync.ts`, `components/VideoEngine.tsx`)
* Audio -> video: open the linked video **muted** at `pos + offset` while audio keeps playing. When the video fires
  `playing`, re-seek it to `audio.currentTime + offset` (small look-ahead), wait for `seeked`, then unmute video and pause audio.
* Video -> audio: set `audio.currentTime = video.time - offset`, call `audio.play()`, and only when that resolves pause/close the video.
* The outgoing element is never stopped before the incoming one is audibly running, so there is no gap.
* `prefer: "video"` persists across tracks: the next song with a video opens in video mode automatically.
* End of a linked video advances the queue like end of audio.

## Streams and earnings (`lib/meter.ts`)
One meter per song, shared by audio and video: a stream counts after 30 s of accumulated playback. Switching media resets only the
"last position", never the accumulated time, so there is no double count. Watch time is buffered and flushed every 5 s.
Earnings = counted streams x UGX 4, split by each song's share table.

## Catalog integration
`CatalogSync` mutates `tracks`, `videos`, `albums`, `artists` and `stations` in `lib/data.ts` from the studio store (debounced),
then bumps `store/catalog.ts` so the app re-renders. Object URLs are cached per asset id.

## Limits of a frontend-only build
* Files and data exist only in this browser. No other listeners, so non-self streams come from the demo simulator.
* Payments, payouts, invitations and verification are demonstrations.
* For production: object storage + transcoding (HLS/DASH, shared timeline), a server-side stream counter with fraud checks,
  and a payments provider.
