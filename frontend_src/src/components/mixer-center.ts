import { LitElement, css, html } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type {
  ActiveTransitionState,
  BpmCompatibility,
  DjIntroSkipMode,
  DjLanguage,
  DjOutroTrimMode,
  DjTransitionPreset,
  MaDjConfig,
  MaDjDeckA,
  MaDjPlayer,
  MaDjQueueItem,
  TransitionFeedback,
} from '../types';
import {
  clampVolumeLevel,
  computeLiveElapsed,
  computeTransitionCountdown,
  formatCuePoint,
} from '../utils/dj-helpers';
import { getStrings } from '../utils/i18n';
import { traktorThemeStyles } from '../styles/traktor-theme';

const PRESET_PADS: Array<{ id: DjTransitionPreset; label: string; hint: string }> = [
  { id: 'standard', label: 'Standard', hint: 'Crossfade' },
  { id: 'club_bass_swap', label: 'Bass-Swap', hint: 'Downbeat EQ' },
  { id: 'quick_cut', label: 'Quick-Cut', hint: '1.5s Drop' },
  { id: 'echo_out', label: 'Echo-Out', hint: 'Delay Tail' },
];

const INTRO_MODE_IDS: DjIntroSkipMode[] = [
  'off',
  'silence',
  'quiet_intro',
  'aggressive',
  'drum_beat',
];

const OUTRO_MODE_IDS: DjOutroTrimMode[] = ['off', 'silence', 'energy_drop'];

