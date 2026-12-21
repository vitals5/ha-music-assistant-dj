import { LitElement, css, html } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type {
  BpmCompatibility,
  DjIntroSkipMode,
  DjOutroTrimMode,
  DjTransitionPreset,
  MaDjConfig,
  MaDjPlayer,
} from '../types';
import { formatCuePoint } from '../utils/dj-helpers';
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

      .presets-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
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
        grid-template-columns: 1fr 1fr;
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
        grid-template-columns: 1fr 1fr;
        gap: 6px;
      }

      .mini-field {
        display: flex;
        flex-direction: column;
        gap: 3px;
      }

      .mini-field label {
        font-size: 10px;
        font-weight: 700;
        color: var(--dj-text-muted);
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .mini-field select {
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

  @state() private _buffering = false;
  private _debounceTimer: number | null = null;

  disconnectedCallback(): void {
    if (this._debounceTimer !== null) {
      window.clearTimeout(this._debounceTimer);
      this._debounceTimer = null;
    }
    super.disconnectedCallback();
  }

  private _emitConfig(values: Partial<MaDjConfig>): void {
    this.dispatchEvent(
      new CustomEvent('config-change', { detail: values, bubbles: true, composed: true }),
    );
  }

  private _onTransitionClick(): void {
    if (!this.canTransition || this._buffering) return;
    this._buffering = true;
    this.dispatchEvent(
      new CustomEvent('trigger-transition', { bubbles: true, composed: true }),
    );
    this._debounceTimer = window.setTimeout(() => {
      this._buffering = false;
      this._debounceTimer = null;
    }, 1500);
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

    return html`
      <section class="deck-card mixer">
        <div class="mixer-inner">
          <button
            class="transition-btn ${this._buffering ? 'buffering' : ''}"
            ?disabled=${!this.canTransition || this._buffering}
            @click=${this._onTransitionClick}
          >
            ${this._buffering ? 'Übergang gestartet…' : 'TRANSITION NOW'}
            <span class="transition-sub">
              ${this._buffering
                ? 'Doppelklick-Schutz (1,5s)'
                : this.cuePosition !== null
                  ? `Start ab ${formatCuePoint(this.cuePosition)}`
                  : 'Auto Intro-Skip'}
            </span>
          </button>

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
                    ? 'Deaktiviert solange Adaptive BPM aktiv ist (MA wählt automatisch nach BPM)'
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
              Adaptive BPM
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
            Adaptive: ≤12% Bass-Swap · ≤20% Echo-Out · &gt;20% Quick-Cut · Sync: ±6%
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
