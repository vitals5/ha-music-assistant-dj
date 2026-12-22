import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import type {
  DjLanguage,
  MaDjBrowseFolder,
  MaDjPlaylist,
  MaDjProvider,
  MaDjQueueItem,
  MaDjRadioGenre,
  MaDjSearchTrack,
  SearchRequestDetail,
} from '../types';
import { formatBpm, formatMediaTime, isSafeMediaUrl } from '../utils/dj-helpers';
import { getStrings } from '../utils/i18n';
import { traktorThemeStyles } from '../styles/traktor-theme';

const AUTOSCROLL_EDGE_PX = 68;
const AUTOSCROLL_MAX_SPEED = 28;

@customElement('ma-dj-queue-browser')
export class MaDjQueueBrowser extends LitElement {
  static styles = [
    traktorThemeStyles,
    css`
      :host {
        display: block;
        min-width: 0;
        max-width: 100%;
      }

      .browser-card {
        width: 100%;
        max-width: 100%;
        min-width: 0;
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
        position: relative;
        padding: 10px 12px;
        max-height: 420px;
        overflow-y: auto;
        overflow-x: hidden;
      }

      .track-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .track-row {
        position: relative;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 10px;
        border-radius: 8px;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border);
        min-width: 0;
        transition: border-color 120ms ease, background 120ms ease, opacity 120ms ease;
      }

      .track-row.loaded-b {
        border-color: var(--dj-deck-b);
        background: rgba(255, 149, 0, 0.08);
      }

      .track-row.dragging {
        opacity: 0.45;
        border-color: var(--dj-deck-a);
      }

      .track-row.drop-before::before,
      .track-row.drop-after::after {
        content: attr(data-drop-label);
        position: absolute;
        left: 6px;
        right: 6px;
        height: 3px;
        background: var(--dj-deck-a);
        border-radius: 2px;
        box-shadow: 0 0 8px var(--dj-deck-a);
        z-index: 5;
        font-family: var(--dj-mono);
        font-size: 9px;
        font-weight: 800;
        color: #061217;
        text-align: right;
        line-height: 14px;
        pointer-events: none;
      }

      .track-row.drop-before::before {
        top: -5px;
      }

      .track-row.drop-after::after {
        bottom: -5px;
      }

      .row-main {
        display: flex;
        align-items: center;
        gap: 10px;
        flex: 1 1 220px;
        min-width: 0;
      }

      .drag-handle {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 24px;
        height: 36px;
        color: var(--dj-text-muted);
        cursor: grab;
        font-size: 16px;
        user-select: none;
        touch-action: none;
        flex-shrink: 0;
      }

      .drag-handle:active {
        cursor: grabbing;
        color: var(--dj-deck-a);
      }

      .row-cover {
        width: 40px;
        height: 40px;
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
        flex-direction: column;
        align-items: flex-end;
        gap: 2px;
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
        flex-wrap: nowrap;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }

      .row-btn {
        padding: 6px 9px;
        border-radius: 6px;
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
        flex-shrink: 0;
      }

      .drag-banner {
        position: sticky;
        top: 0;
        z-index: 10;
        margin-bottom: 6px;
        padding: 5px 10px;
        border-radius: 6px;
        background: rgba(0, 210, 255, 0.16);
        border: 1px solid var(--dj-deck-a);
        color: var(--dj-deck-a);
        font-family: var(--dj-mono);
        font-size: 11px;
        font-weight: 800;
        text-align: center;
        pointer-events: none;
      }

      @media (max-width: 720px) {
        .tab-body {
          padding: 8px;
        }

        .track-row {
          flex-direction: column;
          align-items: stretch;
          gap: 8px;
          padding: 8px;
        }

        .row-main {
          flex: 1 1 auto;
          gap: 8px;
        }

        .row-actions {
          width: 100%;
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
          gap: 6px;
        }

        .row-btn {
          text-align: center;
          overflow: hidden;
          text-overflow: ellipsis;
          padding: 7px 6px;
        }

        .row-btn.danger {
          min-width: 34px;
        }
      }

      /* Search & Playlists */
      .search-bar {
        display: flex;
        gap: 8px;
        margin-bottom: 10px;
      }

      .search-bar input {
        flex: 1;
        min-width: 0;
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

      .mode-pills,
      .provider-strip,
      .radio-quick-bar,
      .genre-strip {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 8px;
      }

      .mode-pill,
      .provider-chip {
        padding: 5px 10px;
        border-radius: 999px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
        color: var(--dj-text-muted);
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        transition: all 120ms ease;
      }

      .mode-pill.active {
        border-color: var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
      }

      .provider-chip.active {
        border-color: var(--dj-deck-b);
        background: var(--dj-deck-b-dim);
        color: var(--dj-deck-b);
      }

      .provider-badge {
        display: inline-flex;
        align-items: center;
        padding: 1px 6px;
        margin-left: 6px;
        border-radius: 4px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        color: var(--dj-text-muted);
        font-family: var(--dj-mono);
        font-size: 9px;
        font-weight: 700;
        letter-spacing: 0.03em;
        vertical-align: middle;
      }

      .breadcrumb-bar {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
        padding: 6px 8px;
        border-radius: 7px;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border);
        min-width: 0;
      }

      .breadcrumb-label {
        font-size: 12px;
        font-weight: 700;
        color: var(--dj-text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .folder-row {
        cursor: pointer;
      }

      .folder-row:hover {
        border-color: var(--dj-deck-a);
      }

      .genre-filter {
        width: 100%;
        min-width: 0;
        margin-bottom: 8px;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border-strong);
        border-radius: 7px;
        padding: 6px 10px;
        font-size: 12px;
        outline: none;
      }

      .genre-filter:focus {
        border-color: var(--dj-deck-b);
      }

      .empty-hint {
        padding: 20px;
        text-align: center;
        color: var(--dj-text-muted);
        font-size: 13px;
      }
    `,
  ];

