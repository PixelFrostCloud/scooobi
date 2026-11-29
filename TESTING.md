# Manual QA checklist
Run `npm install && npm run build && npm run dev`, then check:
1. Routes: /, /home, /search, /library, /liked-songs, /recently-played, /queue, /lyrics, /video, /video/v0, /podcasts, /podcasts/studio-sessions, /audiobooks, /radio, /genres, /singles, /artist/nova-reyes, /album/daylight, /track/t0, /profile, /settings, /notifications, /friend-activity, /help, /premium, /download, /login, /signup, /forgot-password, /reset-password, /verify-email, and an unknown URL (404).
2. Library "+" menu: create Playlist, Mixed Playlist, Blend, Folder. Rename, reorder (drag and arrows), add/remove songs, public toggle, delete. Reload: data persists.
3. Player: set a `src` on a track, then play/pause, seek, volume, shuffle, repeat, next/previous, queue. Navigate between pages: playback continues.
4. Search: type in the top bar (suggestions), press Enter, try each filter chip, try a query with no results, check history.
5. Responsive: widths 1920, 1440, 1024, 768, 390. No horizontal scroll; mobile nav, compact and expanded player.
6. Keyboard: Tab through top bar and player, Esc closes modals, skip link works.
7. DevTools console: no errors or hydration warnings.

## Added routes and dialogs (round 2)
/playlists, /albums, /artists, /genre/[id] (e.g. /genre/pop), /section/[id] (favorite-artists, jump-back-in, albums, recommended, top-mixes), /concerts, /account, /settings/playback, /legal, /help, /help/[topic] (account, playing, playlists, premium, privacy), /blend.
Dialogs: track menu (right-click or "..." on any song row), delete-playlist confirm, share, keyboard shortcuts (press ?), About, Edit profile.

## Round 3
/podcasts/studio-sessions/0, /audiobooks/the-quiet-harbor/1, /artist/nova-reyes/discography, /user/alex. Also: storage notice (clear localStorage "sonora-consent" to see it again), login prompt when a logged-out visitor uses "+" (choose Continue as guest), and the "..." app menu (View / Playback / Account / Help).

## Round 4
Profile photo (Profile > Edit profile) appears in the top-bar avatar and profile header. Playlist cover (playlist "+" circle or ... > Edit details) appears in the playlist header, Your Library and Recents. Episode pages play audio once an `audio` list is set on a show.

## Round 5
Full-screen player (maximize icon in the player; Esc exits), miniplayer (icon next to it), sleep timer ("..." menu > Sleep timer), Play next (song menu), queue reorder arrows, search/sort inside playlists and Liked Songs, episode speed and 15s skip, Settings > Your data (export, import, reset), Recently played > Clear history.

## Round 6
/welcome and /about (public, no app shell), /premium plans + /premium/checkout?plan=individual (validation only), /account tabs (Security, Plan, Recover playlists, Apps, Redeem) and /account/recover, /help/contact, /shows (follow a show first). Right-click items in Your Library (rename, move to folder, delete, share). Queue and friends icons now open the right panel on wide screens (Queue view, Friend Activity view). Download on a playlist or album shows the Premium prompt. Cookie "Settings" opens the storage settings dialog.

## Round 7
Toasts (like a song, add to queue/playlist, follow). Library "Recents" menu: Sort by (Recents, Recently Added, Alphabetical, Creator) and View as (Compact, List, Grid). Search: Top result card + Songs side by side, new chip order. Track table header on playlists, albums, Liked Songs and mixes. /mix/dance-mix, /concerts/dec12 (+ Get tickets dialog), /onboarding (after signup verify), /episodes (save an episode first), song menu > Show credits, album page "..." menu.

## Round 8
Artist page (new layout, "..." menu with Follow, Don't play this artist, artist radio, Report, Share > Copy link / Embed), lyrics page (click a line to jump, Up/Down keys, text size, Auto-scroll), right panel views: Connect (connect icon), Listening activity (friends icon; turn on in Settings), "Listen from your speaker" tip (first play), library: drag the edge between Your Library and the main content (narrower than 160px collapses, wider than 640px expands), expand button (full-width grid with Create pill), Esc/keyboard: focus the divider and use Left/Right arrows.

## Round 9 (video)
Open /video: cards preview the first 6 seconds muted while visible. Open a video: the bottom bar switches to video controls (back/forward 10s, previous/next video, play/pause, seek, speed, volume, miniplayer, full screen, close). Navigate away while playing: it continues in a draggable miniplayer. Press the audio play button on any song: the video closes. Keyboard: Space, left/right, M, F. Demo clips are generated test animations with a soft tone (public/assets/video/v0-v5.mp4).

## Round 10 (Creator Studio)
Profile menu > Creator Studio > /studio/join (fee form, demo) > Studio. Upload an audio file, fill details, add a video later and check Media & sync (auto-align, nudge, A/B preview). Sync lyrics (Tap sync, Enter). Set splits to 100%, confirm rights, add a cover, publish. Back in Scooobi: play the song, use the Audio | Video toggle in the player bar (position must not restart). After 30 s of playback the stream count and UGX 4 earning appear in Studio. Also: albums (tracklist, media overview, publish), analytics, earn (withdraw), community (simulate activity on the dashboard first), radio, customization, settings (team, payouts), search and notifications in the top bar.

## Round 11 (video page)
Open /video/v1: the video is pinned at the top; scroll down and it stays. Details and "Up next" sit below. Resize from 360px to 1920px. On phones, controls sit under the video. The bottom bar thumbnail plays a live muted copy of the video. "Night Drive", "Golden Hour", "Slow Tide", "Static Bloom" and "Afterglow" songs are linked to their videos: use the Audio | Video switch (bottom bar and video page) while playing; position must not restart. If /assets/video files are missing the app falls back to embedded low-res copies.

## Round 12 (Admin)
Use the configured Django superuser at `/admin/login`; there are no seeded admin credentials. From Team & roles, grant an existing active account a role, then verify that account can access only its permitted sections and that disallowed API requests return 403. Verify role removal and account disable also revoke access, and that the configured superuser cannot change its own access.

The connected Django workflows can be exercised with real test accounts: Users, Creator identity/application review, Songs, Podcast and playlist approvals, Payout status, and Platform controls. Packages, banners, announcements, notifications, several catalog/moderation actions, and the admin activity log still contain browser-local demo behavior; changes there are not durable and should not be validated as production operations.
