# Music Assistant DJ Desk (`ma_dj`)

<p align="center">
  <img src="https://raw.githubusercontent.com/vitals5/ha-music-assistant-dj/main/docs/logo.jpg" alt="Music Assistant DJ Desk Logo" width="380" />
</p>

Eigenständige, Home-Assistant-Marketplace-kompatible Integration für den DJ-Modus aus dem Music-Assistant-Fork (`vitals5/server`, Branch `build/ha-dj-mode`). Registriert ein Traktor-inspiriertes 2-Deck-Seitenleisten-Panel (**DJ Desk**) – 100 % lokal, Zero-CORS, ohne externe CDNs.

## Features

- **2-Deck-Workflow (`DJ Desk` Side-Panel)**
  - **Deck A (ON AIR / LIVE):** Cover, BPM/Camelot-Key, große Restzeitanzeige (`-01:24`, blinkt in den letzten 15 s rot), Outro-/Crossfade-Zone und Status-Pills (`INTRO SKIPPED`, `OUTRO ARMED`, `FLOW ACTIVE`).
  - **Zentraler Mixer:** `TRANSITION NOW` (schließt zuerst alle aktiven Preview-Streams im Browser & Proxy, ruft ausschließlich `player_queues/flow_transition` mit `source_item_id`, `queue_item_id` und optionaler `seek_position` auf, zeigt den Übergang **nur** bei `status == "accepted"` und führt niemals einen `play_index`-Fallback durch; inklusive Live-Übergangs-/Crossfade-Countdown), 4 Preset-Pads (`standard`, `club_bass_swap`, `quick_cut`, `echo_out`), Smart-Toggles (`Adaptive Crossfade`, `BPM Sync`), Intro-Skip (`off`, `silence`, `quiet_intro`, `aggressive`, `drum_beat`), Outro-Trim (`off`, `silence`, `energy_drop`), Master-Volume-Fader mit präzisen `−` / `+` Buttons (`±1%`) & Mute.
  - **Deck B (CUE / PREVIEW):** Automatisch nächstes Queue-Item oder manuell geladen; BPM-Differenz mit Half-/Double-Time-Normalisierung (Grün = Bass-Swap, Gelb = Echo-Out, Rot = Quick-Cut); lokales Browser-Vorhören über die **volle Tracklänge** via `music/tracks/cue_preview` (30s-Fenster ab beliebiger Position, nahtloser Fensterwechsel, Web Audio API + `/api/ma_dj/preview` mit `<audio>`-Fallback, lokale RMS-Waveform falls keine MA-Analyse vorliegt, sofortiges Schließen vor `player_queues/flow_transition`); interaktive Waveform-Scrub-Leiste und Cue-Point-Feintuning (`SET CUE`, `-1s`, `-0.2s`, `+0.2s`, `+1s`, `JUMP CUE`, `CLEAR CUE`).
  - **Queue & Track-Browser:** Warteschlange mit Drag-&-Drop-Sortierung, „In Deck B laden“, „Als Nächstes“ und Entfernen sowie Suche & Playlists über alle Music-Assistant-Provider.
- **Mehrsprachige UI (DE / EN):** Das gesamte Panel (sowie die Home-Assistant-Entitäten) passt sich automatisch an die eingestellte Home-Assistant-Sprache an (Deutsch / Englisch).
- **Zero-CORS & volle Sicherheit:** Authentifizierte Proxies `/api/ma_dj/preview` und `/api/ma_dj/image` (SSRF-gesichert auf den konfigurierten MA-Server), URL-Signierung via `auth/sign_path`, keine MA-Credentials im Browser.
- **Home-Assistant-Entitäten (z. B. für WLED / Licht-Sync):**
  - `switch.music_assistant_dj_desk_dj_mode` (`dj_mode_enabled`)
  - `switch.music_assistant_dj_desk_flow_master_limiter` (`flow_master_limiter`)
  - `select.music_assistant_dj_desk_transition_preset`
  - `select.music_assistant_dj_desk_intro_skip_mode`
  - `select.music_assistant_dj_desk_outro_trim_mode`
  - `sensor.music_assistant_dj_desk_active_bpm`
  - `sensor.music_assistant_dj_desk_active_preset`
  - `sensor.music_assistant_dj_desk_queue_status`

