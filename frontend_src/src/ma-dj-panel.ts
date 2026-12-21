import { LitElement, html, nothing } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import type {
  HomeAssistant,
  MaDjConfig,
  MaDjPlaylist,
  MaDjQueueItem,
  MaDjSearchTrack,
  MaDjState,
} from './types';
import {
  clampCrossfadeDuration,
  resolveDeckBTrack,
} from './utils/dj-helpers';
import { traktorThemeStyles } from './styles/traktor-theme';
import './components/deck-live';
import './components/deck-cue';
import './components/mixer-center';
import './components/queue-browser';
import type { MaDjDeckCue } from './components/deck-cue';

const DEFAULT_CONFIG: MaDjConfig = {
  dj_mode_enabled: false,
  flow_master_limiter: false,
  crossfade_on_skip: false,
  crossfade_duration: 8,
  dj_transition_preset: 'standard',
  dj_adaptive_transitions: false,
  dj_bpm_sync: false,
  dj_intro_skip_mode: 'off',
  dj_intro_skip_max_seconds: 20,
  dj_outro_trim_mode: 'off',
};

@customElement('ma-dj-panel')
export class MaDjPanel extends LitElement {
  static styles = [traktorThemeStyles];

  @property({ attribute: false }) public hass?: HomeAssistant;
  @property({ type: Boolean }) public narrow = false;

  @state() private _state: MaDjState | null = null;
  @state() private _wsError: string | null = null;
  @state() private _nowMs = Date.now();
  @state() private _manualDeckBId: string | null = null;
  @state() private _cuePosition: number | null = null;
  @state() private _signedImages: Record<string, string> = {};
  @state() private _previewSignedUrl: string | null = null;
  @state() private _previewForUri: string | null = null;
  @state() private _waveform: number[] | null = null;
  @state() private _waveformForUri: string | null = null;
  @state() private _searchResults: MaDjSearchTrack[] = [];
  @state() private _playlists: MaDjPlaylist[] = [];
  @state() private _loadingSearch = false;

  @query('ma-dj-deck-cue') private _deckCue?: MaDjDeckCue;

  private _unsubState: (() => void) | null = null;
  private _tickInterval: number | null = null;
  private _subscribing = false;
  private _signingImages = new Set<string>();

  connectedCallback(): void {
    super.connectedCallback();
    this._tickInterval = window.setInterval(() => {
      this._nowMs = Date.now();
    }, 250);
    void this._ensureSubscribed();
  }

  disconnectedCallback(): void {
    if (this._tickInterval !== null) {
      window.clearInterval(this._tickInterval);
      this._tickInterval = null;
    }
    if (this._unsubState) {
      this._unsubState();
      this._unsubState = null;
    }
    super.disconnectedCallback();
  }

  updated(changed: Map<string, unknown>): void {
    if (changed.has('hass') && this.hass && !this._unsubState && !this._subscribing) {
      void this._ensureSubscribed();
    }
    if (changed.has('_state') && this._state) {
      this._signVisibleImages();
      const deckB = resolveDeckBTrack(this._state, this._manualDeckBId);
      if (deckB && deckB.uri !== this._waveformForUri) {
        this._waveformForUri = deckB.uri;
        this._waveform = null;
        void this._fetchWaveform(deckB);
      }
      if (deckB && deckB.uri !== this._previewForUri) {
        this._previewSignedUrl = null;
        this._previewForUri = null;
      }
    }
  }

