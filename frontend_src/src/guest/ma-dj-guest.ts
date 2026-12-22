import { LitElement, css, html, nothing } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import type { DjLanguage, GuestPublicState, GuestSearchTrack } from '../types';
import { formatCooldownLabel, formatMediaTime } from '../utils/dj-helpers';
import { getStrings, resolveDjLanguage } from '../utils/i18n';
import { traktorThemeStyles } from '../styles/traktor-theme';

const GUEST_TOKEN_KEY = 'ma_dj_guest_token_v1';
const GUEST_PARTY_KEY = 'ma_dj_guest_party_v1';
const GUEST_HA_KEY = 'ma_dj_guest_ha_v1';
const GUEST_LANG_KEY = 'ma_dj_guest_lang_v1';

@customElement('ma-dj-guest-app')
export class MaDjGuestApp extends LitElement {
  static styles = [
    traktorThemeStyles,
    css`
      :host {
        min-height: 100dvh;
        width: 100%;
        background: var(--dj-bg);
      }

      .guest-shell {
        max-width: 560px;
        margin: 0 auto;
        min-height: 100dvh;
        padding: max(12px, env(safe-area-inset-top)) 12px max(24px, env(safe-area-inset-bottom));
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .guest-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        background: var(--dj-surface);
        border: 1px solid var(--dj-border);
        border-radius: 12px;
        padding: 10px 14px;
      }

      .party-brand {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }

      .status-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: var(--dj-red);
        flex-shrink: 0;
      }

      .status-dot.live {
        background: var(--dj-green);
        box-shadow: 0 0 8px var(--dj-green);
      }

      .party-title {
        font-size: 16px;
        font-weight: 800;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .lang-btn {
        padding: 5px 9px;
        border-radius: 7px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
        font-family: var(--dj-mono);
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }

      .now-card {
        background: var(--dj-surface);
        border: 1px solid var(--dj-border);
        border-top: 3px solid var(--dj-deck-a);
        border-radius: 12px;
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .section-kicker {
        font-family: var(--dj-mono);
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--dj-deck-a);
      }

      .section-kicker.amber {
        color: var(--dj-deck-b);
      }

      .deck-row {
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
      }

      .guest-cover {
        width: 56px;
        height: 56px;
        border-radius: 8px;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border);
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 22px;
        color: var(--dj-text-muted);
        flex-shrink: 0;
      }

      .guest-cover.sm {
        width: 40px;
        height: 40px;
        font-size: 16px;
      }

      .guest-cover img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      .meta-col {
        flex: 1;
        min-width: 0;
      }

      .track-title {
        font-size: 15px;
        font-weight: 800;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .track-artist {
        font-size: 12px;
        color: var(--dj-text-muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .progress-track {
        width: 100%;
        height: 6px;
        border-radius: 999px;
        background: #0d121a;
        overflow: hidden;
      }

      .progress-fill {
        height: 100%;
        background: linear-gradient(90deg, rgba(0, 210, 255, 0.5), var(--dj-deck-a));
        transition: width 250ms linear;
      }

      .up-next-box {
        border-top: 1px solid var(--dj-border);
        padding-top: 10px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .skip-btn {
        width: 100%;
        padding: 12px;
        border-radius: 10px;
        border: 2px solid var(--dj-deck-b);
        background: linear-gradient(180deg, #ff9f1a 0%, #d96b00 100%);
        color: #100900;
        font-family: var(--dj-mono);
        font-size: 13px;
        font-weight: 900;
        letter-spacing: 0.06em;
        cursor: pointer;
      }

      .skip-btn:disabled {
        background: var(--dj-surface-elevated);
        color: var(--dj-text-muted);
        border-color: var(--dj-border-strong);
        cursor: not-allowed;
      }

      .tabs-card {
        background: var(--dj-surface);
        border: 1px solid var(--dj-border);
        border-radius: 12px;
        overflow: hidden;
        flex: 1;
        display: flex;
        flex-direction: column;
      }

      .tabs-bar {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        background: var(--dj-surface-elevated);
        border-bottom: 1px solid var(--dj-border);
      }

      .tab-btn {
        padding: 11px 8px;
        border: none;
        border-bottom: 2px solid transparent;
        background: transparent;
        color: var(--dj-text-muted);
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
      }

      .tab-btn.active {
        color: var(--dj-deck-a);
        border-bottom-color: var(--dj-deck-a);
      }

      .tabs-body {
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .search-form {
        display: flex;
        gap: 8px;
      }

      .search-form input {
        flex: 1;
        min-width: 0;
        padding: 10px 12px;
        border-radius: 9px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
        font-size: 14px;
        outline: none;
      }

      .search-form button {
        padding: 10px 14px;
        border-radius: 9px;
        border: 1px solid var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
      }

      .track-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .item-card {
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border);
        border-radius: 10px;
        padding: 9px 10px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .item-card.deck-b {
        border-color: var(--dj-deck-b);
        background: rgba(255, 149, 0, 0.08);
      }

      .action-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }

      .act-btn {
        flex: 1 1 auto;
        padding: 8px 10px;
        border-radius: 7px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        text-align: center;
      }

      .act-btn.primary {
        border-color: var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
      }

      .act-btn.amber {
        border-color: var(--dj-deck-b);
        background: var(--dj-deck-b-dim);
        color: var(--dj-deck-b);
      }

      .act-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .vote-btn {
        padding: 6px 10px;
        border-radius: 8px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        font-family: var(--dj-mono);
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        flex-shrink: 0;
        white-space: nowrap;
      }

      .vote-btn.voted {
        border-color: var(--dj-green);
        background: var(--dj-green-dim);
        color: var(--dj-green);
      }

      .toast {
        padding: 9px 12px;
        border-radius: 9px;
        border: 1px solid var(--dj-green);
        background: var(--dj-green-dim);
        color: var(--dj-green);
        font-size: 12px;
        font-weight: 700;
        text-align: center;
      }

      .toast.error {
        border-color: var(--dj-red);
        background: var(--dj-red-dim);
        color: #ff9c97;
      }

      .center-screen {
        min-height: 80dvh;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        gap: 14px;
        padding: 24px;
      }

      .center-card {
        background: var(--dj-surface);
        border: 1px solid var(--dj-border-strong);
        border-top: 3px solid var(--dj-red);
        border-radius: 14px;
        padding: 24px;
        max-width: 380px;
        width: 100%;
      }
    `,
  ];

