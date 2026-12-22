import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import type { DjLanguage, GuestAdminState, GuestPermissions, PwaContext } from '../types';
import {
  resolveGuestQrUrl,
  resolveLocalGuestUrl,
  resolvePwaLaunchUrl,
} from '../utils/dj-helpers';
import { getStrings } from '../utils/i18n';
import { generateQrSvgSync } from '../utils/qr-code';
import { traktorThemeStyles } from '../styles/traktor-theme';

type ModalTab = 'session' | 'permissions' | 'inbox' | 'pwa';

@customElement('ma-dj-guest-modal')
export class MaDjGuestModal extends LitElement {
  static styles = [
    traktorThemeStyles,
    css`
      :host {
        position: fixed;
        inset: 0;
        z-index: 900;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: rgba(4, 6, 10, 0.78);
        backdrop-filter: blur(6px);
        min-height: 0;
      }

      .modal-card {
        width: 100%;
        max-width: 680px;
        max-height: 90dvh;
        display: flex;
        flex-direction: column;
        background: var(--dj-surface);
        border: 1px solid var(--dj-border-strong);
        border-top: 3px solid var(--dj-deck-a);
        border-radius: 14px;
        overflow: hidden;
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.7);
      }

      .modal-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 14px 16px;
        background: var(--dj-surface-elevated);
        border-bottom: 1px solid var(--dj-border);
      }

      .modal-title-wrap {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }

      .modal-title {
        font-size: 16px;
        font-weight: 800;
        margin: 0;
      }

      .close-btn {
        width: 34px;
        height: 34px;
        border-radius: 8px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        font-size: 16px;
        cursor: pointer;
      }

      .tabs-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        padding: 8px 12px 0;
        border-bottom: 1px solid var(--dj-border);
        background: var(--dj-surface-elevated);
      }

      .tab-btn {
        padding: 8px 12px;
        border: none;
        border-bottom: 2px solid transparent;
        background: transparent;
        color: var(--dj-text-muted);
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }

      .tab-btn.active {
        color: var(--dj-deck-a);
        border-bottom-color: var(--dj-deck-a);
      }

      .inbox-badge {
        background: var(--dj-deck-b);
        color: #111;
        font-family: var(--dj-mono);
        font-size: 10px;
        font-weight: 900;
        padding: 1px 6px;
        border-radius: 999px;
      }

      .modal-body {
        padding: 16px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .master-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 14px;
        border-radius: 10px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
      }

      .switch-btn {
        padding: 9px 16px;
        border-radius: 8px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        font-family: var(--dj-mono);
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
      }

      .switch-btn.active {
        border-color: var(--dj-green);
        background: var(--dj-green-dim);
        color: var(--dj-green);
      }

      .qr-grid {
        display: grid;
        grid-template-columns: 200px minmax(0, 1fr);
        gap: 16px;
        align-items: start;
      }

      @media (max-width: 600px) {
        .qr-grid {
          grid-template-columns: minmax(0, 1fr);
          justify-items: center;
        }
      }

      .qr-box {
        width: 200px;
        height: 200px;
        background: #fff;
        padding: 10px;
        border-radius: 12px;
        border: 2px solid var(--dj-deck-a);
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .qr-box svg {
        width: 100%;
        height: 100%;
        display: block;
      }

      .qr-info {
        display: flex;
        flex-direction: column;
        gap: 10px;
        width: 100%;
        min-width: 0;
      }

      .url-box {
        font-family: var(--dj-mono);
        font-size: 11px;
        background: #0c1018;
        border: 1px solid var(--dj-border);
        border-radius: 8px;
        padding: 8px 10px;
        word-break: break-all;
        color: var(--dj-deck-a);
      }

      .actions-row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      .action-btn {
        padding: 8px 12px;
        border-radius: 8px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }

      .action-btn.primary {
        border-color: var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
      }

      .action-btn.amber {
        border-color: var(--dj-deck-b);
        background: var(--dj-deck-b-dim);
        color: var(--dj-deck-b);
      }

      .action-btn.danger {
        border-color: rgba(255, 59, 48, 0.6);
        background: var(--dj-red-dim);
        color: #ff9c97;
      }

      .action-btn.green {
        border-color: var(--dj-green);
        background: var(--dj-green-dim);
        color: var(--dj-green);
      }

      .field-row {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }

      @media (max-width: 560px) {
        .field-row {
          grid-template-columns: minmax(0, 1fr);
        }
      }

      .field {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }

      .field label {
        font-size: 11px;
        font-weight: 700;
        color: var(--dj-text-muted);
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .field input,
      .field select {
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border-strong);
        border-radius: 8px;
        padding: 8px 10px;
        font-size: 13px;
        outline: none;
      }

      .hint {
        font-size: 11px;
        color: var(--dj-text-muted);
        line-height: 1.4;
      }

      .perm-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 10px 12px;
        border-radius: 9px;
        border: 1px solid var(--dj-border);
        background: var(--dj-surface-elevated);
      }

      .perm-title {
        font-size: 13px;
        font-weight: 700;
      }

      .perm-desc {
        font-size: 11px;
        color: var(--dj-text-muted);
        margin-top: 2px;
      }

      .inbox-item {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 10px 12px;
        border-radius: 9px;
        border: 1px solid var(--dj-border);
        background: var(--dj-surface-elevated);
      }

      .inbox-top {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }

      .inbox-meta {
        flex: 1;
        min-width: 0;
      }

      .inbox-title {
        font-size: 13px;
        font-weight: 700;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .inbox-artist {
        font-size: 11px;
        color: var(--dj-text-muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .empty-hint {
        padding: 24px 12px;
        text-align: center;
        font-size: 13px;
        color: var(--dj-text-muted);
      }

      .pwa-card {
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding: 16px;
        border-radius: 10px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
      }

      .pwa-card h3 {
        margin: 0;
        font-size: 15px;
        color: var(--dj-deck-a);
      }

      .fullscreen-qr {
        position: fixed;
        inset: 0;
        z-index: 1000;
        background: #080a0e;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 20px;
        padding: 24px;
      }

      .fullscreen-qr-box {
        width: min(82vw, 72vh, 520px);
        height: min(82vw, 72vh, 520px);
        background: #fff;
        padding: 20px;
        border-radius: 20px;
        border: 4px solid var(--dj-deck-a);
      }

      .fullscreen-qr-box svg {
        width: 100%;
        height: 100%;
        display: block;
      }

      .fullscreen-qr h2 {
        margin: 0;
        font-size: clamp(22px, 4vw, 34px);
        text-align: center;
      }
    `,
  ];