  private async _ensureSubscribed(): Promise<void> {
    if (!this.hass?.connection || this._subscribing || this._unsubState) return;
    this._subscribing = true;
    this._wsError = null;
    try {
      this._unsubState = await this.hass.connection.subscribeMessage<MaDjState>(
        (snapshot) => {
          this._state = snapshot;
          this._wsError = null;
          // If the currently playing Deck A equals our manual Deck B pick, clear manual selection
          if (
            this._manualDeckBId &&
            snapshot.deck_a?.queue_item_id === this._manualDeckBId
          ) {
            this._manualDeckBId = null;
            this._cuePosition = null;
          }
        },
        { type: 'ma_dj/subscribe_state' },
      );
      // Initial snapshot may be returned directly via callWS if subscribeMessage only emits events
      if (!this._state) {
        const initial = await this.hass.callWS<MaDjState>({ type: 'ma_dj/subscribe_state' });
        if (initial && typeof initial === 'object' && 'config' in initial) {
          this._state = initial;
        }
      }
    } catch (err) {
      this._wsError = `HA-WebSocket-Fehler: ${String(err)}`;
    } finally {
      this._subscribing = false;
    }
  }

  private async _signPath(path: string): Promise<string> {
    if (!path.startsWith('/api/ma_dj/')) return path;
    if (!this.hass?.callWS) return path;
    try {
      const res = await this.hass.callWS<{ path?: string }>({
        type: 'auth/sign_path',
        path,
      });
      if (res && typeof res.path === 'string') {
        return res.path;
      }
    } catch {
      // Fallback to raw path in mock environments without auth/sign_path
    }
    return path;
  }

  private _signVisibleImages(): void {
    const urls = new Set<string>();
    if (this._state?.deck_a?.image_url) urls.add(this._state.deck_a.image_url);
    const deckB = resolveDeckBTrack(this._state, this._manualDeckBId);
    if (deckB?.image_url) urls.add(deckB.image_url);
    for (const item of this._state?.queue_items ?? []) {
      if (item.image_url) urls.add(item.image_url);
    }
    for (const track of this._searchResults) {
      if (track.image_url) urls.add(track.image_url);
    }

    for (const rawUrl of urls) {
      if (!rawUrl.startsWith('/api/ma_dj/') || this._signedImages[rawUrl] || this._signingImages.has(rawUrl)) {
        continue;
      }
      this._signingImages.add(rawUrl);
      void this._signPath(rawUrl).then((signed) => {
        this._signedImages = { ...this._signedImages, [rawUrl]: signed };
        this._signingImages.delete(rawUrl);
      });
    }
  }

  private async _fetchWaveform(track: MaDjQueueItem): Promise<void> {
    if (!this.hass?.callWS || !track.uri || !track.is_seekable) return;
    try {
      const res = await this.hass.callWS<{ waveform?: number[] | null }>({
        type: 'ma_dj/get_waveform',
        uri: track.uri,
        provider: track.provider ?? undefined,
        item_id: track.item_id ?? undefined,
      });
      if (this._waveformForUri === track.uri) {
        this._waveform = res?.waveform ?? null;
      }
    } catch {
      // Waveform is optional enhancement
    }
  }

  private async _onRequestPreview(ev: CustomEvent<MaDjQueueItem>): Promise<void> {
    const track = ev.detail;
    const params = new URLSearchParams({ uri: track.uri });
    if (track.provider) params.set('provider', track.provider);
    if (track.item_id) params.set('item_id', track.item_id);
    const rawPath = `/api/ma_dj/preview?${params.toString()}`;
    const signed = await this._signPath(rawPath);
    this._previewForUri = track.uri;
    this._previewSignedUrl = signed;
  }

  private async _onConfigChange(values: Partial<MaDjConfig>): Promise<void> {
    if (!this.hass?.callWS) return;
    try {
      await this.hass.callWS({ type: 'ma_dj/set_config', values });
    } catch (err) {
      this._wsError = `Konfiguration konnte nicht gespeichert werden: ${String(err)}`;
    }
  }

  private async _onSelectPlayer(ev: Event): Promise<void> {
    const queueId = (ev.target as HTMLSelectElement).value;
    if (!queueId || !this.hass?.callWS) return;
    this._manualDeckBId = null;
    this._cuePosition = null;
    this._deckCue?.stopPreview();
    await this.hass.callWS({ type: 'ma_dj/select_player', queue_id: queueId });
  }

