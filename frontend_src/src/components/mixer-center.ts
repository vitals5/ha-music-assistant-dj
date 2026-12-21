import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type {
  ActiveTransitionState,
  BpmCompatibility,
  DjIntroSkipMode,
  DjOutroTrimMode,
  DjTransitionPreset,
  MaDjConfig,
  MaDjDeckA,
  MaDjPlayer,
  TransitionFeedback,
} from '../types';
import {
  computeLiveElapsed,
  computeTransitionCountdown,
  formatCuePoint,
} from '../utils/dj-helpers';
import { traktorThemeStyles } from '../styles/traktor-theme';

const PRESET_PADS: Array<{ id: DjTransitionPreset; label: string; hint: string }> = [
  { id: 'standard', label: 'Standard', hint: 'Crossfade' },
  { id: 'club_bass_swap', label: 'Bass-Swap', hint: 'Downbeat EQ' },
  { id: 'quick_cut', label: 'Quick-Cut', hint: '1.5s Drop' },
  { id: 'echo_out', label: 'Echo-Out', hint: 'Delay Tail' },
];

const INTRO_OPTIONS: Array<{ id: DjIntroSkipMode; label: string }> = [
  { id: 'off', label: 'Aus' },
  { id: 'silence', label: 'Stille' },
  { id: 'quiet_intro', label: 'Leise' },
  { id: 'aggressive', label: 'Aggressiv' },
  { id: 'drum_beat', label: 'Drum Beat' },
];

