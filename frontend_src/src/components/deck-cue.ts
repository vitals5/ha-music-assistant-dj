import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import type { DjLanguage, MaDjQueueItem, PreviewRequestDetail } from '../types';
import {
  DEFAULT_PREVIEW_WINDOW_SECONDS,
  adjustCuePosition,
  computeBpmCompatibility,
  computePreviewWindowStart,
  computeWaveformFromSamples,
  formatBpm,
  formatCuePoint,
  formatMediaTime,
  isSafeMediaUrl,
  isTrackSeekable,
  isWithinPreviewWindow,
} from '../utils/dj-helpers';
import { getStrings } from '../utils/i18n';
import { traktorThemeStyles } from '../styles/traktor-theme';

@customElement('ma-dj-deck-cue')
export class MaDjDeckCue extends LitElement {
  static styles = [
    traktorThemeStyles,
    css`
      :host {
        display: block;
        min-height: 0;
        min-width: 0;
        max-width: 100%;
      }

      .deck-top {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        min-width: 0;
      }

      .deck-label {
        font-family: var(--dj-mono);
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.12em;
        color: var(--dj-deck-b);
      }

      .track-header {
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
      }

      .track-meta {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .track-title {
        font-size: 18px;
        font-weight: 800;
        line-height: 1.2;
        white-space: normal;
        overflow: hidden;
        overflow-wrap: anywhere;
        word-break: break-word;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }

      .track-artist {
        font-size: 13px;
        color: var(--dj-text-muted);
        white-space: normal;
        overflow: hidden;
        overflow-wrap: anywhere;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }

      .badges-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        margin-top: 2px;
      }

      .bpm-badge {
        font-family: var(--dj-mono);
        font-size: 12px;
        font-weight: 800;
        color: var(--dj-deck-b);
        background: var(--dj-deck-b-dim);
        border: 1px solid var(--dj-deck-b);
        border-radius: 5px;
        padding: 2px 7px;
        font-variant-numeric: tabular-nums;
      }

      .bpm-diff {
        font-family: var(--dj-mono);
        font-size: 11px;
        font-weight: 800;
        border-radius: 5px;
        padding: 2px 7px;
        font-variant-numeric: tabular-nums;
        border: 1px solid var(--dj-border-strong);
        color: var(--dj-text-muted);
      }

      .bpm-diff.green {
        color: var(--dj-green);
        border-color: var(--dj-green);
        background: var(--dj-green-dim);
      }

      .bpm-diff.yellow {
        color: var(--dj-yellow);
        border-color: var(--dj-yellow);
        background: var(--dj-yellow-dim);
      }

      .bpm-diff.red {
        color: var(--dj-red);
        border-color: var(--dj-red);
        background: var(--dj-red-dim);
      }

      /* Preview Audio Row */
      .preview-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border);
        border-radius: 8px;
        padding: 8px 10px;
      }

      .cue-listen-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 8px 12px;
        border-radius: 7px;
        border: 1px solid var(--dj-deck-b);
        background: transparent;
        color: var(--dj-deck-b);
        font-family: var(--dj-mono);
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.06em;
        cursor: pointer;
        transition: all 140ms ease;
      }

      .cue-listen-btn.playing {
        background: var(--dj-deck-b);
        color: #111;
        box-shadow: 0 0 14px rgba(255, 149, 0, 0.35);
      }

      .preview-vol {
        display: flex;
        align-items: center;
        gap: 6px;
        flex: 1 1 120px;
        font-size: 11px;
        color: var(--dj-text-muted);
      }

      .preview-vol input[type='range'] {
        width: 100%;
        accent-color: var(--dj-deck-b);
        cursor: pointer;
      }

      .preview-time {
        font-family: var(--dj-mono);
        font-size: 12px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        color: var(--dj-deck-b);
      }

      /* Interactive Waveform / Scrub bar */
      .waveform-wrap {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .waveform {
        position: relative;
        height: 56px;
        border-radius: 8px;
        background: #0c1018;
        border: 1px solid var(--dj-border-strong);
        display: flex;
        align-items: center;
        gap: 1px;
        padding: 4px 2px;
        cursor: pointer;
        user-select: none;
        touch-action: none;
        overflow: hidden;
      }

      .waveform.disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .wf-bar {
        flex: 1 1 0;
        border-radius: 1px;
        background: rgba(255, 149, 0, 0.28);
        min-height: 4px;
      }

      .wf-bar.played {
        background: var(--dj-deck-b);
      }

      .wf-cursor {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 2px;
        background: #ffffff;
        box-shadow: 0 0 6px #ffffff;
        pointer-events: none;
      }

      .wf-cue-pin {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 2px;
        background: var(--dj-green);
        box-shadow: 0 0 8px var(--dj-green);
        pointer-events: none;
      }

      .wf-cue-pin::before {
        content: 'CUE';
        position: absolute;
        top: 2px;
        left: 3px;
        font-family: var(--dj-mono);
        font-size: 9px;
        font-weight: 900;
        color: #08150c;
        background: var(--dj-green);
        padding: 1px 3px;
        border-radius: 2px;
      }

      .wf-split {
        position: relative;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        min-width: 0;
      }

      .wf-local-bars {
        height: 100%;
        display: flex;
        align-items: center;
        gap: 1px;
        flex-shrink: 0;
        min-width: 16px;
        border-right: 1px dashed rgba(255, 149, 0, 0.7);
        padding-right: 2px;
      }

      .wf-rest-rail {
        position: relative;
        flex: 1 1 0;
        height: 100%;
        display: flex;
        align-items: center;
        padding-left: 4px;
        min-width: 0;
        overflow: hidden;
      }

      .wf-clip-tag {
        position: absolute;
        left: 6px;
        bottom: 3px;
        font-family: var(--dj-mono);
        font-size: 9px;
        color: var(--dj-text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: calc(100% - 10px);
        pointer-events: none;
      }

      .wf-flat-rail {
        position: relative;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
      }

      .wf-rail-track {
        position: relative;
        width: 100%;
        height: 8px;
        border-radius: 4px;
        background: rgba(255, 149, 0, 0.16);
        overflow: hidden;
      }

      .wf-rail-fill {
        height: 100%;
        background: var(--dj-deck-b);
      }

      .wf-rail-ticks {
        position: absolute;
        inset: 0;
        background-image: repeating-linear-gradient(
          90deg,
          rgba(255, 255, 255, 0.08) 0px,
          rgba(255, 255, 255, 0.08) 1px,
          transparent 1px,
          transparent 10%
        );
        pointer-events: none;
      }

      .wf-window-highlight {
        position: absolute;
        top: 0;
        bottom: 0;
        background: rgba(255, 149, 0, 0.12);
        border-left: 1px dashed rgba(255, 149, 0, 0.75);
        border-right: 1px dashed rgba(255, 149, 0, 0.75);
        pointer-events: none;
      }

      .wf-window-bars {
        position: absolute;
        top: 4px;
        bottom: 4px;
        display: flex;
        align-items: center;
        gap: 1px;
        padding: 0 2px;
        background: rgba(255, 149, 0, 0.08);
        border-left: 1px dashed rgba(255, 149, 0, 0.75);
        border-right: 1px dashed rgba(255, 149, 0, 0.75);
        pointer-events: none;
      }

      .wf-rail-label {
        position: absolute;
        right: 6px;
        bottom: 3px;
        font-family: var(--dj-mono);
        font-size: 9px;
        color: var(--dj-text-muted);
        pointer-events: none;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: calc(100% - 12px);
      }

      .preview-error {
        font-size: 11px;
        color: var(--dj-red);
      }

      .preview-info {
        font-size: 11px;
        color: var(--dj-yellow);
      }

      .live-status-bar {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 12px 10px;
        border-radius: 8px;
        border: 1px solid rgba(255, 59, 48, 0.55);
        background: var(--dj-red-dim);
        color: #ff8e88;
        font-family: var(--dj-mono);
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }

      .cue-listen-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }

      .spinner-dot {
        display: inline-block;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        border: 2px solid currentColor;
        border-top-color: transparent;
        animation: dj-spin 0.8s linear infinite;
      }

      @keyframes dj-spin {
        to {
          transform: rotate(360deg);
        }
      }

      /* Cue Point Controls */
      .cue-box {
        display: flex;
        flex-direction: column;
        gap: 8px;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border);
        border-radius: 9px;
        padding: 10px;
        margin-top: auto;
      }

      .cue-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--dj-text-muted);
      }

      .cue-readout {
        font-family: var(--dj-mono);
        font-size: 13px;
        font-weight: 800;
        color: var(--dj-green);
        font-variant-numeric: tabular-nums;
      }

      .cue-readout.none {
        color: var(--dj-text-muted);
        font-weight: 600;
      }

      .cue-actions {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 6px;
      }

      .cue-main-actions {
        display: grid;
        grid-template-columns: 1.4fr 1fr 1fr;
        gap: 6px;
      }

      .btn-cue {
        padding: 7px 8px;
        border-radius: 6px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        font-family: var(--dj-mono);
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        transition: background 120ms ease, border-color 120ms ease;
      }

      .btn-cue:hover:not(:disabled) {
        background: var(--dj-surface-hover);
      }

      .btn-cue.primary {
        border-color: var(--dj-green);
        background: var(--dj-green-dim);
        color: var(--dj-green);
      }

      .btn-cue.danger {
        border-color: rgba(255, 59, 48, 0.55);
        color: #ff8e88;
      }

      .btn-cue:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }

      .empty-state {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 180px;
        color: var(--dj-text-muted);
        font-size: 14px;
        background: var(--dj-surface-elevated);
        border: 1px dashed var(--dj-border-strong);
        border-radius: 10px;
      }
    `,
  ];