  private async _onTriggerTransition(): Promise<void> {
    const queueId = this._state?.selected_queue_id;
    const deckB = resolveDeckBTrack(this._state, this._manualDeckBId);
    if (!queueId || !deckB || !this.hass?.callWS) return;

    // Immediately silence Deck B browser preview before transitioning speakers
    this._deckCue?.stopPreview();

    const payload: Record<string, unknown> = {
      type: 'ma_dj/trigger_transition',
      queue_id: queueId,
      queue_item_id: deckB.queue_item_id,
    };
    if (this._cuePosition !== null && deckB.is_seekable) {
      payload.seek_position = this._cuePosition;
    }

    try {
      await this.hass.callWS(payload);
      this._manualDeckBId = null;
      this._cuePosition = null;
    } catch (err) {
      this._wsError = `Übergang fehlgeschlagen: ${String(err)}`;
    }
  }

  private async _onVolumeChange(ev: CustomEvent<{ volume_level?: number; volume_muted?: boolean }>): Promise<void> {
    const playerId = this._state?.selected_queue_id;
    if (!playerId || !this.hass?.callWS) return;
    await this.hass.callWS({
      type: 'ma_dj/set_volume',
      player_id: playerId,
      ...ev.detail,
    });
  }

  private async _onTransport(ev: CustomEvent<string>): Promise<void> {
    const queueId = this._state?.selected_queue_id;
    if (!queueId || !this.hass?.callWS) return;
    await this.hass.callWS({
      type: 'ma_dj/transport',
      queue_id: queueId,
      command: ev.detail,
    });
  }

  private _onLoadDeckB(ev: CustomEvent<MaDjQueueItem>): void {
    this._manualDeckBId = ev.detail.queue_item_id;
    this._cuePosition = null;
  }

  private async _onQueuePlayNext(ev: CustomEvent<{ queue_item_id: string }>): Promise<void> {
    const queueId = this._state?.selected_queue_id;
    if (!queueId || !this.hass?.callWS) return;
    await this.hass.callWS({
      type: 'ma_dj/queue_action',
      action: 'play_next',
      queue_id: queueId,
      queue_item_id: ev.detail.queue_item_id,
    });
  }

  private async _onQueueMove(ev: CustomEvent<{ queue_item_id: string; pos_shift: number }>): Promise<void> {
    const queueId = this._state?.selected_queue_id;
    if (!queueId || !this.hass?.callWS) return;
    await this.hass.callWS({
      type: 'ma_dj/queue_action',
      action: 'move',
      queue_id: queueId,
      queue_item_id: ev.detail.queue_item_id,
      pos_shift: ev.detail.pos_shift,
    });
  }

  private async _onQueueRemove(ev: CustomEvent<{ queue_item_id: string }>): Promise<void> {
    const queueId = this._state?.selected_queue_id;
    if (!queueId || !this.hass?.callWS) return;
    if (this._manualDeckBId === ev.detail.queue_item_id) {
      this._manualDeckBId = null;
      this._cuePosition = null;
    }
    await this.hass.callWS({
      type: 'ma_dj/queue_action',
      action: 'remove',
      queue_id: queueId,
      queue_item_id: ev.detail.queue_item_id,
    });
  }

  private async _onSearchTracks(ev: CustomEvent<string>): Promise<void> {
    if (!this.hass?.callWS) return;
    this._loadingSearch = true;
    try {
      const res = await this.hass.callWS<{ tracks?: MaDjSearchTrack[] }>({
        type: 'ma_dj/queue_action',
        action: 'search',
        query: ev.detail,
        limit: 25,
      });
      this._searchResults = res?.tracks ?? [];
      this._signVisibleImages();
    } finally {
      this._loadingSearch = false;
    }
  }

