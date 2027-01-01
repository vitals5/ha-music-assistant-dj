import { LitElement, html, nothing } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import type {
  ActiveTransitionState,
  DjLanguage,
  DjRepeatMode,
  EnqueueContainerDetail,
  HomeAssistant,
  MaDjBrowseBreadcrumb,
  MaDjBrowseFolder,
  MaDjConfig,
  MaDjMusicGenre,
  MaDjPlaylist,
  MaDjQueueItem,
  MaDjRadioGenre,
  MaDjSearchTrack,
  MaDjState,
  PreviewRequestDetail,
  PwaContext,
  QueueFeedback,
  SearchRequestDetail,
  TransitionFeedback,
} from './types';
import {
  DEFAULT_PREVIEW_WINDOW_SECONDS,
  WARNING_REMAINING_SECONDS,
  clampCrossfadeDuration,
  computeBpmCompatibility,
  computeLiveElapsed,
  computeTransitionCountdown,
  describeFlowTransitionStatus,
  encodeBase64Url,
  formatCuePoint,
  formatRemainingTime,
  isSafeMediaUrl,
  resolveDeckBTrack,
} from './utils/dj-helpers';
import { getStrings, resolveDjLanguage } from './utils/i18n';
import { traktorThemeStyles } from './styles/traktor-theme';
import './components/deck-live';
import './components/deck-cue';
import './components/mixer-center';
import './components/queue-browser';
import './components/guest-modal';
import type { MaDjDeckCue } from './components/deck-cue';
import type { MaDjMixerCenter } from './components/mixer-center';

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
  dj_live_transitions: false,
};

const SIGNED_URL_EXPIRES_SECONDS = 3600;
const SIGNED_URL_REFRESH_BUFFER_MS = 120_000;

interface SignedUrlEntry {
  url: string;
  expiresAt: number;
}

@customElement('ma-dj-panel')
export class MaDjPanel extends LitElement {
  static styles = [traktorThemeStyles];

  @property({ attribute: false }) public hass?: HomeAssistant;
  @property({ attribute: false }) public pwaContext?: PwaContext | null;
  @property({ type: Boolean }) public narrow = false;

  @state() private _state: MaDjState | null = null;
  @state() private _guestModalOpen = false;
  @state() private _guestModalTab: 'session' | 'permissions' | 'inbox' | 'pwa' = 'session';
  @state() private _guestDeckBToast: string | null = null;
  @state() private _wsError: string | null = null;
  @state() private _nowMs = Date.now();
  @state() private _manualDeckBId: string | null = null;
  @state() private _cuePosition: number | null = null;
  @state() private _signedImages: Record<string, SignedUrlEntry> = {};
  @state() private _previewSignedUrl: string | null = null;
  @state() private _previewSignedExpiresAt = 0;
  @state() private _previewForUri: string | null = null;
  @state() private _previewWindowStart = 0;
  @state() private _previewRequestToken = 0;
  @state() private _waveform: number[] | null = null;
  @state() private _waveformForUri: string | null = null;
  @state() private _searchResults: MaDjSearchTrack[] = [];
  @state() private _playlists: MaDjPlaylist[] = [];
  @state() private _browseFolders: MaDjBrowseFolder[] = [];
  @state() private _browseBreadcrumbs: MaDjBrowseBreadcrumb[] = [];
  @state() private _radioGenres: MaDjRadioGenre[] = [];
  @state() private _musicGenres: MaDjMusicGenre[] = [];
  @state() private _radioProviderId: string | null = null;
  @state() private _loadingSearch = false;
  @state() private _busyQueueAction = false;
  @state() private _queueFeedback: QueueFeedback | null = null;
  @state() private _activeTransition: ActiveTransitionState | null = null;
  @state() private _transitionPending = false;
  @state() private _transitionAcceptedLock = false;
  @state() private _transitionFeedback: TransitionFeedback | null = null;
  @state() private _mixerTransitionVisible = true;

  @query('ma-dj-deck-cue') private _deckCue?: MaDjDeckCue;
  @query('ma-dj-mixer-center') private _mixerCenter?: MaDjMixerCenter;
  @query('.player-selector select') private _playerSelect?: HTMLSelectElement;

  private _unsubState: (() => void) | null = null;
  private _transitionObserver: IntersectionObserver | null = null;
  private _observedTransitionEl: HTMLElement | null = null;
  private _tickInterval: number | null = null;
  private _acceptLockTimer: number | null = null;
  private _feedbackTimer: number | null = null;
  private _subscribing = false;
  private _signingImages = new Set<string>();
  private _previewSignSeq = 0;
  private _activeDeckBItemId: string | null = null;
  private _seenGuestDeckBNoticeId: string | null = null;
  private _guestToastTimer: number | null = null;
  private _queueFeedbackTimer: number | null = null;
  private _lastWakeRefreshMs = 0;
  private _savedSearchResults: MaDjSearchTrack[] | null = null;

  private get _lang(): DjLanguage {
    const navLang = typeof navigator !== 'undefined' ? navigator.language : undefined;
    return resolveDjLanguage(this.hass?.language ?? this.hass?.locale?.language, navLang);
  }

  connectedCallback(): void {
    super.connectedCallback();
    this._tickInterval = window.setInterval(() => {
      const now = Date.now();
      this._nowMs = now;
      if (this._activeTransition) {
        const ceilingMs = this._state?.active_transition ? 45000 : 2500;
        if (now > this._activeTransition.startedAtMs + this._activeTransition.durationSec * 1000 + ceilingMs) {
          this._activeTransition = null;
        }
      }
    }, 250);
    window.addEventListener('online', this._onWakeResume);
    document.addEventListener('visibilitychange', this._onWakeResume);
    void this._ensureSubscribed();
  }

  private _onWakeResume = (): void => {
    if (document.hidden) return;
    if (this.hass?.connection && !this._unsubState && !this._subscribing) {
      void this._ensureSubscribed();
    } else if (this._unsubState && this.hass?.callWS) {
      const now = Date.now();
      if (now - this._lastWakeRefreshMs >= 5000) {
        this._lastWakeRefreshMs = now;
        void this.hass.callWS({ type: 'ma_dj/refresh_players' }).catch(() => undefined);
      }
    }
  };

  disconnectedCallback(): void {
    window.removeEventListener('online', this._onWakeResume);
    document.removeEventListener('visibilitychange', this._onWakeResume);
    if (this._tickInterval !== null) {
      window.clearInterval(this._tickInterval);
      this._tickInterval = null;
    }
    if (this._acceptLockTimer !== null) {
      window.clearTimeout(this._acceptLockTimer);
      this._acceptLockTimer = null;
    }
    if (this._feedbackTimer !== null) {
      window.clearTimeout(this._feedbackTimer);
      this._feedbackTimer = null;
    }
    if (this._guestToastTimer !== null) {
      window.clearTimeout(this._guestToastTimer);
      this._guestToastTimer = null;
    }
    if (this._queueFeedbackTimer !== null) {
      window.clearTimeout(this._queueFeedbackTimer);
      this._queueFeedbackTimer = null;
    }
    if (this._transitionObserver) {
      this._transitionObserver.disconnect();
      this._transitionObserver = null;
      this._observedTransitionEl = null;
    }
    if (this._unsubState) {
      this._unsubState();
      this._unsubState = null;
    }
    super.disconnectedCallback();
  }