  @property({ type: String }) lang: DjLanguage = 'de';
  @property({ type: Object }) track: MaDjQueueItem | null = null;
  @property({ type: Number }) deckABpm: number | null = null;
  @property({ type: String }) imageUrl: string | null = null;
  @property({ type: String }) previewUrl: string | null = null;
  @property({ type: Number }) previewWindowStart = 0;
  @property({ type: Number }) previewRequestToken = 0;
  @property({ type: Array }) waveform: number[] | null = null;
  @property({ type: Number }) cuePosition: number | null = null;
  @property({ type: Boolean }) alreadyBuffered = false;
  @property({ type: Boolean }) guestModeEnabled = false;
  @property({ type: Boolean }) deckBLocked = false;

  @state() private _previewPlaying = false;
  @state() private _previewLoading = false;
  @state() private _previewTime = 0;
  @state() private _previewVolume = 0.85;
  @state() private _previewError: string | null = null;
  @state() private _audioDuration: number | null = null;
  @state() private _windowStartSec = 0;
  @state() private _localWaveform: number[] | null = null;
  @state() private _isDragging = false;
  @state() private _brokenImageUrl: string | null = null;

  @query('audio') private _audioEl?: HTMLAudioElement;
  @query('.waveform') private _waveformEl?: HTMLDivElement;

