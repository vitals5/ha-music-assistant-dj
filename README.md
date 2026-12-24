<p align="center">
  <img src="https://raw.githubusercontent.com/vitals5/ha-music-assistant-dj/main/docs/logo.jpg" alt="Music Assistant DJ Desk Logo" width="380" />
</p>

<h1 align="center">Music Assistant DJ Desk for Home Assistant</h1>

<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=vitals5&repository=ha-music-assistant-dj&category=integration"><img src="https://my.home-assistant.io/badges/marketplace_repository.svg" alt="Open your Home Assistant instance and open a repository in the Marketplace."></a>
</p>

<p align="center">
  <a href="https://www.home-assistant.io/integrations/marketplace/"><img src="https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg" alt="Home Assistant Marketplace Custom"></a>
  <a href="https://github.com/vitals5/ha-music-assistant-dj/releases"><img src="https://img.shields.io/github/v/release/vitals5/ha-music-assistant-dj?color=blue" alt="GitHub Release"></a>
  <a href="https://www.home-assistant.io/"><img src="https://img.shields.io/badge/Home%20Assistant-2024.10%2B-blue.svg" alt="Home Assistant"></a>
</p>

Standalone, Home-Assistant-Marketplace-compatible integration for the DJ Mode backend in the Music Assistant fork ([`vitals5/server`](https://github.com/vitals5/server), branch `build/ha-dj-mode`). Registers a Traktor-inspired 2-deck sidebar panel (**DJ Desk**), a zero-config installable **Standalone PWA** ([`https://ma-dj.vs-net.uk/`](https://ma-dj.vs-net.uk/)), and a strictly isolated **QR-Code Guest Mode** (`/guest`) — 100% local, zero external CDNs, no Music Assistant credentials in the browser.

<p align="center">
  <img src="https://raw.githubusercontent.com/vitals5/ha-music-assistant-dj/main/docs/screenshots/desktop-overview.png" alt="Music Assistant DJ Desk – Desktop Overview" width="100%" />
</p>

---

## Table of Contents

- [Screenshots](#screenshots)
- [Architecture & Security](#architecture--security)
- [UI & Feature Guide (v0.6.0)](#ui--feature-guide-v060)
  - [Top Bar & Global Controls](#top-bar--global-controls)
  - [Deck A (On Air / Live)](#deck-a-on-air--live)
  - [Center Mixer & Sticky Mini-Transition-Bar](#center-mixer--sticky-mini-transition-bar)
  - [Deck B (Cue / Preview)](#deck-b-cue--preview)
  - [Queue & Sources Browser](#queue--sources-browser)
- [Standalone PWA (`ma-dj.vs-net.uk`)](#standalone-pwa-ma-djvs-netuk)
- [Guest Mode via QR Code (`/guest`)](#guest-mode-via-qr-code-guest)
- [Home Assistant Reference](#home-assistant-reference)
  - [Entities](#entities)
  - [WebSocket API](#websocket-api)
  - [HTTP Endpoints](#http-endpoints)
  - [Repository Structure](#repository-structure)
- [Music Assistant Server Fork Requirements & Upstream PRs](#music-assistant-server-fork-requirements--upstream-prs)
- [Installation](#installation)
- [Example Automation (WLED BPM Sync)](#example-automation-wled-bpm-sync)
- [Troubleshooting](#troubleshooting)
- [Development & Testing](#development--testing)

---

## Screenshots

<table align="center">
  <tr>
    <td align="center"><img src="https://raw.githubusercontent.com/vitals5/ha-music-assistant-dj/main/docs/screenshots/deck-a.jpg" alt="Top Bar &amp; Deck A" width="240" /><br /><strong>Top Bar &amp; Deck A</strong></td>
    <td align="center"><img src="https://raw.githubusercontent.com/vitals5/ha-music-assistant-dj/main/docs/screenshots/mixer.jpg" alt="Center Mixer" width="240" /><br /><strong>Center Mixer</strong></td>
    <td align="center"><img src="https://raw.githubusercontent.com/vitals5/ha-music-assistant-dj/main/docs/screenshots/deck-b.jpg" alt="Deck B (Cue / Preview)" width="240" /><br /><strong>Deck B (Cue / Preview)</strong></td>
  </tr>
</table>

<table align="center">
  <tr>
    <td align="center"><img src="https://raw.githubusercontent.com/vitals5/ha-music-assistant-dj/main/docs/screenshots/queue.jpg" alt="Queue / Up Next" width="240" /><br /><strong>Queue (Up Next)</strong></td>
    <td align="center"><img src="https://raw.githubusercontent.com/vitals5/ha-music-assistant-dj/main/docs/screenshots/search-playlists.jpg" alt="Search &amp; Sources" width="240" /><br /><strong>Search &amp; Sources</strong></td>
    <td align="center"><img src="https://raw.githubusercontent.com/vitals5/ha-music-assistant-dj/main/docs/screenshots/guest-pwa.jpg" alt="Guest Mode &amp; PWA App" width="240" /><br /><strong>Guest Mode &amp; PWA App</strong></td>
  </tr>
</table>

---

## Architecture & Security

All browser traffic terminates at Home Assistant. The browser never connects directly to Music Assistant and never receives Music Assistant credentials.

```mermaid
flowchart LR
  subgraph Clients["Browser & Mobile Clients"]
    HA_UI["HA Sidebar Panel (ma-dj-panel.js)"]
    PWA["Standalone PWA (ma-dj.vs-net.uk)"]
    GUEST["Guest Smartphones (/guest)"]
  end

  subgraph HA["Home Assistant (custom_components/ma_dj)"]
    WS["HA WebSocket API (ma_dj/*)"]
    PROXY["Authenticated Proxies (/api/ma_dj/preview, /image)"]
    GAPI["Guest API (/api/ma_dj/guest/*)"]
    PWA_EP["PWA & OAuth2 Proxy (/ma-dj-app/*)"]
    COORD["MaDjCoordinator & GuestManager"]
    STORE[".storage/ma_dj_guest_state"]
  end

  subgraph MA["Music Assistant Fork (vitals5/server · build/ha-dj-mode)"]
    MACORE["WS API & Player Queues (flow_transition, config)"]
    MAPREV["Preview Routes (/preview?token=...)"]
    FLOW["Continuous Flow Mixer & Live Transition Pipeline"]
  end

  HA_UI --> WS
  HA_UI --> PROXY
  PWA --> PWA_EP
  PWA --> WS
  PWA --> PROXY
  GUEST --> GAPI
  WS --> COORD
  PROXY --> COORD
  GAPI --> COORD
  COORD --> STORE
  COORD -->|"music-assistant-client (WS)"| MACORE
  PROXY -->|"SSRF-locked HTTP stream"| MAPREV
  MACORE --> FLOW
```

### Zero-CORS & Security Guarantees
- **No MA credentials in the browser:** `MaDjCoordinator` maintains a single server-side `music-assistant-client` WebSocket connection using your configured admin token.
- **Signed proxy URLs:** Cover art and audio previews use Home Assistant's `auth/sign_path` mechanism for `/api/ma_dj/image` and `/api/ma_dj/preview` — avoiding repeated unauthenticated requests and Home Assistant IP bans.
- **SSRF-locked proxies:** Both `/api/ma_dj/preview` and `/api/ma_dj/image` strictly restrict upstream requests to the configured Music Assistant server origin.
- **Strict CORS isolation:** The OAuth2 token exchange proxy (`/ma-dj-app/oauth/token`) restricts CORS exclusively to `https://ma-dj.vs-net.uk` and `https://vitals5.github.io`.
- **Guest isolation:** All guest endpoints require a valid party session token and HMAC-signed `HttpOnly` cookie, and never expose HA tokens, MA endpoints, volume, transport stop/pause, cue preview, or DJ settings.

---

## UI & Feature Guide (v0.6.0)

The interface uses a high-contrast dark Traktor-inspired club theme (cyan/blue for Deck A, orange/amber for Deck B, red for On-Air/warnings, green for Sync/Active), responsive from desktop and landscape tablets down to portrait smartphones. It automatically follows your Home Assistant language (**English** or **German**) with an inline switcher in the standalone PWA and Guest Mode.

### Top Bar & Global Controls
- **Player / Queue selector:** Lists only available players/queues that support continuous Flow Mode or crossfade, with a live `FLOW` badge.
- **DJ Mode master switch (`dj_mode_enabled`):** Toggles the entire DJ Mode feature set in Music Assistant without discarding stored DJ preferences.
- **Flow Master Limiter LED (`flow_master_limiter`):** Toggles peak limiting (95% full scale) for continuous flow streams and crossfades.
- **Crossfade duration slider (`crossfade_duration`):** Direct `3–15 s` control applied on the next transition.
- **Live Transitions toggle (`dj_live_transitions`):** Enables isolated live crossfades for internet radio and realtime sources (radio ↔ track, radio ↔ radio).
- **Guests & App button:** Opens the Guest Mode & Standalone PWA modal (shows `OFF` or `ACTIVE · X guests` badge).
- **Language switch (PWA / Guest):** Toggle between **EN** and **DE** directly in the interface.

### Deck A (On Air / Live)
- **Track header:** Album art (with automatic `onerror` icon fallback), title, artist, BPM badge, and Camelot key badge (from Music Assistant analysis when available).
- **Remaining & media time:** Large remaining-time display (`-01:24`) that blinks red during the last `15 s`, plus current elapsed media time and intro-skip / cue offset indicator.
- **Interactive progress & phase bar:** Shows current playback position, supports tap/drag seeking on seekable tracks, and highlights the trailing crossfade/outro zone.
- **Prominent Play / Pause button:** Easy touch access directly on Deck A.
- **Status pills:** `INTRO SKIPPED`, `OUTRO ARMED`, and `FLOW ACTIVE`.
- **Live Radio mode:** Automatically replaces the remaining-time countdown with a red `● LIVE` badge and displays the active ICY stream title when metadata is available.

### Center Mixer & Sticky Mini-Transition-Bar
- **`TRANSITION NOW` button:**
  - Stops and closes **all** active local browser and proxy preview streams before calling the server so single-stream providers can release their slot.
  - Invokes strictly `player_queues/flow_transition` with `queue_id`, `source_item_id` (Deck A), `queue_item_id` (Deck B), and optional `seek_position` (cue in whole seconds).
  - Displays the active transition countdown **only** when the server returns `status == "accepted"` (never falls back to `play_index` when a flow mix is refused).
  - Shows a dedicated live pre-roll buffering indicator (`Buffering livestream & fading…`) when targeting a live radio station.
  - **Hard-Cut Fallback:** When Flow Mode, queue crossfade, `crossfade_on_skip`, or `dj_live_transitions` (for live targets) is inactive, the button switches cleanly to a direct switch (`play_index`) with an inline diagnostic chip explaining why a blend isn't active.
  - **Auto-Crossfade countdown:** Shows `AUTO-CROSSFADE IN Xs` when approaching the end of Deck A, and `CROSSFADING` during the active overlap.
  - Debounced for `1.5 s` after click to prevent accidental double-triggers.
- **Sticky Mini-Transition-Bar:**
  - Zero-layout-shift `position: sticky` bar driven by an `IntersectionObserver` on the main `TRANSITION NOW` button.
  - Appears automatically on mobile/scrolling whenever the main button leaves the viewport (while Deck B differs from Deck A or a transition is active).
  - Displays Deck A remaining time (`-03:11` / `● LIVE`), Deck B target title + badge (`CUE`, `AUTO`, `LIVE`, or `CUT`), and a compact transition button showing a whole-second countdown (`🌊 5s` / `📡 5s`). Tap the info side to scroll back to the mixer.
- **4 Transition Preset Pads:**
  - `Standard` — native Smart Crossfade (when analysis + ≥8 s audio are available) or standard equal-power overlap.
  - `Club Bass-Swap` — blends mids/highs over the full overlap and swaps bass lines via a 250 Hz zero-phase split (aligned to an incoming downbeat when available).
  - `Quick-Cut` — caps overlap at `1.5 s` for sharp drops.
  - `Echo-Out` — applies a bounded delay/low-pass tail on the outgoing track inside the overlap.
  - *(Note: When **Adaptive Crossfade** is enabled, it dynamically chooses the preset per boundary; the selected pad acts as fallback when BPM data is missing.)*
- **Smart Toggles:**
  - `Adaptive Crossfade` (`dj_adaptive_transitions`) — compares cached Smart Fades BPMs with half-/double-time normalization: `≤ 12%` → Bass-Swap, `≤ 20%` → Echo-Out, `> 20%` → Quick-Cut.
  - `BPM Sync` (`dj_bpm_sync`) — applies FFmpeg `atempo` on the incoming overlap for differences up to `±6%` (clamped `0.94–1.06`) during adaptive bass swaps.
- **Intro-Skip & Outro-Trim quick selects:**
  - Intro Skip (`dj_intro_skip_mode`): `off`, `silence`, `quiet_intro`, `aggressive`, `drum_beat` (detects 4 consistent kick/snare attacks with 200 ms preroll). Max scan window (`dj_intro_skip_max_seconds`): `5–45 s` (default `20 s`, capped at 25% of track length).
  - Outro Trim (`dj_outro_trim_mode`): `off`, `silence` (-40 dBFS), `energy_drop` (-20 dBFS) — triggers an early crossfade after 2 uninterrupted quiet seconds within the final `25 s`.
- **Master Volume Fader:** Vertical/touch slider with precision `−` / `+` (`±1%`) step buttons and Mute toggle.

### Deck B (Cue / Preview)
- **Automatic & manual loading:** Tracks the next upcoming queue item automatically or loads any track chosen from the Queue or Search tabs.
- **BPM & delta badge:** Displays Deck B BPM plus normalized percentage difference relative to Deck A (green = Bass-Swap compatible, yellow = Echo-Out, red = Quick-Cut).
- **Deck B Lock:** Optional toggle that prevents guests from overwriting Deck B while the host is cueing a track.
- **Full-Track Seekable Cue Preview (Tracks):**
  - Requests authorized AAC windows via `music/tracks/cue_preview` (`5–45 s`, default `30 s`, `60 s` server token TTL).
  - Supports scrubbing across the **entire track length** — jumping outside the active window seamlessly requests a new window centered on the target position.
  - Plays locally in the browser through `/api/ma_dj/preview` using the Web Audio API (with `<audio>` element fallback for mobile browsers) and computes a local RMS waveform fallback when Music Assistant waveform data is unavailable.
  - Independent local preview volume slider.
- **Live Radio Preview:**
  - Streams live stations via `music/radios/live_preview` through `/api/ma_dj/preview` using chunked streaming (no `Accept-Ranges`, `10 min` hard cap per session).
  - Displays a loading spinner while connecting, aborts the upstream connection immediately on stop/track change/`TRANSITION NOW`, and replaces the scrub/cue controls with a `LIVE STREAM – NO CUE-POINT` bar.
  - **Single-Stream Conflict Guard:** Returns `409 Conflict` and disables `CUE LISTEN` with a clear tooltip when Deck A is actively playing from a single-stream-only provider on the same instance (preventing Deck B preview from killing live room audio).
- **Cue-Point controls:**
  - `SET CUE`: stores the current preview position as `cue_position` for the next transition.
  - Precision nudge buttons: `-1s`, `-0.2s`, `+0.2s`, `+1s`.
  - `JUMP CUE` (jumps local preview to the saved cue) and `CLEAR CUE` (restores automatic intro skip).
  - Automatically disabled with tooltip on live radio / non-seekable streams.

### Queue & Sources Browser
- **Tab 1 — Queue (Up Next):**
  - **No 249-track cap:** `MaDjCoordinator` paginates `player_queues/items` starting from `current_index` (`QUEUE_PAGE_SIZE = 500`, up to `20` pages / `10,000` tracks) and the UI renders progressively with a "Show more" expander.
  - **Playback controls:** **Shuffle** toggle (`player_queues/shuffle`), **3-way Repeat** (`Off` / `1 Track` / `All` via `player_queues/repeat`), and **Clear Queue** (`player_queues/clear`) with inline confirmation.
  - **Per-row actions:** `📌 Pin` (protects row from guest vote sorting), `To Deck B` (moves to **#1** directly after Deck A and loads into Deck B so Deck B stays synchronized with the next track in the queue), `+ Add to Set` (progressive set builder: lines up the first clicked track right after Deck B and each subsequent click right after the last staged track, labeled with `SET #1`, `SET #2`, … badges and a `Set: N · ✕` cursor-reset chip next to Shuffle/Repeat), `✕ Remove`, live guest vote badge, and cover `onerror` fallback.
  - **Drag & Drop reordering:** Touch- and mouse-friendly drag handle with automatic edge scrolling. Dragging a track to position #1 updates Deck B automatically, and reordering staged tracks dynamically re-numbers their `SET #` badges.
- **Tab 2 — Search & Sources:**
  - Multi-provider search across **`track`**, **`radio`**, **`playlist`**, and **`album`** media types.
  - Dedicated **Radio Browser & genre filtering** (`radios`, `radio_genres`).
  - Interactive browsing of playlists, albums, and provider folders (`browse`, `playlist_tracks`, `album_tracks`).
  - **Track & container enqueue:** Individual search tracks offer `To Deck B` (#1), `+ Add to Set` (appends to the active staged set), and `+ Queue` (end of queue); entire folders, playlists, or albums offer `+ Queue` and `↑ Play Next`.

---

## Standalone PWA (`ma-dj.vs-net.uk`)

DJ Desk ships as a zero-config standalone Progressive Web App deployed via GitHub Pages to:

```text
https://ma-dj.vs-net.uk/
```

- **Installs alongside Home Assistant:** Because `ma-dj.vs-net.uk` runs on its own origin, **Chrome / Edge (Windows, macOS, Android)** and **Safari (iOS / iPadOS)** install DJ Desk as a dedicated fullscreen app even when Home Assistant itself is already installed as a PWA.
- **In-app Install button:** Open **Guests & App → PWA App** when running in a browser (non-standalone mode) to trigger the native install prompt (early `beforeinstallprompt` capture is built in) or see iOS/Safari instructions.
- **No manual CORS or long-lived tokens:** Communication runs over Home Assistant's native WebSocket (`/api/websocket`). Standard OAuth2 sign-in (including 2FA / passkeys) exchanges and refreshes tokens via `/ma-dj-app/oauth/token`, restricted by CORS exclusively to `https://ma-dj.vs-net.uk` and `https://vitals5.github.io`.
- **One-click launch from HA:** Open **Guests & App → PWA App** in the sidebar panel and click **Open in PWA (`ma-dj.vs-net.uk`)**, which pre-fills your Home Assistant HTTPS URL.
- **Local same-origin fallback:** The identical PWA bundle is served directly from your Home Assistant instance at `https://<your-ha-host>/ma-dj-app/`.
- **Cache busting:** Service worker cache (`ma-dj-pwa-v0.6.0`) automatically refreshes on each release.

---

## Guest Mode via QR Code (`/guest`)

Let party guests search songs, submit requests, upvote the queue, and optionally skip — **without** Home Assistant logins, Music Assistant credentials, or access to host controls.

### Security Architecture
- All temporary party state (party token, HMAC signing secret, expiry, permissions, votes, pinned items, inbox, cooldowns) lives **strictly inside Home Assistant** (`.storage/ma_dj_guest_state`, debounced via HA `Store`), surviving HA restarts without touching `vitals5/server`.
- Guest endpoints under `/api/ma_dj/guest/*` run with `requires_auth = False` and enforce a shared security gate:
  1. Guest Mode enabled and not expired.
  2. Constant-time party token check + HMAC-signed `ma_dj_guest_session` cookie (`HttpOnly; SameSite=Lax`, `Secure` over HTTPS) bound to the active party token — rotating the token immediately disconnects all guests.
  3. Server-side opt-in permission flags (`403 Forbidden` when disabled).
  4. Per-guest request cooldown, global & per-guest skip cooldowns, minimum track-elapsed skip guard, and IP brute-force protection (`10` failed session attempts/min → `429 Too Many Requests` with `Retry-After`).
- **Strictly blocked for guests:** Volume, mute, pause/stop, player selection, DJ settings, cue scrubbing, and the Deck B audio preview proxy.

### Host Controls
Click **Guests** in the DJ Desk top bar:
- **Session & QR:** Master toggle, customizable party title, optional auto-expiration (`4 / 8 / 12 / 24 h`), locally rendered SVG QR code for `https://ma-dj.vs-net.uk/guest?token=<PARTY_TOKEN>` (with fullscreen mode for tablets/TVs and copy link), optional local Wi-Fi URL (`/ma-dj-app/guest?token=...`), and **Rotate token / Disconnect all** (invalidates all sessions and clears votes/pins/inbox).
- **Permissions & Cooldowns (live toggles, synced in real time via SSE):**
  | Flag | Default | Description |
  | --- | --- | --- |
  | `guest_allow_queue_add` | `true` | Search tracks and append to the queue (or auto-upvote duplicates). |
  | `guest_require_approval` | `false` | **Inbox mode:** requests wait in the host inbox for approve/reject. |
  | `guest_allow_play_next` | `false` | Insert a track directly after Deck A. |
  | `guest_allow_load_deck_b` | `false` | Load a track directly onto Deck B (honors **Deck B Lock**). |
  | `guest_allow_skip` | `false` | Trigger a smooth crossfade flow skip onto Deck B. |
  | `request_cooldown_seconds` | `300` | Min seconds between requests per guest (`5 min`). |
  | `skip_track_min_elapsed_seconds` | `30` | Min elapsed Deck A time before a guest skip is allowed. |
  | `skip_global_cooldown_seconds` | `60` | Global cooldown across all guests between skips. |
  | `skip_guest_cooldown_seconds` | `900` | Personal skip cooldown per guest (`15 min`). |
- **Inbox:** Approve pending requests (up to `100` items) as `+ Queue`, `Play Next`, or `Deck B`, or reject them.

### Queue Voting, Auto-Sorting & Real-Time Sync
- Each guest can toggle one upvote per upcoming track; requesting a track that is already in the queue automatically adds an upvote without consuming the request cooldown.
- Auto-sorting runs strictly starting at `current_index + 2` (after Deck A and Deck B). **Deck A, Deck B, and host-pinned items (`📌`) are never moved**, and ties keep FIFO order.
- Played or removed tracks are automatically pruned from `votes` and `pinned_items`.
- Both host WebSocket clients and Guest Mode SSE clients (`/api/ma_dj/guest/events`) update automatically whenever decks, queue order, permissions, or votes change.

---

## Home Assistant Reference

### Entities

All entities expose Home Assistant translations in English and German and can be used directly in automations, dashboards, and light-sync setups (e.g. WLED).

| Entity ID | Domain / Key | Description |
| --- | --- | --- |
| `switch.music_assistant_dj_desk_dj_mode` | `dj_mode_enabled` | Master switch for DJ Mode on the connected Music Assistant server. |
| `switch.music_assistant_dj_desk_flow_master_limiter` | `flow_master_limiter` | Toggles the continuous flow / crossfade peak limiter (95% FS). |
| `select.music_assistant_dj_desk_transition_preset` | `dj_transition_preset` | `standard`, `club_bass_swap`, `quick_cut`, `echo_out`. |
| `select.music_assistant_dj_desk_intro_skip_mode` | `dj_intro_skip_mode` | `off`, `silence`, `quiet_intro`, `aggressive`, `drum_beat`. |
| `select.music_assistant_dj_desk_outro_trim_mode` | `dj_outro_trim_mode` | `off`, `silence`, `energy_drop`. |
| `sensor.music_assistant_dj_desk_active_bpm` | Deck A BPM | Current track BPM (with deck/title attributes). |
| `sensor.music_assistant_dj_desk_active_preset` | Active preset | Effective preset (`standard`, `club_bass_swap`, `quick_cut`, `echo_out`, or `off`) plus full DJ config attributes. |
| `sensor.music_assistant_dj_desk_queue_status` | Queue status | Active queue status plus `outro_armed` and deck/queue attributes. |

### WebSocket API

All commands are registered in [`websocket_api.py`](custom_components/ma_dj/websocket_api.py) and constants are defined in [`const.py`](custom_components/ma_dj/const.py).

| Command | Purpose |
| --- | --- |
| `ma_dj/subscribe_state` | Subscribe to live snapshots (active player, Deck A/B capabilities & status, progress, queue items, DJ config, guest summary). |
| `ma_dj/set_config` | Update any allowed DJ config key (`dj_mode_enabled`, `flow_master_limiter`, `crossfade_on_skip`, `crossfade_duration`, `dj_transition_preset`, `dj_adaptive_transitions`, `dj_bpm_sync`, `dj_intro_skip_mode`, `dj_intro_skip_max_seconds`, `dj_outro_trim_mode`, `dj_live_transitions`). |
| `ma_dj/trigger_transition` | Close active previews and invoke `player_queues/flow_transition` (with optional `seek_position`); supports hard-cut fallback when flow mixing is inactive. |
| `ma_dj/queue_action` | Actions: `move`, `remove`, `clear`, `play_next`, `load_deck_b`, `stage_next`, `clear_set`, `add`, `shuffle`, `repeat`, `search`, `playlists`, `playlist_tracks`, `album_tracks`, `radios`, `radio_genres`, `browse`. |
| `ma_dj/set_volume` | Set player volume or mute state. |
| `ma_dj/select_player` | Switch the active Flow/crossfade-capable target player/queue. |
| `ma_dj/set_crossfade` | Toggle `crossfade_enabled` on the active queue. |
| `ma_dj/transport` | Transport control (`play`, `pause`, `play_pause`). |
| `ma_dj/seek` | Seek Deck A playback position. |
| `ma_dj/get_waveform` | Fetch cached/analyzed waveform bins (default `160` bins) for Deck B. |
| `ma_dj/set_deck_b` | Explicitly select/clear the item loaded in Deck B (and manage Deck B Lock). |
| `ma_dj/guest_config_get` | Read current guest session config, permissions, cooldowns, active guest count, and inbox. |
| `ma_dj/guest_config_set` | Update guest master switch, party title, expiry, permissions, cooldowns, or Deck B Lock. |
| `ma_dj/guest_rotate_token` | Generate a new party token, invalidate all active guest cookies, and clear votes/pins/inbox. |
| `ma_dj/guest_inbox_action` | `approve` (as `add`, `play_next`, or `load_deck_b`) or `reject` a queued guest request. |
| `ma_dj/queue_pin_item` | Pin or unpin a queue item so guest vote sorting cannot move it. |

### HTTP Endpoints

| Method & Path | Auth | Purpose |
| --- | --- | --- |
| `GET /api/ma_dj/preview` | Signed HA path / HA auth | Audio preview proxy for Deck B (`music/tracks/cue_preview` 5–45 s windows and chunked `music/radios/live_preview`, `409 Conflict` on single-stream conflicts). |
| `GET /api/ma_dj/image` | Signed HA path / HA auth | SSRF-locked cover-art proxy to the configured MA server. |
| `GET /ma-dj-app` · `/ma-dj-app/` | Public SPA shell | Local same-origin standalone PWA (redirects `/ma-dj-app` → `/ma-dj-app/`). |
| `GET /ma-dj-app/guest` · `/ma-dj-app/guest/` | Public SPA shell | Local same-origin Guest Mode UI. |
| `GET /ma-dj-app/{filename:.*}` | Public static asset | Built PWA JS, manifest, icons, and service worker. |
| `POST /ma-dj-app/oauth/token` | OAuth2 + strict CORS | Token exchange/refresh proxy restricted to `https://ma-dj.vs-net.uk` and `https://vitals5.github.io`. |
| `POST /api/ma_dj/guest/session` | Party token | Validates party token (IP brute-force limited), sets HMAC `ma_dj_guest_session` cookie, returns initial permissions & state. |
| `GET /api/ma_dj/guest/state` | Guest cookie / token | Trimmed live state (Deck A, Deck B, queue with vote counts & `user_voted`, permissions, cooldowns). |
| `GET /api/ma_dj/guest/events` | Guest cookie / token | Server-Sent Events (SSE) stream for live updates. |
| `GET /api/ma_dj/guest/search` | Guest cookie / token | Rate-limited track search (`20` results max, `20` searches/min). |
| `POST /api/ma_dj/guest/request` | Guest cookie / token | Submit track request (`add`, `play_next`, or `load_deck_b`); auto-upvotes duplicates or queues into inbox. |
| `POST /api/ma_dj/guest/vote` | Guest cookie / token | Toggle upvote for a queue item and trigger auto-sorting from `current_index + 2`. |
| `POST /api/ma_dj/guest/skip` | Guest cookie / token | Trigger a flow skip onto Deck B when `guest_allow_skip` and all cooldown guards pass. |
| `GET /api/ma_dj/guest/image` | Guest cookie / token | SSRF-locked cover-art proxy for guest views. |

### Repository Structure

```text
ha-music-assistant-dj/
├── hacs.json
├── pyproject.toml
├── README.md
├── docs/
│   ├── logo.jpg
│   └── screenshots/                    # deck-a, mixer, deck-b, queue, search-playlists, guest-pwa
├── custom_components/
│   └── ma_dj/
│       ├── __init__.py                 # Integration setup, panel & view registration
│       ├── config_flow.py              # UI setup (MA URL, admin token, default player)
│       ├── const.py                    # Constants, WS names, defaults, enums
│       ├── coordinator.py              # MA WS listener, pagination, metadata/waveform caches
│       ├── websocket_api.py            # 16 HA WebSocket commands (17 queue actions)
│       ├── preview_proxy.py            # Track cue & live radio audio proxy + image proxy
│       ├── pwa.py                      # /ma-dj-app/* static routes & OAuth2 CORS proxy
│       ├── guest_manager.py            # HA Store persistence, tokens, votes, pins, inbox, cooldowns
│       ├── guest_api.py                # Isolated /api/ma_dj/guest/* REST + SSE views
│       ├── switch.py                   # dj_mode, flow_master_limiter
│       ├── select.py                   # transition_preset, intro_skip_mode, outro_trim_mode
│       ├── sensor.py                   # active_bpm, active_preset, queue_status
│       ├── brand/                      # Marketplace/HACS icon assets
│       ├── strings.json & translations/{de,en}.json
│       └── frontend/
│           ├── ma-dj-panel.js          # Built HA sidebar bundle
│           └── pwa/                    # Built standalone PWA + ma-dj-guest.js + sw.js
├── frontend_src/                       # Lit + TypeScript + Vite source
│   ├── package.json
│   ├── vite.config.ts & vite.guest.config.ts
│   ├── src/
│   │   ├── ma-dj-panel.ts              # Root panel, top bar, sticky mini-transition-bar
│   │   ├── components/
│   │   │   ├── deck-live.ts            # Deck A
│   │   │   ├── deck-cue.ts             # Deck B (cue preview, live radio, waveform)
│   │   │   ├── mixer-center.ts         # Transition button, presets, smart toggles, volume
│   │   │   ├── queue-browser.ts        # Queue, shuffle/repeat, DnD, search/radio/browse
│   │   │   └── guest-modal.ts          # QR code, permissions, cooldowns, inbox, PWA install
│   │   ├── guest/ma-dj-guest.ts        # Mobile-first /guest app
│   │   ├── styles/traktor-theme.ts
│   │   └── utils/{dj-helpers,i18n}.ts
│   └── tests/                          # vitest unit & DOM tests
└── tests/                              # pytest backend tests
```

---

## Music Assistant Server Fork Requirements & Upstream PRs

The integration connects to the DJ Mode extensions maintained in [`vitals5/server`](https://github.com/vitals5/server) (branch `build/ha-dj-mode`) and packaged for Home Assistant OS via [`vitals5/ha-music-assistant-fork`](https://github.com/vitals5/ha-music-assistant-fork).

| Server Capability | Branch / Origin | Used by DJ Desk For |
| --- | --- | --- |
| Manual skip crossfade & auto continuous flow | `feat/manual-skip-crossfade` | Seamless skip transitions (`crossfade_on_skip`) & Smart Crossfade planning |
| Protected manual cue points | `feat/flow-cue-point-crossfade` | `play_index(..., seek_position=...)` with exact cue clock & intro bypass |
| Non-restarting explicit transition API | `feat/flow-transition` | `player_queues/flow_transition` (`accepted` / refusal statuses) |
| DJ transition presets | `feat/dj-transition-presets` | `club_bass_swap`, `quick_cut`, `echo_out` FFmpeg graphs |
| Flow master limiter | `feat/flow-master-limiter` | `flow_master_limiter` peak limiting (95% FS) |
| Smart intro skip & drum-beat detector | `feat/smart-intro-skip` | `dj_intro_skip_mode` & `dj_intro_skip_max_seconds` |
| Quiet outro early trigger | `feat/smart-outro-trigger` | `dj_outro_trim_mode` (`silence`, `energy_drop`) |
| Adaptive BPM transitions & sync | `feat/adaptive-dj-transitions` | `dj_adaptive_transitions` & `dj_bpm_sync` |
| DJ Mode master switch & same-album override | `build/ha-dj-mode` (`83bbb27c2`, `0cb9418a5`) | Single `dj_mode_enabled` gate + crossfade inside albums/folders in DJ Mode |
| Authorized cue & live radio preview endpoints | `build/ha-dj-mode` (`51ce273cc`, `6b9f0aa5b`, `61e52aaf8`) | `music/tracks/cue_preview` (5–45 s) & `music/radios/live_preview` (10–600 s) |
| Isolated live transition pipeline | `feat/live-stream-transitions` | `dj_live_transitions` (Radio ↔ Track, Radio ↔ Radio, unknown-duration fix) |
| Add-on `provider_repo` option | `build/ha-dj-mode` (`5f6a225d0`) + `ha-music-assistant-fork` | Optional custom provider repository loading in the HA add-on |

For the complete stacked upstream PR roadmap, rebase/cherry-pick commands, file inventory, and fork-only separation guide, see:
[`https://github.com/vitals5/server/blob/build/ha-dj-mode/PR_DESCRIPTION.md`](https://github.com/vitals5/server/blob/build/ha-dj-mode/PR_DESCRIPTION.md)

---

## Installation

### Method 1: Home Assistant Marketplace (Recommended)

[![Open your Home Assistant instance and open a repository in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=vitals5&repository=ha-music-assistant-dj&category=integration)

1. In Home Assistant, open **Settings → Marketplace** (connect your GitHub account if prompted).
2. Choose **Add from link** (custom repositories) and enter:
   ```text
   https://github.com/vitals5/ha-music-assistant-dj
   ```
   Select **Integration** as the category.
3. Select **Music Assistant DJ Desk**, click **Install**, and restart Home Assistant (**Settings → System → Restart**).
4. Go to **Settings → Devices & services → Add integration** and search for **Music Assistant DJ Desk**.
5. Enter your **Music Assistant Server URL** (e.g. `http://192.168.1.10:8095`) and a **Long-Lived Access Token belonging to an Admin user** (required because `config/core/save` needs admin permissions in Music Assistant).
6. Select your default player with Flow Mode / crossfade support. The **DJ Desk** panel will appear in the sidebar.

> [!NOTE]
> **Using an older Home Assistant release with legacy HACS?** Add `https://github.com/vitals5/ha-music-assistant-dj` under **HACS → ⋮ → Custom repositories** as category **Integration**, install it, and restart Home Assistant.

### Method 2: Manual Installation

1. Download the latest release from the [Releases](https://github.com/vitals5/ha-music-assistant-dj/releases) page.
2. Copy `custom_components/ma_dj` into `/config/custom_components/ma_dj/`.
3. Restart Home Assistant and configure the integration under **Settings → Devices & services**.

---

## Example Automation (WLED BPM Sync)

```yaml
alias: DJ Desk BPM -> WLED Effect
trigger:
  - platform: state
    entity_id: sensor.music_assistant_dj_desk_active_bpm
condition:
  - condition: state
    entity_id: switch.music_assistant_dj_desk_dj_mode
    state: "on"
action:
  - action: number.set_value
    target:
      entity_id: number.wled_speed
    data:
      value: "{{ [255, ((states('sensor.music_assistant_dj_desk_active_bpm') | float(120)) * 1.4) | round(0)] | min }}"
```

---

## Troubleshooting

- **`TRANSITION NOW` switches as a hard cut instead of crossfading:** Confirm the target player supports Flow Mode (`FLOW` badge), `dj_mode_enabled` is ON, queue crossfade is enabled, and `crossfade_on_skip` is ON. For radio targets/sources, also enable `dj_live_transitions`.
- **No crossfade at the end of tracks from the same album or folder:** Ensure **DJ Mode** is enabled on server build `2026.12.22.19`+ (which overrides the same-album guard while DJ Mode is active), or manually enable *Allow crossfade between tracks from the same album* under Music Assistant **Settings → Core → Streams → Crossfade (Advanced)**.
- **Deck B preview is blocked (`409 Conflict`):** Deck A is playing from a single-stream-only provider on the same instance (e.g. a single-stream Spotify backend); previewing on Deck B would interrupt room audio.
- **PWA install button does not appear:** Make sure you opened `https://ma-dj.vs-net.uk/` (or `/ma-dj-app/`) in a browser tab rather than inside an already-installed standalone app window. On iOS/iPadOS Safari, use **Share → Add to Home Screen**.
- **Config updates fail with permission errors:** Ensure the configured Music Assistant token belongs to an **Admin** user (`config/core/save` requires admin scope).
- **Phone hardware volume buttons:** Web/PWA APIs cannot override Android/iOS hardware volume keys to control remote speakers (`VolumeProviderCompat` is native-only); use the precision `−` / `+` buttons next to the Master Volume Fader.

---

## Development & Testing

### Backend (Python)
```bash
uv venv .venv --python 3.12
uv pip install --python .venv/bin/python pytest pytest-asyncio aiohttp voluptuous pillow
.venv/bin/pytest -v
ruff check custom_components tests
```

### Frontend (Lit + TypeScript + Vite)
```bash
cd frontend_src
npm install
npm run check   # eslint + tsc --noEmit + vitest + builds ma-dj-panel.js & pwa/ma-dj-guest.js
```

Pushes to `main` automatically run tests, build both frontend bundles, and deploy the standalone PWA (including `/guest`) to [`https://ma-dj.vs-net.uk/`](https://ma-dj.vs-net.uk/) via `.github/workflows/deploy.yml`.