  private async _onLoadPlaylists(): Promise<void> {
    if (!this.hass?.callWS) return;
    const res = await this.hass.callWS<{ playlists?: MaDjPlaylist[] }>({
      type: 'ma_dj/queue_action',
      action: 'playlists',
    });
    this._playlists = res?.playlists ?? [];
  }

  private async _onSelectPlaylist(ev: CustomEvent<MaDjPlaylist>): Promise<void> {
    if (!this.hass?.callWS) return;
    this._loadingSearch = true;
    try {
      const res = await this.hass.callWS<{ tracks?: MaDjSearchTrack[] }>({
        type: 'ma_dj/queue_action',
        action: 'playlist_tracks',
        item_id: ev.detail.item_id,
        provider: ev.detail.provider,
      });
      this._searchResults = res?.tracks ?? [];
      this._signVisibleImages();
    } finally {
      this._loadingSearch = false;
    }
  }

  private async _onSearchLoadDeckB(ev: CustomEvent<MaDjSearchTrack>): Promise<void> {
    const queueId = this._state?.selected_queue_id;
    if (!queueId || !this.hass?.callWS) return;
    const res = await this.hass.callWS<{ queue_item_id?: string | null }>({
      type: 'ma_dj/queue_action',
      action: 'play_next',
      queue_id: queueId,
      uri: ev.detail.uri,
    });
    if (res?.queue_item_id) {
      this._manualDeckBId = res.queue_item_id;
      this._cuePosition = null;
    }
  }

  private async _onSearchAddQueue(ev: CustomEvent<MaDjSearchTrack>): Promise<void> {
    const queueId = this._state?.selected_queue_id;
    if (!queueId || !this.hass?.callWS) return;
    await this.hass.callWS({
      type: 'ma_dj/queue_action',
      action: 'add',
      queue_id: queueId,
      uri: ev.detail.uri,
    });
  }

  private _toggleHaMenu(): void {
    this.dispatchEvent(new CustomEvent('hass-toggle-menu', { bubbles: true, composed: true }));
  }

