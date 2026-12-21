import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { MaDjPlaylist, MaDjQueueItem, MaDjSearchTrack } from '../types';
import { formatBpm, formatMediaTime, isSafeMediaUrl } from '../utils/dj-helpers';
import { traktorThemeStyles } from '../styles/traktor-theme';

@customElement('ma-dj-queue-browser')
export class MaDjQueueBrowser extends LitElement {
  static styles = [
    traktorThemeStyles,
    css`
      :host {
        display: block;
      }

      .browser-card {
        background: var(--dj-surface);
        border: 1px solid var(--dj-border);
        border-radius: 12px;
        overflow: hidden;
      }

      .tabs-bar {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 8px 12px 0;
        border-bottom: 1px solid var(--dj-border);
        background: var(--dj-surface-elevated);
      }

      .tab-btn {
        padding: 9px 14px;
        border: none;
        border-bottom: 2px solid transparent;
        background: transparent;
        color: var(--dj-text-muted);
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        transition: all 120ms ease;
      }

      .tab-btn.active {
        color: var(--dj-deck-a);
        border-bottom-color: var(--dj-deck-a);
      }

      .tab-count {
        font-family: var(--dj-mono);
        font-size: 11px;
        margin-left: 6px;
        color: var(--dj-text-muted);
      }

      .tab-body {
        padding: 10px 12px;
        max-height: 360px;
        overflow-y: auto;
      }

      .track-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .track-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 7px 9px;
        border-radius: 8px;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border);
        transition: border-color 120ms ease, background 120ms ease;
      }

      .track-row.loaded-b {
        border-color: var(--dj-deck-b);
        background: rgba(255, 149, 0, 0.08);
      }

      .track-row.drag-over {
        border-color: var(--dj-deck-a);
        border-style: dashed;
      }

      .drag-handle {
        color: var(--dj-text-muted);
        cursor: grab;
        font-size: 14px;
        user-select: none;
        padding: 0 2px;
      }

      .row-cover {
        width: 38px;
        height: 38px;
        border-radius: 5px;
        background: var(--dj-surface);
        overflow: hidden;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        color: var(--dj-text-muted);
      }

      .row-cover img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .row-info {
        flex: 1 1 auto;
        min-width: 0;
      }

      .row-title {
        font-size: 13px;
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .row-artist {
        font-size: 11px;
        color: var(--dj-text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .row-meta {
        display: flex;
        align-items: center;
        gap: 8px;
        font-family: var(--dj-mono);
        font-size: 11px;
        color: var(--dj-text-muted);
        font-variant-numeric: tabular-nums;
        flex-shrink: 0;
      }

      .row-bpm {
        color: var(--dj-deck-a);
        font-weight: 700;
      }

      .row-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 5px;
        flex-shrink: 0;
      }

      .row-btn {
        padding: 5px 8px;
        border-radius: 5px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
      }

      .row-btn:hover {
        background: var(--dj-surface-hover);
      }

      .row-btn.deck-b {
        border-color: var(--dj-deck-b);
        color: var(--dj-deck-b);
        background: var(--dj-deck-b-dim);
      }

      .row-btn.danger {
        color: #ff8e88;
        border-color: rgba(255, 59, 48, 0.45);
      }

      /* Search & Playlists */
      .search-bar {
        display: flex;
        gap: 8px;
        margin-bottom: 10px;
      }

      .search-bar input {
        flex: 1;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border-strong);
        border-radius: 8px;
        padding: 8px 12px;
        font-size: 13px;
        outline: none;
      }

      .search-bar input:focus {
        border-color: var(--dj-deck-a);
      }

      .search-btn {
        padding: 8px 14px;
        border-radius: 8px;
        border: 1px solid var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
        font-weight: 800;
        font-size: 12px;
        cursor: pointer;
      }

      .playlist-strip {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 10px;
      }

      .playlist-chip {
        padding: 6px 10px;
        border-radius: 999px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
      }

      .playlist-chip.active {
        border-color: var(--dj-deck-b);
        color: var(--dj-deck-b);
        background: var(--dj-deck-b-dim);
      }

      .empty-hint {
        padding: 20px;
        text-align: center;
        color: var(--dj-text-muted);
        font-size: 13px;
      }
    `,
  ];

