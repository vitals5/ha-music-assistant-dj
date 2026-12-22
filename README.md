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

Standalone, Home-Assistant-Marketplace-compatible integration for the DJ Mode backend in the Music Assistant fork (`vitals5/server`, branch `build/ha-dj-mode`). Registers a Traktor-inspired 2-deck sidebar panel (**DJ Desk**), a zero-config installable **Standalone PWA** (`https://ma-dj.vs-net.uk/`), and a secure **QR-Code Guest Mode** (`/guest`) — 100% local, zero external CDNs.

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
    <td align="center"><img src="https://raw.githubusercontent.com/vitals5/ha-music-assistant-dj/main/docs/screenshots/search-playlists.jpg" alt="Search &amp; Playlists" width="240" /><br /><strong>Search &amp; Playlists</strong></td>
  </tr>
</table>

---

## Features

- **2-Deck Workflow (`DJ Desk` Sidebar Panel)**
  - **Deck A (ON AIR / LIVE):** Album art, BPM and Camelot key badges, large remaining-time display (`-01:24`, blinks red during the last 15 s), crossfade/outro zone progress bar, seek support, and status pills (`INTRO SKIPPED`, `OUTRO ARMED`, `FLOW ACTIVE`).
  - **Center Mixer:** `TRANSITION NOW` (closes all active local and proxy preview streams first, calls strictly `player_queues/flow_transition` with `source_item_id`, `queue_item_id`, and optional `seek_position`, displays the transition **only** on `status == "accepted"`, and never falls back to `play_index`; includes live transition/crossfade countdowns), 4 preset pads (`standard`, `club_bass_swap`, `quick_cut`, `echo_out`), smart toggles (`Adaptive Crossfade`, `BPM Sync`), intro skip (`off`, `silence`, `quiet_intro`, `aggressive`, `drum_beat`), outro trim (`off`, `silence`, `energy_drop`), master volume fader with precision `−` / `+` (`±1%`) buttons, and mute toggle.
  - **Deck B (CUE / PREVIEW):** Automatically loads the next queue item or any manually selected track; BPM delta badge with half-/double-time normalization (green = Bass-Swap, yellow = Echo-Out, red = Quick-Cut); full-track local browser preview via `music/tracks/cue_preview` (30 s windows at any position, seamless window rollover, Web Audio API + `/api/ma_dj/preview` with `<audio>` fallback, local RMS waveform when MA analysis is unavailable); interactive scrub bar and cue-point nudging (`SET CUE`, `-1s`, `-0.2s`, `+0.2s`, `+1s`, `JUMP CUE`, `CLEAR CUE`); optional **Deck B Lock** to prevent guests from overwriting Deck B while cueing.
  - **Queue & Track Browser:** Drag-and-drop queue reordering with edge auto-scroll, Load into Deck B, Play Next, Pin (protect from guest vote sorting), vote counts, Remove, and search & playlists across all Music Assistant providers.
- **Standalone PWA (`https://ma-dj.vs-net.uk/`):** Zero-config installable app for iOS, iPadOS, Android, macOS, and Windows that installs right alongside the Home Assistant app.
- **QR-Code Guest Mode (`/guest`):** Mobile-first party guest web app with zero Home Assistant login required, opt-in host permissions, inbox approval mode, duplicate-safe voting with auto-sorting that strictly protects Deck A, Deck B, and pinned items, server-side cooldowns, and brute-force protection.
- **Zero-CORS & Security First:** Authenticated proxies (`/api/ma_dj/preview` and `/api/ma_dj/image`, SSRF-locked to your configured MA server), `auth/sign_path` URL signing, and zero Music Assistant credentials in the browser.
- **Bilingual UI (English & German):** Automatically follows your Home Assistant language setting across both the sidebar panel and entities (with an inline switcher in the PWA and Guest Mode).
- **Home Assistant Entities (for automations / WLED light sync):**
  - `switch.music_assistant_dj_desk_dj_mode` (`dj_mode_enabled`)
  - `switch.music_assistant_dj_desk_flow_master_limiter` (`flow_master_limiter`)
  - `select.music_assistant_dj_desk_transition_preset`
  - `select.music_assistant_dj_desk_intro_skip_mode`
  - `select.music_assistant_dj_desk_outro_trim_mode`
  - `sensor.music_assistant_dj_desk_active_bpm`
  - `sensor.music_assistant_dj_desk_active_preset`
  - `sensor.music_assistant_dj_desk_queue_status`

---

