import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import type { DjLanguage, MaDjDeckA } from '../types';
import {
  computeLiveElapsed,
  formatBpm,
  formatMediaTime,
  formatRemainingTime,
  isSafeMediaUrl,
  isWarningRemaining,
} from '../utils/dj-helpers';
import { getStrings } from '../utils/i18n';
import { traktorThemeStyles } from '../styles/traktor-theme';

@customElement('ma-dj-deck-live')
export class MaDjDeckLive extends LitElement {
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
        color: var(--dj-deck-a);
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
        color: var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        border: 1px solid var(--dj-deck-a);
        border-radius: 5px;
        padding: 2px 7px;
        font-variant-numeric: tabular-nums;
      }

      .key-badge {
        font-family: var(--dj-mono);
        font-size: 11px;
        font-weight: 700;
        color: var(--dj-text);
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border-strong);
        border-radius: 5px;
        padding: 2px 6px;
      }

      .time-display {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        justify-content: space-between;
        gap: 12px;
        min-width: 0;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border);
        border-radius: 10px;
        padding: 12px 14px;
      }

      .remaining {
        font-family: var(--dj-mono);
        font-size: 40px;
        font-weight: 900;
        line-height: 1;
        letter-spacing: -0.02em;
        font-variant-numeric: tabular-nums;
        color: var(--dj-text);
      }

      .remaining.warning {
        animation: blink-red 0.75s ease-in-out infinite;
      }

      .live-time-badge {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-family: var(--dj-mono);
        font-size: 26px;
        font-weight: 900;
        letter-spacing: 0.08em;
        color: #ff6b63;
        background: var(--dj-red-dim);
        border: 1px solid var(--dj-red);
        border-radius: 8px;
        padding: 4px 12px;
        animation: blink-red 1.4s ease-in-out infinite;
      }

      .stream-title {
        font-size: 12px;
        font-weight: 600;
        color: var(--dj-deck-a);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .elapsed-block {
        text-align: right;
        display: flex;
        flex-direction: column;
        gap: 3px;
      }

      .elapsed-label {
        font-size: 10px;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--dj-text-muted);
      }

      .elapsed-val {
        font-family: var(--dj-mono);
        font-size: 16px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        color: var(--dj-deck-a);
      }

      .offset-note {
        font-family: var(--dj-mono);
        font-size: 10px;
        color: var(--dj-yellow);
      }

      .phase-bar-wrap {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .phase-bar {
        position: relative;
        height: 26px;
        border-radius: 6px;
        background: #0d121a;
        border: 1px solid var(--dj-border-strong);
        overflow: hidden;
      }

      .phase-bar.seekable {
        cursor: pointer;
        touch-action: none;
        user-select: none;
      }

      .seek-preview-label {
        position: absolute;
        top: 50%;
        transform: translate(-50%, -50%);
        padding: 1px 5px;
        border-radius: 3px;
        background: rgba(8, 10, 14, 0.9);
        border: 1px solid var(--dj-deck-a);
        color: var(--dj-deck-a);
        font-family: var(--dj-mono);
        font-size: 10px;
        font-weight: 800;
        pointer-events: none;
      }

      .progress-fill {
        position: absolute;
        top: 0;
        left: 0;
        bottom: 0;
        background: linear-gradient(90deg, rgba(0, 210, 255, 0.25), rgba(0, 210, 255, 0.65));
        transition: width 220ms linear;
      }

      .outro-zone {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        background: repeating-linear-gradient(
          -45deg,
          rgba(255, 59, 48, 0.22),
          rgba(255, 59, 48, 0.22) 6px,
          rgba(255, 149, 0, 0.22) 6px,
          rgba(255, 149, 0, 0.22) 12px
        );
        border-left: 2px solid var(--dj-red);
      }

      .playhead {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 2px;
        background: #fff;
        box-shadow: 0 0 6px #fff;
      }

      .phase-legend {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 6px;
        font-family: var(--dj-mono);
        font-size: 10px;
        color: var(--dj-text-muted);
      }

      @media (max-width: 480px) {
        .remaining {
          font-size: 32px;
        }

        .elapsed-val {
          font-size: 14px;
        }
      }

      .status-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: auto;
      }

      .transport-btn {
        width: 100%;
        min-height: 46px;
        padding: 10px 16px;
        border-radius: 10px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        font-family: var(--dj-mono);
        font-size: 14px;
        font-weight: 900;
        letter-spacing: 0.1em;
        cursor: pointer;
        touch-action: manipulation;
        transition: transform 90ms ease, filter 120ms ease, box-shadow 140ms ease;
      }

      .transport-btn:hover {
        filter: brightness(1.08);
      }

      .transport-btn:active {
        transform: scale(0.98);
      }

      .transport-btn.paused {
        border: 2px solid var(--dj-green);
        background: linear-gradient(180deg, #34d85e 0%, #20a844 100%);
        color: #051409;
        box-shadow: 0 4px 16px rgba(48, 209, 88, 0.35);
      }

      .transport-btn.playing {
        border: 2px solid var(--dj-deck-a);
        background: linear-gradient(
          180deg,
          rgba(0, 210, 255, 0.28) 0%,
          rgba(0, 210, 255, 0.14) 100%
        );
        color: var(--dj-deck-a);
        box-shadow: 0 0 18px rgba(0, 210, 255, 0.25);
      }

      .transport-icon {
        font-size: 16px;
        line-height: 1;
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
  @property({ type: Object }) deck: MaDjDeckA | null = null;
  @property({ type: String }) imageUrl: string | null = null;
  @property({ type: Number }) crossfadeDuration = 8;
  @property({ type: Number }) nowMs = Date.now();

  @state() private _seekDragging = false;
  @state() private _seekPreviewSec: number | null = null;
  @state() private _brokenImageUrl: string | null = null;

  @query('.phase-bar') private _phaseBarEl?: HTMLDivElement;

  private _onPlayPause(): void {
    this.dispatchEvent(new CustomEvent('transport', { detail: 'play_pause', bubbles: true, composed: true }));
  }

  private _calcSeekPosition(clientX: number): number | null {
    const duration = this.deck?.duration;
    if (!this.deck?.is_seekable || !duration || duration <= 0 || !this._phaseBarEl) {
      return null;
    }
    const rect = this._phaseBarEl.getBoundingClientRect();
    if (rect.width <= 0) return null;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return Math.round(ratio * duration);
  }

  private _onSeekPointerDown(ev: PointerEvent): void {
    if (!this.deck?.is_seekable) return;
    const target = this._calcSeekPosition(ev.clientX);
    if (target === null) return;
    this._seekDragging = true;
    this._seekPreviewSec = target;
    (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
  }

  private _onSeekPointerMove(ev: PointerEvent): void {
    if (!this._seekDragging) return;
    const target = this._calcSeekPosition(ev.clientX);
    if (target !== null) {
      this._seekPreviewSec = target;
    }
  }

  private _onSeekPointerUp(ev: PointerEvent): void {
    if (!this._seekDragging) return;
    this._seekDragging = false;
    const target = this._calcSeekPosition(ev.clientX) ?? this._seekPreviewSec;
    this._seekPreviewSec = null;
    if (target !== null) {
      this.dispatchEvent(new CustomEvent('seek', { detail: target, bubbles: true, composed: true }));
    }
  }

  render() {
    const t = getStrings(this.lang).deckLive;
    const deck = this.deck;
    if (!deck) {
      return html`
        <section class="deck-card deck-a">
          <div class="deck-top">
            <span class="deck-label">DECK A · LIVE</span>
            <span class="pill">IDLE</span>
          </div>
          <div class="empty-state">${t.empty}</div>
        </section>
      `;
    }

    const liveElapsed = computeLiveElapsed(deck, this.nowMs);
    const duration = deck.duration && deck.duration > 0 ? deck.duration : null;
    const remaining = duration !== null ? Math.max(0, duration - liveElapsed) : null;
    const warning = isWarningRemaining(remaining, deck.state);
    const displayElapsed = this._seekDragging && this._seekPreviewSec !== null ? this._seekPreviewSec : liveElapsed;
    const progressPct = duration !== null ? Math.min(100, (displayElapsed / duration) * 100) : 0;
    const outroZonePct =
      duration !== null && deck.is_seekable
        ? Math.min(40, (this.crossfadeDuration / duration) * 100)
        : 0;
    const isPlaying = deck.state === 'playing';
    const isLive = Boolean(deck.is_live || !deck.is_seekable);
    const rawCoverSrc = isSafeMediaUrl(this.imageUrl)
      ? this.imageUrl
      : isSafeMediaUrl(deck.image_url)
        ? deck.image_url
        : null;
    const coverSrc = rawCoverSrc && rawCoverSrc !== this._brokenImageUrl ? rawCoverSrc : null;

    return html`
      <section class="deck-card deck-a">
        <div class="deck-top">
          <span class="deck-label">DECK A · ON AIR / LIVE</span>
          <span class="pill ${isPlaying ? 'on-air' : ''}">
            ${isPlaying ? '● ON AIR' : deck.state.toUpperCase()}
          </span>
        </div>

        <div class="track-header">
          <div class="cover">
            ${coverSrc
              ? html`<img src=${coverSrc} alt=${deck.title} @error=${() => { this._brokenImageUrl = coverSrc; }} />`
              : '♫'}
          </div>
          <div class="track-meta">
            <div class="track-title" title=${deck.title}>${deck.title}</div>
            <div class="track-artist" title=${deck.artist}>${deck.artist || t.unknownArtist}</div>
            ${isLive && deck.stream_title
              ? html`<div class="stream-title" title=${deck.stream_title}>♫ ${deck.stream_title}</div>`
              : nothing}
            <div class="badges-row">
              <span class="bpm-badge">${formatBpm(deck.bpm)}</span>
              ${deck.camelot_key ? html`<span class="key-badge">${deck.camelot_key}</span>` : nothing}
              ${isLive ? html`<span class="pill on-air">● LIVE</span>` : nothing}
            </div>
          </div>
        </div>

        <div class="time-display">
          <div>
            ${isLive
              ? html`<div class="live-time-badge">● LIVE</div>`
              : html`
                  <div class="elapsed-label">${t.remaining}</div>
                  <div class="remaining ${warning ? 'warning' : ''}">
                    ${formatRemainingTime(remaining)}
                  </div>
                `}
          </div>
          <div class="elapsed-block">
            <span class="elapsed-label">${t.elapsed}</span>
            <span class="elapsed-val">
              ${isLive
                ? formatMediaTime(liveElapsed)
                : `${formatMediaTime(liveElapsed)} / ${formatMediaTime(duration)}`}
            </span>
            ${deck.seek_offset > 0.5
              ? html`<span class="offset-note">Offset +${deck.seek_offset.toFixed(1)}s</span>`
              : nothing}
          </div>
        </div>

        <div class="phase-bar-wrap">
          <div
            class="phase-bar ${deck.is_seekable ? 'seekable' : ''}"
            aria-label=${t.phaseBarAriaLabel}
            title=${deck.is_seekable ? t.seekTooltip : t.liveNotSeekableTooltip}
            @pointerdown=${this._onSeekPointerDown}
            @pointermove=${this._onSeekPointerMove}
            @pointerup=${this._onSeekPointerUp}
            @pointercancel=${() => {
              this._seekDragging = false;
              this._seekPreviewSec = null;
            }}
          >
            <div class="progress-fill" style="width: ${progressPct.toFixed(2)}%"></div>
            ${outroZonePct > 0
              ? html`<div
                  class="outro-zone"
                  style="width: ${outroZonePct.toFixed(2)}%"
                  title=${t.outroZoneTitle(this.crossfadeDuration)}
                ></div>`
              : nothing}
            <div class="playhead" style="left: ${progressPct.toFixed(2)}%"></div>
            ${this._seekDragging && this._seekPreviewSec !== null
              ? html`<span
                  class="seek-preview-label"
                  style="left: ${Math.max(10, Math.min(90, progressPct)).toFixed(2)}%"
                >${formatMediaTime(this._seekPreviewSec)}</span>`
              : nothing}
          </div>
          <div class="phase-legend">
            <span>${deck.is_seekable ? t.tapDragToSeek : 'LIVE'}</span>
            <span>${outroZonePct > 0 ? t.outroZoneLegend(this.crossfadeDuration) : 'LIVE'}</span>
          </div>
        </div>

        <button
          type="button"
          class="transport-btn ${isPlaying ? 'playing' : 'paused'}"
          @click=${this._onPlayPause}
          title=${isPlaying ? t.pauseTitle : t.playTitle}
          aria-label=${isPlaying ? t.pauseTitle : t.playTitle}
        >
          <span class="transport-icon">${isPlaying ? '❚❚' : '▶'}</span>
          <span>${isPlaying ? t.pauseLabel : t.playLabel}</span>
        </button>

        <div class="status-pills">
          <span class="pill ${deck.intro_skipped ? 'active-yellow' : ''}">INTRO SKIPPED</span>
          <span class="pill ${deck.outro_armed ? 'active-amber' : ''}">OUTRO ARMED</span>
          <span class="pill ${deck.flow_active ? 'active-green' : ''}">FLOW ACTIVE</span>
        </div>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'ma-dj-deck-live': MaDjDeckLive;
  }
}