  private _setAcceptedLock(): void {
    if (this._acceptLockTimer !== null) {
      window.clearTimeout(this._acceptLockTimer);
    }
    this._transitionAcceptedLock = true;
    this._acceptLockTimer = window.setTimeout(() => {
      this._transitionAcceptedLock = false;
      this._acceptLockTimer = null;
    }, 1500);
  }

  private _clearTransitionFeedback(): void {
    if (this._feedbackTimer !== null) {
      window.clearTimeout(this._feedbackTimer);
      this._feedbackTimer = null;
    }
    this._transitionFeedback = null;
  }

  private _showTransitionFeedback(feedback: TransitionFeedback | null): void {
    this._clearTransitionFeedback();
    if (!feedback) return;
    this._transitionFeedback = feedback;
    this._feedbackTimer = window.setTimeout(() => {
      this._transitionFeedback = null;
      this._feedbackTimer = null;
    }, 7000);
  }

  private _showQueueFeedback(feedback: QueueFeedback, durationMs = 4500): void {
    if (this._queueFeedbackTimer !== null) {
      window.clearTimeout(this._queueFeedbackTimer);
      this._queueFeedbackTimer = null;
    }
    this._queueFeedback = feedback;
    this._queueFeedbackTimer = window.setTimeout(() => {
      this._queueFeedback = null;
      this._queueFeedbackTimer = null;
    }, durationMs);
  }