  @state() private _lang: DjLanguage = 'en';
  @state() private _status: 'loading' | 'ready' | 'ended' = 'loading';
  @state() private _errorMessage: string | null = null;
  @state() private _state: GuestPublicState | null = null;
  @state() private _sseConnected = false;
  @state() private _activeTab: 'search' | 'queue' = 'search';
  @state() private _query = '';
  @state() private _searching = false;
  @state() private _searchResults: GuestSearchTrack[] = [];
  @state() private _skipping = false;
  @state() private _toast: { msg: string; kind: 'ok' | 'error' } | null = null;
  @state() private _nowMs = Date.now();
  @state() private _reqCooldown = 0;
  @state() private _skipCooldown = 0;

  private _apiBase = '';
  private _partyToken = '';
  private _guestToken = '';
  private _eventSource: EventSource | null = null;
  private _pollTimer: number | null = null;
  private _tickTimer: number | null = null;
  private _toastTimer: number | null = null;
  private _lastSseActivityAtMs = 0;
  private _lastFetchAtMs = 0;

  connectedCallback(): void {
    super.connectedCallback();
    const savedLang = sessionStorage.getItem(GUEST_LANG_KEY);
    this._lang = savedLang === 'de' || savedLang === 'en'
      ? savedLang
      : resolveDjLanguage(undefined, typeof navigator !== 'undefined' ? navigator.language : 'en');
    this._tickTimer = window.setInterval(() => {
      this._nowMs = Date.now();
      if (this._reqCooldown > 0) this._reqCooldown = Math.max(0, this._reqCooldown - 1);
      if (this._skipCooldown > 0) this._skipCooldown = Math.max(0, this._skipCooldown - 1);
    }, 1000);
    window.addEventListener('online', this._onWakeResume);
    window.addEventListener('focus', this._onWakeResume);
    document.addEventListener('visibilitychange', this._onWakeResume);
    void this._bootstrap();
  }