const OUTRO_OPTIONS: Array<{ id: DjOutroTrimMode; label: string }> = [
  { id: 'off', label: 'Aus' },
  { id: 'silence', label: 'Stille' },
  { id: 'energy_drop', label: 'Energy Drop' },
];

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
        flex: 1;
      }

      .vol-value {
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

  @property({ type: Object }) config!: MaDjConfig;
  @property({ type: Object }) player: MaDjPlayer | null = null;
  @property({ type: Boolean }) canTransition = false;
  @property({ type: Number }) cuePosition: number | null = null;
  @property({ type: Object }) bpmCompat: BpmCompatibility | null = null;
  @property({ type: Object }) activeTransition: ActiveTransitionState | null = null;
  @property({ type: Number }) nowMs = Date.now();
  @property({ type: Object }) deckA: MaDjDeckA | null = null;
  @property({ type: Boolean }) deckBAlreadyBuffered = false;
  @property({ type: Boolean }) transitionPending = false;
  @property({ type: Boolean }) transitionAcceptedLock = false;
  @property({ type: Object }) transitionFeedback: TransitionFeedback | null = null;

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

  private _onVolumeChange(ev: Event): void {
    const level = Number((ev.target as HTMLInputElement).value);
    this.dispatchEvent(
      new CustomEvent('volume-change', {
        detail: { volume_level: level },
        bubbles: true,
        composed: true,
      }),
    );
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
    const cfg = this.config;
    const vol = this.player?.volume_level ?? 0;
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
    const showSkipCfWarn = cfg.dj_mode_enabled && !cfg.crossfade_on_skip;
    const showQueueCfWarn = Boolean(this.player && !this.player.crossfade_enabled);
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
              ? 'Prüfe Übergang…'
              : this.transitionAcceptedLock
                ? 'Übergang gestartet…'
                : 'TRANSITION NOW'}
            <span class="transition-sub">
              ${this.transitionPending
                ? 'Warte auf Server…'
                : this.transitionAcceptedLock
                  ? 'Doppelklick-Schutz (1,5s)'
                  : this.cuePosition !== null
                    ? `Start ab ${formatCuePoint(this.cuePosition)}`
                    : 'Auto Intro-Skip'}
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
                    <span>⚡ ÜBERGANG GESTARTET</span>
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
                      <span>🌊 CROSSFADE LÄUFT</span>
                      <span class="ts-countdown">NOCH ${Math.ceil(deckARemaining)}s</span>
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
                        <span>⏱ AUTO-CROSSFADE IN</span>
                        <span class="ts-countdown">${Math.ceil(deckARemaining - cfg.crossfade_duration)}s</span>
                      </div>
                    </div>
                  `
                : ''}

          ${showSkipCfWarn || showQueueCfWarn || showBufferedHint
            ? html`
                <div class="diag-list">
                  ${showSkipCfWarn
                    ? html`
                        <button
                          class="diag-chip"
                          @click=${() => this._emitConfig({ crossfade_on_skip: true })}
                        >
                          ⚠ Skip-Crossfade: AUS – aktivieren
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
                          ⚠ Queue-Crossfade: AUS – aktivieren
                        </button>
                      `
                    : ''}
                  ${showBufferedHint
                    ? html`
                        <div class="diag-chip info">
                          ✓ Deck B ist bereits im Flow-Puffer (Übergang läuft bereits)
                        </div>
                      `
                    : ''}
                </div>
              `
            : ''}

          <div class="section-header">
            <span class="section-label">Transition Preset</span>
            ${adaptive ? html`<span class="adaptive-badge">ADAPTIV AKTIV</span>` : ''}
          </div>
          ${adaptive
            ? html`<div class="adaptive-hint">
                ${autoPreset && this.bpmCompat
                  ? `Auto gewählt: ${this.bpmCompat.label} (${this.bpmCompat.formattedDelta})`
                  : `BPM fehlt – Fallback: ${fallbackPresetLabel}`}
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
                  title=${adaptive
                    ? 'Deaktiviert solange Adaptive Crossfade aktiv ist (MA wählt automatisch nach BPM)'
                    : `${pad.label} – ${pad.hint}`}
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
              title="Wählt Preset automatisch nach BPM-Differenz: ≤12% Bass-Swap, ≤20% Echo-Out, >20% Quick-Cut"
              @click=${() =>
                this._emitConfig({ dj_adaptive_transitions: !cfg.dj_adaptive_transitions })}
            >
              Adaptive Crossfade
            </button>
            <button
              class="toggle-chip ${cfg.dj_bpm_sync ? 'active' : ''}"
              title="Passt Tempo von Deck B beim Bass-Swap leicht an Deck A an (max. ±6%)"
              @click=${() => this._emitConfig({ dj_bpm_sync: !cfg.dj_bpm_sync })}
            >
              BPM Sync
            </button>
          </div>
          <div class="adaptive-hint">
            Adaptive Crossfade: ≤12% Bass-Swap · ≤20% Echo-Out · &gt;20% Quick-Cut · BPM Sync: ±6%
          </div>

          <div class="selects-row">
            <div class="mini-field">
              <label for="intro-select">Intro-Skip</label>
              <select
                id="intro-select"
                .value=${cfg.dj_intro_skip_mode}
                @change=${(ev: Event) =>
                  this._emitConfig({
                    dj_intro_skip_mode: (ev.target as HTMLSelectElement).value as DjIntroSkipMode,
                  })}
              >
                ${INTRO_OPTIONS.map(
                  (opt) => html`<option value=${opt.id} ?selected=${cfg.dj_intro_skip_mode === opt.id}>${opt.label}</option>`,
                )}
              </select>
            </div>

            <div class="mini-field">
              <label for="outro-select">Outro-Trim</label>
              <select
                id="outro-select"
                .value=${cfg.dj_outro_trim_mode}
                @change=${(ev: Event) =>
                  this._emitConfig({
                    dj_outro_trim_mode: (ev.target as HTMLSelectElement).value as DjOutroTrimMode,
                  })}
              >
                ${OUTRO_OPTIONS.map(
                  (opt) => html`<option value=${opt.id} ?selected=${cfg.dj_outro_trim_mode === opt.id}>${opt.label}</option>`,
                )}
              </select>
            </div>
          </div>

          <div class="volume-section">
            <div class="fader-wrap">
              <span class="section-label">MASTER</span>
              <input
                class="fader-vertical"
                type="range"
                min="0"
                max="100"
                step="1"
                .value=${String(vol)}
                @change=${this._onVolumeChange}
                aria-label="Master Volume"
              />
            </div>
            <div class="vol-controls">
              <span class="vol-value">${vol}%</span>
              <button class="mute-btn ${muted ? 'muted' : ''}" @click=${this._onMuteToggle}>
                ${muted ? '🔇 MUTED' : '🔊 MUTE'}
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