  @property({ type: Array }) queueItems: MaDjQueueItem[] = [];
  @property({ type: String }) loadedDeckBId: string | null = null;
  @property({ type: Array }) searchResults: MaDjSearchTrack[] = [];
  @property({ type: Array }) playlists: MaDjPlaylist[] = [];
  @property({ type: Boolean }) loadingSearch = false;
  @property({ type: Object }) signedImages: Record<string, string> = {};

  @state() private _activeTab: 'queue' | 'search' = 'queue';
  @state() private _query = '';
  @state() private _dragSourceId: string | null = null;
  @state() private _dragOverId: string | null = null;
  @state() private _activePlaylistId: string | null = null;

  private _img(url: string | null): string | null {
    if (!url) return null;
    const candidate = this.signedImages[url] ?? url;
    return isSafeMediaUrl(candidate) ? candidate : null;
  }

  private _switchTab(tab: 'queue' | 'search'): void {
    this._activeTab = tab;
    if (tab === 'search' && this.playlists.length === 0) {
      this.dispatchEvent(new CustomEvent('load-playlists', { bubbles: true, composed: true }));
    }
  }

  private _onSearchSubmit(ev: Event): void {
    ev.preventDefault();
    this._activePlaylistId = null;
    this.dispatchEvent(
      new CustomEvent('search-tracks', {
        detail: this._query.trim(),
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _onPlaylistClick(pl: MaDjPlaylist): void {
    this._activePlaylistId = pl.item_id;
    this.dispatchEvent(
      new CustomEvent('select-playlist', { detail: pl, bubbles: true, composed: true }),
    );
  }

  private _onDragStart(queueItemId: string, ev: DragEvent): void {
    this._dragSourceId = queueItemId;
    if (ev.dataTransfer) {
      ev.dataTransfer.effectAllowed = 'move';
      ev.dataTransfer.setData('text/plain', queueItemId);
    }
  }

  private _onDragOver(queueItemId: string, ev: DragEvent): void {
    ev.preventDefault();
    if (this._dragSourceId && this._dragSourceId !== queueItemId) {
      this._dragOverId = queueItemId;
    }
  }

  private _onDrop(targetItem: MaDjQueueItem, ev: DragEvent): void {
    ev.preventDefault();
    const sourceId = this._dragSourceId;
    this._dragSourceId = null;
    this._dragOverId = null;
    if (!sourceId || sourceId === targetItem.queue_item_id) return;
    const srcIdx = this.queueItems.findIndex((i) => i.queue_item_id === sourceId);
    const dstIdx = this.queueItems.findIndex((i) => i.queue_item_id === targetItem.queue_item_id);
    if (srcIdx === -1 || dstIdx === -1) return;
    this.dispatchEvent(
      new CustomEvent('queue-move', {
        detail: { queue_item_id: sourceId, pos_shift: dstIdx - srcIdx },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _onDragEnd(): void {
    this._dragSourceId = null;
    this._dragOverId = null;
  }

  private _renderQueueTab() {
    if (this.queueItems.length === 0) {
      return html`<div class="empty-hint">Keine kommenden Tracks in der Warteschlange.</div>`;
    }
    return html`
      <div class="track-list">
        ${this.queueItems.map((item) => {
          const isLoaded = item.queue_item_id === this.loadedDeckBId;
          const img = this._img(item.image_url);
          return html`
            <div
              class="track-row ${isLoaded ? 'loaded-b' : ''} ${this._dragOverId === item.queue_item_id ? 'drag-over' : ''}"
              draggable="true"
              @dragstart=${(e: DragEvent) => this._onDragStart(item.queue_item_id, e)}
              @dragover=${(e: DragEvent) => this._onDragOver(item.queue_item_id, e)}
              @drop=${(e: DragEvent) => this._onDrop(item, e)}
              @dragend=${this._onDragEnd}
            >
              <span class="drag-handle" title="Per Drag & Drop sortieren">⋮⋮</span>
              <div class="row-cover">
                ${img ? html`<img src=${img} alt=${item.title} />` : '♪'}
              </div>
              <div class="row-info">
                <div class="row-title">${item.title}</div>
                <div class="row-artist">${item.artist || 'Unbekannt'}</div>
              </div>
              <div class="row-meta">
                ${item.bpm ? html`<span class="row-bpm">${formatBpm(item.bpm)}</span>` : nothing}
                <span>${formatMediaTime(item.duration)}</span>
              </div>
              <div class="row-actions">
                <button
                  class="row-btn deck-b"
                  @click=${() =>
                    this.dispatchEvent(
                      new CustomEvent('load-deck-b', {
                        detail: item,
                        bubbles: true,
                        composed: true,
                      }),
                    )}
                >
                  In Deck B laden
                </button>
                <button
                  class="row-btn"
                  @click=${() =>
                    this.dispatchEvent(
                      new CustomEvent('queue-play-next', {
                        detail: { queue_item_id: item.queue_item_id },
                        bubbles: true,
                        composed: true,
                      }),
                    )}
                >
                  Als Nächstes
                </button>
                <button
                  class="row-btn danger"
                  title="Entfernen"
                  @click=${() =>
                    this.dispatchEvent(
                      new CustomEvent('queue-remove', {
                        detail: { queue_item_id: item.queue_item_id },
                        bubbles: true,
                        composed: true,
                      }),
                    )}
                >
                  ✕
                </button>
              </div>
            </div>
          `;
        })}
      </div>
    `;
  }

  private _renderSearchTab() {
    return html`
      <form class="search-bar" @submit=${this._onSearchSubmit}>
        <input
          type="search"
          placeholder="Track oder Interpret über alle MA-Provider suchen…"
          .value=${this._query}
          @input=${(ev: Event) => {
            this._query = (ev.target as HTMLInputElement).value;
          }}
        />
        <button class="search-btn" type="submit">
          ${this.loadingSearch ? 'Suche…' : 'Suchen'}
        </button>
      </form>

      ${this.playlists.length > 0
        ? html`
            <div class="playlist-strip">
              ${this.playlists.map(
                (pl) => html`
                  <button
                    class="playlist-chip ${this._activePlaylistId === pl.item_id ? 'active' : ''}"
                    @click=${() => this._onPlaylistClick(pl)}
                  >
                    ♫ ${pl.name}
                  </button>
                `,
              )}
            </div>
          `
        : nothing}

      ${this.searchResults.length === 0
        ? html`<div class="empty-hint">
            ${this.loadingSearch
              ? 'Ergebnisse werden geladen…'
              : 'Suche starten oder eine Playlist oben auswählen.'}
          </div>`
        : html`
            <div class="track-list">
              ${this.searchResults.map((track) => {
                const img = this._img(track.image_url);
                return html`
                  <div class="track-row">
                    <div class="row-cover">
                      ${img ? html`<img src=${img} alt=${track.title} />` : '♪'}
                    </div>
                    <div class="row-info">
                      <div class="row-title">${track.title}</div>
                      <div class="row-artist">${track.artist || 'Unbekannt'}</div>
                    </div>
                    <div class="row-meta">
                      ${track.bpm ? html`<span class="row-bpm">${formatBpm(track.bpm)}</span>` : nothing}
                      <span>${formatMediaTime(track.duration)}</span>
                    </div>
                    <div class="row-actions">
                      <button
                        class="row-btn deck-b"
                        @click=${() =>
                          this.dispatchEvent(
                            new CustomEvent('search-load-deck-b', {
                              detail: track,
                              bubbles: true,
                              composed: true,
                            }),
                          )}
                      >
                        In Deck B laden (Play Next)
                      </button>
                      <button
                        class="row-btn"
                        @click=${() =>
                          this.dispatchEvent(
                            new CustomEvent('search-add-queue', {
                              detail: track,
                              bubbles: true,
                              composed: true,
                            }),
                          )}
                      >
                        An Warteschlange anhängen
                      </button>
                    </div>
                  </div>
                `;
              })}
            </div>
          `}
    `;
  }

  render() {
    return html`
      <section class="browser-card">
        <div class="tabs-bar">
          <button
            class="tab-btn ${this._activeTab === 'queue' ? 'active' : ''}"
            @click=${() => this._switchTab('queue')}
          >
            Warteschlange
            <span class="tab-count">${this.queueItems.length}</span>
          </button>
          <button
            class="tab-btn ${this._activeTab === 'search' ? 'active' : ''}"
            @click=${() => this._switchTab('search')}
          >
            Suche &amp; Playlists
          </button>
        </div>
        <div class="tab-body">
          ${this._activeTab === 'queue' ? this._renderQueueTab() : this._renderSearchTab()}
        </div>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'ma-dj-queue-browser': MaDjQueueBrowser;
  }
}