@customElement('ma-dj-mixer-center')
export class MaDjMixerCenter extends LitElement {
  static styles = [
    traktorThemeStyles,
    css`
      :host {
        display: block;
        min-height: 0;
        min-width: 0;
        max-width: 100%;
      }

      .mixer-inner {
        display: flex;
        flex-direction: column;
        gap: 12px;
        height: 100%;
      }

      .transition-btn {
        width: 100%;
        padding: 16px 12px;
        border-radius: 10px;
        border: 2px solid var(--dj-deck-b);
        background: linear-gradient(180deg, #ff9f1a 0%, #d96b00 100%);
        color: #100900;
        font-family: var(--dj-mono);
        font-size: 15px;
        font-weight: 900;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        cursor: pointer;
        box-shadow: 0 4px 16px rgba(255, 149, 0, 0.3);
        transition: transform 90ms ease, filter 120ms ease;
      }

      .transition-btn:hover:not(:disabled) {
        filter: brightness(1.08);
      }

      .transition-btn:active:not(:disabled) {
        transform: scale(0.98);
      }

      .transition-btn.buffering {
        background: var(--dj-deck-b-dim);
        color: var(--dj-deck-b);
        animation: pulse-buffer 0.9s ease-in-out infinite;
        cursor: wait;
      }

      .transition-btn:disabled:not(.buffering) {
        opacity: 0.4;
        cursor: not-allowed;
        box-shadow: none;
      }

      .transition-sub {
        display: block;
        margin-top: 4px;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.04em;
        opacity: 0.85;
      }

      .section-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }

      .section-label {
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.09em;
        text-transform: uppercase;
        color: var(--dj-text-muted);
      }

      .adaptive-badge {
        font-family: var(--dj-mono);
        font-size: 9px;
        font-weight: 800;
        letter-spacing: 0.06em;
        padding: 2px 6px;
        border-radius: 4px;
        border: 1px solid var(--dj-green);
        background: var(--dj-green-dim);
        color: var(--dj-green);
      }

      .adaptive-hint {
        font-size: 10px;
        line-height: 1.3;
        color: var(--dj-text-muted);
      }

      .transition-status {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 9px 10px;
        border-radius: 8px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
      }

      .transition-status.active {
        border-color: var(--dj-green);
        background: var(--dj-green-dim);
        animation: pulse-buffer 1.1s ease-in-out infinite;
      }

      .transition-status.armed {
        border-color: var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
      }

      .transition-status.crossfading {
        border-color: var(--dj-deck-b);
        background: var(--dj-deck-b-dim);
      }

      .ts-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-family: var(--dj-mono);
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.06em;
      }

      .ts-countdown {
        font-size: 14px;
        font-weight: 900;
        font-variant-numeric: tabular-nums;
      }

      .ts-target {
        font-size: 11px;
        color: var(--dj-text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .ts-bar {
        width: 100%;
        height: 5px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.12);
        overflow: hidden;
      }

      .ts-bar-fill {
        height: 100%;
        background: var(--dj-green);
        transition: width 220ms linear;
      }

      .transition-status.crossfading .ts-bar-fill {
        background: var(--dj-deck-b);
      }

      .diag-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .diag-chip {
        width: 100%;
        text-align: left;
        padding: 6px 8px;
        border-radius: 6px;
        border: 1px solid var(--dj-yellow);
        background: var(--dj-yellow-dim);
        color: var(--dj-yellow);
        font-size: 10px;
        font-weight: 700;
        line-height: 1.3;
      }

      button.diag-chip {
        cursor: pointer;
      }

      button.diag-chip:hover {
        filter: brightness(1.08);
      }

      .diag-chip.info {
        border-color: var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
      }

      .diag-chip.error {
        border-color: var(--dj-red);
        background: var(--dj-red-dim);
        color: #ff8e88;
      }

      .presets-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
      }

      .preset-pad {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        padding: 10px 6px;
        border-radius: 8px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
        cursor: pointer;
        transition: all 120ms ease;
      }

      .preset-pad:hover:not(:disabled) {
        background: var(--dj-surface-hover);
      }

      .preset-pad:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .preset-pad.active {
        border-color: var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
        box-shadow: inset 0 0 0 1px var(--dj-deck-a);
      }

      .preset-pad.auto-active {
        opacity: 1;
        border-color: var(--dj-green);
        background: var(--dj-green-dim);
        color: var(--dj-green);
        box-shadow: inset 0 0 0 1px var(--dj-green);
      }

      .preset-name {
        font-size: 12px;
        font-weight: 800;
      }

      .preset-hint {
        font-family: var(--dj-mono);
        font-size: 9px;
        color: var(--dj-text-muted);
      }

      .smart-toggles {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
      }

      .toggle-chip {
        padding: 7px 6px;
        border-radius: 7px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        text-align: center;
      }

      .toggle-chip.active {
        border-color: var(--dj-green);
        background: var(--dj-green-dim);
        color: var(--dj-green);
      }

      .selects-row {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
      }

      .mini-field {
        display: flex;
        flex-direction: column;
        gap: 3px;
        min-width: 0;
        width: 100%;
      }

      .mini-field label {
        font-size: 10px;
        font-weight: 700;
        color: var(--dj-text-muted);
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .mini-field select {
        width: 100%;
        min-width: 0;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border-strong);
        border-radius: 6px;
        padding: 5px 6px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
      }

      .volume-section {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border);
        border-radius: 9px;
        padding: 10px;
        margin-top: auto;
      }

      .fader-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        flex: 1;
      }

      .fader-vertical {
        -webkit-appearance: slider-vertical;
        writing-mode: vertical-lr;
        direction: rtl;
        width: 28px;
        height: 86px;
        accent-color: var(--dj-deck-a);
        cursor: pointer;
      }

      .vol-controls {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        flex: 1.4;
        min-width: 0;
      }

      .vol-stepper {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        width: 100%;
      }

      .vol-step-btn {
        min-width: 36px;
        height: 34px;
        border-radius: 7px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        color: var(--dj-text);
        font-family: var(--dj-mono);
        font-size: 18px;
        font-weight: 800;
        line-height: 1;
        cursor: pointer;
        touch-action: manipulation;
        transition: border-color 120ms ease, background 120ms ease, color 120ms ease;
      }

      .vol-step-btn:hover:not(:disabled) {
        border-color: var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
      }

      .vol-step-btn:active:not(:disabled) {
        transform: scale(0.95);
      }

      .vol-step-btn:disabled {
        opacity: 0.35;
        cursor: not-allowed;
      }

      .vol-value {
        min-width: 54px;
        text-align: center;
        font-family: var(--dj-mono);
        font-size: 20px;
        font-weight: 900;
        font-variant-numeric: tabular-nums;
      }

      .mute-btn {
        width: 100%;
        padding: 8px;
        border-radius: 7px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        font-family: var(--dj-mono);
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }

      .mute-btn.muted {
        border-color: var(--dj-red);
        background: var(--dj-red-dim);
        color: #ff8079;
      }
    `,
  ];