  private _attachTransitionObserver(): void {
    if (typeof IntersectionObserver === 'undefined') return;
    const btn = this._mixerCenter?.getTransitionButtonElement() ?? null;
    if (!btn || btn === this._observedTransitionEl) return;
    if (this._transitionObserver) {
      this._transitionObserver.disconnect();
    }
    this._transitionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (entry) {
          this._mixerTransitionVisible = entry.isIntersecting;
        }
      },
      { threshold: 0.05 },
    );
    this._transitionObserver.observe(btn);
    this._observedTransitionEl = btn;
  }

  private _scrollToMixer(): void {
    this._mixerCenter?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
  }

  updated(changed: Map<string, unknown>): void {
    this._attachTransitionObserver();
    if (this._playerSelect && this._state) {
      const want = this._state.selected_queue_id ?? '';
      if (this._playerSelect.value !== want) {
        this._playerSelect.value = want;
      }
    }
    if (changed.has('hass') && this.hass && !this._unsubState && !this._subscribing) {
      void this._ensureSubscribed();
    }
    if (changed.has('_state') && this._state) {
      this._signVisibleImages();
      const deckB = resolveDeckBTrack(this._state, this._manualDeckBId);
      if (deckB && deckB.uri !== this._waveformForUri) {
        this._waveformForUri = deckB.uri;
        this._waveform = null;
        if (!deckB.is_live && deckB.is_seekable) {
          void this._fetchWaveform(deckB);
        }
      }
      if (deckB && deckB.uri !== this._previewForUri) {
        this._previewSignedUrl = null;
        this._previewSignedExpiresAt = 0;
        this._previewWindowStart = 0;
        this._previewForUri = deckB.uri;
        if (deckB.can_preview !== false) {
          void this._presignPreviewForTrack(deckB, 0, DEFAULT_PREVIEW_WINDOW_SECONDS);
        }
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
          const serverTransition = snapshot.active_transition;
          if (serverTransition && serverTransition.target_item_id) {
            const adoptedStartedAt =
              typeof serverTransition.elapsed === 'number' &&
              Number.isFinite(serverTransition.elapsed)
                ? Date.now() - Math.round(Math.max(0, serverTransition.elapsed) * 1000)
                : Math.round(serverTransition.started_at * 1000);
            const keepStartedAt =
              this._activeTransition?.targetQueueItemId === serverTransition.target_item_id
                ? this._activeTransition.startedAtMs
                : adoptedStartedAt;
            this._activeTransition = {
              targetQueueItemId: serverTransition.target_item_id,
              targetTitle: serverTransition.target_title || '',
              startedAtMs: keepStartedAt,
              durationSec: serverTransition.duration,
              isLiveTarget: Boolean(serverTransition.is_live_target),
            };
          } else if ('active_transition' in snapshot && snapshot.active_transition === null) {
            this._activeTransition = null;
          }
          const prevDeckBId = this._manualDeckBId;
          const serverDeckBId = snapshot.selected_deck_b_id ?? null;
          if (serverDeckBId !== prevDeckBId) {
            this._manualDeckBId = serverDeckBId;
            this._cuePosition = null;
          }
          // If the currently playing Deck A equals our manual Deck B pick, clear manual selection
          if (
            this._manualDeckBId &&
            snapshot.deck_a?.queue_item_id === this._manualDeckBId
          ) {
            this._manualDeckBId = null;
            this._cuePosition = null;
          }
          // Notify host when a guest loads a track into Deck B
          const notice = snapshot.guest?.guest_deck_b_notice;
          if (notice && notice.id && notice.id !== this._seenGuestDeckBNoticeId) {
            this._seenGuestDeckBNoticeId = notice.id;
            if (notice.queue_item_id && !snapshot.guest?.deck_b_locked) {
              this._manualDeckBId = notice.queue_item_id;
              this._cuePosition = null;
            }
            this._guestDeckBToast = getStrings(this._lang).guestHost.guestLoadedDeckBToast(
              notice.title || 'Track',
            );
            if (this._guestToastTimer !== null) {
              window.clearTimeout(this._guestToastTimer);
            }
            this._guestToastTimer = window.setTimeout(() => {
              this._guestDeckBToast = null;
              this._guestToastTimer = null;
            }, 6000);
          }
          const nextDeckBId =
            resolveDeckBTrack(snapshot, this._manualDeckBId)?.queue_item_id ?? null;
          if (nextDeckBId !== this._activeDeckBItemId) {
            this._activeDeckBItemId = nextDeckBId;
            this._cuePosition = null;
          }
        },
        { type: 'ma_dj/subscribe_state' },
      );
    } catch (err) {
      this._wsError = getStrings(this._lang).errors.wsFailed(String(err));
    } finally {
      this._subscribing = false;
    }
  }

  private _prefixProxyUrl(url: string): string {
    if (
      url.startsWith('/api/ma_dj/') &&
      this.pwaContext?.mode === 'hosted' &&
      this.pwaContext.haBaseUrl
    ) {
      return `${this.pwaContext.haBaseUrl.replace(/\/+$/, '')}${url}`;
    }
    return url;
  }

  private async _signPath(
    path: string,
    expiresSec: number = SIGNED_URL_EXPIRES_SECONDS,
  ): Promise<string | null> {
    if (!path.startsWith('/api/ma_dj/')) return path;
    if (isSafeMediaUrl(path)) return this._prefixProxyUrl(path);
    if (!this.hass?.callWS) return null;
    try {
      const res = await this.hass.callWS<{ path?: string }>({
        type: 'auth/sign_path',
        path,
        expires: expiresSec,
      });
      if (res && isSafeMediaUrl(res.path)) {
        return this._prefixProxyUrl(res.path);
      }
    } catch {
      // Never fall back to an unsigned /api/ma_dj/ path (would cause 401 -> IP ban).
    }
    return null;
  }

  private _resolveSafeImageUrl(rawUrl: string | null | undefined): string | null {
    if (!rawUrl) return null;
    if (isSafeMediaUrl(rawUrl)) return this._prefixProxyUrl(rawUrl);
    const cached = this._signedImages[rawUrl];
    if (cached && Date.now() < cached.expiresAt && isSafeMediaUrl(cached.url)) {
      return this._prefixProxyUrl(cached.url);
    }
    return null;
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
    for (const folder of this._browseFolders) {
      if (folder.image_url) urls.add(folder.image_url);
    }

    const now = Date.now();
    for (const rawUrl of urls) {
      if (!rawUrl.startsWith('/api/ma_dj/') || isSafeMediaUrl(rawUrl) || this._signingImages.has(rawUrl)) {
        continue;
      }
      const cached = this._signedImages[rawUrl];
      if (cached && now < cached.expiresAt - SIGNED_URL_REFRESH_BUFFER_MS) {
        continue;
      }
      this._signingImages.add(rawUrl);
      void this._signPath(rawUrl, SIGNED_URL_EXPIRES_SECONDS).then((signed) => {
        if (signed) {
          this._signedImages = {
            ...this._signedImages,
            [rawUrl]: {
              url: signed,
              expiresAt: Date.now() + SIGNED_URL_EXPIRES_SECONDS * 1000,
            },
          };
        }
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

  private async _presignPreviewForTrack(
    track: MaDjQueueItem,
    start = 0,
    duration = DEFAULT_PREVIEW_WINDOW_SECONDS,
  ): Promise<void> {
    if (!track.uri || !this.hass?.callWS || track.can_preview === false) return;
    const isLive = Boolean(track.is_live || track.media_type === 'radio');
    const safeStart = isLive ? 0 : Math.max(0, Math.floor(start));
    const safeDuration = isLive ? 600 : Math.max(5, Math.min(45, Math.round(duration)));
    this._previewSignSeq += 1;
    const seq = this._previewSignSeq;
    const payload: Record<string, string | number> = {
      uri: track.uri,
      start: safeStart,
      duration: safeDuration,
    };
    if (isLive) payload.live = 1;
    if (track.provider) payload.provider = track.provider;
    if (track.item_id) payload.item_id = track.item_id;
    const rawPath = `/api/ma_dj/preview?b64=${encodeBase64Url(JSON.stringify(payload))}`;
    const signed = await this._signPath(rawPath, SIGNED_URL_EXPIRES_SECONDS);
    if (seq !== this._previewSignSeq || this._previewForUri !== track.uri) return;
    if (!signed) {
      this._previewSignedUrl = null;
      this._previewSignedExpiresAt = 0;
      return;
    }
    this._previewSignedUrl = signed;
    this._previewWindowStart = safeStart;
    this._previewSignedExpiresAt =
      Date.now() + SIGNED_URL_EXPIRES_SECONDS * 1000 - SIGNED_URL_REFRESH_BUFFER_MS;
    this._previewRequestToken += 1;
  }

  private async _onRequestPreview(
    ev: CustomEvent<PreviewRequestDetail | MaDjQueueItem>,
  ): Promise<void> {
    const rawDetail = ev.detail;
    const isWindowReq = 'track' in rawDetail;
    const track = isWindowReq ? rawDetail.track : rawDetail;
    const start = isWindowReq ? rawDetail.start : 0;
    const duration = isWindowReq ? (rawDetail.duration ?? DEFAULT_PREVIEW_WINDOW_SECONDS) : DEFAULT_PREVIEW_WINDOW_SECONDS;
    this._previewForUri = track.uri;
    await this._presignPreviewForTrack(track, start, duration);
    if (!this._previewSignedUrl) {
      this._wsError = getStrings(this._lang).errors.previewSignFailed;
    }
  }

  private async _onSeekDeckA(ev: CustomEvent<number>): Promise<void> {
    const queueId = this._state?.selected_queue_id;
    if (!queueId || !this.hass?.callWS) return;
    try {
      await this.hass.callWS({
        type: 'ma_dj/seek',
        queue_id: queueId,
        position: Math.max(0, Math.round(ev.detail)),
      });
    } catch (err) {
      this._wsError = getStrings(this._lang).errors.seekFailed(String(err));
    }
  }

  private async _onConfigChange(values: Partial<MaDjConfig>): Promise<void> {
    if (!this.hass?.callWS) return;
    try {
      await this.hass.callWS({ type: 'ma_dj/set_config', values });
    } catch (err) {
      this._wsError = getStrings(this._lang).errors.configSaveFailed(String(err));
    }
  }

  private async _onSelectPlayer(ev: Event): Promise<void> {
    const queueId = (ev.target as HTMLSelectElement).value;
    if (!queueId || !this.hass?.callWS) return;
    this._manualDeckBId = null;
    this._activeDeckBItemId = null;
    this._cuePosition = null;
    this._activeTransition = null;
    this._clearTransitionFeedback();
    this._deckCue?.stopPreview();
    await this.hass.callWS({ type: 'ma_dj/select_player', queue_id: queueId });
  }

  private async _onEnableQueueCrossfade(): Promise<void> {
    const queueId = this._state?.selected_queue_id;
    if (!queueId || !this.hass?.callWS) return;
    try {
      await this.hass.callWS({ type: 'ma_dj/set_crossfade', queue_id: queueId, enabled: true });
    } catch (err) {
      this._wsError = getStrings(this._lang).errors.enableCrossfadeFailed(String(err));
    }
  }

  private async _onTriggerTransition(): Promise<void> {
    const queueId = this._state?.selected_queue_id;
    const deckA = this._state?.deck_a ?? null;
    const deckB = resolveDeckBTrack(this._state, this._manualDeckBId);
    if (
      !queueId ||
      !deckA ||
      !deckB ||
      this._transitionPending ||
      this._transitionAcceptedLock ||
      !this.hass?.callWS
    ) {
      return;
    }

    // 1. Completely close any local Deck B preview stream before calling flow_transition.
    this._deckCue?.stopPreview();

    this._transitionPending = true;
    this._clearTransitionFeedback();

    const payload: Record<string, unknown> = {
      type: 'ma_dj/trigger_transition',
      queue_id: queueId,
      source_item_id: deckA.queue_item_id,
      queue_item_id: deckB.queue_item_id,
    };
    if (this._cuePosition !== null && deckB.is_seekable && !deckB.is_live) {
      payload.seek_position = this._cuePosition;
    }

    try {
      const res = await this.hass.callWS<{ status?: string; ok?: boolean }>(payload);
      if (res?.status === 'accepted') {
        const cfg = this._state?.config ?? DEFAULT_CONFIG;
        const isLiveTarget = Boolean(deckB.is_live);
        const involvesLive = isLiveTarget || Boolean(deckA.is_live);
        const effectiveDuration =
          !cfg.dj_adaptive_transitions && cfg.dj_transition_preset === 'quick_cut'
            ? 2
            : involvesLive
              ? Math.min(cfg.crossfade_duration, 6)
              : cfg.crossfade_duration;
        this._activeTransition = {
          targetQueueItemId: deckB.queue_item_id,
          targetTitle: deckB.title,
          startedAtMs: Date.now(),
          durationSec: effectiveDuration,
          isLiveTarget,
        };
        this._manualDeckBId = null;
        this._cuePosition = null;
        this._setAcceptedLock();
      } else if (res?.status === 'hard_cut') {
        this._activeTransition = null;
        this._manualDeckBId = null;
        this._cuePosition = null;
        this._setAcceptedLock();
        this._showTransitionFeedback({
          status: 'hard_cut',
          kind: 'info',
          message: getStrings(this._lang).mixer.hardCutStarted(deckB.title),
        });
      } else {
        // Declined: NEVER display as started, NEVER fall back to play_index.
        // For already_buffered, leave any existing _activeTransition alone.
        this._showTransitionFeedback(describeFlowTransitionStatus(res?.status, this._lang));
      }
    } catch {
      this._showTransitionFeedback({
        status: 'error',
        kind: 'error',
        message: getStrings(this._lang).errors.transitionCommandFailed,
      });
    } finally {
      this._transitionPending = false;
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

  private async _onLoadDeckB(ev: CustomEvent<MaDjQueueItem>): Promise<void> {
    const queueId = this._state?.selected_queue_id;
    const queueItemId = ev.detail.queue_item_id;
    if (this._activeTransition && queueItemId !== this._activeTransition.targetQueueItemId) {
      this._activeTransition = null;
    }
    this._manualDeckBId = queueItemId;
    this._activeDeckBItemId = queueItemId;
    this._cuePosition = null;
    this._clearTransitionFeedback();
    if (!queueId || !this.hass?.callWS) return;
    const qStrings = getStrings(this._lang).queue;
    try {
      await this.hass.callWS({
        type: 'ma_dj/queue_action',
        action: 'load_deck_b',
        queue_id: queueId,
        queue_item_id: queueItemId,
      });
      this._showQueueFeedback({
        kind: 'ok',
        message: qStrings.loadedDeckBFeedback(ev.detail.title),
      });
    } catch (err) {
      this._showQueueFeedback(
        {
          kind: 'error',
          message: qStrings.actionFailed(String(err)),
        },
        6000,
      );
    }
  }

  private async _onQueueStageNext(
    ev: CustomEvent<{ queue_item_id: string; title: string }>,
  ): Promise<void> {
    const queueId = this._state?.selected_queue_id;
    if (!queueId || !this.hass?.callWS) return;
    const qStrings = getStrings(this._lang).queue;
    try {
      const res = await this.hass.callWS<{ set_position?: number | null }>({
        type: 'ma_dj/queue_action',
        action: 'stage_next',
        queue_id: queueId,
        queue_item_id: ev.detail.queue_item_id,
      });
      this._showQueueFeedback({
        kind: 'ok',
        message: qStrings.stagedFeedback(ev.detail.title, res?.set_position ?? null),
      });
    } catch (err) {
      this._showQueueFeedback(
        {
          kind: 'error',
          message: qStrings.actionFailed(String(err)),
        },
        6000,
      );
    }
  }

  private async _onQueueClearSet(): Promise<void> {
    const queueId = this._state?.selected_queue_id;
    if (!queueId || !this.hass?.callWS) return;
    await this.hass.callWS({
      type: 'ma_dj/queue_action',
      action: 'clear_set',
      queue_id: queueId,
    });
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
      this._activeDeckBItemId = null;
      this._cuePosition = null;
    }
    await this.hass.callWS({
      type: 'ma_dj/queue_action',
      action: 'remove',
      queue_id: queueId,
      queue_item_id: ev.detail.queue_item_id,
    });
  }

  private async _onSearchTracks(ev: CustomEvent<SearchRequestDetail | string>): Promise<void> {
    if (!this.hass?.callWS) return;
    const rawDetail = ev.detail;
    const query = typeof rawDetail === 'string' ? rawDetail : rawDetail.query;
    const mediaTypes =
      typeof rawDetail === 'string' ? ['track', 'radio'] : rawDetail.mediaTypes;
    const providers = typeof rawDetail === 'string' ? [] : rawDetail.providers;
    const genreId = typeof rawDetail === 'string' ? null : (rawDetail.genreId ?? null);
    const genre = typeof rawDetail === 'string' ? null : (rawDetail.genre ?? null);
    const yearFrom = typeof rawDetail === 'string' ? null : (rawDetail.yearFrom ?? null);
    const yearTo = typeof rawDetail === 'string' ? null : (rawDetail.yearTo ?? null);
    this._browseFolders = [];
    this._browseBreadcrumbs = [];
    this._savedSearchResults = null;
    this._loadingSearch = true;
    try {
      const msg: Record<string, unknown> = {
        type: 'ma_dj/queue_action',
        action: 'search',
        query,
        media_types: mediaTypes,
        limit: 30,
      };
      if (providers.length > 0) {
        msg.providers = providers;
      }
      if (genreId !== null && genreId !== '') {
        msg.genre_id = genreId;
      }
      if (genre) {
        msg.genre = genre;
      }
      if (yearFrom !== null) {
        msg.year_from = yearFrom;
      }
      if (yearTo !== null) {
        msg.year_to = yearTo;
      }
      const res = await this.hass.callWS<{ tracks?: MaDjSearchTrack[] }>(msg);
      this._searchResults = res?.tracks ?? [];
      this._signVisibleImages();
    } finally {
      this._loadingSearch = false;
    }
  }

  private async _onLoadMusicGenres(): Promise<void> {
    if (!this.hass?.callWS) return;
    try {
      const res = await this.hass.callWS<{ genres?: MaDjMusicGenre[] }>({
        type: 'ma_dj/queue_action',
        action: 'music_genres',
      });
      this._musicGenres = res?.genres ?? [];
    } catch {
      this._musicGenres = [];
    }
  }

  private async _onLoadLibraryRadios(): Promise<void> {
    if (!this.hass?.callWS) return;
    this._browseFolders = [];
    this._browseBreadcrumbs = [];
    this._savedSearchResults = null;
    this._loadingSearch = true;
    try {
      const res = await this.hass.callWS<{
        tracks?: MaDjSearchTrack[];
        radio_provider_id?: string | null;
      }>({
        type: 'ma_dj/queue_action',
        action: 'radios',
        limit: 50,
      });
      this._searchResults = res?.tracks ?? [];
      if (res?.radio_provider_id) {
        this._radioProviderId = res.radio_provider_id;
      }
      this._signVisibleImages();
    } finally {
      this._loadingSearch = false;
    }
  }

  private async _onLoadRadioGenres(): Promise<void> {
    if (!this.hass?.callWS) return;
    try {
      const res = await this.hass.callWS<{
        genres?: MaDjRadioGenre[];
        provider?: string | null;
      }>({
        type: 'ma_dj/queue_action',
        action: 'radio_genres',
      });
      this._radioGenres = res?.genres ?? [];
      if (res?.provider) {
        this._radioProviderId = res.provider;
      }
    } catch {
      this._radioGenres = [];
    }
  }

  private async _onBrowsePath(
    ev: CustomEvent<{
      path: string;
      label: string;
      uri?: string | null;
      isPlayable?: boolean;
      reset?: boolean;
    }>,
  ): Promise<void> {
    if (!this.hass?.callWS) return;
    const { path, label, uri, isPlayable, reset } = ev.detail;
    this._loadingSearch = true;
    try {
      const res = await this.hass.callWS<{
        path?: string;
        folders?: MaDjBrowseFolder[];
        tracks?: MaDjSearchTrack[];
      }>({
        type: 'ma_dj/queue_action',
        action: 'browse',
        path,
        limit: 100,
      });
      this._browseFolders = res?.folders ?? [];
      this._searchResults = res?.tracks ?? [];
      const crumb: MaDjBrowseBreadcrumb = {
        label,
        path,
        uri: uri ?? null,
        isPlayable: Boolean(isPlayable),
      };
      if (reset) {
        this._savedSearchResults = null;
        this._browseBreadcrumbs = [crumb];
      } else {
        this._browseBreadcrumbs = [...this._browseBreadcrumbs, crumb];
      }
      this._signVisibleImages();
    } finally {
      this._loadingSearch = false;
    }
  }

  private _onBrowseReset(): void {
    this._browseFolders = [];
    this._browseBreadcrumbs = [];
    this._searchResults = [];
    this._savedSearchResults = null;
  }

  private async _onBrowseBack(): Promise<void> {
    if (this._browseBreadcrumbs.length <= 1) {
      if (this._savedSearchResults !== null) {
        this._searchResults = this._savedSearchResults;
        this._savedSearchResults = null;
        this._browseFolders = [];
        this._browseBreadcrumbs = [];
        this._signVisibleImages();
        return;
      }
      this._onBrowseReset();
      return;
    }
    const nextCrumbs = this._browseBreadcrumbs.slice(0, -1);
    const target = nextCrumbs[nextCrumbs.length - 1];
    this._browseBreadcrumbs = nextCrumbs.slice(0, -1);
    await this._onBrowsePath(
      new CustomEvent('browse-path', {
        detail: {
          path: target.path,
          label: target.label,
          uri: target.uri,
          isPlayable: target.isPlayable,
          reset: false,
        },
      }),
    );
  }

  private async _onLoadPlaylists(): Promise<void> {
    if (!this.hass?.callWS) return;
    const res = await this.hass.callWS<{ playlists?: MaDjPlaylist[] }>({
      type: 'ma_dj/queue_action',
      action: 'playlists',
    });
    this._playlists = res?.playlists ?? [];
  }

  private async _onSelectPlaylist(
    ev: CustomEvent<MaDjPlaylist | MaDjSearchTrack>,
  ): Promise<void> {
    if (!this.hass?.callWS) return;
    const item = ev.detail;
    if (!item.item_id || !item.provider) return;
    const label = 'name' in item ? item.name : item.title;
    const fromContainer = !('name' in item);
    this._loadingSearch = true;
    try {
      const res = await this.hass.callWS<{ tracks?: MaDjSearchTrack[] }>({
        type: 'ma_dj/queue_action',
        action: 'playlist_tracks',
        item_id: item.item_id,
        provider: item.provider,
      });
      this._browseFolders = [];
      const crumb: MaDjBrowseBreadcrumb = {
        label,
        path: item.uri,
        uri: item.uri,
        isPlayable: true,
      };
      if (fromContainer && this._browseBreadcrumbs.length === 0 && this._searchResults.length > 0) {
        this._savedSearchResults = [...this._searchResults];
      }
      if (fromContainer) {
        this._browseBreadcrumbs = [...this._browseBreadcrumbs, crumb];
      } else {
        this._browseBreadcrumbs = [crumb];
      }
      this._searchResults = res?.tracks ?? [];
      this._signVisibleImages();
    } finally {
      this._loadingSearch = false;
    }
  }

  private async _onSelectAlbum(ev: CustomEvent<MaDjSearchTrack>): Promise<void> {
    if (!this.hass?.callWS) return;
    const album = ev.detail;
    if (!album.item_id || !album.provider) return;
    this._loadingSearch = true;
    try {
      const res = await this.hass.callWS<{ tracks?: MaDjSearchTrack[] }>({
        type: 'ma_dj/queue_action',
        action: 'album_tracks',
        item_id: album.item_id,
        provider: album.provider,
      });
      this._browseFolders = [];
      if (this._browseBreadcrumbs.length === 0 && this._searchResults.length > 0) {
        this._savedSearchResults = [...this._searchResults];
      }
      this._browseBreadcrumbs = [
        ...this._browseBreadcrumbs,
        { label: album.title, path: album.uri, uri: album.uri, isPlayable: true },
      ];
      this._searchResults = res?.tracks ?? [];
      this._signVisibleImages();
    } finally {
      this._loadingSearch = false;
    }
  }

  private async _onQueueClear(): Promise<void> {
    const queueId = this._state?.selected_queue_id;
    if (!queueId || !this.hass?.callWS) return;
    this._deckCue?.stopPreview();
    this._manualDeckBId = null;
    this._activeDeckBItemId = null;
    this._cuePosition = null;
    this._activeTransition = null;
    this._clearTransitionFeedback();
    this._busyQueueAction = true;
    try {
      const res = await this.hass.callWS<{ ok?: boolean; kept_current?: boolean }>({
        type: 'ma_dj/queue_action',
        action: 'clear',
        queue_id: queueId,
      });
      const qStrings = getStrings(this._lang).queue;
      this._showQueueFeedback({
        kind: 'ok',
        message: res?.kept_current ? qStrings.queueClearedKeepingDeckA : qStrings.queueCleared,
      });
    } catch (err) {
      this._showQueueFeedback(
        {
          kind: 'error',
          message: getStrings(this._lang).queue.actionFailed(String(err)),
        },
        6000,
      );
    } finally {
      this._busyQueueAction = false;
    }
  }

  private async _onQueueShuffle(ev: CustomEvent<{ shuffle_enabled: boolean }>): Promise<void> {
    const queueId = this._state?.selected_queue_id;
    if (!queueId || !this.hass?.callWS) return;
    try {
      await this.hass.callWS({
        type: 'ma_dj/queue_action',
        action: 'shuffle',
        queue_id: queueId,
        shuffle_enabled: ev.detail.shuffle_enabled,
      });
    } catch (err) {
      this._showQueueFeedback(
        {
          kind: 'error',
          message: getStrings(this._lang).queue.actionFailed(String(err)),
        },
        6000,
      );
    }
  }

  private async _onQueueRepeat(ev: CustomEvent<{ repeat_mode: DjRepeatMode }>): Promise<void> {
    const queueId = this._state?.selected_queue_id;
    if (!queueId || !this.hass?.callWS) return;
    try {
      await this.hass.callWS({
        type: 'ma_dj/queue_action',
        action: 'repeat',
        queue_id: queueId,
        repeat_mode: ev.detail.repeat_mode,
      });
    } catch (err) {
      this._showQueueFeedback(
        {
          kind: 'error',
          message: getStrings(this._lang).queue.actionFailed(String(err)),
        },
        6000,
      );
    }
  }

  private async _onEnqueueContainer(ev: CustomEvent<EnqueueContainerDetail>): Promise<void> {
    const queueId = this._state?.selected_queue_id;
    if (!queueId || !this.hass?.callWS) return;
    const { uri, uris, label, option } = ev.detail;
    if (!uri && (!uris || uris.length === 0)) return;
    this._busyQueueAction = true;
    const qStrings = getStrings(this._lang).queue;
    try {
      const msg: Record<string, unknown> = {
        type: 'ma_dj/queue_action',
        action: option === 'next' ? 'play_next' : 'add',
        queue_id: queueId,
      };
      if (uri) {
        msg.uri = uri;
      } else if (uris && uris.length > 0) {
        msg.uris = uris;
      }
      await this.hass.callWS(msg);
      this._showQueueFeedback({
        kind: 'ok',
        message:
          option === 'next'
            ? qStrings.addedNextFeedback(label)
            : qStrings.addedToQueueFeedback(label),
      });
    } catch (err) {
      this._showQueueFeedback(
        {
          kind: 'error',
          message: qStrings.actionFailed(String(err)),
        },
        6000,
      );
    } finally {
      this._busyQueueAction = false;
    }
  }

  private async _onSearchLoadDeckB(ev: CustomEvent<MaDjSearchTrack>): Promise<void> {
    const queueId = this._state?.selected_queue_id;
    if (!queueId || !this.hass?.callWS) return;
    const qStrings = getStrings(this._lang).queue;
    this._cuePosition = null;
    this._clearTransitionFeedback();
    try {
      const res = await this.hass.callWS<{ queue_item_id?: string | null }>({
        type: 'ma_dj/queue_action',
        action: 'load_deck_b',
        queue_id: queueId,
        uri: ev.detail.uri,
      });
      if (res?.queue_item_id) {
        this._manualDeckBId = res.queue_item_id;
        this._activeDeckBItemId = res.queue_item_id;
      }
      this._showQueueFeedback({
        kind: 'ok',
        message: qStrings.loadedDeckBFeedback(ev.detail.title),
      });
    } catch (err) {
      this._showQueueFeedback(
        {
          kind: 'error',
          message: qStrings.actionFailed(String(err)),
        },
        6000,
      );
    }
  }

  private async _onSearchStageNext(ev: CustomEvent<MaDjSearchTrack>): Promise<void> {
    const queueId = this._state?.selected_queue_id;
    if (!queueId || !this.hass?.callWS) return;
    const qStrings = getStrings(this._lang).queue;
    try {
      const res = await this.hass.callWS<{ set_position?: number | null }>({
        type: 'ma_dj/queue_action',
        action: 'stage_next',
        queue_id: queueId,
        uri: ev.detail.uri,
      });
      this._showQueueFeedback({
        kind: 'ok',
        message: qStrings.stagedFeedback(ev.detail.title, res?.set_position ?? null),
      });
    } catch (err) {
      this._showQueueFeedback(
        {
          kind: 'error',
          message: qStrings.actionFailed(String(err)),
        },
        6000,
      );
    }
  }

  private async _onSearchAddQueue(ev: CustomEvent<MaDjSearchTrack>): Promise<void> {
    const queueId = this._state?.selected_queue_id;
    if (!queueId || !this.hass?.callWS) return;
    const qStrings = getStrings(this._lang).queue;
    try {
      await this.hass.callWS({
        type: 'ma_dj/queue_action',
        action: 'add',
        queue_id: queueId,
        uri: ev.detail.uri,
      });
      this._showQueueFeedback({
        kind: 'ok',
        message: qStrings.addedToQueueFeedback(ev.detail.title),
      });
    } catch (err) {
      this._showQueueFeedback(
        {
          kind: 'error',
          message: qStrings.actionFailed(String(err)),
        },
        6000,
      );
    }
  }

  private _toggleHaMenu(): void {
    this.dispatchEvent(new CustomEvent('hass-toggle-menu', { bubbles: true, composed: true }));
  }

  private _openGuestModal(tab: 'session' | 'permissions' | 'inbox' | 'pwa' = 'session'): void {
    this._guestModalTab = tab;
    this._guestModalOpen = true;
  }

  private async _onGuestConfigChange(ev: CustomEvent<Record<string, unknown>>): Promise<void> {
    if (!this.hass?.callWS) return;
    try {
      await this.hass.callWS({ type: 'ma_dj/guest_config_set', values: ev.detail });
    } catch (err) {
      this._wsError = getStrings(this._lang).errors.configSaveFailed(String(err));
    }
  }

  private async _onGuestRotateToken(): Promise<void> {
    if (!this.hass?.callWS) return;
    await this.hass.callWS({ type: 'ma_dj/guest_rotate_token' });
  }

  private async _onGuestInboxAction(
    ev: CustomEvent<{ inbox_id: string; decision: 'approve' | 'reject'; action?: string }>,
  ): Promise<void> {
    if (!this.hass?.callWS) return;
    const msg: Record<string, unknown> = {
      type: 'ma_dj/guest_inbox_action',
      inbox_id: ev.detail.inbox_id,
      decision: ev.detail.decision,
    };
    if (ev.detail.action) msg.action = ev.detail.action;
    await this.hass.callWS(msg);
  }

  private async _onToggleDeckBLock(): Promise<void> {
    const locked = Boolean(this._state?.guest?.deck_b_locked);
    if (!this.hass?.callWS) return;
    await this.hass.callWS({
      type: 'ma_dj/guest_config_set',
      values: { deck_b_locked: !locked },
    });
  }

  private async _onQueuePinToggle(
    ev: CustomEvent<{ queue_item_id: string; pinned: boolean }>,
  ): Promise<void> {
    if (!this.hass?.callWS) return;
    await this.hass.callWS({
      type: 'ma_dj/queue_pin_item',
      queue_item_id: ev.detail.queue_item_id,
      pinned: ev.detail.pinned,
    });
  }

  render() {
    const lang = this._lang;
    const t = getStrings(lang);
    const st = this._state;
    const cfg = st?.config ?? DEFAULT_CONFIG;
    const players = st?.players ?? [];
    const activePlayer = players.find((p) => p.queue_id === st?.selected_queue_id) ?? null;
    const deckA = st?.deck_a ?? null;
    const deckB = resolveDeckBTrack(st, this._manualDeckBId);
    const deckAImg = this._resolveSafeImageUrl(deckA?.image_url);
    const deckBImg = this._resolveSafeImageUrl(deckB?.image_url);
    const activePreviewUrl =
      this._previewForUri === deckB?.uri &&
      this._previewSignedUrl &&
      Date.now() < this._previewSignedExpiresAt &&
      isSafeMediaUrl(this._previewSignedUrl)
        ? this._previewSignedUrl
        : null;
    const signedImageMap: Record<string, string> = {};
    for (const [raw, entry] of Object.entries(this._signedImages)) {
      if (Date.now() < entry.expiresAt && isSafeMediaUrl(entry.url)) {
        signedImageMap[raw] = this._prefixProxyUrl(entry.url);
      }
    }
    const proxyBaseUrl =
      this.pwaContext?.mode === 'hosted' && this.pwaContext.haBaseUrl
        ? this.pwaContext.haBaseUrl.replace(/\/+$/, '')
        : '';
    const guest = st?.guest ?? null;
    const guestInboxCount = guest?.inbox?.length ?? 0;
    const isStandalonePwa = this.hasAttribute('standalone-pwa');
    const haOrigin =
      this.pwaContext?.haBaseUrl ||
      (typeof window !== 'undefined' ? window.location.origin : '');
    const disconnected = st !== null && !st.connected;
    const deckBAlreadyBuffered = Boolean(
      st?.index_in_buffer !== null &&
        st?.index_in_buffer !== undefined &&
        deckB?.index !== null &&
        deckB?.index !== undefined &&
        deckB.index <= st.index_in_buffer &&
        deckB.queue_item_id !== deckA?.queue_item_id,
    );
    const canTransition = Boolean(
      st?.connected &&
        st?.selected_queue_id &&
        deckA &&
        deckB &&
        deckA.queue_item_id !== deckB.queue_item_id &&
        (deckB.can_transition !== false || deckB.can_hard_cut !== false),
    );
    const manualCd = computeTransitionCountdown(this._activeTransition, this._nowMs);
    const btnLocked = this._transitionPending || this._transitionAcceptedLock;
    const deckARemaining =
      deckA && !deckA.is_live && deckA.duration && deckA.duration > 0
        ? Math.max(0, deckA.duration - computeLiveElapsed(deckA, this._nowMs))
        : null;
    const deckAWarning =
      deckARemaining !== null && deckARemaining <= WARNING_REMAINING_SECONDS;
    const involvesLive = Boolean(deckA?.is_live || deckB?.is_live);
    const isHardCutMode = Boolean(
      deckA &&
        deckB &&
        (deckB.transition_mode === 'hard_cut' ||
          !deckA.flow_active ||
          !cfg.dj_mode_enabled ||
          !activePlayer?.crossfade_enabled ||
          !cfg.crossfade_on_skip ||
          (involvesLive && !cfg.dj_live_transitions)),
    );
    const showSticky =
      !this._mixerTransitionVisible &&
      Boolean((deckA && deckB && deckA.queue_item_id !== deckB.queue_item_id) || manualCd.active);
    const stickyDeckBSub =
      this._cuePosition !== null && deckB?.is_seekable && !deckB?.is_live
        ? t.mixer.stickyCueBadge(formatCuePoint(this._cuePosition))
        : deckB?.is_live
          ? 'LIVE'
          : isHardCutMode
            ? t.mixer.stickyHardCutBadge
            : t.mixer.stickyAutoBadge;
    const stickyMixLabel = manualCd.active
      ? `${this._activeTransition?.isLiveTarget ? '📡' : '🌊'} ${Math.ceil(manualCd.remainingSec)}s`
      : this._transitionPending
        ? '⏳ …'
        : this._transitionAcceptedLock
          ? '✓ …'
          : isHardCutMode
            ? t.mixer.stickyCutBtn
            : t.mixer.stickyMixBtn;

    return html`
      <div class="panel-shell">
        ${showSticky
          ? html`
              <div class="sticky-transition-anchor">
                <div class="sticky-transition-bar ${manualCd.active ? 'active-transition' : ''}">
                  <button
                    type="button"
                    class="sticky-info-btn"
                    title=${t.mixer.stickyJumpToMixerTitle}
                    @click=${this._scrollToMixer}
                  >
                    <span class="sticky-deck-a ${deckA?.is_live ? 'live' : deckAWarning ? 'warn' : ''}">
                      ${deckA?.is_live ? '● LIVE' : formatRemainingTime(deckARemaining)}
                    </span>
                    <span class="sticky-deck-b">
                      <span class="sticky-deck-b-title">
                        → ${deckB?.title ?? this._activeTransition?.targetTitle ?? ''}
                      </span>
                      <span class="sticky-deck-b-sub">${stickyDeckBSub}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    class="sticky-mix-btn ${btnLocked || manualCd.active ? 'buffering' : ''}"
                    data-sticky-transition
                    ?disabled=${!canTransition || btnLocked}
                    @click=${this._onTriggerTransition}
                  >
                    ${stickyMixLabel}
                  </button>
                </div>
                ${this._transitionFeedback
                  ? html`
                      <div class="sticky-feedback ${this._transitionFeedback.kind}" role="status">
                        ${this._transitionFeedback.message}
                      </div>
                    `
                  : nothing}
              </div>
            `
          : nothing}
        <header class="top-bar">
          <div class="brand-group">
            ${this.narrow && !isStandalonePwa
              ? html`<button class="menu-btn" @click=${this._toggleHaMenu} aria-label=${t.topBar.menuAriaLabel}>☰</button>`
              : nothing}
            <span class="brand-title">🎧 DJ Desk</span>
          </div>

          <div class="player-selector">
            <div style="flex:1;min-width:0;">
              <select
                .value=${st?.selected_queue_id ?? ''}
                @change=${this._onSelectPlayer}
                aria-label=${t.topBar.selectPlayerAriaLabel}
              >
                ${players.length === 0
                  ? html`<option value="">${t.topBar.noPlayers}</option>`
                  : players.map(
                      (p) => html`
                        <option value=${p.queue_id} ?selected=${p.queue_id === st?.selected_queue_id}>
                          ${p.display_name}
                        </option>
                      `,
                    )}
              </select>
            </div>
            <span class="badge-flow ${activePlayer?.flow_mode ? '' : 'off'}">
              ${activePlayer?.flow_mode ? 'FLOW' : 'XFADE'}
            </span>
          </div>

          <div class="top-controls">
            <button
              class="master-toggle ${cfg.dj_mode_enabled ? 'active' : ''}"
              @click=${() => this._onConfigChange({ dj_mode_enabled: !cfg.dj_mode_enabled })}
            >
              ${t.topBar.djMode}: ${cfg.dj_mode_enabled ? t.topBar.on : t.topBar.off}
            </button>

            <button
              class="limiter-btn ${cfg.flow_master_limiter ? 'active' : ''}"
              @click=${() => this._onConfigChange({ flow_master_limiter: !cfg.flow_master_limiter })}
              title=${t.topBar.limiterTitle}
            >
              <span class="led-dot"></span>
              Limiter
            </button>

            <button
              class="limiter-btn ${cfg.dj_live_transitions ? 'active' : ''}"
              @click=${() => this._onConfigChange({ dj_live_transitions: !cfg.dj_live_transitions })}
              title=${t.topBar.liveTransitionsTitle}
            >
              <span class="led-dot"></span>
              ${t.topBar.liveTransitions}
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
                aria-label=${t.topBar.crossfadeAriaLabel}
              />
              <span class="cf-val">${cfg.crossfade_duration}s</span>
            </div>

            ${guest
              ? html`
                  <button
                    class="limiter-btn ${guest.enabled ? 'active' : ''}"
                    style=${guest.enabled ? 'border-color:var(--dj-green);color:var(--dj-green);' : ''}
                    @click=${() => this._openGuestModal('session')}
                  >
                    <span>📱</span>
                    <span>${t.guestHost.topBtnLabel}</span>
                    <span style="font-family:var(--dj-mono);font-size:10px;opacity:0.9;">
                      ${guest.enabled ? t.guestHost.statusActive(guest.active_guest_count) : t.guestHost.statusOff}
                    </span>
                    ${guestInboxCount > 0
                      ? html`<span
                          style="background:var(--dj-deck-b);color:#111;border-radius:999px;padding:0 6px;font-size:10px;font-weight:900;"
                        >${guestInboxCount}</span>`
                      : nothing}
                  </button>
                `
              : nothing}
            <button
              class="limiter-btn"
              style=${this.pwaContext && !this.pwaContext.isStandalone && this.pwaContext.canPromptInstall
                ? 'border-color:var(--dj-green);color:var(--dj-green);'
                : ''}
              @click=${() => this._openGuestModal('pwa')}
              title=${t.guestHost.pwaTitle}
            >
              <span>⬇️</span>
              <span>${t.guestHost.pwaTopBtn}</span>
            </button>
          </div>
        </header>

        ${this._guestDeckBToast
          ? html`
              <div
                class="reconnect-banner"
                style="background:var(--dj-deck-b-dim);border-color:var(--dj-deck-b);color:var(--dj-text);"
                role="status"
              >
                <span>🎵 ${this._guestDeckBToast}</span>
                <button
                  type="button"
                  style="background:none;border:none;color:inherit;cursor:pointer;font-weight:800;"
                  @click=${() => {
                    this._guestDeckBToast = null;
                    void this.hass?.callWS?.({
                      type: 'ma_dj/guest_config_set',
                      values: { dismiss_deck_b_notice: true },
                    });
                  }}
                >
                  ✕
                </button>
              </div>
            `
          : nothing}

        ${disconnected || this._wsError
          ? html`
              <div class="reconnect-banner" role="alert">
                <span>
                  <strong>${t.banner.disconnectedTitle}</strong>
                  ${this._wsError
                    ? this._wsError
                    : t.banner.reconnecting(st?.reconnect_attempt ?? 1)}
                  ${st?.last_error ? ` – ${st.last_error}` : ''}
                </span>
              </div>
            `
          : nothing}

        <main class="decks-grid">
          <ma-dj-deck-live
            .lang=${lang}
            .deck=${deckA}
            .imageUrl=${deckAImg}
            .crossfadeDuration=${cfg.crossfade_duration}
            .nowMs=${this._nowMs}
            @transport=${this._onTransport}
            @seek=${this._onSeekDeckA}
          ></ma-dj-deck-live>

          <ma-dj-mixer-center
            .lang=${lang}
            .config=${cfg}
            .player=${activePlayer}
            .canTransition=${canTransition}
            .cuePosition=${this._cuePosition}
            .bpmCompat=${computeBpmCompatibility(deckA?.bpm, deckB?.bpm, lang)}
            .activeTransition=${this._activeTransition}
            .nowMs=${this._nowMs}
            .deckA=${deckA}
            .deckB=${deckB}
            .deckBAlreadyBuffered=${deckBAlreadyBuffered}
            .transitionPending=${this._transitionPending}
            .transitionAcceptedLock=${this._transitionAcceptedLock}
            .transitionFeedback=${this._transitionFeedback}
            @config-change=${(ev: CustomEvent<Partial<MaDjConfig>>) => this._onConfigChange(ev.detail)}
            @trigger-transition=${this._onTriggerTransition}
            @enable-queue-crossfade=${this._onEnableQueueCrossfade}
            @volume-change=${this._onVolumeChange}
          ></ma-dj-mixer-center>

          <ma-dj-deck-cue
            .lang=${lang}
            .track=${deckB}
            .deckABpm=${deckA?.bpm ?? null}
            .imageUrl=${deckBImg}
            .previewUrl=${activePreviewUrl}
            .previewWindowStart=${this._previewWindowStart}
            .previewRequestToken=${this._previewRequestToken}
            .waveform=${this._waveformForUri === deckB?.uri ? this._waveform : null}
            .cuePosition=${this._cuePosition}
            .alreadyBuffered=${deckBAlreadyBuffered}
            .guestModeEnabled=${Boolean(guest?.enabled)}
            .deckBLocked=${Boolean(guest?.deck_b_locked)}
            @toggle-deck-b-lock=${this._onToggleDeckBLock}
            @request-preview=${this._onRequestPreview}
            @cue-change=${(ev: CustomEvent<number | null>) => {
              this._cuePosition = ev.detail;
              this._clearTransitionFeedback();
            }}
          ></ma-dj-deck-cue>
        </main>

        <ma-dj-queue-browser
          .lang=${lang}
          .queueItems=${st?.queue_items ?? []}
          .loadedDeckBId=${deckB?.queue_item_id ?? null}
          .stagedCount=${st?.staged_count ?? 0}
          .searchResults=${this._searchResults}
          .playlists=${this._playlists}
          .providers=${st?.providers ?? []}
          .browseFolders=${this._browseFolders}
          .browseBreadcrumbs=${this._browseBreadcrumbs}
          .radioGenres=${this._radioGenres}
          .musicGenres=${this._musicGenres}
          .radioProviderId=${this._radioProviderId}
          .loadingSearch=${this._loadingSearch}
          .signedImages=${signedImageMap}
          .proxyBaseUrl=${proxyBaseUrl}
          .guestModeEnabled=${Boolean(guest?.enabled)}
          .hasDeckA=${Boolean(deckA)}
          .hasQueueSelected=${Boolean(st?.selected_queue_id)}
          .shuffleEnabled=${Boolean(st?.shuffle_enabled ?? activePlayer?.shuffle_enabled)}
          .repeatMode=${st?.repeat_mode ?? activePlayer?.repeat_mode ?? 'off'}
          .isDynamicQueue=${Boolean(st?.is_dynamic ?? activePlayer?.is_dynamic)}
          .isPlaying=${deckA?.state === 'playing'}
          .busyQueueAction=${this._busyQueueAction}
          .queueFeedback=${this._queueFeedback}
          @queue-pin-toggle=${this._onQueuePinToggle}
          @load-deck-b=${this._onLoadDeckB}
          @queue-stage-next=${this._onQueueStageNext}
          @queue-clear-set=${this._onQueueClearSet}
          @queue-play-next=${this._onQueuePlayNext}
          @queue-move=${this._onQueueMove}
          @queue-remove=${this._onQueueRemove}
          @queue-clear=${this._onQueueClear}
          @queue-shuffle=${this._onQueueShuffle}
          @queue-repeat=${this._onQueueRepeat}
          @enqueue-container=${this._onEnqueueContainer}
          @search-tracks=${this._onSearchTracks}
          @load-library-radios=${this._onLoadLibraryRadios}
          @load-radio-genres=${this._onLoadRadioGenres}
          @load-music-genres=${this._onLoadMusicGenres}
          @browse-path=${this._onBrowsePath}
          @browse-back=${this._onBrowseBack}
          @browse-reset=${this._onBrowseReset}
          @load-playlists=${this._onLoadPlaylists}
          @select-playlist=${this._onSelectPlaylist}
          @select-album=${this._onSelectAlbum}
          @search-load-deck-b=${this._onSearchLoadDeckB}
          @search-stage-next=${this._onSearchStageNext}
          @search-add-queue=${this._onSearchAddQueue}
        ></ma-dj-queue-browser>

        ${this._guestModalOpen && guest
          ? html`
              <ma-dj-guest-modal
                .lang=${lang}
                .guest=${guest}
                .haOrigin=${haOrigin}
                .pwaContext=${this.pwaContext ?? null}
                .initialTab=${this._guestModalTab}
                @click=${() => (this._guestModalOpen = false)}
                @close=${() => (this._guestModalOpen = false)}
                @guest-config-change=${this._onGuestConfigChange}
                @guest-rotate-token=${this._onGuestRotateToken}
                @guest-inbox-action=${this._onGuestInboxAction}
              ></ma-dj-guest-modal>
            `
          : nothing}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'ma-dj-panel': MaDjPanel;
  }
}