  private _onWakeResume = (): void => {
    if (document.hidden || this._status !== 'ready') return;
    void this._fetchState();
    const stale = Date.now() - this._lastSseActivityAtMs > 18_000;
    const closed = !this._eventSource || this._eventSource.readyState === EventSource.CLOSED;
    if (stale || closed) {
      this._openEventSource();
    }
  };

  disconnectedCallback(): void {
    window.removeEventListener('online', this._onWakeResume);
    window.removeEventListener('focus', this._onWakeResume);
    document.removeEventListener('visibilitychange', this._onWakeResume);
    this._closeStreams();
    if (this._tickTimer !== null) {
      window.clearInterval(this._tickTimer);
      this._tickTimer = null;
    }
    if (this._toastTimer !== null) {
      window.clearTimeout(this._toastTimer);
      this._toastTimer = null;
    }
    super.disconnectedCallback();
  }

  private _closeStreams(): void {
    if (this._eventSource) {
      this._eventSource.close();
      this._eventSource = null;
    }
    if (this._pollTimer !== null) {
      window.clearInterval(this._pollTimer);
      this._pollTimer = null;
    }
  }

  private _showToast(msg: string, kind: 'ok' | 'error' = 'ok'): void {
    if (this._toastTimer !== null) window.clearTimeout(this._toastTimer);
    this._toast = { msg, kind };
    this._toastTimer = window.setTimeout(() => {
      this._toast = null;
      this._toastTimer = null;
    }, 4500);
  }

  private _toggleLang(): void {
    this._lang = this._lang === 'de' ? 'en' : 'de';
    sessionStorage.setItem(GUEST_LANG_KEY, this._lang);
  }

  private _applyState(next: GuestPublicState): void {
    this._state = next;
    this._reqCooldown = next.cooldowns?.request_retry_after ?? 0;
    this._skipCooldown = next.cooldowns?.skip_retry_after ?? 0;
    if (!next.active) {
      this._status = 'ended';
      this._closeStreams();
    }
  }

  private _resolveImg(url: string | null | undefined): string | null {
    if (!url) return null;
    if (url.startsWith('/') && this._apiBase) {
      return `${this._apiBase}${url}`;
    }
    return url;
  }

  private _authHeaders(): Record<string, string> {
    const headers: Record<string, string> = {};
    if (this._partyToken) headers['X-Party-Token'] = this._partyToken;
    if (this._guestToken) headers['X-Guest-Token'] = this._guestToken;
    return headers;
  }