  @property({ type: String }) lang: DjLanguage = 'de';
  @property({ type: Object }) config!: MaDjConfig;
  @property({ type: Object }) player: MaDjPlayer | null = null;
  @property({ type: Boolean }) canTransition = false;
  @property({ type: Number }) cuePosition: number | null = null;
  @property({ type: Object }) bpmCompat: BpmCompatibility | null = null;
  @property({ type: Object }) activeTransition: ActiveTransitionState | null = null;
  @property({ type: Number }) nowMs = Date.now();
  @property({ type: Object }) deckA: MaDjDeckA | null = null;
  @property({ type: Object }) deckB: MaDjQueueItem | null = null;
  @property({ type: Boolean }) deckBAlreadyBuffered = false;
  @property({ type: Boolean }) transitionPending = false;
  @property({ type: Boolean }) transitionAcceptedLock = false;
  @property({ type: Object }) transitionFeedback: TransitionFeedback | null = null;

  @state() private _optimisticVolume: number | null = null;

  private _optimisticVolTimer: number | null = null;
  private _lastPlayerId: string | null = null;

  disconnectedCallback(): void {
    this._clearOptimisticVolume();
    super.disconnectedCallback();
  }

  updated(changed: Map<string, unknown>): void {
    if (changed.has('player')) {
      const nextPlayerId = this.player?.queue_id ?? null;
      if (nextPlayerId !== this._lastPlayerId) {
        this._lastPlayerId = nextPlayerId;
        this._clearOptimisticVolume();
      } else if (
        this._optimisticVolume !== null &&
        this.player?.volume_level !== null &&
        this.player?.volume_level !== undefined &&
        clampVolumeLevel(this.player.volume_level) === this._optimisticVolume
      ) {
        this._clearOptimisticVolume();
      }
    }
  }

  public getTransitionButtonElement(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('.transition-btn');
  }

  private _clearOptimisticVolume(): void {
    if (this._optimisticVolTimer !== null) {
      window.clearTimeout(this._optimisticVolTimer);
      this._optimisticVolTimer = null;
    }
    this._optimisticVolume = null;
  }