  private _loadedTrackId: string | null = null;
  private _pendingSeekTime: number | null = null;
  private _desiredTargetTime: number | null = null;
  private _wasPlayingBeforeDrag = false;
  private _audioCtx: AudioContext | null = null;
  private _gainNode: GainNode | null = null;
  private _sourceNode: AudioBufferSourceNode | null = null;
  private _decodedBuffer: AudioBuffer | null = null;
  private _decodedForUrl: string | null = null;
  private _fetchAbort: AbortController | null = null;
  private _playStartCtxTime = 0;
  private _playStartOffset = 0;
  private _rafId: number | null = null;
  private _useHtmlAudioFallback = false;

  updated(changed: Map<string, unknown>): void {
    if (changed.has('track')) {
      const nextId = this.track?.queue_item_id ?? null;
      if (nextId !== this._loadedTrackId) {
        this._loadedTrackId = nextId;
        this.stopPreview();
        this._previewTime = 0;
        this._previewError = null;
        this._audioDuration = null;
        this._windowStartSec = 0;
        this._pendingSeekTime = null;
        this._desiredTargetTime = null;
        this._wasPlayingBeforeDrag = false;
        this._decodedBuffer = null;
        this._decodedForUrl = null;
        this._localWaveform = null;
        this._useHtmlAudioFallback = false;
        if (this._audioEl) {
          this._audioEl.removeAttribute('src');
          this._audioEl.load();
        }
      }
    }
    if (
      (changed.has('previewUrl') || changed.has('previewRequestToken')) &&
      (this._previewLoading || this._previewPlaying) &&
      isSafeMediaUrl(this.previewUrl)
    ) {
      if (this._isLiveTrack()) {
        this._startLiveAudio(this.previewUrl);
      } else if (this._useHtmlAudioFallback) {
        this._windowStartSec = this.previewWindowStart;
        this._startHtmlAudioFallback(this.previewUrl);
      } else if (this._decodedForUrl !== this.previewUrl) {
        void this._loadAndStartPreview();
      }
    }
  }

  disconnectedCallback(): void {
    this.stopPreview();
    if (this._audioCtx) {
      void this._audioCtx.close().catch(() => {});
      this._audioCtx = null;
      this._gainNode = null;
    }
    super.disconnectedCallback();
  }