  @property({ type: String }) lang: DjLanguage = 'de';
  @property({ type: Object }) guest!: GuestAdminState;
  @property({ type: String }) haOrigin = '';
  @property({ type: Object }) pwaContext: PwaContext | null = null;
  @property({ type: String }) initialTab: ModalTab = 'session';

  @state() private _tab: ModalTab = 'session';
  @state() private _copied = false;
  @state() private _fullscreenQr = false;
  @state() private _showInstallHelp = false;

  connectedCallback(): void {
    super.connectedCallback();
    this._tab = this.initialTab;
  }

  private _emitConfig(values: Record<string, unknown>): void {
    this.dispatchEvent(
      new CustomEvent('guest-config-change', { detail: values, bubbles: true, composed: true }),
    );
  }

  private _emitClose(): void {
    this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
  }

  private _onCopyLink(url: string): void {
    void navigator.clipboard?.writeText(url).then(() => {
      this._copied = true;
      window.setTimeout(() => {
        this._copied = false;
      }, 2000);
    });
  }

  private _onRotateToken(): void {
    const t = getStrings(this.lang).guestHost;
    if (!window.confirm(t.rotateConfirm)) return;
    this.dispatchEvent(new CustomEvent('guest-rotate-token', { bubbles: true, composed: true }));
  }