  private async _bootstrap(): Promise<void> {
    this._status = 'loading';
    this._errorMessage = null;
    const params = new URLSearchParams(window.location.search);
    const sameOrigin = this.getAttribute('data-same-origin') === 'true';

    const urlToken = params.get('token')?.trim() || '';
    const urlHa = params.get('ha')?.trim() || '';
    if (urlToken) {
      this._partyToken = urlToken;
      sessionStorage.setItem(GUEST_PARTY_KEY, urlToken);
    } else {
      this._partyToken = sessionStorage.getItem(GUEST_PARTY_KEY) || '';
    }
    if (urlHa && /^https:\/\//i.test(urlHa)) {
      try {
        this._apiBase = new URL(urlHa).origin;
        sessionStorage.setItem(GUEST_HA_KEY, this._apiBase);
      } catch {
        // ignore invalid ha URL
      }
    } else if (sameOrigin) {
      this._apiBase = '';
    } else {
      this._apiBase = sessionStorage.getItem(GUEST_HA_KEY) || '';
    }
    this._guestToken = sessionStorage.getItem(GUEST_TOKEN_KEY) || '';

    if (!this._partyToken) {
      this._status = 'ended';
      return;
    }

    try {
      const resp = await fetch(
        `${this._apiBase}/api/ma_dj/guest/session?token=${encodeURIComponent(this._partyToken)}`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            ...this._authHeaders(),
          },
          body: JSON.stringify({ token: this._partyToken }),
        },
      );
      if (resp.status === 401 || resp.status === 403) {
        this._status = 'ended';
        return;
      }
      if (!resp.ok) {
        const data = await resp.json().catch(() => ({}));
        this._errorMessage = String(data?.message || `HTTP ${resp.status}`);
        this._status = 'ended';
        return;
      }
      const data = await resp.json();
      if (typeof data?.guest_token === 'string' && data.guest_token) {
        this._guestToken = data.guest_token;
        sessionStorage.setItem(GUEST_TOKEN_KEY, this._guestToken);
      }
      if (data?.state) {
        this._applyState(data.state);
      }
      this._status = 'ready';
      this._startEvents();
    } catch {
      this._errorMessage = getStrings(this._lang).guestApp.endedDesc;
      this._status = 'ended';
    }
  }

  private _openEventSource(): void {
    if (this._eventSource) {
      this._eventSource.close();
      this._eventSource = null;
    }
    const qs = new URLSearchParams();
    if (this._partyToken) qs.set('token', this._partyToken);
    if (this._guestToken) qs.set('guest_token', this._guestToken);
    const url = `${this._apiBase}/api/ma_dj/guest/events?${qs.toString()}`;

    try {
      const es = new EventSource(url, { withCredentials: true });
      this._eventSource = es;
      es.onopen = () => {
        this._sseConnected = true;
        this._lastSseActivityAtMs = Date.now();
      };
      es.addEventListener('ping', () => {
        this._sseConnected = true;
        this._lastSseActivityAtMs = Date.now();
      });
      es.addEventListener('state', (ev) => {
        const now = Date.now();
        this._sseConnected = true;
        this._lastSseActivityAtMs = now;
        this._lastFetchAtMs = now;
        try {
          const parsed = JSON.parse((ev as MessageEvent).data) as GuestPublicState;
          this._applyState(parsed);
        } catch {
          // ignore malformed SSE chunk
        }
      });
      es.addEventListener('session_ended', () => {
        this._sseConnected = false;
        this._status = 'ended';
        this._closeStreams();
      });
      es.onerror = () => {
        this._sseConnected = false;
      };
    } catch {
      this._sseConnected = false;
    }
  }

  private _startEvents(): void {
    this._closeStreams();
    this._lastFetchAtMs = Date.now();
    this._lastSseActivityAtMs = Date.now();
    this._openEventSource();

    // Active watchdog: fast fallback when SSE drops/buffers on mobile proxies
    // plus a gentle 10s reconciliation fetch to guarantee freshness.
    this._pollTimer = window.setInterval(() => {
      if (this._status !== 'ready') return;
      const now = Date.now();
      const sseStale = !this._sseConnected || now - this._lastSseActivityAtMs > 22_000;
      const needsReconcile = now - this._lastFetchAtMs >= 10_000;
      if (sseStale || needsReconcile) {
        void this._fetchState();
      }
      if (
        sseStale &&
        (!this._eventSource ||
          this._eventSource.readyState === EventSource.CLOSED ||
          now - this._lastSseActivityAtMs > 22_000)
      ) {
        this._openEventSource();
      }
    }, 3000);
  }

  private async _fetchState(): Promise<void> {
    this._lastFetchAtMs = Date.now();
    try {
      const resp = await fetch(`${this._apiBase}/api/ma_dj/guest/state`, {
        credentials: 'include',
        headers: this._authHeaders(),
      });
      if (resp.status === 401 || resp.status === 403) {
        this._status = 'ended';
        this._closeStreams();
        return;
      }
      if (resp.ok) {
        const data = (await resp.json()) as GuestPublicState;
        this._applyState(data);
      }
    } catch {
      // keep existing state during transient drop
    }
  }

  private async _onSearch(ev: Event): Promise<void> {
    ev.preventDefault();
    const q = this._query.trim();
    if (!q) return;
    this._searching = true;
    try {
      const resp = await fetch(
        `${this._apiBase}/api/ma_dj/guest/search?q=${encodeURIComponent(q)}`,
        {
          credentials: 'include',
          headers: this._authHeaders(),
        },
      );
      if (resp.status === 401 || resp.status === 403) {
        this._status = 'ended';
        this._closeStreams();
        return;
      }
      const data = await resp.json();
      if (!resp.ok) {
        this._showToast(String(data?.message || `HTTP ${resp.status}`), 'error');
        return;
      }
      this._searchResults = data?.tracks ?? [];
    } catch {
      this._showToast(getStrings(this._lang).guestApp.offlineBanner, 'error');
    } finally {
      this._searching = false;
    }
  }

  private async _onRequest(
    track: GuestSearchTrack,
    action: 'add' | 'play_next' | 'load_deck_b',
  ): Promise<void> {
    const t = getStrings(this._lang).guestApp;
    try {
      const resp = await fetch(`${this._apiBase}/api/ma_dj/guest/request`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...this._authHeaders(),
        },
        body: JSON.stringify({
          uri: track.uri,
          action,
          title: track.title,
          artist: track.artist,
          image_url: track.image_url,
          duration: track.duration,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (resp.status === 401) {
        this._status = 'ended';
        this._closeStreams();
        return;
      }
      if (!resp.ok) {
        if (typeof data?.retry_after === 'number') {
          this._reqCooldown = data.retry_after;
        }
        this._showToast(
          resp.status === 409 ? t.deckBLockedMsg : String(data?.message || `HTTP ${resp.status}`),
          'error',
        );
        return;
      }
      switch (data?.status) {
        case 'upvoted_existing':
          this._showToast(t.upvotedExistingMsg);
          break;
        case 'already_in_inbox':
          this._showToast(t.alreadyInInboxMsg);
          break;
        case 'pending_approval':
          this._showToast(t.pendingMsg);
          break;
        case 'play_next':
          this._showToast(t.playNextMsg);
          break;
        case 'loaded_deck_b':
          this._showToast(t.loadedDeckBMsg);
          break;
        default:
          this._showToast(t.addedMsg);
          break;
      }
      void this._fetchState();
    } catch {
      this._showToast(t.offlineBanner, 'error');
    }
  }

  private async _onVote(queueItemId: string): Promise<void> {
    try {
      const resp = await fetch(`${this._apiBase}/api/ma_dj/guest/vote`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...this._authHeaders(),
        },
        body: JSON.stringify({ queue_item_id: queueItemId }),
      });
      if (resp.status === 401 || resp.status === 403) {
        this._status = 'ended';
        this._closeStreams();
        return;
      }
      if (resp.ok) {
        void this._fetchState();
      }
    } catch {
      this._showToast(getStrings(this._lang).guestApp.offlineBanner, 'error');
    }
  }

  private async _onSkip(): Promise<void> {
    const t = getStrings(this._lang).guestApp;
    this._skipping = true;
    try {
      const resp = await fetch(`${this._apiBase}/api/ma_dj/guest/skip`, {
        method: 'POST',
        credentials: 'include',
        headers: this._authHeaders(),
      });
      const data = await resp.json().catch(() => ({}));
      if (resp.status === 401) {
        this._status = 'ended';
        this._closeStreams();
        return;
      }
      if (!resp.ok) {
        if (typeof data?.retry_after === 'number') {
          this._skipCooldown = data.retry_after;
        }
        this._showToast(String(data?.message || `HTTP ${resp.status}`), 'error');
        return;
      }
      if (data?.status === 'accepted') {
        this._showToast(t.skipping);
      } else {
        this._showToast(String(data?.status || 'not_ready'), 'error');
      }
      void this._fetchState();
    } finally {
      window.setTimeout(() => {
        this._skipping = false;
      }, 1500);
    }
  }

  render() {
    const t = getStrings(this._lang).guestApp;

    if (this._status === 'loading') {
      return html`
        <div class="guest-shell">
          <div class="center-screen">
            <div style="font-size:32px;">🎧</div>
            <div>${t.loading}</div>
          </div>
        </div>
      `;
    }

    if (this._status === 'ended' || !this._state) {
      return html`
        <div class="guest-shell">
          <div class="center-screen">
            <div class="center-card">
              <div style="font-size:34px;margin-bottom:8px;">🔒</div>
              <h2 style="margin:0 0 8px;">${t.endedTitle}</h2>
              <p style="margin:0 0 16px;color:var(--dj-text-muted);font-size:13px;">
                ${this._errorMessage || t.endedDesc}
              </p>
              <button class="act-btn primary" @click=${() => void this._bootstrap()}>
                ${t.retry}
              </button>
            </div>
          </div>
        </div>
      `;
    }

    const st = this._state;
    const perms = st.permissions;
    const deckA = st.deck_a;
    const deckB = st.deck_b;
    const deckAImg = this._resolveImg(deckA?.image_url);
    const deckBImg = this._resolveImg(deckB?.image_url);

    let progressPct = 0;
    if (deckA && deckA.duration && deckA.duration > 0) {
      const base = deckA.elapsed_time || 0;
      const live =
        deckA.state === 'playing' && deckA.elapsed_time_last_updated
          ? base + Math.max(0, (this._nowMs / 1000 - deckA.elapsed_time_last_updated)) * (deckA.playback_speed || 1)
          : base;
      progressPct = Math.min(100, Math.max(0, (live / deckA.duration) * 100));
    }

    return html`
      <div class="guest-shell">
        <header class="guest-header">
          <div class="party-brand">
            <span class="status-dot ${st.connected ? 'live' : ''}"></span>
            <span class="party-title">${st.party_name}</span>
          </div>
          <button type="button" class="lang-btn" @click=${this._toggleLang}>
            ${this._lang === 'de' ? 'EN' : 'DE'}
          </button>
        </header>

        ${!st.connected
          ? html`<div class="toast error">${t.offlineBanner}</div>`
          : nothing}
        ${this._toast
          ? html`<div class="toast ${this._toast.kind === 'error' ? 'error' : ''}">${this._toast.msg}</div>`
          : nothing}

        <section class="now-card">
          <div class="section-kicker">● ${t.nowPlaying}</div>
          ${deckA
            ? html`
                <div class="deck-row">
                  <div class="guest-cover">
                    ${deckAImg ? html`<img src=${deckAImg} alt=${deckA.title} />` : '♫'}
                  </div>
                  <div class="meta-col">
                    <div class="track-title">${deckA.title}</div>
                    <div class="track-artist">${deckA.artist}</div>
                  </div>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${progressPct.toFixed(1)}%"></div>
                </div>
              `
            : html`<div style="color:var(--dj-text-muted);font-size:13px;">${t.emptyDeckA}</div>`}

          ${deckB
            ? html`
                <div class="up-next-box">
                  <div class="section-kicker amber">
                    ${t.upNext}
                    ${st.deck_b_locked ? ` · 🔒 ${t.deckBLockedHint}` : ''}
                  </div>
                  <div class="deck-row">
                    <div class="guest-cover sm">
                      ${deckBImg ? html`<img src=${deckBImg} alt=${deckB.title} />` : '♪'}
                    </div>
                    <div class="meta-col">
                      <div class="track-title" style="font-size:13px;">${deckB.title}</div>
                      <div class="track-artist">${deckB.artist}</div>
                    </div>
                  </div>
                </div>
              `
            : nothing}

          ${perms.guest_allow_skip
            ? html`
                <button
                  type="button"
                  class="skip-btn"
                  ?disabled=${this._skipping || this._skipCooldown > 0 || !deckA || !deckB}
                  @click=${() => void this._onSkip()}
                >
                  ${this._skipping
                    ? t.skipping
                    : this._skipCooldown > 0
                      ? t.skipCooldown(formatCooldownLabel(this._skipCooldown))
                      : t.skipBtn}
                </button>
              `
            : nothing}
        </section>

        <section class="tabs-card">
          <div class="tabs-bar">
            <button
              class="tab-btn ${this._activeTab === 'search' ? 'active' : ''}"
              @click=${() => (this._activeTab = 'search')}
            >
              🔍 ${t.tabSearch}
            </button>
            <button
              class="tab-btn ${this._activeTab === 'queue' ? 'active' : ''}"
              @click=${() => (this._activeTab = 'queue')}
            >
              🔥 ${t.tabQueue} (${st.queue_items.length})
            </button>
          </div>

          <div class="tabs-body">
            ${this._activeTab === 'search'
              ? html`
                  <form class="search-form" @submit=${this._onSearch}>
                    <input
                      type="search"
                      placeholder=${t.searchPlaceholder}
                      .value=${this._query}
                      @input=${(ev: Event) => {
                        this._query = (ev.target as HTMLInputElement).value;
                      }}
                    />
                    <button type="submit">
                      ${this._searching ? t.searching : t.searchBtn}
                    </button>
                  </form>
                  ${this._reqCooldown > 0
                    ? html`<div class="toast" style="border-color:var(--dj-deck-b);background:var(--dj-deck-b-dim);color:var(--dj-deck-b);">
                        ⏱ ${t.reqCooldown(formatCooldownLabel(this._reqCooldown))}
                      </div>`
                    : nothing}
                  ${this._searchResults.length === 0
                    ? html`<div style="padding:18px 8px;text-align:center;font-size:13px;color:var(--dj-text-muted);">
                        ${this._searching ? t.searching : this._query ? t.noResults : t.searchHint}
                      </div>`
                    : html`
                        <div class="track-list">
                          ${this._searchResults.map((track) => {
                            const img = this._resolveImg(track.image_url);
                            return html`
                              <div class="item-card">
                                <div class="deck-row">
                                  <div class="guest-cover sm">
                                    ${img ? html`<img src=${img} alt=${track.title} />` : '♪'}
                                  </div>
                                  <div class="meta-col">
                                    <div class="track-title" style="font-size:13px;">${track.title}</div>
                                    <div class="track-artist">
                                      ${track.artist}
                                      ${track.duration ? ` · ${formatMediaTime(track.duration)}` : ''}
                                    </div>
                                  </div>
                                </div>
                                <div class="action-bar">
                                  ${perms.guest_allow_queue_add
                                    ? html`<button
                                        type="button"
                                        class="act-btn primary"
                                        @click=${() => void this._onRequest(track, 'add')}
                                      >
                                        ${perms.guest_require_approval ? t.suggest : t.addQueue}
                                      </button>`
                                    : nothing}
                                  ${perms.guest_allow_play_next
                                    ? html`<button
                                        type="button"
                                        class="act-btn"
                                        @click=${() => void this._onRequest(track, 'play_next')}
                                      >
                                        ↑ ${t.playNext}
                                      </button>`
                                    : nothing}
                                  ${perms.guest_allow_load_deck_b
                                    ? html`<button
                                        type="button"
                                        class="act-btn amber"
                                        ?disabled=${st.deck_b_locked}
                                        @click=${() => void this._onRequest(track, 'load_deck_b')}
                                      >
                                        ${t.loadDeckB}
                                      </button>`
                                    : nothing}
                                </div>
                              </div>
                            `;
                          })}
                        </div>
                      `}
                `
              : st.queue_items.length === 0
                ? html`<div style="padding:18px 8px;text-align:center;font-size:13px;color:var(--dj-text-muted);">
                    ${t.emptyQueue}
                  </div>`
                : html`
                    <div class="track-list">
                      ${st.queue_items.map((item) => {
                        const img = this._resolveImg(item.image_url);
                        return html`
                          <div class="item-card ${item.is_deck_b ? 'deck-b' : ''}">
                            <div class="deck-row">
                              <div class="guest-cover sm">
                                ${img ? html`<img src=${img} alt=${item.title} />` : '♪'}
                              </div>
                              <div class="meta-col">
                                <div class="track-title" style="font-size:13px;">
                                  ${item.is_deck_b ? html`<span class="pill active-amber" style="padding:1px 5px;font-size:9px;margin-right:4px;">${t.deckBBadge}</span>` : nothing}
                                  ${item.pinned ? html`<span class="pill" style="padding:1px 5px;font-size:9px;margin-right:4px;">📌 ${t.pinnedBadge}</span>` : nothing}
                                  ${item.title}
                                </div>
                                <div class="track-artist">
                                  ${item.artist}
                                  ${item.duration ? ` · ${formatMediaTime(item.duration)}` : ''}
                                </div>
                              </div>
                              ${item.can_vote
                                ? html`
                                    <button
                                      type="button"
                                      class="vote-btn ${item.user_voted ? 'voted' : ''}"
                                      @click=${() => void this._onVote(item.queue_item_id)}
                                    >
                                      ${item.user_voted ? '👍' : '♡'} ${item.vote_count}
                                    </button>
                                  `
                                : nothing}
                            </div>
                          </div>
                        `;
                      })}
                    </div>
                  `}
          </div>
        </section>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'ma-dj-guest-app': MaDjGuestApp;
  }
}