  private _setVolumeLevel(target: number): void {
    const next = clampVolumeLevel(target);
    this._optimisticVolume = next;
    if (this._optimisticVolTimer !== null) {
      window.clearTimeout(this._optimisticVolTimer);
    }
    this._optimisticVolTimer = window.setTimeout(() => {
      this._optimisticVolume = null;
      this._optimisticVolTimer = null;
    }, 3000);
    this.dispatchEvent(
      new CustomEvent('volume-change', {
        detail: { volume_level: next },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _emitConfig(values: Partial<MaDjConfig>): void {
    this.dispatchEvent(
      new CustomEvent('config-change', { detail: values, bubbles: true, composed: true }),
    );
  }

  private _onTransitionClick(): void {
    if (!this.canTransition || this.transitionPending || this.transitionAcceptedLock) return;
    this.dispatchEvent(
      new CustomEvent('trigger-transition', { bubbles: true, composed: true }),
    );
  }

  private _onVolumeInput(ev: Event): void {
    const next = clampVolumeLevel(Number((ev.target as HTMLInputElement).value));
    this._optimisticVolume = next;
    if (this._optimisticVolTimer !== null) {
      window.clearTimeout(this._optimisticVolTimer);
    }
    // Safety timer prevents permanent lock if a mobile touch drag ends without `change`.
    this._optimisticVolTimer = window.setTimeout(() => {
      this._clearOptimisticVolume();
    }, 4000);
  }

  private _onVolumeChange(ev: Event): void {
    this._setVolumeLevel(Number((ev.target as HTMLInputElement).value));
  }

  private _onVolumeStep(delta: number): void {
    if (!this.player) return;
    const baseVol = this._optimisticVolume ?? this.player.volume_level;
    if (baseVol === null || baseVol === undefined || !Number.isFinite(baseVol)) return;
    this._setVolumeLevel(baseVol + delta);
  }

  private _onMuteToggle(): void {
    const muted = !(this.player?.volume_muted ?? false);
    this.dispatchEvent(
      new CustomEvent('volume-change', {
        detail: { volume_muted: muted },
        bubbles: true,
        composed: true,
      }),
    );
  }

  render() {
    const t = getStrings(this.lang).mixer;
    const cfg = this.config;
    const rawVol = this._optimisticVolume ?? this.player?.volume_level;
    const hasKnownVol = rawVol !== null && rawVol !== undefined && Number.isFinite(rawVol);
    const displayVol = hasKnownVol ? clampVolumeLevel(rawVol) : null;
    const muted = this.player?.volume_muted ?? false;
    const adaptive = cfg.dj_adaptive_transitions;
    const autoPreset = adaptive ? this.bpmCompat?.recommendedPreset ?? null : null;
    const fallbackPresetLabel =
      PRESET_PADS.find((p) => p.id === cfg.dj_transition_preset)?.label ?? cfg.dj_transition_preset;
    const manualCd = computeTransitionCountdown(this.activeTransition, this.nowMs);
    const deckARemaining =
      this.deckA &&
      this.deckA.state === 'playing' &&
      this.deckA.flow_active &&
      this.player?.crossfade_enabled &&
      this.deckA.duration &&
      this.deckA.duration > 0
        ? Math.max(0, this.deckA.duration - computeLiveElapsed(this.deckA, this.nowMs))
        : null;
    const autoCfArmed =
      !manualCd.active &&
      deckARemaining !== null &&
      deckARemaining > cfg.crossfade_duration &&
      deckARemaining <= cfg.crossfade_duration + 15;
    const autoCfRunning =
      !manualCd.active &&
      deckARemaining !== null &&
      deckARemaining > 0 &&
      deckARemaining <= cfg.crossfade_duration;
    const involvesLive = Boolean(this.deckA?.is_live || this.deckB?.is_live);
    const isHardCutMode = Boolean(
      this.deckA &&
        this.deckB &&
        (this.deckB.transition_mode === 'hard_cut' ||
          !this.deckA.flow_active ||
          !cfg.dj_mode_enabled ||
          !this.player?.crossfade_enabled ||
          !cfg.crossfade_on_skip ||
          (involvesLive && !cfg.dj_live_transitions)),
    );
    const showSkipCfWarn = cfg.dj_mode_enabled && !cfg.crossfade_on_skip;
    const showQueueCfWarn = Boolean(this.player && !this.player.crossfade_enabled);
    const showLiveOffWarn = involvesLive && cfg.dj_mode_enabled && !cfg.dj_live_transitions;
    const showRadioNoFlowInfo = Boolean(
      this.deckA?.is_live &&
        !this.deckA?.flow_active &&
        cfg.dj_mode_enabled &&
        cfg.dj_live_transitions,
    );
    const showBufferedHint = this.deckBAlreadyBuffered && this.cuePosition === null;
    const btnLocked = this.transitionPending || this.transitionAcceptedLock;

    return html`
      <section class="deck-card mixer">
        <div class="mixer-inner">
          <button
            class="transition-btn ${btnLocked ? 'buffering' : ''}"
            ?disabled=${!this.canTransition || btnLocked}
            @click=${this._onTransitionClick}
          >
            ${this.transitionPending
              ? t.checkingTransition
              : this.transitionAcceptedLock
                ? t.transitionStarted
                : t.transitionNow}
            <span class="transition-sub">
              ${this.transitionPending
                ? t.waitingForServer
                : this.transitionAcceptedLock
                  ? t.doubleTapGuard
                  : isHardCutMode
                    ? this.cuePosition !== null && !this.deckB?.is_live
                      ? t.directSwitchAt(formatCuePoint(this.cuePosition))
                      : t.directSwitchSub
                    : involvesLive
                      ? t.liveTransitionSub
                      : this.cuePosition !== null
                        ? t.startAt(formatCuePoint(this.cuePosition))
                        : t.autoIntroSkip}
            </span>
          </button>

          ${this.transitionFeedback
            ? html`
                <div
                  class="diag-chip ${this.transitionFeedback.kind === 'info'
                    ? 'info'
                    : this.transitionFeedback.kind === 'error'
                      ? 'error'
                      : ''}"
                  role="alert"
                >
                  ${this.transitionFeedback.message}
                </div>
              `
            : ''}

          ${manualCd.active && this.activeTransition
            ? html`
                <div class="transition-status active" role="status">
                  <div class="ts-top">
                    <span>${this.activeTransition.isLiveTarget ? t.bannerLiveBuffering : t.bannerStarted}</span>
                    <span class="ts-countdown">~${Math.ceil(manualCd.remainingSec)}s</span>
                  </div>
                  <div class="ts-target" title=${this.activeTransition.targetTitle}>
                    → ${this.activeTransition.targetTitle}
                  </div>
                  <div class="ts-bar">
                    <div class="ts-bar-fill" style="width: ${manualCd.progressPct.toFixed(1)}%"></div>
                  </div>
                </div>
              `
            : autoCfRunning && deckARemaining !== null
              ? html`
                  <div class="transition-status crossfading" role="status">
                    <div class="ts-top">
                      <span>${t.bannerCrossfading}</span>
                      <span class="ts-countdown">${t.remainingShort(Math.ceil(deckARemaining))}</span>
                    </div>
                    <div class="ts-bar">
                      <div
                        class="ts-bar-fill"
                        style="width: ${Math.min(
                          100,
                          ((cfg.crossfade_duration - deckARemaining) / Math.max(1, cfg.crossfade_duration)) * 100,
                        ).toFixed(1)}%"
                      ></div>
                    </div>
                  </div>
                `
              : autoCfArmed && deckARemaining !== null
                ? html`
                    <div class="transition-status armed" role="status">
                      <div class="ts-top">
                        <span>${t.bannerAutoCrossfadeIn}</span>
                        <span class="ts-countdown">${Math.ceil(deckARemaining - cfg.crossfade_duration)}s</span>
                      </div>
                    </div>
                  `
                : ''}

          ${showSkipCfWarn || showQueueCfWarn || showLiveOffWarn || showRadioNoFlowInfo || showBufferedHint
            ? html`
                <div class="diag-list">
                  ${showRadioNoFlowInfo
                    ? html`
                        <div class="diag-chip info">
                          ${t.infoRadioNoFlow}
                        </div>
                      `
                    : ''}
                  ${showLiveOffWarn
                    ? html`
                        <button
                          class="diag-chip"
                          @click=${() => this._emitConfig({ dj_live_transitions: true })}
                        >
                          ${t.warnLiveTransitionsOff}
                        </button>
                      `
                    : ''}
                  ${showSkipCfWarn
                    ? html`
                        <button
                          class="diag-chip"
                          @click=${() => this._emitConfig({ crossfade_on_skip: true })}
                        >
                          ${t.warnSkipCrossfade}
                        </button>
                      `
                    : ''}
                  ${showQueueCfWarn
                    ? html`
                        <button
                          class="diag-chip"
                          @click=${() =>
                            this.dispatchEvent(
                              new CustomEvent('enable-queue-crossfade', {
                                bubbles: true,
                                composed: true,
                              }),
                            )}
                        >
                          ${t.warnQueueCrossfade}
                        </button>
                      `
                    : ''}
                  ${showBufferedHint
                    ? html`
                        <div class="diag-chip info">
                          ${t.infoDeckBBuffered}
                        </div>
                      `
                    : ''}
                </div>
              `
            : ''}

          <div class="section-header">
            <span class="section-label">${t.transitionPreset}</span>
            ${adaptive ? html`<span class="adaptive-badge">${t.adaptiveActive}</span>` : ''}
          </div>
          ${adaptive
            ? html`<div class="adaptive-hint">
                ${autoPreset && this.bpmCompat
                  ? t.autoSelected(this.bpmCompat.label, this.bpmCompat.formattedDelta)
                  : t.bpmMissingFallback(fallbackPresetLabel)}
              </div>`
            : ''}
          <div class="presets-grid">
            ${PRESET_PADS.map((pad) => {
              const isManualActive = !adaptive && cfg.dj_transition_preset === pad.id;
              const isAutoActive = adaptive && (autoPreset ?? cfg.dj_transition_preset) === pad.id;
              return html`
                <button
                  class="preset-pad ${isManualActive ? 'active' : ''} ${isAutoActive ? 'auto-active' : ''}"
                  ?disabled=${adaptive}
                  title=${adaptive ? t.presetDisabledTooltip : `${pad.label} – ${pad.hint}`}
                  @click=${() => this._emitConfig({ dj_transition_preset: pad.id })}
                >
                  <span class="preset-name">${pad.label}</span>
                  <span class="preset-hint">${isAutoActive ? 'AUTO' : pad.hint}</span>
                </button>
              `;
            })}
          </div>

          <div class="smart-toggles">
            <button
              class="toggle-chip ${cfg.dj_adaptive_transitions ? 'active' : ''}"
              title=${t.adaptiveCrossfadeTooltip}
              @click=${() =>
                this._emitConfig({ dj_adaptive_transitions: !cfg.dj_adaptive_transitions })}
            >
              Adaptive Crossfade
            </button>
            <button
              class="toggle-chip ${cfg.dj_bpm_sync ? 'active' : ''}"
              title=${t.bpmSyncTooltip}
              @click=${() => this._emitConfig({ dj_bpm_sync: !cfg.dj_bpm_sync })}
            >
              BPM Sync
            </button>
          </div>
          <div class="adaptive-hint">${t.smartTogglesHint}</div>

          <div class="selects-row">
            <div class="mini-field">
              <label for="intro-select">${t.introSkipLabel}</label>
              <select
                id="intro-select"
                .value=${cfg.dj_intro_skip_mode}
                @change=${(ev: Event) =>
                  this._emitConfig({
                    dj_intro_skip_mode: (ev.target as HTMLSelectElement).value as DjIntroSkipMode,
                  })}
              >
                ${INTRO_MODE_IDS.map(
                  (id) =>
                    html`<option value=${id} ?selected=${cfg.dj_intro_skip_mode === id}>${t.introOptions[id]}</option>`,
                )}
              </select>
            </div>

            <div class="mini-field">
              <label for="outro-select">${t.outroTrimLabel}</label>
              <select
                id="outro-select"
                .value=${cfg.dj_outro_trim_mode}
                @change=${(ev: Event) =>
                  this._emitConfig({
                    dj_outro_trim_mode: (ev.target as HTMLSelectElement).value as DjOutroTrimMode,
                  })}
              >
                ${OUTRO_MODE_IDS.map(
                  (id) =>
                    html`<option value=${id} ?selected=${cfg.dj_outro_trim_mode === id}>${t.outroOptions[id]}</option>`,
                )}
              </select>
            </div>
          </div>

          <div class="volume-section">
            <div class="fader-wrap">
              <span class="section-label">${t.masterLabel}</span>
              <input
                class="fader-vertical"
                type="range"
                min="0"
                max="100"
                step="1"
                .value=${String(displayVol ?? 0)}
                ?disabled=${!this.player || displayVol === null}
                @input=${this._onVolumeInput}
                @change=${this._onVolumeChange}
                aria-label=${t.masterVolumeAriaLabel}
              />
            </div>
            <div class="vol-controls">
              <div class="vol-stepper">
                <button
                  type="button"
                  class="vol-step-btn"
                  ?disabled=${!this.player || displayVol === null || displayVol <= 0}
                  title=${t.volumeDownLabel}
                  aria-label=${t.volumeDownLabel}
                  @click=${() => this._onVolumeStep(-1)}
                >−</button>
                <span class="vol-value">${displayVol !== null ? `${displayVol}%` : '--%'}</span>
                <button
                  type="button"
                  class="vol-step-btn"
                  ?disabled=${!this.player || displayVol === null || displayVol >= 100}
                  title=${t.volumeUpLabel}
                  aria-label=${t.volumeUpLabel}
                  @click=${() => this._onVolumeStep(1)}
                >+</button>
              </div>
              <button
                class="mute-btn ${muted ? 'muted' : ''}"
                ?disabled=${!this.player}
                title=${muted ? t.unmuteTitle : t.muteTitle}
                @click=${this._onMuteToggle}
              >
                ${muted ? t.mutedBtn : t.muteBtn}
              </button>
            </div>
          </div>
        </div>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'ma-dj-mixer-center': MaDjMixerCenter;
  }
}