## Standalone PWA (iOS, iPadOS, Windows & Android)

DJ Desk includes a zero-config standalone Progressive Web App deployed via GitHub Pages to:

```text
https://ma-dj.vs-net.uk/
```

- **Installs cleanly alongside Home Assistant:** Because `ma-dj.vs-net.uk` runs on its own origin, **Edge / Chrome (Windows, macOS, Android)** and **Safari (iOS / iPadOS)** install DJ Desk as a dedicated fullscreen app even when Home Assistant is already installed as a PWA.
- **No manual CORS or access tokens:** Traffic runs over Home Assistant's native WebSocket (`/api/websocket`). Standard OAuth2 sign-in (including 2FA / passkeys) exchanges and refreshes tokens through the integration's built-in `/ma-dj-app/oauth/token` endpoint with strict CORS restricted exclusively to `https://ma-dj.vs-net.uk` and `https://vitals5.github.io`.
- **One-click launch from DJ Desk:** Click **PWA** in the DJ Desk top bar and choose **Open in PWA (`ma-dj.vs-net.uk`)**, which pre-fills your Home Assistant HTTPS URL.
- **Local same-origin fallback:** The same PWA is served directly by your Home Assistant instance at `https://<your-ha-host>/ma-dj-app/`.

---

## Guest Mode via QR Code (`/guest`)

Let party guests search tracks, request songs, upvote the queue, and optionally skip — **without** giving them Home Assistant access, Music Assistant credentials, or any admin/volume controls.

### Security Architecture
- All guest state (party token, HMAC signing secret, permissions, votes, pinned items, inbox) lives **strictly inside Home Assistant** (`.storage/ma_dj_guest_state`, debounced writes via HA `Store`), keeping the `vitals5/server` Music Assistant fork completely untouched.
- Guest endpoints under `/api/ma_dj/guest/*` are isolated from Home Assistant auth (`requires_auth = False`) and enforce:
  1. Guest Mode enabled and not expired.
  2. Constant-time party token validation + HMAC-signed `guest_id` cookie (`HttpOnly; SameSite=Lax`, `Secure` on HTTPS) bound to the active party token — rotating the token immediately disconnects every guest.
  3. Opt-in server-side permission flags (`403 Forbidden` when disabled).
  4. Per-guest request cooldowns, skip cooldowns, minimum track-elapsed skip guard, and IP brute-force protection (`429 Too Many Requests` with `Retry-After`).
- **Strictly blocked for guests:** Master volume, mute, pause/stop, player selection, DJ settings, cue scrubbing, and the Deck B audio preview proxy.

### Host Controls
Open **Guests** in the DJ Desk top bar:
- **Session & QR:** Master on/off switch, custom party title, optional auto-expiration (4 / 8 / 12 / 24 h), locally generated SVG QR code for `https://ma-dj.vs-net.uk/guest?token=<PARTY_TOKEN>` (with fullscreen display for tablets/TVs and one-click copy), optional local Wi-Fi link (`/ma-dj-app/guest?token=...`), and **Rotate token / Disconnect all**.
- **Permissions & Cooldowns (live toggles):**
  | Flag | Default | Description |
  | --- | --- | --- |
  | `guest_allow_queue_add` | `true` | Search tracks and append to the queue (or auto-upvote duplicates). |
  | `guest_require_approval` | `false` | **Inbox mode:** requests wait in the host inbox for approve/reject. |
  | `guest_allow_play_next` | `false` | Insert a track directly after Deck A. |
  | `guest_allow_load_deck_b` | `false` | Load a track directly onto Deck B (honors **Deck B Lock**). |
  | `guest_allow_skip` | `false` | Trigger a smooth crossfade flow skip onto Deck B (30 s min track play, 60 s global cooldown, 15 min per-guest cooldown). |
- **Inbox:** Approve pending requests as `+ Queue`, `Play Next`, or `Deck B`, or reject them.

### Queue Voting & Auto-Sorting
- Guests can toggle a single upvote per upcoming track; requesting a track that is already in the queue automatically upvotes it without consuming the request cooldown.
- Auto-sorting runs strictly starting at `current_index + 2` (after Deck A and Deck B). **Deck A, Deck B, and host-pinned items (`📌`) are never moved**, and ties keep FIFO order.
- Played or removed tracks are automatically pruned from votes and pins.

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

Pushes to `main` automatically run tests, build both frontend bundles, and deploy the standalone PWA (including `/guest`) to `https://ma-dj.vs-net.uk/` via `.github/workflows/deploy.yml`.