## Screenshots

<table align="center">
  <tr>
    <td align="center"><img src="https://raw.githubusercontent.com/vitals5/ha-music-assistant-dj/main/docs/screenshots/deck-a.jpg" alt="Top-Bar &amp; Deck A" width="240" /><br /><strong>Top-Bar &amp; Deck A</strong></td>
    <td align="center"><img src="https://raw.githubusercontent.com/vitals5/ha-music-assistant-dj/main/docs/screenshots/mixer.jpg" alt="Zentraler Mixer" width="240" /><br /><strong>Zentraler Mixer</strong></td>
    <td align="center"><img src="https://raw.githubusercontent.com/vitals5/ha-music-assistant-dj/main/docs/screenshots/deck-b.jpg" alt="Deck B (Cue / Preview)" width="240" /><br /><strong>Deck B (Cue / Preview)</strong></td>
  </tr>
</table>

<table align="center">
  <tr>
    <td align="center"><img src="https://raw.githubusercontent.com/vitals5/ha-music-assistant-dj/main/docs/screenshots/queue.jpg" alt="Warteschlange" width="240" /><br /><strong>Warteschlange</strong></td>
    <td align="center"><img src="https://raw.githubusercontent.com/vitals5/ha-music-assistant-dj/main/docs/screenshots/search-playlists.jpg" alt="Suche &amp; Playlists" width="240" /><br /><strong>Suche &amp; Playlists</strong></td>
  </tr>
</table>

## Installation über den Home Assistant Marketplace

1. In Home Assistant **Einstellungen → Marketplace** öffnen (ggf. GitHub-Konto verbinden, falls dazu aufgefordert wird).
2. Über **Per Link hinzufügen** (bzw. **Benutzerdefinierte Repositories**) die Repository-URL `https://github.com/vitals5/ha-music-assistant-dj` als **Integration** hinzufügen.
3. **Music Assistant DJ Desk** auswählen, auf **Installieren** klicken und Home Assistant anschließend neu starten (**Einstellungen → System → Neu starten**).
4. Unter **Einstellungen → Geräte & Dienste → Integration hinzufügen** nach **Music Assistant DJ Desk** suchen.
5. **Music-Assistant-Server-URL** (z. B. `http://192.168.1.10:8095`) und ein **Long-Lived Access Token eines Admin-Benutzers** angeben (erforderlich, da `config/core/save` in Music Assistant Admin-Rechte benötigt).
6. Standard-Player mit Flow-Mode-/Crossfade-Unterstützung auswählen. Das Panel **DJ Desk** erscheint anschließend in der Seitenleiste.

## Beispiel-Automation (WLED-Sync)

```yaml
alias: DJ Desk BPM -> WLED Effekt
trigger:
  - platform: state
    entity_id: sensor.music_assistant_dj_desk_active_bpm
condition:
  - condition: state
    entity_id: switch.music_assistant_dj_desk_dj_mode
    state: "on"
action:
  - service: number.set_value
    target:
      entity_id: number.wled_speed
    data:
      value: "{{ [255, ((states('sensor.music_assistant_dj_desk_active_bpm') | float(120)) * 1.4) | round(0)] | min }}"
```

## Entwicklung & Tests

### Backend (Python)
```bash
uv venv .venv --python 3.12
uv pip install --python .venv/bin/python pytest pytest-asyncio aiohttp voluptuous
.venv/bin/pytest -v
ruff check custom_components tests
```

### Frontend (Lit + TypeScript + Vite)
```bash
cd frontend_src
npm install
npm run check   # eslint + tsc --noEmit + vitest + vite build -> custom_components/ma_dj/frontend/ma-dj-panel.js
```
