import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import type { MaDjQueueItem } from '../types';
import {
  adjustCuePosition,
  computeBpmCompatibility,
  formatBpm,
  formatCuePoint,
  formatMediaTime,
  isSafeMediaUrl,
  isTrackSeekable,
} from '../utils/dj-helpers';
import { traktorThemeStyles } from '../styles/traktor-theme';

const LIVE_STREAM_TOOLTIP = 'Kein Cue-Point für Live-Streams';

@customElement('ma-dj-deck-cue')
export class MaDjDeckCue extends LitElement {
  static styles = [
    traktorThemeStyles,
    css`
      :host {
        display: block;
        min-height: 0;
      }

      .deck-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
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
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .track-artist {
        font-size: 13px;
        color: var(--dj-text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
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

      .wf-rail-label {
        position: absolute;
        right: 6px;
        bottom: 3px;
        font-family: var(--dj-mono);
        font-size: 9px;
        color: var(--dj-text-muted);
        pointer-events: none;
      }

      .preview-error {
        font-size: 11px;
        color: var(--dj-red);
      }

      .preview-info {
        font-size: 11px;
        color: var(--dj-yellow);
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

  @property({ type: Object }) track: MaDjQueueItem | null = null;
  @property({ type: Number }) deckABpm: number | null = null;
  @property({ type: String }) imageUrl: string | null = null;
  @property({ type: String }) previewUrl: string | null = null;
  @property({ type: Array }) waveform: number[] | null = null;
  @property({ type: Number }) cuePosition: number | null = null;

  @state() private _previewPlaying = false;
  @state() private _previewTime = 0;
  @state() private _previewVolume = 0.85;
  @state() private _previewError: string | null = null;
  @state() private _audioDuration: number | null = null;
  @state() private _isDragging = false;

  @query('audio') private _audioEl?: HTMLAudioElement;
  @query('.waveform') private _waveformEl?: HTMLDivElement;

  private _loadedTrackId: string | null = null;
  private _pendingSeekTime: number | null = null;

  updated(changed: Map<string, unknown>): void {
    if (changed.has('track')) {
      const nextId = this.track?.queue_item_id ?? null;
      if (nextId !== this._loadedTrackId) {
        this._loadedTrackId = nextId;
        this.stopPreview();
        this._previewTime = 0;
        this._previewError = null;
        this._audioDuration = null;
        this._pendingSeekTime = null;
        if (this._audioEl) {
          this._audioEl.removeAttribute('src');
          this._audioEl.load();
        }
      }
    }
    if (changed.has('previewUrl') && this._previewPlaying && this._audioEl && isSafeMediaUrl(this.previewUrl)) {
      if (this._audioEl.src !== this.previewUrl) {
        this._audioEl.src = this.previewUrl;
        this._audioEl.volume = this._previewVolume;
        void this._audioEl.play().catch((err) => {
          this._previewError = this._formatPlayError(err);
          this._previewPlaying = false;
        });
      }
    }
  }

  disconnectedCallback(): void {
    this.stopPreview();
    super.disconnectedCallback();
  }

  public stopPreview(): void {
    if (this._audioEl) {
      this._audioEl.pause();
    }
    this._previewPlaying = false;
  }

  private _emitCueChange(cue: number | null): void {
    this.dispatchEvent(
      new CustomEvent('cue-change', { detail: cue, bubbles: true, composed: true }),
    );
  }

  private _formatPlayError(err: unknown): string {
    const raw = String(err);
    if (raw.includes('NotSupportedError')) {
      return 'Preview-Quelle wird von diesem Browser oder Provider nicht unterstützt.';
    }
    if (raw.includes('NotAllowedError')) {
      return 'Wiedergabe blockiert – bitte erneut auf CUE LISTEN tippen.';
    }
    return `Preview konnte nicht gestartet werden: ${raw}`;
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

  private _applyAudioSeek(target: number): void {
    this._pendingSeekTime = target;
    const el = this._audioEl;
    if (!el || el.readyState < 1) return;
    const maxPos = this._getSeekableMax();
    if (maxPos !== null && maxPos > 0) {
      el.currentTime = Math.max(0, Math.min(target, maxPos));
      this._pendingSeekTime = target > maxPos ? target : null;
    }
  }

  private _togglePreview(): void {
    if (!this.track) return;
    if (this._previewPlaying) {
      this.stopPreview();
      return;
    }
    this._previewError = null;
    if (!isSafeMediaUrl(this.previewUrl)) {
      this.dispatchEvent(
        new CustomEvent('request-preview', { detail: this.track, bubbles: true, composed: true }),
      );
      this._previewPlaying = true;
      return;
    }
    const el = this._audioEl;
    if (!el) return;
    if (!el.src || !el.src.includes(this.previewUrl)) {
      el.src = this.previewUrl;
    }
    el.volume = this._previewVolume;
    if (isTrackSeekable(this.track) && this._previewTime > 0) {
      this._applyAudioSeek(this._previewTime);
    }
    // Call play() synchronously inside the tap gesture so mobile browsers allow playback.
    this._previewPlaying = true;
    void el.play().catch((err) => {
      this._previewError = this._formatPlayError(err);
      this._previewPlaying = false;
    });
  }

  private _onPreviewVolChange(ev: Event): void {
    const val = Number((ev.target as HTMLInputElement).value);
    this._previewVolume = Math.max(0, Math.min(1, val));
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
    if (this._pendingSeekTime !== null) {
      this._applyAudioSeek(this._pendingSeekTime);
    }
  }

  private _onAudioTimeUpdate(): void {
    if (this._audioEl && !this._isDragging) {
      this._previewTime = this._audioEl.currentTime || 0;
    }
  }

  private _onAudioEnded(): void {
    this._previewPlaying = false;
  }

  private _onAudioError(): void {
    this._previewPlaying = false;
    this._previewError = 'Audio-Preview konnte nicht geladen werden (Provider oder Netzwerk).';
  }

  private _seekFromPointer(clientX: number): void {
    if (!this.track || !isTrackSeekable(this.track) || !this._waveformEl) return;
    const rect = this._waveformEl.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const duration = this.track.duration ?? 0;
    const target = Math.round(ratio * duration * 10) / 10;
    this._previewTime = target;
    this._applyAudioSeek(target);
  }

  private _onPointerDown(ev: PointerEvent): void {
    if (!this.track || !isTrackSeekable(this.track)) return;
    this._isDragging = true;
    (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
    this._seekFromPointer(ev.clientX);
  }

  private _onPointerMove(ev: PointerEvent): void {
    if (!this._isDragging) return;
    this._seekFromPointer(ev.clientX);
  }

  private _onPointerUp(): void {
    this._isDragging = false;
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
    const track = this.track;
    if (!track) {
      return html`
        <section class="deck-card deck-b">
          <div class="deck-top">
            <span class="deck-label">DECK B · CUE / PREVIEW</span>
            <span class="pill">EMPTY</span>
          </div>
          <div class="empty-state">Kein nächster Track in der Warteschlange</div>
          <audio style="display:none"></audio>
        </section>
      `;
    }

    const seekable = isTrackSeekable(track);
    const duration = track.duration && track.duration > 0 ? track.duration : null;
    const compat = computeBpmCompatibility(this.deckABpm, track.bpm);
    const progressPct = duration !== null ? Math.min(100, (this._previewTime / duration) * 100) : 0;
    const cuePct =
      duration !== null && this.cuePosition !== null
        ? Math.min(100, (this.cuePosition / duration) * 100)
        : null;
    const hasWaveform = Boolean(this.waveform && this.waveform.length > 0);
    const clipLimit =
      this._audioDuration !== null && duration !== null && this._audioDuration + 1 < duration
        ? this._audioDuration
        : null;
    const refCueOrTime = this.cuePosition ?? this._previewTime;
    const beyondPreviewLimit = clipLimit !== null && refCueOrTime > clipLimit;
    const coverSrc = isSafeMediaUrl(this.imageUrl)
      ? this.imageUrl
      : isSafeMediaUrl(track.image_url)
        ? track.image_url
        : null;

    return html`
      <section class="deck-card deck-b">
        <div class="deck-top">
          <span class="deck-label">DECK B · CUE / PREVIEW</span>
          <span class="pill ${this._previewPlaying ? 'active-amber' : ''}">
            ${this._previewPlaying ? '🎧 PREVIEWING' : 'READY'}
          </span>
        </div>

        <div class="track-header">
          <div class="cover">
            ${coverSrc ? html`<img src=${coverSrc} alt=${track.title} />` : '♪'}
          </div>
          <div class="track-meta">
            <div class="track-title" title=${track.title}>${track.title}</div>
            <div class="track-artist" title=${track.artist}>
              ${track.artist || 'Unbekannter Interpret'}
            </div>
            <div class="badges-row">
              <span class="bpm-badge">${formatBpm(track.bpm)}</span>
              <span
                class="bpm-diff ${compat.tier}"
                title=${compat.recommendedPreset ? `Empfohlen: ${compat.label}` : 'BPM-Analyse ausstehend'}
              >
                ${compat.formattedDelta} · ${compat.label}
              </span>
            </div>
          </div>
        </div>

        <div class="preview-row">
          <button
            class="cue-listen-btn ${this._previewPlaying ? 'playing' : ''}"
            @click=${this._togglePreview}
            title="Nur lokal im Browser vorhören"
          >
            🎧 ${this._previewPlaying ? 'STOP CUE' : 'CUE LISTEN'}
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
              aria-label="Preview-Lautstärke"
            />
          </div>
          <span class="preview-time">
            ${formatCuePoint(this._previewTime)} / ${formatMediaTime(duration)}
          </span>
        </div>

        <div class="waveform-wrap">
          <div
            class="waveform ${seekable ? '' : 'disabled'}"
            title=${seekable ? 'Klicken oder ziehen zum Vorhören' : LIVE_STREAM_TOOLTIP}
            @pointerdown=${this._onPointerDown}
            @pointermove=${this._onPointerMove}
            @pointerup=${this._onPointerUp}
          >
            ${hasWaveform
              ? this.waveform!.map((val, idx) => {
                  const pct = (idx / this.waveform!.length) * 100;
                  return html`<div
                    class="wf-bar ${pct <= progressPct ? 'played' : ''}"
                    style="height: ${Math.max(12, Math.round(val * 100))}%"
                  ></div>`;
                })
              : html`
                  <div class="wf-flat-rail">
                    <div class="wf-rail-ticks"></div>
                    <div class="wf-rail-track">
                      <div class="wf-rail-fill" style="width: ${progressPct.toFixed(2)}%"></div>
                    </div>
                    <span class="wf-rail-label">Scrub-Leiste (keine MA-Analyse)</span>
                  </div>
                `}
            ${cuePct !== null
              ? html`<div class="wf-cue-pin" style="left: ${cuePct.toFixed(2)}%"></div>`
              : nothing}
            <div class="wf-cursor" style="left: ${progressPct.toFixed(2)}%"></div>
          </div>
          ${beyondPreviewLimit
            ? html`<div class="preview-info">
                Preview-Clip endet bei ${formatMediaTime(clipLimit)} (MA-Limit) – Cue-Point
                ${formatCuePoint(refCueOrTime)} gilt trotzdem für TRANSITION NOW.
              </div>`
            : nothing}
          ${this._previewError ? html`<div class="preview-error">${this._previewError}</div>` : nothing}
        </div>

        <div class="cue-box">
          <div class="cue-header">
            <span>Start ab Drop (Cue-Point)</span>
            <span class="cue-readout ${this.cuePosition === null ? 'none' : ''}">
              ${this.cuePosition !== null ? formatCuePoint(this.cuePosition) : 'Auto Intro-Skip'}
            </span>
          </div>

          <div class="cue-main-actions">
            <button
              class="btn-cue primary"
              ?disabled=${!seekable}
              title=${seekable ? 'Aktuelle Preview-Position als Cue speichern' : LIVE_STREAM_TOOLTIP}
              @click=${this._onSetCue}
            >
              SET CUE
            </button>
            <button
              class="btn-cue"
              ?disabled=${!seekable || this.cuePosition === null}
              title=${seekable ? 'Im Preview zum gesetzten Cue springen' : LIVE_STREAM_TOOLTIP}
              @click=${this._onJumpCue}
            >
              JUMP CUE
            </button>
            <button
              class="btn-cue danger"
              ?disabled=${!seekable || this.cuePosition === null}
              title=${seekable ? 'Cue löschen (Auto Intro-Skip aktiv)' : LIVE_STREAM_TOOLTIP}
              @click=${this._onClearCue}
            >
              CLEAR CUE
            </button>
          </div>

          <div class="cue-actions">
            ${[-1, -0.2, 0.2, 1].map(
              (delta) => html`
                <button
                  class="btn-cue"
                  ?disabled=${!seekable}
                  title=${seekable ? `Cue um ${delta > 0 ? `+${delta}` : delta}s anpassen` : LIVE_STREAM_TOOLTIP}
                  @click=${() => this._onNudgeCue(delta)}
                >
                  ${delta > 0 ? `+${delta}` : delta}s
                </button>
              `,
            )}
          </div>
        </div>

        <audio
          preload="none"
          style="display:none"
          @loadedmetadata=${this._onAudioMetadata}
          @durationchange=${this._onAudioMetadata}
          @timeupdate=${this._onAudioTimeUpdate}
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
