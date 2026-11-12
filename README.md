# Sonora (frontend-only music app prototype)
Run: `npm install && npm run dev`  (build: `npm run build`)
Audio: put files in `public/assets/audio/` and set `src` in `lib/data.ts`. Without a src the player shows a notice instead of faking playback.
Done: shell, library sidebar (filter/search/sort/expand/collapse/create menu), top nav, persistent player (zustand + localStorage), now-playing panel, home.
Done also: search (suggestions, history, results, browse), playlist create modal + CRUD (rename, delete, public toggle, add/remove/reorder), liked songs, recently played, artist, album pages.
Also: login, signup, forgot-password (demo-only auth), video list + video page with HTML5 player.
Also: queue, lyrics (placeholder text), library (mobile), settings, notifications, friend activity, help/legal, premium, download, mobile nav + compact/expanded mobile player.

Also: shared AudioEngine (mobile seek), podcasts + audiobooks (list/detail), radio, genres, singles, reset-password, verify-email.
Also: search over podcasts/audiobooks/videos/genres, profile + notifications dropdowns, /profile, /track/[id], /home, drag-and-drop playlist reorder, Blend/Mixed notes.
Also: tooltips on controls, Blend/Mixed auto-fill, tablet defaults (library rail, right panel closed < 1024px).
Also: folders can hold playlists, autoplay setting stops playback at end of track, Esc closes modals, optional per-track lyrics field.
Also: not-found, error and loading states, skip link, focus styles, reduced motion, sidebar groups playlists under folders.
See TESTING.md for the QA checklist and public/assets/README.md for adding media.
Creator Studio: /studio (artist registration fee, uploads, audio/video sync, lyrics sync, splits, earnings). Architecture notes: docs/ARCHITECTURE.md.
Login gate: logged-out visitors see a login popup over the app (dismiss with "Continue as guest" or log in). See components/LoginGate.tsx.