  @property({ type: String }) lang: DjLanguage = 'de';
  @property({ type: Array }) queueItems: MaDjQueueItem[] = [];
  @property({ type: String }) loadedDeckBId: string | null = null;
  @property({ type: Array }) searchResults: MaDjSearchTrack[] = [];
  @property({ type: Array }) playlists: MaDjPlaylist[] = [];
  @property({ type: Array }) providers: MaDjProvider[] = [];
  @property({ type: Array }) browseFolders: MaDjBrowseFolder[] = [];
  @property({ type: Array }) browseBreadcrumbs: Array<{ label: string; path: string }> = [];
  @property({ type: Array }) radioGenres: MaDjRadioGenre[] = [];
  @property({ type: String }) radioProviderId: string | null = null;
  @property({ type: Boolean }) loadingSearch = false;
  @property({ type: Object }) signedImages: Record<string, string> = {};
  @property({ type: Boolean }) guestModeEnabled = false;

  @state() private _activeTab: 'queue' | 'search' = 'queue';
  @state() private _searchMode: 'all' | 'tracks' | 'radio' | 'playlists' | 'browse' = 'all';
  @state() private _selectedProvider = '';
  @state() private _radioSubView: 'search' | 'library' | 'popular' | 'genres' = 'search';
  @state() private _genreFilter = '';
  @state() private _activeGenreTag: string | null = null;
  @state() private _query = '';
  @state() private _dragSourceId: string | null = null;
  @state() private _dragSourceIdx = -1;
  @state() private _dropTargetIdx: number | null = null;
  @state() private _activePlaylistId: string | null = null;

  @query('.tab-body') private _scrollEl?: HTMLDivElement;

  private _dragPointerId: number | null = null;
  private _lastPointerY = 0;
  private _autoScrollRaf: number | null = null;

  disconnectedCallback(): void {
    this._stopDrag();
    super.disconnectedCallback();
  }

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

  private _getSearchMediaTypes(): SearchRequestDetail['mediaTypes'] {
    if (this._searchMode === 'radio') return ['radio'];
    if (this._searchMode === 'tracks') return ['track', 'playlist', 'album'];
    return ['track', 'radio'];
  }