  render() {
    const st = this._state;
    const cfg = st?.config ?? DEFAULT_CONFIG;
    const players = st?.players ?? [];
    const activePlayer = players.find((p) => p.queue_id === st?.selected_queue_id) ?? null;
    const deckA = st?.deck_a ?? null;
    const deckB = resolveDeckBTrack(st, this._manualDeckBId);
    const deckAImg = deckA?.image_url ? this._signedImages[deckA.image_url] ?? deckA.image_url : null;
    const deckBImg = deckB?.image_url ? this._signedImages[deckB.image_url] ?? deckB.image_url : null;
    const disconnected = st !== null && !st.connected;

    return html`
      <div class="panel-shell">
        <header class="top-bar">
          <div class="brand-group">
            ${this.narrow
              ? html`<button class="menu-btn" @click=${this._toggleHaMenu} aria-label="Menü">☰</button>`
              : nothing}
            <span class="brand-title">🎧 DJ Desk</span>
          </div>

          <div class="player-selector">
            <select
              .value=${st?.selected_queue_id ?? ''}
              @change=${this._onSelectPlayer}
              aria-label="Ziel-Player wählen"
            >
              ${players.length === 0
                ? html`<option value="">Keine Flow-Player verfügbar</option>`
                : players.map(
                    (p) => html`
                      <option value=${p.queue_id} ?selected=${p.queue_id === st?.selected_queue_id}>
                        ${p.display_name}
                      </option>
                    `,
                  )}
            </select>
            <span class="badge-flow ${activePlayer?.flow_mode ? '' : 'off'}">
              ${activePlayer?.flow_mode ? 'FLOW' : 'XFADE'}
            </span>
          </div>

          <div class="top-controls">
            <button
              class="master-toggle ${cfg.dj_mode_enabled ? 'active' : ''}"
              @click=${() => this._onConfigChange({ dj_mode_enabled: !cfg.dj_mode_enabled })}
            >
              DJ-Modus: ${cfg.dj_mode_enabled ? 'AN' : 'AUS'}
            </button>

            <button
              class="limiter-btn ${cfg.flow_master_limiter ? 'active' : ''}"
              @click=${() => this._onConfigChange({ flow_master_limiter: !cfg.flow_master_limiter })}
              title="Flow Master Limiter"
            >
              <span class="led-dot"></span>
              Limiter
            </button>

            <div class="cf-slider-wrap">
              <span>CF</span>
              <input
                type="range"
                min="3"
                max="15"
                step="1"
                .value=${String(cfg.crossfade_duration)}
                @change=${(ev: Event) =>
                  this._onConfigChange({
                    crossfade_duration: clampCrossfadeDuration(
                      Number((ev.target as HTMLInputElement).value),
                    ),
                  })}
                aria-label="Crossfade-Dauer in Sekunden"
              />
              <span class="cf-val">${cfg.crossfade_duration}s</span>
            </div>
          </div>
        </header>

        ${disconnected || this._wsError
          ? html`
              <div class="reconnect-banner" role="alert">
                <span>
                  <strong>Verbindung unterbrochen:</strong>
                  ${this._wsError
                    ? this._wsError
                    : `Music-Assistant-Server nicht erreichbar (Versuch ${st?.reconnect_attempt ?? 1}). Reconnect läuft…`}
                  ${st?.last_error ? ` – ${st.last_error}` : ''}
                </span>
              </div>
            `
          : nothing}

        <main class="decks-grid">
          <ma-dj-deck-live
            .deck=${deckA}
            .imageUrl=${deckAImg}
            .crossfadeDuration=${cfg.crossfade_duration}
            .nowMs=${this._nowMs}
            @transport=${this._onTransport}
          ></ma-dj-deck-live>

          <ma-dj-mixer-center
            .config=${cfg}
            .player=${activePlayer}
            .canTransition=${Boolean(st?.connected && st?.selected_queue_id && deckB)}
            .cuePosition=${this._cuePosition}
            @config-change=${(ev: CustomEvent<Partial<MaDjConfig>>) => this._onConfigChange(ev.detail)}
            @trigger-transition=${this._onTriggerTransition}
            @volume-change=${this._onVolumeChange}
          ></ma-dj-mixer-center>

          <ma-dj-deck-cue
            .track=${deckB}
            .deckABpm=${deckA?.bpm ?? null}
            .imageUrl=${deckBImg}
            .previewUrl=${this._previewForUri === deckB?.uri ? this._previewSignedUrl : null}
            .waveform=${this._waveformForUri === deckB?.uri ? this._waveform : null}
            .cuePosition=${this._cuePosition}
            @request-preview=${this._onRequestPreview}
            @cue-change=${(ev: CustomEvent<number | null>) => {
              this._cuePosition = ev.detail;
            }}
          ></ma-dj-deck-cue>
        </main>

        <ma-dj-queue-browser
          .queueItems=${st?.queue_items ?? []}
          .loadedDeckBId=${deckB?.queue_item_id ?? null}
          .searchResults=${this._searchResults}
          .playlists=${this._playlists}
          .loadingSearch=${this._loadingSearch}
          .signedImages=${this._signedImages}
          @load-deck-b=${this._onLoadDeckB}
          @queue-play-next=${this._onQueuePlayNext}
          @queue-move=${this._onQueueMove}
          @queue-remove=${this._onQueueRemove}
          @search-tracks=${this._onSearchTracks}
          @load-playlists=${this._onLoadPlaylists}
          @select-playlist=${this._onSelectPlaylist}
          @search-load-deck-b=${this._onSearchLoadDeckB}
          @search-add-queue=${this._onSearchAddQueue}
        ></ma-dj-queue-browser>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'ma-dj-panel': MaDjPanel;
  }
}