  private _onInboxAction(
    inboxId: string,
    decision: 'approve' | 'reject',
    action?: 'add' | 'play_next' | 'load_deck_b',
  ): void {
    this.dispatchEvent(
      new CustomEvent('guest-inbox-action', {
        detail: { inbox_id: inboxId, decision, action },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _renderSessionTab(qrUrl: string, localUrl: string, qrSvg: string) {
    const t = getStrings(this.lang).guestHost;
    const g = this.guest;
    return html`
      <div class="master-row">
        <div>
          <div style="font-weight:800;font-size:14px;">${t.masterLabel}</div>
          ${g.expires_at
            ? html`<div class="hint">${t.expiresAt(g.expires_at.replace('T', ' ').slice(0, 16) + ' UTC')}</div>`
            : nothing}
        </div>
        <button
          type="button"
          class="switch-btn ${g.enabled ? 'active' : ''}"
          @click=${() => this._emitConfig({ enabled: !g.enabled })}
        >
          ${g.enabled ? `● ${t.masterOn}` : t.masterOff}
        </button>
      </div>

      <div class="qr-grid">
        <div class="qr-box">${unsafeSVG(qrSvg)}</div>
        <div class="qr-info">
          <div class="hint">${t.qrHint}</div>
          <div class="url-box">${qrUrl}</div>
          <div class="actions-row">
            <button type="button" class="action-btn primary" @click=${() => this._onCopyLink(qrUrl)}>
              ${this._copied ? `✓ ${t.copied}` : `📋 ${t.copyLink}`}
            </button>
            <button type="button" class="action-btn amber" @click=${() => (this._fullscreenQr = true)}>
              ⛶ ${t.fullscreenQr}
            </button>
          </div>
          ${localUrl
            ? html`<div class="hint">
                ${t.localFallbackLabel}
                <a href=${localUrl} target="_blank" rel="noopener" style="color:var(--dj-deck-a);word-break:break-all;">
                  ${localUrl}
                </a>
              </div>`
            : nothing}
        </div>
      </div>

      <div class="field-row">
        <div class="field">
          <label for="guest-party-name">${t.partyNameLabel}</label>
          <input
            id="guest-party-name"
            type="text"
            maxlength="60"
            .value=${g.party_name}
            @change=${(ev: Event) =>
              this._emitConfig({ party_name: (ev.target as HTMLInputElement).value })}
          />
        </div>
        <div class="field">
          <label for="guest-expire">${t.autoExpireLabel}</label>
          <select
            id="guest-expire"
            .value=${String(g.auto_expire_hours)}
            @change=${(ev: Event) =>
              this._emitConfig({
                auto_expire_hours: Number((ev.target as HTMLSelectElement).value),
              })}
          >
            <option value="0">${t.expireOff}</option>
            ${[4, 8, 12, 24].map(
              (h) => html`<option value=${String(h)}>${t.expireHours(h)}</option>`,
            )}
          </select>
        </div>
      </div>

      <div class="field">
        <label for="guest-public-ha">${t.publicHaUrlLabel}</label>
        <input
          id="guest-public-ha"
          type="url"
          placeholder=${t.publicHaUrlPlaceholder}
          .value=${g.public_ha_url || ''}
          @change=${(ev: Event) =>
            this._emitConfig({ public_ha_url: (ev.target as HTMLInputElement).value })}
        />
        <span class="hint">${t.publicHaUrlHint}</span>
      </div>

      <div class="actions-row">
        <button type="button" class="action-btn danger" @click=${this._onRotateToken}>
          🔄 ${t.rotateToken}
        </button>
      </div>
    `;
  }

  private _renderPermissionsTab() {
    const t = getStrings(this.lang).guestHost;
    const g = this.guest;
    const perms: Array<{ key: keyof GuestPermissions; title: string; desc: string }> = [
      { key: 'guest_allow_queue_add', title: t.permQueueAdd, desc: t.permQueueAddDesc },
      { key: 'guest_require_approval', title: t.permRequireApproval, desc: t.permRequireApprovalDesc },
      { key: 'guest_allow_play_next', title: t.permPlayNext, desc: t.permPlayNextDesc },
      { key: 'guest_allow_load_deck_b', title: t.permLoadDeckB, desc: t.permLoadDeckBDesc },
      { key: 'guest_allow_skip', title: t.permSkip, desc: t.permSkipDesc },
    ];

    return html`
      ${perms.map((p) => {
        const enabled = Boolean(g.permissions[p.key]);
        return html`
          <div class="perm-item">
            <div>
              <div class="perm-title">${p.title}</div>
              <div class="perm-desc">${p.desc}</div>
            </div>
            <button
              type="button"
              class="switch-btn ${enabled ? 'active' : ''}"
              @click=${() => this._emitConfig({ [p.key]: !enabled })}
            >
              ${enabled ? t.masterOn : t.masterOff}
            </button>
          </div>
        `;
      })}

      <div class="field-row">
        <div class="field">
          <label for="cd-req">${t.cooldownReqLabel} (${t.secondsSuffix})</label>
          <input
            id="cd-req"
            type="number"
            min="0"
            max="3600"
            .value=${String(g.cooldowns.request_cooldown_seconds)}
            @change=${(ev: Event) =>
              this._emitConfig({
                cooldowns: { request_cooldown_seconds: Number((ev.target as HTMLInputElement).value) },
              })}
          />
        </div>
        <div class="field">
          <label for="cd-min">${t.cooldownSkipMinLabel} (${t.secondsSuffix})</label>
          <input
            id="cd-min"
            type="number"
            min="0"
            max="600"
            .value=${String(g.cooldowns.skip_track_min_elapsed_seconds)}
            @change=${(ev: Event) =>
              this._emitConfig({
                cooldowns: {
                  skip_track_min_elapsed_seconds: Number((ev.target as HTMLInputElement).value),
                },
              })}
          />
        </div>
        <div class="field">
          <label for="cd-glob">${t.cooldownSkipGlobalLabel} (${t.secondsSuffix})</label>
          <input
            id="cd-glob"
            type="number"
            min="0"
            max="3600"
            .value=${String(g.cooldowns.skip_global_cooldown_seconds)}
            @change=${(ev: Event) =>
              this._emitConfig({
                cooldowns: {
                  skip_global_cooldown_seconds: Number((ev.target as HTMLInputElement).value),
                },
              })}
          />
        </div>
        <div class="field">
          <label for="cd-guest">${t.cooldownSkipGuestLabel} (${t.secondsSuffix})</label>
          <input
            id="cd-guest"
            type="number"
            min="0"
            max="7200"
            .value=${String(g.cooldowns.skip_guest_cooldown_seconds)}
            @change=${(ev: Event) =>
              this._emitConfig({
                cooldowns: {
                  skip_guest_cooldown_seconds: Number((ev.target as HTMLInputElement).value),
                },
              })}
          />
        </div>
      </div>
    `;
  }

  private _renderInboxTab() {
    const t = getStrings(this.lang).guestHost;
    const inbox = this.guest.inbox ?? [];
    if (inbox.length === 0) {
      return html`<div class="empty-hint">${t.inboxEmpty}</div>`;
    }
    return html`
      ${inbox.map(
        (item) => html`
          <div class="inbox-item">
            <div class="inbox-top">
              <div class="inbox-meta">
                <div class="inbox-title">${item.title}</div>
                <div class="inbox-artist">${item.artist} · ${item.requested_action}</div>
              </div>
            </div>
            <div class="actions-row">
              <button
                type="button"
                class="action-btn green"
                @click=${() => this._onInboxAction(item.inbox_id, 'approve', 'add')}
              >
                ${t.inboxApproveAdd}
              </button>
              <button
                type="button"
                class="action-btn primary"
                @click=${() => this._onInboxAction(item.inbox_id, 'approve', 'play_next')}
              >
                ${t.inboxApproveNext}
              </button>
              <button
                type="button"
                class="action-btn amber"
                @click=${() => this._onInboxAction(item.inbox_id, 'approve', 'load_deck_b')}
              >
                ${t.inboxApproveDeckB}
              </button>
              <button
                type="button"
                class="action-btn danger"
                @click=${() => this._onInboxAction(item.inbox_id, 'reject')}
              >
                ${t.inboxReject}
              </button>
            </div>
          </div>
        `,
      )}
    `;
  }

  private async _onPwaInstallClick(): Promise<void> {
    if (this.pwaContext?.canPromptInstall && this.pwaContext.promptInstall) {
      const accepted = await this.pwaContext.promptInstall();
      if (!accepted) {
        this._showInstallHelp = true;
      }
    } else {
      this._showInstallHelp = true;
    }
  }

  private _renderPwaTab() {
    const t = getStrings(this.lang).guestHost;
    const haUrl = this.guest.resolved_public_ha_url || this.guest.public_ha_url || this.haOrigin;
    const launchUrl = resolvePwaLaunchUrl(haUrl);
    const localPwaUrl = this.haOrigin ? `${this.haOrigin.replace(/\/+$/, '')}/ma-dj-app/` : '/ma-dj-app/';
    const ctx = this.pwaContext;

    if (ctx) {
      const showManualHint =
        this._showInstallHelp || (ctx.isIos && !ctx.canPromptInstall);
      return html`
        <div class="pwa-card">
          <h3>✓ ${t.pwaConnectedTitle}</h3>
          ${ctx.haBaseUrl
            ? html`<div class="url-box">${ctx.haBaseUrl}</div>`
            : nothing}
          ${ctx.isStandalone
            ? html`<div class="hint" style="color:var(--dj-green);font-weight:700;">
                ✓ ${t.pwaRunningStandalone}
              </div>`
            : html`
                <div class="hint" style="font-size:13px;">${t.pwaInstallCardDesc}</div>
                <div class="actions-row">
                  <button
                    type="button"
                    class="action-btn green"
                    data-pwa-install
                    @click=${() => void this._onPwaInstallClick()}
                  >
                    ⬇️ ${t.pwaInstallBtn}
                  </button>
                </div>
                ${showManualHint
                  ? html`<div class="hint">
                      ${ctx.isIos ? t.pwaIosHint : t.pwaBrowserInstallHint}
                    </div>`
                  : nothing}
              `}
          <div class="actions-row">
            ${ctx.mode === 'same_origin'
              ? html`
                  <a class="action-btn primary" href=${launchUrl} target="_blank" rel="noopener">
                    🚀 ${t.pwaOpenHosted}
                  </a>
                `
              : nothing}
            ${ctx.logoutOAuth
              ? html`
                  <button
                    type="button"
                    class="action-btn danger"
                    @click=${() => void ctx.logoutOAuth?.()}
                  >
                    ${t.pwaLogout}
                  </button>
                `
              : nothing}
          </div>
        </div>
      `;
    }

    return html`
      <div class="pwa-card">
        <h3>${t.pwaTitle}</h3>
        <div class="hint" style="font-size:13px;">${t.pwaDesc}</div>
        <div class="actions-row">
          <a class="action-btn primary" href=${launchUrl} target="_blank" rel="noopener">
            🚀 ${t.pwaOpenHosted}
          </a>
        </div>
        <div class="hint">
          <a href=${localPwaUrl} target="_blank" rel="noopener" style="color:var(--dj-deck-a);">
            ${t.pwaLocalLink}
          </a>
        </div>
      </div>
    `;
  }

  render() {
    const t = getStrings(this.lang).guestHost;
    const g = this.guest;
    const haUrl = g.resolved_public_ha_url || g.public_ha_url || '';
    const qrUrl = resolveGuestQrUrl(g.party_token, haUrl);
    const localUrl = this.haOrigin ? resolveLocalGuestUrl(g.party_token, this.haOrigin) : '';
    const qrSvg = generateQrSvgSync(qrUrl);
    const inboxCount = g.inbox?.length ?? 0;

    if (this._fullscreenQr) {
      return html`
        <div class="fullscreen-qr" role="dialog" aria-modal="true">
          <h2>${g.party_name}</h2>
          <div class="fullscreen-qr-box">${unsafeSVG(qrSvg)}</div>
          <div class="url-box">${qrUrl}</div>
          <button
            type="button"
            class="action-btn primary"
            @click=${() => (this._fullscreenQr = false)}
          >
            ${t.exitFullscreen}
          </button>
        </div>
      `;
    }

    return html`
      <div
        class="modal-card"
        role="dialog"
        aria-modal="true"
        @click=${(ev: Event) => ev.stopPropagation()}
      >
        <header class="modal-head">
          <div class="modal-title-wrap">
            <h2 class="modal-title">📱 ${t.modalTitle}</h2>
            <span class="pill ${g.enabled ? 'active-green' : ''}">
              ${g.enabled ? t.statusActive(g.active_guest_count) : t.statusOff}
            </span>
          </div>
          <button
            type="button"
            class="close-btn"
            aria-label=${t.close}
            @click=${this._emitClose}
          >
            ✕
          </button>
        </header>

        <div class="tabs-bar">
          <button
            class="tab-btn ${this._tab === 'session' ? 'active' : ''}"
            @click=${() => (this._tab = 'session')}
          >
            ${t.tabSession}
          </button>
          <button
            class="tab-btn ${this._tab === 'permissions' ? 'active' : ''}"
            @click=${() => (this._tab = 'permissions')}
          >
            ${t.tabPermissions}
          </button>
          <button
            class="tab-btn ${this._tab === 'inbox' ? 'active' : ''}"
            @click=${() => (this._tab = 'inbox')}
          >
            ${t.tabInbox}
            ${inboxCount > 0 ? html`<span class="inbox-badge">${inboxCount}</span>` : nothing}
          </button>
          <button
            class="tab-btn ${this._tab === 'pwa' ? 'active' : ''}"
            @click=${() => (this._tab = 'pwa')}
          >
            ${t.tabPwa}
          </button>
        </div>

        <div class="modal-body">
          ${this._tab === 'session'
            ? this._renderSessionTab(qrUrl, localUrl, qrSvg)
            : this._tab === 'permissions'
              ? this._renderPermissionsTab()
              : this._tab === 'inbox'
                ? this._renderInboxTab()
                : this._renderPwaTab()}
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'ma-dj-guest-modal': MaDjGuestModal;
  }
}