  private _ensureAudioContext(): AudioContext | null {
    const AudioCtxCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtxCtor) {
      return null;
    }
    if (!this._audioCtx) {
      this._audioCtx = new AudioCtxCtor();
      this._gainNode = this._audioCtx.createGain();
      this._gainNode.gain.value = this._previewVolume;
      this._gainNode.connect(this._audioCtx.destination);
    }
    if (this._audioCtx.state === 'suspended') {
      void this._audioCtx.resume().catch(() => {});
    }
    return this._audioCtx;
  }

  private _stopSourceNode(): void {
    if (this._rafId !== null) {
      window.cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    if (this._sourceNode) {
      this._sourceNode.onended = null;
      try {
        this._sourceNode.stop();
      } catch {
        // Ignore if already stopped
      }
      try {
        this._sourceNode.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      this._sourceNode = null;
    }
  }

  private _tickWebAudio = (): void => {
    if (!this._previewPlaying || !this._audioCtx || !this._decodedBuffer) {
      this._rafId = null;
      return;
    }
    if (!this._isDragging) {
      const elapsed = Math.max(0, this._audioCtx.currentTime - this._playStartCtxTime);
      this._previewTime = Math.min(
        this._windowStartSec + this._decodedBuffer.duration,
        this._windowStartSec + this._playStartOffset + elapsed,
      );
    }
    this._rafId = window.requestAnimationFrame(this._tickWebAudio);
  };

  private _requestPreviewWindow(windowStart: number, targetTime: number): void {
    if (!this.track) return;
    if (this._fetchAbort) {
      this._fetchAbort.abort();
      this._fetchAbort = null;
    }
    this._stopSourceNode();
    if (this._audioEl) {
      this._audioEl.pause();
      if (this._audioEl.hasAttribute('src') || this._audioEl.src) {
        this._audioEl.removeAttribute('src');
        this._audioEl.load();
      }
    }
    this._desiredTargetTime = targetTime;
    this._previewTime = targetTime;
    this._previewLoading = true;
    this._previewPlaying = false;
    this._previewError = null;
    const detail: PreviewRequestDetail = {
      track: this.track,
      start: Math.max(0, Math.floor(windowStart)),
      duration: DEFAULT_PREVIEW_WINDOW_SECONDS,
      targetTime,
    };
    this.dispatchEvent(
      new CustomEvent('request-preview', { detail, bubbles: true, composed: true }),
    );
  }

  private _startBufferAt(absoluteTrackSec: number): void {
    const ctx = this._audioCtx;
    const gain = this._gainNode;
    const buffer = this._decodedBuffer;
    if (!ctx || !gain || !buffer) return;
    this._stopSourceNode();
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const maxOffset = Math.max(0, buffer.duration - 0.05);
    const localOffset = Math.max(0, Math.min(absoluteTrackSec - this._windowStartSec, maxOffset));
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(gain);
    source.onended = () => {
      if (this._sourceNode === source) {
        this._sourceNode = null;
        if (this._rafId !== null) {
          window.cancelAnimationFrame(this._rafId);
          this._rafId = null;
        }
        const windowEnd = this._windowStartSec + buffer.duration;
        this._previewTime = windowEnd;
        const trackDur = this.track?.duration ?? null;
        if (
          this.track &&
          isTrackSeekable(this.track) &&
          trackDur !== null &&
          windowEnd < trackDur - 1 &&
          !document.hidden
        ) {
          this._requestPreviewWindow(Math.floor(windowEnd), windowEnd);
          return;
        }
        this._previewPlaying = false;
      }
    };
    this._sourceNode = source;
    this._playStartCtxTime = ctx.currentTime;
    this._playStartOffset = localOffset;
    this._previewTime = this._windowStartSec + localOffset;
    this._previewPlaying = true;
    source.start(0, localOffset);
    this._rafId = window.requestAnimationFrame(this._tickWebAudio);
  }

  private _startHtmlAudioFallback(url: string): void {
    const el = this._audioEl;
    if (!el) return;
    if (!el.src || !el.src.includes(url)) {
      el.src = url;
    }
    el.volume = this._previewVolume;
    const target = this._desiredTargetTime ?? this._previewTime;
    this._desiredTargetTime = null;
    if (isTrackSeekable(this.track) && target > this._windowStartSec) {
      this._applyAudioSeek(target);
    }
    this._previewLoading = false;
    this._previewPlaying = true;
    void el.play().catch((err) => {
      this._previewError = this._formatPlayError(err);
      this._previewPlaying = false;
    });
  }

  private async _loadAndStartPreview(): Promise<void> {
    const url = this.previewUrl;
    const expectedTrackId = this._loadedTrackId;
    if (!isSafeMediaUrl(url)) return;

    const ctx = this._ensureAudioContext();
    if (!ctx) {
      this._useHtmlAudioFallback = true;
      this._windowStartSec = this.previewWindowStart;
      this._startHtmlAudioFallback(url);
      return;
    }

    if (this._decodedBuffer && this._decodedForUrl === url) {
      this._previewLoading = false;
      const target = this._desiredTargetTime ?? this._previewTime;
      this._desiredTargetTime = null;
      const startAbs = isWithinPreviewWindow(target, this._windowStartSec, this._decodedBuffer.duration)
        ? target
        : this._windowStartSec;
      this._startBufferAt(startAbs);
      return;
    }

    if (this._fetchAbort) {
      this._fetchAbort.abort();
      this._fetchAbort = null;
    }
    const abortController = new AbortController();
    this._fetchAbort = abortController;
    this._previewLoading = true;
    this._previewError = null;

    try {
      const resp = await fetch(url, { signal: abortController.signal });
      if (!resp.ok) {
        if (resp.status === 400) {
          this._fetchAbort = null;
          this._previewLoading = false;
          this._previewPlaying = false;
          this._previewError = getStrings(this.lang).deckCue.errSeekUnsupported;
          return;
        }
        throw new Error(`HTTP ${resp.status}`);
      }
      const hdrStartRaw = resp.headers.get('X-Preview-Start');
      const resolvedStart =
        hdrStartRaw !== null && Number.isFinite(Number(hdrStartRaw))
          ? Math.max(0, Number(hdrStartRaw))
          : this.previewWindowStart;
      const arrBuf = await resp.arrayBuffer();
      if (this._loadedTrackId !== expectedTrackId || !this._previewLoading || abortController.signal.aborted) {
        return;
      }
      const buffer = await ctx.decodeAudioData(arrBuf);
      if (this._loadedTrackId !== expectedTrackId || !this._previewLoading || abortController.signal.aborted) {
        return;
      }
      this._decodedBuffer = buffer;
      this._decodedForUrl = url;
      this._windowStartSec = resolvedStart;
      this._audioDuration = buffer.duration;
      this._localWaveform = computeWaveformFromSamples(buffer.getChannelData(0), 48);
      this._previewLoading = false;
      this._fetchAbort = null;
      const target = this._desiredTargetTime ?? this._previewTime;
      this._desiredTargetTime = null;
      const startAbs = isWithinPreviewWindow(target, resolvedStart, buffer.duration)
        ? target
        : resolvedStart;
      this._startBufferAt(startAbs);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      if (this._loadedTrackId !== expectedTrackId || !this._previewLoading) {
        return;
      }
      this._fetchAbort = null;
      // Fallback to native <audio> if browser Web Audio decoder cannot decode the clip.
      this._useHtmlAudioFallback = true;
      this._windowStartSec = this.previewWindowStart;
      this._startHtmlAudioFallback(url);
    }
  }

  public stopPreview(): void {
    if (this._fetchAbort) {
      this._fetchAbort.abort();
      this._fetchAbort = null;
    }
    this._stopSourceNode();
    if (this._audioEl) {
      this._audioEl.pause();
      if (this._audioEl.hasAttribute('src') || this._audioEl.src) {
        this._audioEl.removeAttribute('src');
        this._audioEl.load();
      }
    }
    this._previewLoading = false;
    this._previewPlaying = false;
  }

  private _emitCueChange(cue: number | null): void {
    this.dispatchEvent(
      new CustomEvent('cue-change', { detail: cue, bubbles: true, composed: true }),
    );
  }

  private _formatPlayError(err: unknown): string {
    const t = getStrings(this.lang).deckCue;
    const raw = String(err);
    if (raw.includes('NotSupportedError')) {
      return t.errNotSupported;
    }
    if (raw.includes('NotAllowedError')) {
      return t.errNotAllowed;
    }
    return t.errGeneric(raw);
  }

  private _getSeekableMax(): number | null {
    const el = this._audioEl;
    if (!el) return null;
    if (Number.isFinite(el.duration) && el.duration > 0) {
      return el.duration;
    }
    if (el.seekable && el.seekable.length > 0) {
      const end = el.seekable.end(el.seekable.length - 1);
      if (Number.isFinite(end) && end > 0) {
        return end;
      }
    }
    return this._audioDuration;
  }

  private _applyAudioSeek(target: number, allowWindowReload = true): void {
    const winDur = this._decodedBuffer?.duration ?? this._audioDuration;
    if (this._decodedBuffer && !this._useHtmlAudioFallback) {
      if (isWithinPreviewWindow(target, this._windowStartSec, this._decodedBuffer.duration)) {
        if (this._previewPlaying) {
          this._startBufferAt(target);
        } else {
          this._previewTime = target;
        }
      } else if (allowWindowReload && (this._previewPlaying || this._previewLoading)) {
        const winStart = computePreviewWindowStart(target, this.track?.duration);
        this._requestPreviewWindow(winStart, target);
      } else {
        this._previewTime = target;
      }
      return;
    }
    if (allowWindowReload && (this._previewPlaying || this._previewLoading) && !isWithinPreviewWindow(target, this._windowStartSec, winDur)) {
      const winStart = computePreviewWindowStart(target, this.track?.duration);
      this._requestPreviewWindow(winStart, target);
      return;
    }
    const localTarget = Math.max(0, target - this._windowStartSec);
    this._pendingSeekTime = localTarget;
    const el = this._audioEl;
    if (!el || el.readyState < 1) return;
    const maxPos = this._getSeekableMax();
    if (maxPos !== null && maxPos > 0) {
      el.currentTime = Math.max(0, Math.min(localTarget, maxPos));
      this._pendingSeekTime = localTarget > maxPos ? localTarget : null;
    }
  }

  private _isLiveTrack(): boolean {
    return Boolean(this.track && (this.track.is_live || !isTrackSeekable(this.track)));
  }

  private _startLiveAudio(url: string): void {
    const el = this._audioEl;
    if (!el) return;
    if (!el.src || !el.src.includes(url)) {
      el.src = url;
    }
    el.volume = this._previewVolume;
    this._previewLoading = true;
    this._previewPlaying = false;
    this._previewError = null;
    void el.play().catch((err) => {
      this._previewError = this._formatPlayError(err);
      this._previewLoading = false;
      this._previewPlaying = false;
    });
  }

  private _togglePreview(): void {
    if (!this.track || this.track.can_preview === false) return;
    if (this._previewPlaying || this._previewLoading) {
      this.stopPreview();
      return;
    }
    this._previewError = null;
    if (this._isLiveTrack()) {
      if (isSafeMediaUrl(this.previewUrl)) {
        this._startLiveAudio(this.previewUrl);
      } else {
        this._requestPreviewWindow(0, 0);
      }
      return;
    }
    // Create/resume AudioContext synchronously inside the user gesture for mobile autoplay.
    this._ensureAudioContext();
    if (
      this._decodedBuffer &&
      !this._useHtmlAudioFallback &&
      isWithinPreviewWindow(this._previewTime, this._windowStartSec, this._decodedBuffer.duration)
    ) {
      this._startBufferAt(this._previewTime);
      return;
    }
    const winStart = computePreviewWindowStart(this._previewTime, this.track.duration);
    if (isSafeMediaUrl(this.previewUrl) && this.previewWindowStart === winStart) {
      this._desiredTargetTime = this._previewTime;
      if (this._useHtmlAudioFallback) {
        this._windowStartSec = this.previewWindowStart;
        this._startHtmlAudioFallback(this.previewUrl);
      } else {
        void this._loadAndStartPreview();
      }
      return;
    }
    this._requestPreviewWindow(winStart, this._previewTime);
  }

  private _onPreviewVolChange(ev: Event): void {
    const val = Number((ev.target as HTMLInputElement).value);
    this._previewVolume = Math.max(0, Math.min(1, val));
    if (this._gainNode) {
      this._gainNode.gain.value = this._previewVolume;
    }
    if (this._audioEl) {
      this._audioEl.volume = this._previewVolume;
    }
  }

  private _onAudioMetadata(): void {
    const el = this._audioEl;
    if (!el) return;
    if (Number.isFinite(el.duration) && el.duration > 0) {
      this._audioDuration = el.duration;
    }
    if (this._pendingSeekTime !== null && el.readyState >= 1) {
      const maxPos = this._getSeekableMax();
      if (maxPos !== null && maxPos > 0) {
        el.currentTime = Math.max(0, Math.min(this._pendingSeekTime, maxPos));
        this._pendingSeekTime = null;
      }
    }
  }

  private _onAudioTimeUpdate(): void {
    if (this._audioEl && !this._isDragging) {
      this._previewTime = this._windowStartSec + (this._audioEl.currentTime || 0);
    }
  }

  private _onAudioPlaying(): void {
    this._previewLoading = false;
    this._previewPlaying = true;
  }

  private _onAudioEnded(): void {
    this._previewLoading = false;
    this._previewPlaying = false;
  }

  private _onAudioError(): void {
    this._previewLoading = false;
    this._previewPlaying = false;
    this._previewError = getStrings(this.lang).deckCue.errAudioLoad;
  }

  private _seekFromPointer(clientX: number, allowWindowReload: boolean): void {
    if (!this.track || !isTrackSeekable(this.track) || !this._waveformEl) return;
    const rect = this._waveformEl.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const duration = this.track.duration ?? 0;
    const target = Math.round(ratio * duration * 10) / 10;
    this._previewTime = target;
    this._applyAudioSeek(target, allowWindowReload);
  }

  private _onPointerDown(ev: PointerEvent): void {
    if (!this.track || !isTrackSeekable(this.track)) return;
    this._wasPlayingBeforeDrag = this._previewPlaying || this._previewLoading;
    if (this._wasPlayingBeforeDrag) {
      this._ensureAudioContext();
    }
    this._isDragging = true;
    (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
    this._seekFromPointer(ev.clientX, false);
  }

  private _onPointerMove(ev: PointerEvent): void {
    if (!this._isDragging) return;
    this._seekFromPointer(ev.clientX, false);
  }

  private _onPointerUp(): void {
    if (!this._isDragging) return;
    this._isDragging = false;
    const shouldLoad = this._wasPlayingBeforeDrag;
    this._wasPlayingBeforeDrag = false;
    if (
      shouldLoad &&
      this.track &&
      !isWithinPreviewWindow(
        this._previewTime,
        this._windowStartSec,
        this._decodedBuffer?.duration ?? this._audioDuration,
      )
    ) {
      const winStart = computePreviewWindowStart(this._previewTime, this.track.duration);
      this._requestPreviewWindow(winStart, this._previewTime);
    }
  }

  private _onPointerCancel(): void {
    this._isDragging = false;
    this._wasPlayingBeforeDrag = false;
  }

  private _onSetCue(): void {
    if (!this.track || !isTrackSeekable(this.track)) return;
    const snapped = Math.round(this._previewTime * 10) / 10;
    this._emitCueChange(adjustCuePosition(snapped, 0, this.track.duration));
  }

  private _onNudgeCue(delta: number): void {
    if (!this.track || !isTrackSeekable(this.track)) return;
    const base = this.cuePosition ?? this._previewTime;
    const updated = adjustCuePosition(base, delta, this.track.duration);
    this._emitCueChange(updated);
    this._previewTime = updated;
    this._applyAudioSeek(updated);
  }

  private _onJumpCue(): void {
    if (!this.track || !isTrackSeekable(this.track) || this.cuePosition === null) return;
    this._previewTime = this.cuePosition;
    this._applyAudioSeek(this.cuePosition);
  }

  private _onClearCue(): void {
    this._emitCueChange(null);
  }

  render() {
    const t = getStrings(this.lang).deckCue;
    const autoIntroSkipLabel = getStrings(this.lang).mixer.autoIntroSkip;
    const track = this.track;
    if (!track) {
      return html`
        <section class="deck-card deck-b">
          <div class="deck-top">
            <span class="deck-label">DECK B · CUE / PREVIEW</span>
            <span class="pill">EMPTY</span>
          </div>
          <div class="empty-state">${t.empty}</div>
          <audio style="display:none"></audio>
        </section>
      `;
    }

    const seekable = isTrackSeekable(track);
    const isLive = Boolean(track.is_live || !seekable);
    const previewBlocked = track.can_preview === false;
    const previewWarning = track.source_warning || t.singleStreamBlocked;
    const duration = !isLive && track.duration && track.duration > 0 ? track.duration : null;
    const compat = computeBpmCompatibility(this.deckABpm, track.bpm, this.lang);
    const progressPct = duration !== null ? Math.min(100, (this._previewTime / duration) * 100) : 0;
    const cuePct =
      duration !== null && this.cuePosition !== null
        ? Math.min(100, (this.cuePosition / duration) * 100)
        : null;
    const hasWaveform = Boolean(this.waveform && this.waveform.length > 0);
    const hasLocalWaveform = Boolean(
      !hasWaveform &&
        this._localWaveform &&
        this._localWaveform.length > 0 &&
        this._audioDuration !== null &&
        duration !== null,
    );
    const winStartPct =
      duration !== null && duration > 0
        ? Math.max(0, Math.min(100, (this._windowStartSec / duration) * 100))
        : 0;
    const winWidthPct =
      duration !== null && duration > 0 && this._audioDuration !== null
        ? Math.max(4, Math.min(100 - winStartPct, (this._audioDuration / duration) * 100))
        : 0;
    const rawCoverSrc = isSafeMediaUrl(this.imageUrl)
      ? this.imageUrl
      : isSafeMediaUrl(track.image_url)
        ? track.image_url
        : null;
    const coverSrc = rawCoverSrc && rawCoverSrc !== this._brokenImageUrl ? rawCoverSrc : null;

    return html`
      <section class="deck-card deck-b">
        <div class="deck-top">
          <span class="deck-label">DECK B · CUE / PREVIEW</span>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            ${this.guestModeEnabled || this.deckBLocked
              ? html`<button
                  type="button"
                  class="pill ${this.deckBLocked ? 'active-amber' : ''}"
                  style="cursor:pointer;"
                  title=${getStrings(this.lang).guestHost.deckBLockTitle}
                  @click=${() =>
                    this.dispatchEvent(
                      new CustomEvent('toggle-deck-b-lock', { bubbles: true, composed: true }),
                    )}
                >
                  ${this.deckBLocked
                    ? `🔒 ${getStrings(this.lang).guestHost.deckBLocked}`
                    : `🔓 ${getStrings(this.lang).guestHost.deckBLock}`}
                </button>`
              : nothing}
            ${this.alreadyBuffered
              ? html`<span class="pill active-green">${t.buffered}</span>`
              : nothing}
            <span class="pill ${this._previewPlaying ? 'active-amber' : ''}">
              ${this._previewLoading
                ? t.loading
                : this._previewPlaying
                  ? t.previewing
                  : t.ready}
            </span>
          </div>
        </div>

        <div class="track-header">
          <div class="cover">
            ${coverSrc
              ? html`<img src=${coverSrc} alt=${track.title} @error=${() => { this._brokenImageUrl = coverSrc; }} />`
              : '♪'}
          </div>
          <div class="track-meta">
            <div class="track-title" title=${track.title}>${track.title}</div>
            <div class="track-artist" title=${track.artist}>
              ${track.artist || t.unknownArtist}
            </div>
            <div class="badges-row">
              ${isLive
                ? html`<span class="pill on-air">● LIVE</span>`
                : html`
                    <span class="bpm-badge">${formatBpm(track.bpm)}</span>
                    <span
                      class="bpm-diff ${compat.tier}"
                      title=${compat.recommendedPreset ? t.recommended(compat.label) : t.bpmAnalysisPending}
                    >
                      ${compat.formattedDelta} · ${compat.label}
                    </span>
                  `}
            </div>
          </div>
        </div>

        <div class="preview-row">
          <button
            class="cue-listen-btn ${this._previewPlaying ? 'playing' : ''}"
            ?disabled=${previewBlocked}
            @click=${this._togglePreview}
            title=${previewBlocked ? previewWarning : t.cueListenTitle}
          >
            ${this._previewLoading
              ? html`<span class="spinner-dot"></span> ${isLive ? t.connectingLiveStream : t.loading}`
              : this._previewPlaying
                ? t.stopCue
                : t.cueListen}
          </button>
          <div class="preview-vol">
            <span>VOL</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              .value=${String(this._previewVolume)}
              @input=${this._onPreviewVolChange}
              aria-label=${t.previewVolumeAriaLabel}
            />
          </div>
          <span class="preview-time">
            ${isLive
              ? 'LIVE'
              : `${formatCuePoint(this._previewTime)} / ${formatMediaTime(duration)}`}
          </span>
        </div>

        ${previewBlocked
          ? html`<div class="preview-info" role="alert">⚠ ${previewWarning}</div>`
          : nothing}

        ${isLive
          ? html`
              <div class="live-status-bar">● ${t.liveStreamNoCue}</div>
              ${this._previewError
                ? html`<div class="preview-error">${this._previewError}</div>`
                : nothing}
            `
          : html`
              <div class="waveform-wrap">
                <div
                  class="waveform ${seekable ? '' : 'disabled'}"
                  title=${seekable ? t.scrubTooltip : t.liveStreamTooltip}
                  @pointerdown=${this._onPointerDown}
                  @pointermove=${this._onPointerMove}
                  @pointerup=${this._onPointerUp}
                  @pointercancel=${this._onPointerCancel}
                >
                  ${hasWaveform
                    ? html`
                        ${this.waveform!.map((val, idx) => {
                          const pct = (idx / this.waveform!.length) * 100;
                          return html`<div
                            class="wf-bar ${pct <= progressPct ? 'played' : ''}"
                            style="height: ${Math.max(12, Math.round(val * 100))}%"
                          ></div>`;
                        })}
                        ${winWidthPct > 0
                          ? html`<div
                              class="wf-window-highlight"
                              style="left: ${winStartPct.toFixed(2)}%; width: ${winWidthPct.toFixed(2)}%"
                            ></div>`
                          : nothing}
                      `
                    : hasLocalWaveform && this._localWaveform && this._audioDuration !== null
                      ? html`
                          <div class="wf-flat-rail">
                            <div class="wf-rail-ticks"></div>
                            <div class="wf-rail-track">
                              <div class="wf-rail-fill" style="width: ${progressPct.toFixed(2)}%"></div>
                            </div>
                            <div
                              class="wf-window-bars"
                              style="left: ${winStartPct.toFixed(2)}%; width: ${winWidthPct.toFixed(2)}%"
                            >
                              ${this._localWaveform.map((val, idx) => {
                                const barPct =
                                  winStartPct + (idx / this._localWaveform!.length) * winWidthPct;
                                return html`<div
                                  class="wf-bar ${barPct <= progressPct ? 'played' : ''}"
                                  style="height: ${Math.max(12, Math.round(val * 100))}%"
                                ></div>`;
                              })}
                            </div>
                            <span class="wf-rail-label">
                              ${t.windowLabel(
                                formatMediaTime(this._windowStartSec),
                                formatMediaTime(this._windowStartSec + this._audioDuration),
                              )}
                            </span>
                          </div>
                        `
                      : html`
                          <div class="wf-flat-rail">
                            <div class="wf-rail-ticks"></div>
                            <div class="wf-rail-track">
                              <div class="wf-rail-fill" style="width: ${progressPct.toFixed(2)}%"></div>
                            </div>
                            <span class="wf-rail-label">${t.emptyRailHint}</span>
                          </div>
                        `}
                  ${cuePct !== null
                    ? html`<div class="wf-cue-pin" style="left: ${cuePct.toFixed(2)}%"></div>`
                    : nothing}
                  <div class="wf-cursor" style="left: ${progressPct.toFixed(2)}%"></div>
                </div>
                ${this._previewError
                  ? html`<div class="preview-error">${this._previewError}</div>`
                  : nothing}
              </div>

              <div class="cue-box">
                <div class="cue-header">
                  <span>${t.cueSectionTitle}</span>
                  <span class="cue-readout ${this.cuePosition === null ? 'none' : ''}">
                    ${this.cuePosition !== null
                      ? formatCuePoint(this.cuePosition)
                      : autoIntroSkipLabel}
                  </span>
                </div>

                <div class="cue-main-actions">
                  <button
                    class="btn-cue primary"
                    ?disabled=${!seekable}
                    title=${seekable ? t.setCueTooltip : t.liveStreamTooltip}
                    @click=${this._onSetCue}
                  >
                    SET CUE
                  </button>
                  <button
                    class="btn-cue"
                    ?disabled=${!seekable || this.cuePosition === null}
                    title=${seekable ? t.jumpCueTooltip : t.liveStreamTooltip}
                    @click=${this._onJumpCue}
                  >
                    JUMP CUE
                  </button>
                  <button
                    class="btn-cue danger"
                    ?disabled=${!seekable || this.cuePosition === null}
                    title=${seekable ? t.clearCueTooltip : t.liveStreamTooltip}
                    @click=${this._onClearCue}
                  >
                    CLEAR CUE
                  </button>
                </div>

                <div class="cue-actions">
                  ${[-1, -0.2, 0.2, 1].map((delta) => {
                    const signed = delta > 0 ? `+${delta}` : String(delta);
                    return html`
                      <button
                        class="btn-cue"
                        ?disabled=${!seekable}
                        title=${seekable ? t.nudgeCueTooltip(signed) : t.liveStreamTooltip}
                        @click=${() => this._onNudgeCue(delta)}
                      >
                        ${signed}s
                      </button>
                    `;
                  })}
                </div>
              </div>
            `}

        <audio
          preload="none"
          style="display:none"
          @loadedmetadata=${this._onAudioMetadata}
          @durationchange=${this._onAudioMetadata}
          @timeupdate=${this._onAudioTimeUpdate}
          @playing=${this._onAudioPlaying}
          @ended=${this._onAudioEnded}
          @error=${this._onAudioError}
        ></audio>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'ma-dj-deck-cue': MaDjDeckCue;
  }
}