  private _getVisibleProviders(): MaDjProvider[] {
    if (this._searchMode === 'radio') {
      return this.providers.filter((p) => p.is_radio_provider);
    }
    if (this._searchMode === 'tracks') {
      return this.providers.filter((p) => !p.is_radio_provider);
    }
    return this.providers;
  }

  private _findRadioBrowserProviderId(): string | null {
    return (
      this.radioProviderId ??
      this.providers.find((p) => p.domain === 'radiobrowser')?.instance_id ??
      null
    );
  }

  private _emitSearch(): void {
    const query = this._query.trim();
    if (!query) return;
    this._activePlaylistId = null;
    this._activeGenreTag = null;
    const detail: SearchRequestDetail = {
      query,
      mediaTypes: this._getSearchMediaTypes(),
      providers: this._selectedProvider ? [this._selectedProvider] : [],
    };
    this.dispatchEvent(new CustomEvent('search-tracks', { detail, bubbles: true, composed: true }));
  }

  private _switchSearchMode(mode: 'all' | 'tracks' | 'radio' | 'playlists' | 'browse'): void {
    const t = getStrings(this.lang).queue;
    this._searchMode = mode;
    this._activePlaylistId = null;
    if (mode === 'playlists') {
      if (this.playlists.length === 0) {
        this.dispatchEvent(new CustomEvent('load-playlists', { bubbles: true, composed: true }));
      }
      return;
    }
    if (mode === 'radio') {
      if (
        this._selectedProvider &&
        this._selectedProvider !== 'library' &&
        !this.providers.some(
          (p) => p.instance_id === this._selectedProvider && p.is_radio_provider,
        )
      ) {
        this._selectedProvider = '';
      }
      if (!this._query.trim()) {
        this._radioSubView = 'library';
        this.dispatchEvent(
          new CustomEvent('load-library-radios', { bubbles: true, composed: true }),
        );
      } else {
        this._radioSubView = 'search';
        this._emitSearch();
      }
      return;
    }
    if (mode === 'browse') {
      this.dispatchEvent(
        new CustomEvent('browse-path', {
          detail: { path: 'root', label: t.modeBrowse, reset: true },
          bubbles: true,
          composed: true,
        }),
      );
      return;
    }
    if (
      mode === 'tracks' &&
      this._selectedProvider &&
      this._selectedProvider !== 'library' &&
      this.providers.some((p) => p.instance_id === this._selectedProvider && p.is_radio_provider)
    ) {
      this._selectedProvider = '';
    }
    if (this._query.trim()) {
      this._emitSearch();
    }
  }

  private _onSelectProviderFilter(providerId: string): void {
    this._selectedProvider = providerId;
    if (this._query.trim()) {
      this._emitSearch();
    }
  }

  private _onSearchSubmit(ev: Event): void {
    ev.preventDefault();
    this._radioSubView = 'search';
    this._emitSearch();
  }

