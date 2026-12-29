import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import type {
  DjLanguage,
  DjRepeatMode,
  EnqueueContainerDetail,
  MaDjBrowseBreadcrumb,
  MaDjBrowseFolder,
  MaDjMusicGenre,
  MaDjPlaylist,
  MaDjProvider,
  MaDjQueueItem,
  MaDjRadioGenre,
  MaDjSearchTrack,
  QueueFeedback,
  SearchRequestDetail,
} from '../types';
import { formatBpm, formatMediaTime, isSafeMediaUrl } from '../utils/dj-helpers';
import { getStrings } from '../utils/i18n';
import { traktorThemeStyles } from '../styles/traktor-theme';

const AUTOSCROLL_EDGE_PX = 68;
const AUTOSCROLL_MAX_SPEED = 28;
const QUEUE_RENDER_PAGE_SIZE = 200;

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

      .row-btn.stage-btn {
        border-color: rgba(0, 210, 255, 0.5);
        color: var(--dj-deck-a);
      }

      .set-pill {
        padding: 2px 6px;
        font-size: 10px;
        border-color: rgba(0, 210, 255, 0.6);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
      }

      .set-reset-btn {
        margin-left: auto;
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
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .track-row.queue-row .row-actions {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
        }

        .track-row.queue-row.has-pin .row-actions {
          grid-template-columns: auto minmax(0, 1fr) minmax(0, 1fr) auto;
        }

        .row-btn.pin-btn {
          min-width: 34px;
        }

        .row-actions .row-btn {
          flex: 1 1 auto;
          text-align: center;
          overflow: hidden;
          text-overflow: ellipsis;
          padding: 7px 6px;
        }

        .row-btn.danger {
          min-width: 34px;
        }
      }

      .clear-queue-btn {
        margin-left: auto;
        margin-bottom: 6px;
        padding: 5px 10px;
      }

      .clear-queue-btn:disabled,
      .row-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .queue-toast {
        position: fixed;
        left: 50%;
        bottom: max(18px, calc(env(safe-area-inset-bottom, 0px) + 12px));
        transform: translateX(-50%);
        z-index: 60;
        pointer-events: none;
        max-width: min(520px, calc(100vw - 24px));
        width: max-content;
        padding: 10px 16px;
        border-radius: 10px;
        font-size: 12px;
        font-weight: 700;
        line-height: 1.35;
        text-align: center;
        background: rgba(15, 20, 29, 0.94);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        border: 1px solid var(--dj-border-strong);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.55);
        animation: queue-toast-in 0.16s ease-out;
      }

      .queue-toast.ok {
        border-color: rgba(48, 209, 88, 0.55);
        color: #8ff0a4;
      }

      .queue-toast.error {
        border-color: rgba(255, 59, 48, 0.6);
        color: #ff9c97;
      }

      @keyframes queue-toast-in {
        from {
          opacity: 0;
          transform: translate(-50%, 8px);
        }
        to {
          opacity: 1;
          transform: translate(-50%, 0);
        }
      }

      .clear-confirm-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 8px;
        padding: 8px 10px;
        border-radius: 8px;
        border: 1px solid rgba(255, 59, 48, 0.5);
        background: rgba(255, 59, 48, 0.14);
        color: var(--dj-text);
        font-size: 12px;
        font-weight: 600;
      }

      .clear-confirm-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }

      .queue-controls-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--dj-border);
        background: var(--dj-surface-elevated);
      }

      .queue-ctrl-btn {
        padding: 5px 10px;
        border-radius: 999px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        color: var(--dj-text-muted);
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: all 120ms ease;
      }

      .queue-ctrl-btn.active {
        border-color: var(--dj-deck-a);
        background: var(--dj-deck-a-dim);
        color: var(--dj-deck-a);
      }

      .queue-ctrl-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .repeat-group {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px;
      }

      .repeat-label {
        font-size: 11px;
        font-weight: 700;
        color: var(--dj-text-muted);
        margin-right: 2px;
      }

      .load-more-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 8px;
        margin-top: 8px;
        padding: 6px 0 2px;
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
        flex-wrap: wrap;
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
        flex: 1 1 120px;
        min-width: 0;
        font-size: 12px;
        font-weight: 700;
        color: var(--dj-text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .breadcrumb-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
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

      .search-filters {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        margin-bottom: 8px;
      }

      .filter-select {
        flex: 1 1 150px;
        min-width: 120px;
        max-width: 240px;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border-strong);
        border-radius: 7px;
        color: var(--dj-text);
        padding: 6px 10px;
        font-size: 12px;
        outline: none;
      }

      .filter-select:focus,
      .year-input:focus {
        border-color: var(--dj-deck-a);
      }

      .year-range {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }

      .year-input {
        width: 82px;
        min-width: 0;
        background: var(--dj-surface-elevated);
        border: 1px solid var(--dj-border-strong);
        border-radius: 7px;
        color: var(--dj-text);
        padding: 6px 8px;
        font-size: 12px;
        font-family: var(--dj-mono);
        outline: none;
      }

      .year-input.year-to {
        width: 64px;
      }

      .year-sep {
        color: var(--dj-text-muted);
        font-size: 12px;
      }

      .filter-reset-btn {
        padding: 6px 10px;
        border-radius: 7px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface-elevated);
        color: var(--dj-text-muted);
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
      }

      .filter-reset-btn:hover {
        border-color: var(--dj-danger);
        color: var(--dj-danger);
      }

      .decade-strip {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        margin-bottom: 8px;
      }

      .year-badge {
        display: inline-flex;
        align-items: center;
        padding: 1px 5px;
        border-radius: 4px;
        border: 1px solid var(--dj-border-strong);
        background: var(--dj-surface);
        color: var(--dj-text-muted);
        font-family: var(--dj-mono);
        font-size: 10px;
        font-weight: 700;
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
  @property({ type: Number }) stagedCount = 0;
  @property({ type: Array }) searchResults: MaDjSearchTrack[] = [];
  @property({ type: Array }) playlists: MaDjPlaylist[] = [];
  @property({ type: Array }) providers: MaDjProvider[] = [];
  @property({ type: Array }) browseFolders: MaDjBrowseFolder[] = [];
  @property({ type: Array }) browseBreadcrumbs: MaDjBrowseBreadcrumb[] = [];
  @property({ type: Array }) radioGenres: MaDjRadioGenre[] = [];
  @property({ type: Array }) musicGenres: MaDjMusicGenre[] = [];
  @property({ type: String }) radioProviderId: string | null = null;
  @property({ type: Boolean }) loadingSearch = false;
  @property({ type: Object }) signedImages: Record<string, string> = {};
  @property({ type: String }) proxyBaseUrl = '';
  @property({ type: Boolean }) guestModeEnabled = false;
  @property({ type: Boolean }) hasDeckA = false;
  @property({ type: Boolean }) hasQueueSelected = false;
  @property({ type: Boolean }) shuffleEnabled = false;
  @property({ type: String }) repeatMode: DjRepeatMode = 'off';
  @property({ type: Boolean }) isDynamicQueue = false;
  @property({ type: Boolean }) isPlaying = false;
  @property({ type: Boolean }) busyQueueAction = false;
  @property({ type: Object }) queueFeedback: QueueFeedback | null = null;

  @state() private _activeTab: 'queue' | 'search' = 'queue';
  @state() private _searchMode: 'all' | 'tracks' | 'radio' | 'playlists' | 'browse' = 'all';
  @state() private _selectedProvider = '';
  @state() private _radioSubView: 'search' | 'library' | 'popular' | 'genres' = 'search';
  @state() private _playlistSubView: 'library' | 'search' = 'library';
  @state() private _genreFilter = '';
  @state() private _activeGenreTag: string | null = null;
  @state() private _selectedGenreId = '';
  @state() private _yearFromInput = '';
  @state() private _yearToInput = '';
  @state() private _query = '';
  @state() private _dragSourceId: string | null = null;
  @state() private _dragSourceIdx = -1;
  @state() private _dropTargetIdx: number | null = null;
  @state() private _activePlaylistId: string | null = null;
  @state() private _confirmClearQueue = false;
  @state() private _visibleQueueLimit = QUEUE_RENDER_PAGE_SIZE;
  @state() private _brokenImages: ReadonlySet<string> = new Set();

  @query('.tab-body') private _scrollEl?: HTMLDivElement;

  private _dragPointerId: number | null = null;
  private _lastPointerY = 0;
  private _autoScrollRaf: number | null = null;

  disconnectedCallback(): void {
    this._stopDrag();
    super.disconnectedCallback();
  }

  updated(changed: Map<string, unknown>): void {
    if (changed.has('proxyBaseUrl') && this._brokenImages.size > 0) {
      this._brokenImages = new Set();
    }
  }

  private _img(url: string | null): string | null {
    if (!url) return null;
    let candidate = this.signedImages[url] ?? url;
    if (!isSafeMediaUrl(candidate)) return null;
    if (candidate.startsWith('/api/ma_dj/') && this.proxyBaseUrl) {
      candidate = `${this.proxyBaseUrl.replace(/\/+$/, '')}${candidate}`;
    }
    if (this._brokenImages.has(candidate)) {
      return null;
    }
    return candidate;
  }

  private _onImageError(url: string): void {
    if (this._brokenImages.has(url)) return;
    const next = new Set(this._brokenImages);
    next.add(url);
    this._brokenImages = next;
  }

  private _switchTab(tab: 'queue' | 'search'): void {
    this._activeTab = tab;
    this._confirmClearQueue = false;
    if (tab === 'search') {
      if (this.playlists.length === 0) {
        this.dispatchEvent(new CustomEvent('load-playlists', { bubbles: true, composed: true }));
      }
      if (this.musicGenres.length === 0) {
        this.dispatchEvent(new CustomEvent('load-music-genres', { bubbles: true, composed: true }));
      }
    }
  }

  private _getSearchMediaTypes(): SearchRequestDetail['mediaTypes'] {
    if (this._searchMode === 'playlists') return ['playlist'];
    if (this._searchMode === 'radio') return ['radio'];
    if (this._searchMode === 'tracks') return ['track', 'playlist', 'album'];
    return ['track', 'radio', 'playlist', 'album'];
  }

  private _emitEnqueueContainer(detail: EnqueueContainerDetail): void {
    this.dispatchEvent(
      new CustomEvent('enqueue-container', { detail, bubbles: true, composed: true }),
    );
  }

  private _getVisibleProviders(): MaDjProvider[] {
    if (this._searchMode === 'radio') {
      return this.providers.filter((p) => p.is_radio_provider);
    }
    if (this._searchMode === 'tracks' || this._searchMode === 'playlists') {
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

  private _parseYearInput(raw: string): number | null {
    const trimmed = raw.trim();
    if (!/^\d{4}$/.test(trimmed)) return null;
    const year = Number(trimmed);
    return year >= 1900 && year <= 2099 ? year : null;
  }

  private _resolveYearFilter(): { yearFrom: number | null; yearTo: number | null } {
    const from = this._parseYearInput(this._yearFromInput);
    const to = this._parseYearInput(this._yearToInput);
    if (from !== null && to !== null) {
      return { yearFrom: Math.min(from, to), yearTo: Math.max(from, to) };
    }
    if (from !== null) {
      return { yearFrom: from, yearTo: from };
    }
    if (to !== null) {
      return { yearFrom: null, yearTo: to };
    }
    return { yearFrom: null, yearTo: null };
  }

  private _hasActiveSearchFilters(): boolean {
    const { yearFrom, yearTo } = this._resolveYearFilter();
    return Boolean(this._selectedGenreId) || yearFrom !== null || yearTo !== null;
  }

  private _activeDecade(): number | null {
    const decades = [1970, 1980, 1990, 2000, 2010, 2020];
    for (const d of decades) {
      if (
        this._yearFromInput.trim() === String(d) &&
        this._yearToInput.trim() === String(d + 9)
      ) {
        return d;
      }
    }
    return null;
  }

  private _emitSearch(): void {
    const query = this._query.trim();
    const hasFilters = this._hasActiveSearchFilters();
    if (!query && !hasFilters) return;
    this._activePlaylistId = null;
    this._activeGenreTag = null;
    const selectedGenre = this._selectedGenreId
      ? this.musicGenres.find((g) => String(g.id) === this._selectedGenreId) ?? null
      : null;
    const { yearFrom, yearTo } = this._resolveYearFilter();
    const detail: SearchRequestDetail = {
      query,
      mediaTypes: this._getSearchMediaTypes(),
      providers: this._selectedProvider ? [this._selectedProvider] : [],
    };
    if (selectedGenre) {
      detail.genreId = selectedGenre.id;
      detail.genre = selectedGenre.name;
    }
    if (yearFrom !== null) {
      detail.yearFrom = yearFrom;
    }
    if (yearTo !== null) {
      detail.yearTo = yearTo;
    }
    this.dispatchEvent(new CustomEvent('search-tracks', { detail, bubbles: true, composed: true }));
  }

  private _onSelectMusicGenre(genreId: string): void {
    this._selectedGenreId = genreId;
    if (this._query.trim() || this._hasActiveSearchFilters()) {
      this._playlistSubView = 'search';
      this._emitSearch();
    } else {
      this._playlistSubView = 'library';
      this.dispatchEvent(new CustomEvent('browse-reset', { bubbles: true, composed: true }));
    }
  }

  private _onToggleDecade(decade: number): void {
    if (this._activeDecade() === decade) {
      this._yearFromInput = '';
      this._yearToInput = '';
      if (this._query.trim() || this._hasActiveSearchFilters()) {
        this._emitSearch();
      } else {
        this._playlistSubView = 'library';
        this.dispatchEvent(new CustomEvent('browse-reset', { bubbles: true, composed: true }));
      }
      return;
    }
    this._yearFromInput = String(decade);
    this._yearToInput = String(decade + 9);
    this._playlistSubView = 'search';
    this._emitSearch();
  }

  private _onResetSearchFilters(): void {
    this._selectedGenreId = '';
    this._yearFromInput = '';
    this._yearToInput = '';
    if (this._query.trim()) {
      this._emitSearch();
    } else {
      this._playlistSubView = 'library';
      this.dispatchEvent(new CustomEvent('browse-reset', { bubbles: true, composed: true }));
    }
  }

  private _switchSearchMode(mode: 'all' | 'tracks' | 'radio' | 'playlists' | 'browse'): void {
    const t = getStrings(this.lang).queue;
    this._searchMode = mode;
    this._activePlaylistId = null;
    if (mode === 'playlists') {
      if (
        this._selectedProvider &&
        this._selectedProvider !== 'library' &&
        this.providers.some(
          (p) => p.instance_id === this._selectedProvider && p.is_radio_provider,
        )
      ) {
        this._selectedProvider = '';
      }
      if (this.playlists.length === 0) {
        this.dispatchEvent(new CustomEvent('load-playlists', { bubbles: true, composed: true }));
      }
      if (this._query.trim() || this._hasActiveSearchFilters()) {
        this._playlistSubView = 'search';
        this._emitSearch();
      } else {
        this._playlistSubView = 'library';
        this.dispatchEvent(new CustomEvent('browse-reset', { bubbles: true, composed: true }));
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
    if (this._query.trim() || this._hasActiveSearchFilters()) {
      this._emitSearch();
    }
  }

  private _onSelectProviderFilter(providerId: string): void {
    this._selectedProvider = providerId;
    if (this._query.trim() || this._hasActiveSearchFilters()) {
      this._radioSubView = 'search';
      this._playlistSubView = 'search';
      this._emitSearch();
    }
  }

  private _onSearchSubmit(ev: Event): void {
    ev.preventDefault();
    this._radioSubView = 'search';
    this._playlistSubView = 'search';
    this._emitSearch();
  }

  private _onPlaylistSubView(view: 'library' | 'search'): void {
    this._playlistSubView = view;
    if (view === 'library') {
      this._activePlaylistId = null;
      this.dispatchEvent(new CustomEvent('browse-reset', { bubbles: true, composed: true }));
      if (this.playlists.length === 0) {
        this.dispatchEvent(new CustomEvent('load-playlists', { bubbles: true, composed: true }));
      }
      return;
    }
    if (this._query.trim() || this._hasActiveSearchFilters()) {
      this._emitSearch();
    }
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
    const lockedTitle = this.isDynamicQueue ? t.dynamicLockedTitle : undefined;
    const repeatModes: Array<{ mode: DjRepeatMode; label: string; title: string }> = [
      { mode: 'off', label: t.repeatOff, title: t.repeatOffTitle },
      { mode: 'one', label: t.repeatOne, title: t.repeatOneTitle },
      { mode: 'all', label: t.repeatAll, title: t.repeatAllTitle },
    ];
    const controlsBar = this.hasQueueSelected
      ? html`
          <div class="queue-controls-bar">
            <button
              type="button"
              class="queue-ctrl-btn ${this.shuffleEnabled ? 'active' : ''}"
              data-queue-shuffle
              aria-pressed=${String(this.shuffleEnabled)}
              title=${lockedTitle ?? t.shuffleTitle}
              ?disabled=${this.busyQueueAction || this.isDynamicQueue}
              @click=${() =>
                this.dispatchEvent(
                  new CustomEvent('queue-shuffle', {
                    detail: { shuffle_enabled: !this.shuffleEnabled },
                    bubbles: true,
                    composed: true,
                  }),
                )}
            >
              ${this.shuffleEnabled ? t.shuffleOn : t.shuffleOff}
            </button>
            <div class="repeat-group" role="group" aria-label=${t.repeatLabel}>
              <span class="repeat-label">${t.repeatLabel}:</span>
              ${repeatModes.map(
                (entry) => html`
                  <button
                    type="button"
                    class="queue-ctrl-btn ${this.repeatMode === entry.mode ? 'active' : ''}"
                    data-repeat-mode=${entry.mode}
                    aria-pressed=${String(this.repeatMode === entry.mode)}
                    title=${lockedTitle ?? entry.title}
                    ?disabled=${this.busyQueueAction || this.isDynamicQueue}
                    @click=${() =>
                      this.dispatchEvent(
                        new CustomEvent('queue-repeat', {
                          detail: { repeat_mode: entry.mode },
                          bubbles: true,
                          composed: true,
                        }),
                      )}
                  >
                    ${entry.label}
                  </button>
                `,
              )}
            </div>
            ${this.stagedCount > 0
              ? html`
                  <button
                    type="button"
                    class="queue-ctrl-btn active set-reset-btn"
                    data-clear-set
                    title=${t.setResetTitle}
                    ?disabled=${this.busyQueueAction}
                    @click=${() =>
                      this.dispatchEvent(
                        new CustomEvent('queue-clear-set', {
                          bubbles: true,
                          composed: true,
                        }),
                      )}
                  >
                    ${t.setResetChip(this.stagedCount)}
                  </button>
                `
              : nothing}
          </div>
        `
      : nothing;
    const confirmBar = this._confirmClearQueue
      ? html`
          <div class="clear-confirm-bar" role="alertdialog" aria-label=${t.clearQueueTitle}>
            <span>${this.isPlaying ? t.clearConfirmPlaying : t.clearConfirmIdle}</span>
            <div class="clear-confirm-actions">
              <button
                type="button"
                class="row-btn danger"
                ?disabled=${this.busyQueueAction}
                @click=${() => {
                  this._confirmClearQueue = false;
                  this.dispatchEvent(new CustomEvent('queue-clear', { bubbles: true, composed: true }));
                }}
              >
                ${t.clearConfirmYes}
              </button>
              <button
                type="button"
                class="row-btn"
                @click=${() => {
                  this._confirmClearQueue = false;
                }}
              >
                ${t.clearConfirmCancel}
              </button>
            </div>
          </div>
        `
      : nothing;
    if (this.queueItems.length === 0) {
      return html`${controlsBar}${confirmBar}<div class="empty-hint">${t.emptyQueue}</div>`;
    }
    const dragging = this._dragSourceId !== null;
    const effectiveLimit =
      this.queueItems.length <= QUEUE_RENDER_PAGE_SIZE
        ? QUEUE_RENDER_PAGE_SIZE
        : this._visibleQueueLimit;
    const visibleItems = this.queueItems.slice(0, effectiveLimit);
    const remainingCount = this.queueItems.length - visibleItems.length;
    return html`
      ${controlsBar}
      ${confirmBar}
      ${dragging && this._dropTargetIdx !== null
        ? html`<div class="drag-banner">
            ${t.dragBanner(this._dropTargetIdx + 1)}
          </div>`
        : nothing}
      <div class="track-list">
        ${visibleItems.map((item, idx) => {
          const isLoaded = item.queue_item_id === this.loadedDeckBId;
          const isDraggingThis = item.queue_item_id === this._dragSourceId;
          const isDropBefore =
            dragging && this._dropTargetIdx === idx && idx < this._dragSourceIdx;
          const isDropAfter =
            dragging && this._dropTargetIdx === idx && idx > this._dragSourceIdx;
          const img = this._img(item.image_url);
          const showPin = Boolean(this.guestModeEnabled || item.pinned);
          return html`
            <div
              class="track-row queue-row ${showPin ? 'has-pin' : ''} ${isLoaded ? 'loaded-b' : ''} ${isDraggingThis ? 'dragging' : ''} ${isDropBefore ? 'drop-before' : ''} ${isDropAfter ? 'drop-after' : ''}"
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
                  ${img
                    ? html`<img src=${img} alt=${item.title} @error=${() => this._onImageError(img)} />`
                    : '♪'}
                </div>
                <div class="row-info">
                  <div class="row-title" title=${item.title}>${item.title}</div>
                  <div class="row-artist" title=${item.artist}>${item.artist || t.unknownArtist}</div>
                </div>
                <div class="row-meta">
                  ${item.set_position
                    ? html`<span class="pill set-pill" data-set-badge>
                        ${t.setBadge(item.set_position)}
                      </span>`
                    : nothing}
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
                ${showPin
                  ? html`
                      <button
                        class="row-btn pin-btn ${item.pinned ? 'deck-b' : ''}"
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
                  class="row-btn stage-btn"
                  data-stage-next
                  title=${t.stageNextTitle}
                  @click=${() =>
                    this.dispatchEvent(
                      new CustomEvent('queue-stage-next', {
                        detail: { queue_item_id: item.queue_item_id, title: item.title },
                        bubbles: true,
                        composed: true,
                      }),
                    )}
                >
                  ${t.stageNext}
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
      ${remainingCount > 0
        ? html`
            <div class="load-more-bar">
              <button
                type="button"
                class="row-btn"
                data-queue-load-more
                @click=${() => {
                  this._visibleQueueLimit = effectiveLimit + QUEUE_RENDER_PAGE_SIZE;
                }}
              >
                ${t.showMoreQueue(Math.min(QUEUE_RENDER_PAGE_SIZE, remainingCount), remainingCount)}
              </button>
              <button
                type="button"
                class="row-btn deck-b"
                data-queue-show-all
                @click=${() => {
                  this._visibleQueueLimit = this.queueItems.length;
                }}
              >
                ${t.showAllQueue(this.queueItems.length)}
              </button>
            </div>
          `
        : nothing}
    `;
  }

  private _renderSearchTab() {
    const t = getStrings(this.lang).queue;
    const showSearchBar =
      this._searchMode === 'all' ||
      this._searchMode === 'tracks' ||
      this._searchMode === 'radio' ||
      this._searchMode === 'playlists';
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
    const isTopLevelPlaylists =
      this._searchMode === 'playlists' &&
      this._playlistSubView === 'library' &&
      this.browseBreadcrumbs.length === 0;
    const currentCrumb =
      this.browseBreadcrumbs.length > 0
        ? this.browseBreadcrumbs[this.browseBreadcrumbs.length - 1]
        : null;
    const directTrackUris = this.searchResults
      .filter(
        (r) =>
          !r.is_container &&
          r.media_type !== 'playlist' &&
          r.media_type !== 'album' &&
          Boolean(r.uri),
      )
      .map((r) => r.uri);
    const canEnqueueAll = Boolean(
      currentCrumb &&
        ((currentCrumb.isPlayable && currentCrumb.uri) || directTrackUris.length > 0),
    );
    const emitBreadcrumbEnqueue = (option: 'add' | 'next'): void => {
      if (!currentCrumb) return;
      if (currentCrumb.isPlayable && currentCrumb.uri) {
        this._emitEnqueueContainer({ uri: currentCrumb.uri, label: currentCrumb.label, option });
      } else if (directTrackUris.length > 0) {
        this._emitEnqueueContainer({ uris: directTrackUris, label: currentCrumb.label, option });
      }
    };
    const emptyHint =
      this._searchMode === 'radio'
        ? t.emptyRadioHint
        : this._searchMode === 'playlists'
          ? t.emptyPlaylistSearchHint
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
                placeholder=${this._searchMode === 'playlists'
                  ? t.playlistSearchPlaceholder
                  : t.searchPlaceholder}
                .value=${this._query}
                @input=${(ev: Event) => {
                  this._query = (ev.target as HTMLInputElement).value;
                  if (
                    this._searchMode === 'playlists' &&
                    !this._query.trim() &&
                    !this._hasActiveSearchFilters() &&
                    this._playlistSubView === 'search' &&
                    this.browseBreadcrumbs.length === 0
                  ) {
                    this._playlistSubView = 'library';
                  }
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

      ${this._searchMode === 'all' ||
      this._searchMode === 'tracks' ||
      this._searchMode === 'playlists'
        ? html`
            <div class="search-filters">
              ${html`
                <select
                  class="filter-select"
                  aria-label=${t.filterGenreAria}
                  .value=${this._selectedGenreId}
                  @change=${(ev: Event) =>
                    this._onSelectMusicGenre((ev.target as HTMLSelectElement).value)}
                >
                  <option value="">${t.filterGenreAll}</option>
                  ${this.musicGenres.map(
                    (genre) => html`
                      <option value=${String(genre.id)} ?selected=${this._selectedGenreId === String(genre.id)}>
                        ${genre.name}
                      </option>
                    `,
                  )}
                </select>
              `}
              <div class="year-range">
                <input
                  type="number"
                  class="year-input"
                  min="1900"
                  max="2099"
                  step="1"
                  placeholder=${t.yearFromPlaceholder}
                  aria-label=${t.yearFromAria}
                  .value=${this._yearFromInput}
                  @input=${(ev: Event) => {
                    this._yearFromInput = (ev.target as HTMLInputElement).value;
                  }}
                  @keydown=${(ev: KeyboardEvent) => {
                    if (ev.key === 'Enter') {
                      ev.preventDefault();
                      this._onSearchSubmit(ev);
                    }
                  }}
                />
                <span class="year-sep">–</span>
                <input
                  type="number"
                  class="year-input year-to"
                  min="1900"
                  max="2099"
                  step="1"
                  placeholder=${t.yearToPlaceholder}
                  aria-label=${t.yearToAria}
                  .value=${this._yearToInput}
                  @input=${(ev: Event) => {
                    this._yearToInput = (ev.target as HTMLInputElement).value;
                  }}
                  @keydown=${(ev: KeyboardEvent) => {
                    if (ev.key === 'Enter') {
                      ev.preventDefault();
                      this._onSearchSubmit(ev);
                    }
                  }}
                />
              </div>
              ${this._hasActiveSearchFilters()
                ? html`
                    <button
                      type="button"
                      class="filter-reset-btn"
                      title=${t.filterResetTitle}
                      @click=${this._onResetSearchFilters}
                    >${t.filterReset}</button>
                  `
                : nothing}
            </div>
            <div class="decade-strip">
              ${[1970, 1980, 1990, 2000, 2010, 2020].map(
                (decade) => html`
                  <button
                    type="button"
                    class="playlist-chip ${this._activeDecade() === decade ? 'active' : ''}"
                    @click=${() => this._onToggleDecade(decade)}
                  >${t.decadeLabel(decade)}</button>
                `,
              )}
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

      ${this._searchMode === 'playlists'
        ? html`
            <div class="radio-quick-bar">
              <button
                type="button"
                class="playlist-chip ${this._playlistSubView === 'library' &&
                this.browseBreadcrumbs.length === 0
                  ? 'active'
                  : ''}"
                @click=${() => this._onPlaylistSubView('library')}
              >${t.playlistsLibrary}</button>
              ${this._playlistSubView === 'search' ||
              this._query.trim().length > 0 ||
              this._hasActiveSearchFilters()
                ? html`
                    <button
                      type="button"
                      class="playlist-chip ${this._playlistSubView === 'search' ? 'active' : ''}"
                      @click=${() => this._onPlaylistSubView('search')}
                    >${t.playlistsSearchResults}</button>
                  `
                : nothing}
            </div>
          `
        : nothing}

      ${isTopLevelPlaylists
        ? this.playlists.length === 0
          ? html`<div class="empty-hint">
              ${this.loadingSearch ? t.loadingResults : t.emptyPlaylistsHint}
            </div>`
          : html`
              <div class="track-list">
                ${this.playlists.map((pl) => {
                  const img = this._img(pl.image_url);
                  return html`
                    <div class="track-row ${this._activePlaylistId === pl.item_id ? 'loaded-b' : ''}">
                      <div class="row-main">
                        <div class="row-cover">
                          ${img
                            ? html`<img src=${img} alt=${pl.name} @error=${() => this._onImageError(img)} />`
                            : '♫'}
                        </div>
                        <div class="row-info">
                          <div class="row-title" title=${pl.name}>${pl.name}</div>
                        </div>
                        <div class="row-meta">
                          <span class="pill" style="padding:2px 6px;font-size:10px;">
                            ${t.playlistBadge}
                          </span>
                        </div>
                      </div>
                      <div class="row-actions">
                        <button
                          type="button"
                          class="row-btn"
                          title=${t.containerAddQueueTitle}
                          ?disabled=${!pl.uri || this.busyQueueAction}
                          @click=${() =>
                            this._emitEnqueueContainer({
                              uri: pl.uri,
                              label: pl.name,
                              option: 'add',
                            })}
                        >${t.containerAddQueue}</button>
                        <button
                          type="button"
                          class="row-btn"
                          title=${t.containerPlayNextTitle}
                          ?disabled=${!pl.uri || this.busyQueueAction}
                          @click=${() =>
                            this._emitEnqueueContainer({
                              uri: pl.uri,
                              label: pl.name,
                              option: 'next',
                            })}
                        >${t.containerPlayNext}</button>
                        <button
                          type="button"
                          class="row-btn deck-b"
                          @click=${() => this._onPlaylistClick(pl)}
                        >${t.openContainer}</button>
                      </div>
                    </div>
                  `;
                })}
              </div>
            `
        : nothing}

      ${this.browseBreadcrumbs.length > 0
        ? html`
            <div class="breadcrumb-bar">
              <button
                type="button"
                class="row-btn"
                @click=${() => {
                  this._activePlaylistId = null;
                  this.dispatchEvent(new CustomEvent('browse-back', { bubbles: true, composed: true }));
                }}
              >${t.backBtn}</button>
              <span class="breadcrumb-label">
                ${this.browseBreadcrumbs.map((b) => b.label).join(' / ')}
              </span>
              ${canEnqueueAll
                ? html`
                    <div class="breadcrumb-actions">
                      <button
                        type="button"
                        class="row-btn"
                        title=${t.containerAddQueueTitle}
                        ?disabled=${this.busyQueueAction}
                        @click=${() => emitBreadcrumbEnqueue('add')}
                      >${t.addAllInView}</button>
                      <button
                        type="button"
                        class="row-btn deck-b"
                        title=${t.containerPlayNextTitle}
                        ?disabled=${this.busyQueueAction}
                        @click=${() => emitBreadcrumbEnqueue('next')}
                      >${t.playAllNextInView}</button>
                    </div>
                  `
                : nothing}
            </div>
          `
        : nothing}

      ${showFolders
        ? html`
            <div class="track-list" style="margin-bottom: ${this.searchResults.length > 0 ? '8px' : '0'}">
              ${this.browseFolders.map((folder) => {
                const img = this._img(folder.image_url);
                const canEnqueueFolder = Boolean(folder.is_playable && folder.uri);
                const openFolder = (): void => {
                  this.dispatchEvent(
                    new CustomEvent('browse-path', {
                      detail: {
                        path: folder.path,
                        label: folder.name,
                        uri: folder.uri ?? null,
                        isPlayable: folder.is_playable,
                        reset: false,
                      },
                      bubbles: true,
                      composed: true,
                    }),
                  );
                };
                return html`
                  <div class="track-row folder-row" @click=${openFolder}>
                    <div class="row-main">
                      <div class="row-cover">
                        ${img
                          ? html`<img src=${img} alt=${folder.name} @error=${() => this._onImageError(img)} />`
                          : '📂'}
                      </div>
                      <div class="row-info">
                        <div class="row-title" title=${folder.name}>${folder.name}</div>
                      </div>
                      <div class="row-meta">
                        <span class="pill" style="padding:2px 6px;font-size:10px;">
                          ${t.folderBadge}
                        </span>
                      </div>
                    </div>
                    <div class="row-actions">
                      ${canEnqueueFolder
                        ? html`
                            <button
                              type="button"
                              class="row-btn"
                              title=${t.containerAddQueueTitle}
                              ?disabled=${this.busyQueueAction}
                              @click=${(ev: Event) => {
                                ev.stopPropagation();
                                this._emitEnqueueContainer({
                                  uri: folder.uri!,
                                  label: folder.name,
                                  option: 'add',
                                });
                              }}
                            >${t.containerAddQueue}</button>
                            <button
                              type="button"
                              class="row-btn"
                              title=${t.containerPlayNextTitle}
                              ?disabled=${this.busyQueueAction}
                              @click=${(ev: Event) => {
                                ev.stopPropagation();
                                this._emitEnqueueContainer({
                                  uri: folder.uri!,
                                  label: folder.name,
                                  option: 'next',
                                });
                              }}
                            >${t.containerPlayNext}</button>
                          `
                        : nothing}
                      <button
                        type="button"
                        class="row-btn ${canEnqueueFolder ? 'deck-b' : ''}"
                        @click=${(ev: Event) => {
                          ev.stopPropagation();
                          openFolder();
                        }}
                      >${t.openContainer}</button>
                    </div>
                  </div>
                `;
              })}
            </div>
          `
        : nothing}

      ${isTopLevelPlaylists
        ? nothing
        : this.searchResults.length === 0 && !showFolders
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
                            ? html`<img src=${img} alt=${track.title} @error=${() => this._onImageError(img)} />`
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
                            ? html`
                                ${track.year
                                  ? html`<span class="year-badge">${track.year}</span>`
                                  : nothing}
                                <span class="pill" style="padding:2px 6px;font-size:10px;">
                                  ${track.media_type === 'album' ? t.albumBadge : t.playlistBadge}
                                </span>
                              `
                            : track.is_live || track.media_type === 'radio'
                              ? html`<span class="pill on-air" style="padding:2px 6px;font-size:10px;">LIVE</span>`
                              : html`
                                  ${track.year
                                    ? html`<span class="year-badge">${track.year}</span>`
                                    : nothing}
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
                                class="row-btn"
                                title=${t.containerAddQueueTitle}
                                ?disabled=${!track.uri || this.busyQueueAction}
                                @click=${() =>
                                  this._emitEnqueueContainer({
                                    uri: track.uri,
                                    label: track.title,
                                    option: 'add',
                                  })}
                              >${t.containerAddQueue}</button>
                              <button
                                type="button"
                                class="row-btn"
                                title=${t.containerPlayNextTitle}
                                ?disabled=${!track.uri || this.busyQueueAction}
                                @click=${() =>
                                  this._emitEnqueueContainer({
                                    uri: track.uri,
                                    label: track.title,
                                    option: 'next',
                                  })}
                              >${t.containerPlayNext}</button>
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
                                class="row-btn stage-btn"
                                data-search-stage-next
                                title=${t.searchStageNextTitle}
                                @click=${() =>
                                  this.dispatchEvent(
                                    new CustomEvent('search-stage-next', {
                                      detail: track,
                                      bubbles: true,
                                      composed: true,
                                    }),
                                  )}
                              >
                                ${t.searchStageNext}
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
    const canClearQueue =
      this._activeTab === 'queue' &&
      (this.queueItems.length > 0 || (this.hasDeckA && !this.isPlaying));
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
          ${canClearQueue
            ? html`
                <button
                  type="button"
                  class="row-btn danger clear-queue-btn"
                  title=${t.clearQueueTitle}
                  ?disabled=${this.busyQueueAction}
                  @click=${() => {
                    this._confirmClearQueue = true;
                  }}
                >${t.clearQueue}</button>
              `
            : nothing}
        </div>
        <div class="tab-body">
          ${this._activeTab === 'queue' ? this._renderQueueTab() : this._renderSearchTab()}
        </div>
      </section>
      ${this.queueFeedback
        ? html`
            <div class="queue-toast ${this.queueFeedback.kind}" role="status" aria-live="polite">
              ${this.queueFeedback.message}
            </div>
          `
        : nothing}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'ma-dj-queue-browser': MaDjQueueBrowser;
  }
}