  private _onBrowseSelectedProvider(prov: MaDjProvider): void {
    this._searchMode = 'browse';
    this.dispatchEvent(
      new CustomEvent('browse-path', {
        detail: { path: `${prov.instance_id}://`, label: prov.name, reset: true },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _onRadioSubView(view: 'library' | 'popular' | 'genres'): void {
    const t = getStrings(this.lang).queue;
    this._radioSubView = view;
    this._activeGenreTag = null;
    if (view === 'library') {
      this.dispatchEvent(
        new CustomEvent('load-library-radios', { bubbles: true, composed: true }),
      );
      return;
    }
    const rbId = this._findRadioBrowserProviderId();
    if (view === 'popular' && rbId) {
      this.dispatchEvent(
        new CustomEvent('browse-path', {
          detail: { path: `${rbId}://popularity/popular`, label: t.radioPopular, reset: true },
          bubbles: true,
          composed: true,
        }),
      );
      return;
    }
    if (view === 'genres' && this.radioGenres.length === 0) {
      this.dispatchEvent(
        new CustomEvent('load-radio-genres', { bubbles: true, composed: true }),
      );
    }
  }

  private _onGenreClick(genre: MaDjRadioGenre): void {
    this._activeGenreTag = genre.tag;
    this.dispatchEvent(
      new CustomEvent('browse-path', {
        detail: { path: genre.path, label: genre.name, reset: true },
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

  private _updateDropTarget(): void {
    const rows = Array.from(this.renderRoot.querySelectorAll<HTMLElement>('.track-row[data-queue-idx]'));
    if (rows.length === 0) {
      this._dropTargetIdx = null;
      return;
    }
    let bestIdx = 0;
    for (const row of rows) {
      const rect = row.getBoundingClientRect();
      const idx = Number(row.dataset.queueIdx ?? 0);
      const mid = rect.top + rect.height / 2;
      if (this._lastPointerY >= mid) {
        bestIdx = idx;
      } else {
        bestIdx = idx;
        break;
      }
    }
    this._dropTargetIdx = Math.max(0, Math.min(this.queueItems.length - 1, bestIdx));
  }

  private _autoScrollTick = (): void => {
    if (this._dragSourceId === null) {
      this._autoScrollRaf = null;
      return;
    }
    const container = this._scrollEl;
    if (container) {
      const rect = container.getBoundingClientRect();
      let delta = 0;
      if (this._lastPointerY < rect.top + AUTOSCROLL_EDGE_PX) {
        const dist = Math.max(0, Math.min(1, (rect.top + AUTOSCROLL_EDGE_PX - this._lastPointerY) / AUTOSCROLL_EDGE_PX));
        delta = -Math.ceil(dist * AUTOSCROLL_MAX_SPEED);
        if (this._lastPointerY <= rect.top) {
          delta = -AUTOSCROLL_MAX_SPEED;
        }
      } else if (this._lastPointerY > rect.bottom - AUTOSCROLL_EDGE_PX) {
        const dist = Math.max(0, Math.min(1, (this._lastPointerY - (rect.bottom - AUTOSCROLL_EDGE_PX)) / AUTOSCROLL_EDGE_PX));
        delta = Math.ceil(dist * AUTOSCROLL_MAX_SPEED);
        if (this._lastPointerY >= rect.bottom) {
          delta = AUTOSCROLL_MAX_SPEED;
        }
      }
      if (delta !== 0) {
        container.scrollTop += delta;
        this._updateDropTarget();
      }
    }
    this._autoScrollRaf = window.requestAnimationFrame(this._autoScrollTick);
  };

  private _onHandlePointerDown(item: MaDjQueueItem, idx: number, ev: PointerEvent): void {
    ev.preventDefault();
    ev.stopPropagation();
    const handle = ev.currentTarget as HTMLElement;
    handle.setPointerCapture(ev.pointerId);
    this._dragPointerId = ev.pointerId;
    this._dragSourceId = item.queue_item_id;
    this._dragSourceIdx = idx;
    this._dropTargetIdx = idx;
    this._lastPointerY = ev.clientY;
    window.addEventListener('pointermove', this._onWindowPointerMove);
    window.addEventListener('pointerup', this._onWindowPointerUp);
    window.addEventListener('pointercancel', this._onWindowPointerCancel);
    if (this._autoScrollRaf === null) {
      this._autoScrollRaf = window.requestAnimationFrame(this._autoScrollTick);
    }
  }

  private _onWindowPointerMove = (ev: PointerEvent): void => {
    if (this._dragPointerId !== ev.pointerId || this._dragSourceId === null) return;
    ev.preventDefault();
    this._lastPointerY = ev.clientY;
    this._updateDropTarget();
  };

  private _onWindowPointerUp = (ev: PointerEvent): void => {
    if (this._dragPointerId !== ev.pointerId) return;
    const sourceId = this._dragSourceId;
    const srcIdx = this._dragSourceIdx;
    const dstIdx = this._dropTargetIdx;
    this._stopDrag();
    if (sourceId && dstIdx !== null && srcIdx >= 0 && dstIdx !== srcIdx) {
      this.dispatchEvent(
        new CustomEvent('queue-move', {
          detail: { queue_item_id: sourceId, pos_shift: dstIdx - srcIdx },
          bubbles: true,
          composed: true,
        }),
      );
    }
  };

  private _onWindowPointerCancel = (): void => {
    this._stopDrag();
  };

  private _stopDrag(): void {
    if (this._autoScrollRaf !== null) {
      window.cancelAnimationFrame(this._autoScrollRaf);
      this._autoScrollRaf = null;
    }
    window.removeEventListener('pointermove', this._onWindowPointerMove);
    window.removeEventListener('pointerup', this._onWindowPointerUp);
    window.removeEventListener('pointercancel', this._onWindowPointerCancel);
    this._dragPointerId = null;
    this._dragSourceId = null;
    this._dragSourceIdx = -1;
    this._dropTargetIdx = null;
  }

  private _renderQueueTab() {
    const t = getStrings(this.lang).queue;
    if (this.queueItems.length === 0) {
      return html`<div class="empty-hint">${t.emptyQueue}</div>`;
    }
    const dragging = this._dragSourceId !== null;
    return html`
      ${dragging && this._dropTargetIdx !== null
        ? html`<div class="drag-banner">
            ${t.dragBanner(this._dropTargetIdx + 1)}
          </div>`
        : nothing}
      <div class="track-list">
        ${this.queueItems.map((item, idx) => {
          const isLoaded = item.queue_item_id === this.loadedDeckBId;
          const isDraggingThis = item.queue_item_id === this._dragSourceId;
          const isDropBefore =
            dragging && this._dropTargetIdx === idx && idx < this._dragSourceIdx;
          const isDropAfter =
            dragging && this._dropTargetIdx === idx && idx > this._dragSourceIdx;
          const img = this._img(item.image_url);
          return html`
            <div
              class="track-row ${isLoaded ? 'loaded-b' : ''} ${isDraggingThis ? 'dragging' : ''} ${isDropBefore ? 'drop-before' : ''} ${isDropAfter ? 'drop-after' : ''}"
              data-queue-idx=${String(idx)}
              data-drop-label=${`→ Pos #${idx + 1}`}
            >
              <div class="row-main">
                <span
                  class="drag-handle"
                  title=${t.dragHandleTitle}
                  @pointerdown=${(e: PointerEvent) => this._onHandlePointerDown(item, idx, e)}
                >⋮⋮</span>
                <div class="row-cover">
                  ${img ? html`<img src=${img} alt=${item.title} />` : '♪'}
                </div>
                <div class="row-info">
                  <div class="row-title" title=${item.title}>${item.title}</div>
                  <div class="row-artist" title=${item.artist}>${item.artist || t.unknownArtist}</div>
                </div>
                <div class="row-meta">
                  ${item.vote_count && item.vote_count > 0
                    ? html`<span class="pill active-green" style="padding:2px 6px;font-size:10px;">
                        👍 ${item.vote_count}
                      </span>`
                    : nothing}
                  ${item.is_live || item.media_type === 'radio'
                    ? html`<span class="pill on-air" style="padding:2px 6px;font-size:10px;">LIVE</span>`
                    : html`
                        ${item.bpm ? html`<span class="row-bpm">${formatBpm(item.bpm)}</span>` : nothing}
                        <span>${formatMediaTime(item.duration)}</span>
                      `}
                </div>
              </div>
              <div class="row-actions">
                ${this.guestModeEnabled || item.pinned
                  ? html`
                      <button
                        class="row-btn ${item.pinned ? 'deck-b' : ''}"
                        title=${item.pinned ? t.unpinTitle : t.pinTitle}
                        aria-label=${item.pinned ? t.unpinTitle : t.pinTitle}
                        @click=${() =>
                          this.dispatchEvent(
                            new CustomEvent('queue-pin-toggle', {
                              detail: { queue_item_id: item.queue_item_id, pinned: !item.pinned },
                              bubbles: true,
                              composed: true,
                            }),
                          )}
                      >
                        ${item.pinned ? '📌' : '📍'}
                      </button>
                    `
                  : nothing}
                <button
                  class="row-btn deck-b"
                  title=${t.loadDeckBTitle}
                  @click=${() =>
                    this.dispatchEvent(
                      new CustomEvent('load-deck-b', {
                        detail: item,
                        bubbles: true,
                        composed: true,
                      }),
                    )}
                >
                  ${t.loadDeckB}
                </button>
                <button
                  class="row-btn"
                  title=${t.playNextTitle}
                  @click=${() =>
                    this.dispatchEvent(
                      new CustomEvent('queue-play-next', {
                        detail: { queue_item_id: item.queue_item_id },
                        bubbles: true,
                        composed: true,
                      }),
                    )}
                >
                  ${t.playNext}
                </button>
                <button
                  class="row-btn danger"
                  title=${t.removeTitle}
                  aria-label=${t.removeAriaLabel}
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
    const t = getStrings(this.lang).queue;
    const showSearchBar =
      this._searchMode === 'all' || this._searchMode === 'tracks' || this._searchMode === 'radio';
    const visibleProviders = this._getVisibleProviders();
    const showProviderStrip =
      showSearchBar && (visibleProviders.length > 0 || this._searchMode !== 'radio');
    const selectedProviderObj = this._selectedProvider
      ? this.providers.find((p) => p.instance_id === this._selectedProvider) ?? null
      : null;
    const rbId = this._findRadioBrowserProviderId();
    const genreNeedle = this._genreFilter.trim().toLowerCase();
    const filteredGenres = genreNeedle
      ? this.radioGenres.filter(
          (g) =>
            g.name.toLowerCase().includes(genreNeedle) ||
            g.tag.toLowerCase().includes(genreNeedle),
        )
      : this.radioGenres;
    const showFolders = this._searchMode === 'browse' && this.browseFolders.length > 0;
    const emptyHint =
      this._searchMode === 'radio'
        ? t.emptyRadioHint
        : this._searchMode === 'browse'
          ? t.emptyBrowseHint
          : t.emptySearchHint;

    return html`
      <div class="mode-pills" role="tablist">
        <button
          type="button"
          class="mode-pill ${this._searchMode === 'all' ? 'active' : ''}"
          @click=${() => this._switchSearchMode('all')}
        >${t.modeAll}</button>
        <button
          type="button"
          class="mode-pill ${this._searchMode === 'tracks' ? 'active' : ''}"
          @click=${() => this._switchSearchMode('tracks')}
        >${t.modeTracks}</button>
        <button
          type="button"
          class="mode-pill ${this._searchMode === 'radio' ? 'active' : ''}"
          @click=${() => this._switchSearchMode('radio')}
        >${t.modeRadio}</button>
        <button
          type="button"
          class="mode-pill ${this._searchMode === 'playlists' ? 'active' : ''}"
          @click=${() => this._switchSearchMode('playlists')}
        >${t.modePlaylists}</button>
        <button
          type="button"
          class="mode-pill ${this._searchMode === 'browse' ? 'active' : ''}"
          @click=${() => this._switchSearchMode('browse')}
        >${t.modeBrowse}</button>
      </div>

      ${showSearchBar
        ? html`
            <div class="search-bar" role="search">
              <input
                type="search"
                placeholder=${t.searchPlaceholder}
                .value=${this._query}
                @input=${(ev: Event) => {
                  this._query = (ev.target as HTMLInputElement).value;
                }}
                @keydown=${(ev: KeyboardEvent) => {
                  if (ev.key === 'Enter') {
                    ev.preventDefault();
                    this._onSearchSubmit(ev);
                  }
                }}
              />
              <button class="search-btn" type="button" @click=${this._onSearchSubmit}>
                ${this.loadingSearch ? t.searching : t.search}
              </button>
            </div>
          `
        : nothing}

      ${showProviderStrip
        ? html`
            <div class="provider-strip">
              <button
                type="button"
                class="provider-chip ${this._selectedProvider === '' ? 'active' : ''}"
                @click=${() => this._onSelectProviderFilter('')}
              >${t.sourceAll}</button>
              <button
                type="button"
                class="provider-chip ${this._selectedProvider === 'library' ? 'active' : ''}"
                @click=${() => this._onSelectProviderFilter('library')}
              >${t.sourceLibrary}</button>
              ${visibleProviders.map(
                (prov) => html`
                  <button
                    type="button"
                    class="provider-chip ${this._selectedProvider === prov.instance_id ? 'active' : ''}"
                    @click=${() => this._onSelectProviderFilter(prov.instance_id)}
                  >${prov.name}</button>
                `,
              )}
              ${selectedProviderObj &&
              selectedProviderObj.supports_browse &&
              !this._query.trim()
                ? html`
                    <button
                      type="button"
                      class="row-btn deck-b"
                      @click=${() => this._onBrowseSelectedProvider(selectedProviderObj)}
                    >${t.browseProviderBtn(selectedProviderObj.name)}</button>
                  `
                : nothing}
            </div>
          `
        : nothing}

      ${this._searchMode === 'radio'
        ? html`
            <div class="radio-quick-bar">
              <button
                type="button"
                class="playlist-chip ${this._radioSubView === 'library' ? 'active' : ''}"
                @click=${() => this._onRadioSubView('library')}
              >${t.radioLibrary}</button>
              ${rbId
                ? html`
                    <button
                      type="button"
                      class="playlist-chip ${this._radioSubView === 'popular' ? 'active' : ''}"
                      @click=${() => this._onRadioSubView('popular')}
                    >${t.radioPopular}</button>
                    <button
                      type="button"
                      class="playlist-chip ${this._radioSubView === 'genres' ? 'active' : ''}"
                      @click=${() => this._onRadioSubView('genres')}
                    >${t.radioGenres}</button>
                  `
                : nothing}
            </div>
            ${this._radioSubView === 'genres'
              ? rbId
                ? html`
                    <input
                      type="search"
                      class="genre-filter"
                      placeholder=${t.genreFilterPlaceholder}
                      .value=${this._genreFilter}
                      @input=${(ev: Event) => {
                        this._genreFilter = (ev.target as HTMLInputElement).value;
                      }}
                    />
                    <div class="genre-strip">
                      ${filteredGenres.slice(0, 60).map(
                        (genre) => html`
                          <button
                            type="button"
                            class="playlist-chip ${this._activeGenreTag === genre.tag ? 'active' : ''}"
                            @click=${() => this._onGenreClick(genre)}
                          >${genre.name}</button>
                        `,
                      )}
                    </div>
                  `
                : html`<div class="empty-hint">${t.noGenresAvailable}</div>`
              : nothing}
          `
        : nothing}

      ${this._searchMode === 'playlists' && this.playlists.length > 0
        ? html`
            <div class="playlist-strip">
              ${this.playlists.map(
                (pl) => html`
                  <button
                    type="button"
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

      ${this.browseBreadcrumbs.length > 0
        ? html`
            <div class="breadcrumb-bar">
              <button
                type="button"
                class="row-btn"
                @click=${() =>
                  this.dispatchEvent(new CustomEvent('browse-back', { bubbles: true, composed: true }))}
              >${t.backBtn}</button>
              <span class="breadcrumb-label">
                ${this.browseBreadcrumbs.map((b) => b.label).join(' / ')}
              </span>
            </div>
          `
        : nothing}

      ${showFolders
        ? html`
            <div class="track-list" style="margin-bottom: ${this.searchResults.length > 0 ? '8px' : '0'}">
              ${this.browseFolders.map((folder) => {
                const img = this._img(folder.image_url);
                return html`
                  <div
                    class="track-row folder-row"
                    @click=${() =>
                      this.dispatchEvent(
                        new CustomEvent('browse-path', {
                          detail: { path: folder.path, label: folder.name, reset: false },
                          bubbles: true,
                          composed: true,
                        }),
                      )}
                  >
                    <div class="row-main">
                      <div class="row-cover">
                        ${img ? html`<img src=${img} alt=${folder.name} />` : '📂'}
                      </div>
                      <div class="row-info">
                        <div class="row-title" title=${folder.name}>${folder.name}</div>
                      </div>
                    </div>
                    <div class="row-actions">
                      <button
                        type="button"
                        class="row-btn"
                        @click=${(ev: Event) => {
                          ev.stopPropagation();
                          this.dispatchEvent(
                            new CustomEvent('browse-path', {
                              detail: { path: folder.path, label: folder.name, reset: false },
                              bubbles: true,
                              composed: true,
                            }),
                          );
                        }}
                      >${t.openContainer}</button>
                    </div>
                  </div>
                `;
              })}
            </div>
          `
        : nothing}

      ${this.searchResults.length === 0 && !showFolders
        ? html`<div class="empty-hint">
            ${this.loadingSearch ? t.loadingResults : emptyHint}
          </div>`
        : this.searchResults.length > 0
          ? html`
              <div class="track-list">
                ${this.searchResults.map((track) => {
                  const img = this._img(track.image_url);
                  const isContainer = Boolean(
                    track.is_container ||
                      track.media_type === 'playlist' ||
                      track.media_type === 'album',
                  );
                  return html`
                    <div class="track-row">
                      <div class="row-main">
                        <div class="row-cover">
                          ${img
                            ? html`<img src=${img} alt=${track.title} />`
                            : isContainer
                              ? '♫'
                              : track.media_type === 'radio'
                                ? '📻'
                                : '♪'}
                        </div>
                        <div class="row-info">
                          <div class="row-title" title=${track.title}>
                            ${track.title}
                            ${track.provider_name
                              ? html`<span class="provider-badge">${track.provider_name}</span>`
                              : nothing}
                          </div>
                          <div class="row-artist" title=${track.artist}>
                            ${track.artist || t.unknownArtist}
                          </div>
                        </div>
                        <div class="row-meta">
                          ${isContainer
                            ? html`<span class="pill" style="padding:2px 6px;font-size:10px;">
                                ${track.media_type === 'album' ? t.albumBadge : t.playlistBadge}
                              </span>`
                            : track.is_live || track.media_type === 'radio'
                              ? html`<span class="pill on-air" style="padding:2px 6px;font-size:10px;">LIVE</span>`
                              : html`
                                  ${track.bpm ? html`<span class="row-bpm">${formatBpm(track.bpm)}</span>` : nothing}
                                  <span>${formatMediaTime(track.duration)}</span>
                                `}
                        </div>
                      </div>
                      <div class="row-actions">
                        ${isContainer
                          ? html`
                              <button
                                type="button"
                                class="row-btn deck-b"
                                @click=${() =>
                                  this.dispatchEvent(
                                    new CustomEvent(
                                      track.media_type === 'album'
                                        ? 'select-album'
                                        : 'select-playlist',
                                      { detail: track, bubbles: true, composed: true },
                                    ),
                                  )}
                              >${t.openContainer}</button>
                            `
                          : html`
                              <button
                                type="button"
                                class="row-btn deck-b"
                                title=${t.searchLoadDeckBTitle}
                                @click=${() =>
                                  this.dispatchEvent(
                                    new CustomEvent('search-load-deck-b', {
                                      detail: track,
                                      bubbles: true,
                                      composed: true,
                                    }),
                                  )}
                              >
                                ${t.searchLoadDeckB}
                              </button>
                              <button
                                type="button"
                                class="row-btn"
                                title=${t.searchAddQueueTitle}
                                @click=${() =>
                                  this.dispatchEvent(
                                    new CustomEvent('search-add-queue', {
                                      detail: track,
                                      bubbles: true,
                                      composed: true,
                                    }),
                                  )}
                              >
                                ${t.searchAddQueue}
                              </button>
                            `}
                      </div>
                    </div>
                  `;
                })}
              </div>
            `
          : nothing}
    `;
  }

  render() {
    const t = getStrings(this.lang).queue;
    return html`
      <section class="browser-card">
        <div class="tabs-bar">
          <button
            class="tab-btn ${this._activeTab === 'queue' ? 'active' : ''}"
            @click=${() => this._switchTab('queue')}
          >
            ${t.tabQueue}
            <span class="tab-count">${this.queueItems.length}</span>
          </button>
          <button
            class="tab-btn ${this._activeTab === 'search' ? 'active' : ''}"
            @click=${() => this._switchTab('search')}
          >
            ${t.tabSearch}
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
