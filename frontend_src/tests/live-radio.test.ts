import { describe, expect, it, vi } from 'vitest';
import type { MaDjDeckA, MaDjQueueItem } from '../src/types';
import '../src/components/deck-live';
import type { MaDjDeckLive } from '../src/components/deck-live';
import '../src/components/deck-cue';
import type { MaDjDeckCue } from '../src/components/deck-cue';
import '../src/components/mixer-center';
import type { MaDjMixerCenter } from '../src/components/mixer-center';
import '../src/components/queue-browser';
import type { MaDjQueueBrowser } from '../src/components/queue-browser';
import '../src/ma-dj-panel';
import type { MaDjPanel } from '../src/ma-dj-panel';
import type { EnqueueContainerDetail, SearchRequestDetail } from '../src/types';

function makeRadioItem(overrides: Partial<MaDjQueueItem> = {}): MaDjQueueItem {
  return {
    queue_item_id: 'r2',
    index: 1,
    uri: 'radiobrowser://radio/r2',
    title: 'FM4 Live',
    artist: 'ORF',
    album: null,
    image_url: null,
    duration: null,
    bpm: null,
    media_type: 'radio',
    is_live: true,
    is_seekable: false,
    can_seek: false,
    can_preview: true,
    can_transition: true,
    provider: 'radiobrowser--1',
    item_id: 'r2',
    available: true,
    ...overrides,
  };
}

describe('live radio deck B UI', () => {
  it('hides cue and scrub controls and displays LIVE status bar for radio streams', async () => {
    const el = document.createElement('ma-dj-deck-cue') as MaDjDeckCue;
    el.lang = 'de';
    el.track = makeRadioItem();
    document.body.appendChild(el);
    await el.updateComplete;

    const root = el.shadowRoot!;
    expect(root.querySelector('.waveform')).toBeNull();
    expect(root.querySelector('.cue-box')).toBeNull();
    const liveBar = root.querySelector('.live-status-bar');
    expect(liveBar?.textContent).toContain('LIVE STREAM – KEIN CUE-POINT');
    const cueBtn = root.querySelector<HTMLButtonElement>('.cue-listen-btn');
    expect(cueBtn?.disabled).toBe(false);
    el.remove();
  });

  it('disables CUE LISTEN and shows warning on single-stream conflict', async () => {
    const el = document.createElement('ma-dj-deck-cue') as MaDjDeckCue;
    el.lang = 'de';
    el.track = makeRadioItem({
      is_live: false,
      media_type: 'track',
      is_seekable: false,
      can_preview: false,
      source_warning: 'Preview gesperrt: Quelle erlaubt nur einen aktiven Stream',
      source_warning_code: 'single_stream_conflict',
    });
    document.body.appendChild(el);
    await el.updateComplete;

    const root = el.shadowRoot!;
    const cueBtn = root.querySelector<HTMLButtonElement>('.cue-listen-btn');
    expect(cueBtn?.disabled).toBe(true);
    expect(root.querySelector('.preview-info')?.textContent).toContain('einen aktiven Stream');
    el.remove();
  });

  it('prefixes backend-signed queue cover URLs on hosted PWA and renders toast as overlay', async () => {
    const el = document.createElement('ma-dj-queue-browser') as MaDjQueueBrowser;
    el.lang = 'de';
    el.proxyBaseUrl = 'https://ha.example.com';
    el.queueItems = [
      makeRadioItem({
        queue_item_id: 'q1',
        title: 'Cover Track',
        is_live: false,
        media_type: 'track',
        image_url: '/api/ma_dj/image?b64=abc&authSig=sig123',
      }),
      makeRadioItem({
        queue_item_id: 'q2',
        title: 'Unsigned Cover',
        is_live: false,
        media_type: 'track',
        image_url: '/api/ma_dj/image?b64=unsigned',
      }),
    ];
    el.queueFeedback = { kind: 'ok', message: 'Eingereiht' };
    document.body.appendChild(el);
    await el.updateComplete;

    const root = el.shadowRoot!;
    const imgs = root.querySelectorAll<HTMLImageElement>('img');
    expect(imgs.length).toBe(1);
    expect(imgs[0].getAttribute('src')).toBe(
      'https://ha.example.com/api/ma_dj/image?b64=abc&authSig=sig123',
    );
    const toast = root.querySelector('.queue-toast');
    const card = root.querySelector('.browser-card');
    expect(toast).not.toBeNull();
    expect(card?.contains(toast)).toBe(false);
    el.remove();
  });

  it('shows --% and disables volume controls when volume_level is null, and clears drag lock', async () => {
    vi.useFakeTimers();
    try {
      const el = document.createElement('ma-dj-mixer-center') as MaDjMixerCenter;
      el.lang = 'de';
      el.config = {
        dj_mode_enabled: true,
        flow_master_limiter: false,
        crossfade_on_skip: true,
        crossfade_duration: 8,
        dj_transition_preset: 'standard',
        dj_adaptive_transitions: false,
        dj_bpm_sync: false,
        dj_intro_skip_mode: 'off',
        dj_intro_skip_max_seconds: 20,
        dj_outro_trim_mode: 'off',
        dj_live_transitions: false,
      };
      el.player = {
        queue_id: 'living',
        player_id: 'living',
        display_name: 'Living',
        available: true,
        active: true,
        state: 'playing',
        flow_mode: true,
        crossfade_available: true,
        crossfade_enabled: true,
        smart_fades_active: false,
        volume_level: null,
        volume_muted: false,
        is_group: false,
      };
      const events: Array<unknown> = [];
      el.addEventListener('volume-change', (ev: Event) => {
        events.push((ev as CustomEvent).detail);
      });
      document.body.appendChild(el);
      await el.updateComplete;

      const root = el.shadowRoot!;
      expect(root.querySelector('.vol-value')?.textContent).toBe('--%');
      const stepBtns = root.querySelectorAll<HTMLButtonElement>('.vol-step-btn');
      expect(stepBtns[0].disabled).toBe(true);
      expect(stepBtns[1].disabled).toBe(true);
      stepBtns[1].click();
      expect(events).toEqual([]);

      // When volume becomes known, abandoned _onVolumeInput drag clears via safety timer.
      el.player = { ...el.player, volume_level: 35 };
      await el.updateComplete;
      const slider = root.querySelector<HTMLInputElement>('.fader-vertical')!;
      slider.value = '77';
      slider.dispatchEvent(new Event('input'));
      await el.updateComplete;
      expect(root.querySelector('.vol-value')?.textContent).toBe('77%');

      vi.advanceTimersByTime(4100);
      await el.updateComplete;
      expect(root.querySelector('.vol-value')?.textContent).toBe('35%');
      el.remove();
    } finally {
      vi.useRealTimers();
    }
  });

  it('resets cue position on automatic Deck B change and honors server transition elapsed', async () => {
    const el = document.createElement('ma-dj-panel') as MaDjPanel;
    let listener: ((snap: unknown) => void) | null = null;
    el.hass = {
      language: 'de',
      connection: {
        subscribeMessage: vi.fn(async (cb: (snap: unknown) => void) => {
          listener = cb;
          return () => {};
        }),
      },
      callWS: vi.fn(async () => ({})),
    } as never;
    document.body.appendChild(el);
    await el.updateComplete;
    expect(listener).not.toBeNull();

    const baseSnap = {
      connected: true,
      reconnecting: false,
      reconnect_attempt: 0,
      last_error: null,
      selected_queue_id: 'living',
      selected_deck_b_id: null,
      players: [],
      config: {
        dj_mode_enabled: true,
        flow_master_limiter: false,
        crossfade_on_skip: true,
        crossfade_duration: 8,
        dj_transition_preset: 'standard',
        dj_adaptive_transitions: false,
        dj_bpm_sync: false,
        dj_intro_skip_mode: 'off',
        dj_intro_skip_max_seconds: 20,
        dj_outro_trim_mode: 'off',
        dj_live_transitions: false,
      },
      deck_a: {
        ...makeRadioItem({ queue_item_id: 'qa', is_live: false, media_type: 'track', duration: 200 }),
        state: 'playing',
        elapsed_time: 10,
        elapsed_time_last_updated: Date.now() / 1000,
        playback_speed: 1,
        seek_offset: 0,
        intro_skipped: false,
        outro_armed: false,
        flow_active: true,
      },
      deck_b_default: makeRadioItem({ queue_item_id: 'qb', is_live: false, media_type: 'track', is_seekable: true, duration: 200 }),
      queue_items: [makeRadioItem({ queue_item_id: 'qb', is_live: false, media_type: 'track', is_seekable: true, duration: 200 })],
      active_transition: null,
    };
    listener!(baseSnap);
    await el.updateComplete;

    // Simulate user setting a cue point on Song B.
    const deckCue = el.shadowRoot!.querySelector('ma-dj-deck-cue')!;
    deckCue.dispatchEvent(new CustomEvent('cue-change', { detail: 42, bubbles: true, composed: true }));
    await el.updateComplete;
    expect((el as unknown as { _cuePosition: number | null })._cuePosition).toBe(42);

    // Automatic track advance moves deck_b_default from qb -> qc without selected_deck_b_id changing.
    listener!({
      ...baseSnap,
      deck_b_default: makeRadioItem({ queue_item_id: 'qc', is_live: false, media_type: 'track', is_seekable: true, duration: 200 }),
      queue_items: [makeRadioItem({ queue_item_id: 'qc', is_live: false, media_type: 'track', is_seekable: true, duration: 200 })],
      active_transition: {
        source_item_id: 'qb',
        target_item_id: 'qc',
        target_title: 'Song C',
        started_at: 1, // deliberately skewed clock
        elapsed: 2.5,
        duration: 8,
      },
    });
    await el.updateComplete;
    expect((el as unknown as { _cuePosition: number | null })._cuePosition).toBeNull();
    const tr = (el as unknown as { _activeTransition: { startedAtMs: number } | null })._activeTransition;
    expect(tr).not.toBeNull();
    const ageMs = Date.now() - tr!.startedAtMs;
    expect(ageMs).toBeGreaterThanOrEqual(2400);
    expect(ageMs).toBeLessThan(4000);
    el.remove();
  });

  it('stops active live audio element cleanly via stopPreview()', async () => {
    const el = document.createElement('ma-dj-deck-cue') as MaDjDeckCue;
    el.lang = 'de';
    el.track = makeRadioItem();
    document.body.appendChild(el);
    await el.updateComplete;

    const audio = el.shadowRoot!.querySelector('audio')!;
    const pauseSpy = vi.spyOn(audio, 'pause').mockImplementation(() => {});
    const loadSpy = vi.spyOn(audio, 'load').mockImplementation(() => {});
    audio.setAttribute('src', '/api/ma_dj/preview?b64=abc&authSig=tok');

    el.stopPreview();
    expect(pauseSpy).toHaveBeenCalled();
    expect(audio.hasAttribute('src')).toBe(false);
    expect(loadSpy).toHaveBeenCalled();
    el.remove();
  });

  it('renders live buffering banner and enable chip in mixer center', async () => {
    const el = document.createElement('ma-dj-mixer-center') as MaDjMixerCenter;
    el.lang = 'de';
    el.config = {
      dj_mode_enabled: true,
      flow_master_limiter: false,
      crossfade_on_skip: true,
      crossfade_duration: 8,
      dj_transition_preset: 'standard',
      dj_adaptive_transitions: false,
      dj_bpm_sync: false,
      dj_intro_skip_mode: 'off',
      dj_intro_skip_max_seconds: 20,
      dj_outro_trim_mode: 'off',
      dj_live_transitions: false,
    };
    el.deckB = makeRadioItem({ can_transition: false });
    el.canTransition = false;
    el.activeTransition = {
      targetQueueItemId: 'r2',
      targetTitle: 'FM4 Live',
      startedAtMs: Date.now(),
      durationSec: 6,
      isLiveTarget: true,
    };
    document.body.appendChild(el);
    await el.updateComplete;

    const text = el.shadowRoot!.textContent ?? '';
    expect(text).toContain('PUFFERE LIVESTREAM');
    expect(text).toContain('Live-Übergänge (Radio): AUS');
    el.remove();
  });
});

function makeDeckA(overrides: Partial<MaDjDeckA> = {}): MaDjDeckA {
  return {
    queue_item_id: 'a1',
    index: 0,
    uri: 'spotify://track/a1',
    title: 'Club Track',
    artist: 'DJ Test',
    album: null,
    image_url: null,
    duration: 210,
    bpm: 128,
    is_seekable: true,
    provider: 'spotify--1',
    item_id: 'a1',
    available: true,
    state: 'playing',
    elapsed_time: 30,
    elapsed_time_last_updated: Date.now() / 1000,
    playback_speed: 1,
    seek_offset: 0,
    intro_skipped: false,
    outro_armed: false,
    flow_active: true,
    ...overrides,
  };
}

describe('deck A prominent play/pause transport button', () => {
  it('renders playing PAUSE and paused PLAY states and dispatches play_pause', async () => {
    const el = document.createElement('ma-dj-deck-live') as MaDjDeckLive;
    el.lang = 'de';
    el.deck = makeDeckA({ state: 'playing' });
    document.body.appendChild(el);
    await el.updateComplete;

    const pauseBtn = el.shadowRoot!.querySelector<HTMLButtonElement>('.transport-btn')!;
    expect(pauseBtn).not.toBeNull();
    expect(pauseBtn.classList.contains('playing')).toBe(true);
    expect(pauseBtn.textContent).toContain('PAUSE');
    expect(pauseBtn.getAttribute('aria-label')).toBe('Wiedergabe pausieren');

    const events: string[] = [];
    el.addEventListener('transport', (ev) => {
      events.push((ev as CustomEvent<string>).detail);
    });
    pauseBtn.click();
    expect(events).toEqual(['play_pause']);

    el.deck = makeDeckA({ state: 'paused' });
    await el.updateComplete;

    const playBtn = el.shadowRoot!.querySelector<HTMLButtonElement>('.transport-btn')!;
    expect(playBtn.classList.contains('paused')).toBe(true);
    expect(playBtn.textContent).toContain('PLAY');
    expect(playBtn.getAttribute('aria-label')).toBe('Wiedergabe starten');
    playBtn.click();
    expect(events).toEqual(['play_pause', 'play_pause']);

    el.remove();
  });
});

describe('mixer hard-cut mode and multi-source queue browser', () => {
  it('shows direct switch sublabel and radio-no-flow hint when Flow is inactive', async () => {
    const el = document.createElement('ma-dj-mixer-center') as MaDjMixerCenter;
    el.lang = 'de';
    el.config = {
      dj_mode_enabled: true,
      flow_master_limiter: false,
      crossfade_on_skip: true,
      crossfade_duration: 8,
      dj_transition_preset: 'standard',
      dj_adaptive_transitions: false,
      dj_bpm_sync: false,
      dj_intro_skip_mode: 'off',
      dj_intro_skip_max_seconds: 20,
      dj_outro_trim_mode: 'off',
      dj_live_transitions: true,
    };
    el.deckA = makeDeckA({ is_live: true, flow_active: false });
    el.deckB = makeRadioItem({
      is_live: false,
      media_type: 'track',
      uri: 'filesystem://track/song.mp3',
      transition_mode: 'hard_cut',
      can_hard_cut: true,
    });
    el.canTransition = true;
    document.body.appendChild(el);
    await el.updateComplete;

    const text = el.shadowRoot!.textContent ?? '';
    expect(text).toContain('Direkter Wechsel (kein Flow)');
    expect(text).toContain('Radio läuft außerhalb des Flow-Modus');
    el.remove();
  });

  it('renders mode pills, provider filters, radio genres, and browse folders in queue-browser', async () => {
    const el = document.createElement('ma-dj-queue-browser') as MaDjQueueBrowser;
    el.lang = 'de';
    el.providers = [
      {
        instance_id: 'spotify--1',
        domain: 'spotify',
        name: 'Spotify',
        supports_search: true,
        supports_browse: true,
        is_radio_provider: false,
        is_streaming: true,
      },
      {
        instance_id: 'radiobrowser--1',
        domain: 'radiobrowser',
        name: 'RadioBrowser',
        supports_search: true,
        supports_browse: true,
        is_radio_provider: true,
        is_streaming: true,
      },
    ];
    el.radioGenres = [{ name: 'House', tag: 'house', path: 'radiobrowser--1://category/tag/house' }];
    document.body.appendChild(el);
    await el.updateComplete;

    // Switch to Search & Sources tab
    const tabs = Array.from(el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.tab-btn'));
    tabs[1].click();
    await el.updateComplete;

    const searchEvents: SearchRequestDetail[] = [];
    el.addEventListener('search-tracks', (ev) => {
      searchEvents.push((ev as CustomEvent<SearchRequestDetail>).detail);
    });

    // Click Spotify provider chip and submit query
    const provBtns = Array.from(el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.provider-chip'));
    const spotifyBtn = provBtns.find((b) => b.textContent?.includes('Spotify'))!;
    spotifyBtn.click();
    await el.updateComplete;

    const input = el.shadowRoot!.querySelector<HTMLInputElement>('input[type="search"]')!;
    input.value = 'club';
    input.dispatchEvent(new Event('input'));
    el.shadowRoot!.querySelector<HTMLButtonElement>('.search-btn')!.click();
    await el.updateComplete;

    expect(searchEvents).toEqual([
      { query: 'club', mediaTypes: ['track', 'radio', 'playlist', 'album'], providers: ['spotify--1'] },
    ]);

    // Switch to Radio mode -> opens quick bar with Genres
    const modeBtns = Array.from(el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.mode-pill'));
    const radioModeBtn = modeBtns.find((b) => b.textContent?.includes('Radio'))!;
    radioModeBtn.click();
    await el.updateComplete;

    const quickBtns = Array.from(el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.playlist-chip'));
    const genresBtn = quickBtns.find((b) => b.textContent?.includes('Genres'))!;
    genresBtn.click();
    await el.updateComplete;

    const browseEvents: Array<{ path: string; label: string; reset?: boolean }> = [];
    el.addEventListener('browse-path', (ev) => {
      browseEvents.push((ev as CustomEvent<{ path: string; label: string; reset?: boolean }>).detail);
    });
    const houseChip = Array.from(el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.genre-strip .playlist-chip')).find(
      (b) => b.textContent?.includes('House'),
    )!;
    houseChip.click();
    expect(browseEvents).toEqual([
      { path: 'radiobrowser--1://category/tag/house', label: 'House', reset: true },
    ]);

    // Switch to Browse mode and render folders
    el.browseFolders = [
      {
        name: 'Genres & Moods',
        path: 'spotify--1://categories',
        provider: 'spotify--1',
        item_id: 'categories',
        is_playable: false,
        image_url: null,
      },
    ];
    el.browseBreadcrumbs = [{ label: 'Spotify', path: 'spotify--1://' }];
    modeBtns.find((b) => b.textContent?.includes('Quellen'))!.click();
    await el.updateComplete;
    expect(el.shadowRoot!.textContent).toContain('Genres & Moods');
    expect(el.shadowRoot!.textContent).toContain('← Zurück');

    el.remove();
  });
});

describe('clear queue and whole folder/playlist/album enqueue controls', () => {
  it('shows inline confirmation before dispatching queue-clear', async () => {
    const el = document.createElement('ma-dj-queue-browser') as MaDjQueueBrowser;
    el.lang = 'de';
    el.hasDeckA = true;
    el.isPlaying = true;
    el.queueItems = [makeRadioItem({ queue_item_id: 'q1', is_live: false, media_type: 'track' })];
    document.body.appendChild(el);
    await el.updateComplete;

    let cleared = 0;
    el.addEventListener('queue-clear', () => {
      cleared += 1;
    });

    const clearBtn = el.shadowRoot!.querySelector<HTMLButtonElement>('.clear-queue-btn')!;
    expect(clearBtn).not.toBeNull();
    clearBtn.click();
    await el.updateComplete;

    const confirmBar = el.shadowRoot!.querySelector('.clear-confirm-bar')!;
    expect(confirmBar.textContent).toContain('Deck A läuft weiter');

    const confirmBtns = Array.from(confirmBar.querySelectorAll<HTMLButtonElement>('button'));
    confirmBtns.find((b) => b.textContent?.includes('Abbrechen'))!.click();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.clear-confirm-bar')).toBeNull();
    expect(cleared).toBe(0);

    clearBtn.click();
    await el.updateComplete;
    const confirmBar2 = el.shadowRoot!.querySelector('.clear-confirm-bar')!;
    Array.from(confirmBar2.querySelectorAll<HTMLButtonElement>('button'))
      .find((b) => b.textContent?.includes('Ja, leeren'))!
      .click();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.clear-confirm-bar')).toBeNull();
    expect(cleared).toBe(1);

    // When playing with an empty upcoming queue, hide clear button; show it again when paused/idle.
    el.queueItems = [];
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.clear-queue-btn')).toBeNull();
    el.isPlaying = false;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.clear-queue-btn')).not.toBeNull();

    el.remove();
  });

  it('enqueues playable folders without browsing into them and hides enqueue on non-playable folders', async () => {
    const el = document.createElement('ma-dj-queue-browser') as MaDjQueueBrowser;
    el.lang = 'de';
    el.browseFolders = [
      {
        name: 'Party 90s',
        path: 'filesystem_local--1://Party/90s',
        uri: 'filesystem_local--1://folder/Party/90s',
        provider: 'filesystem_local--1',
        item_id: 'Party/90s',
        is_playable: true,
        image_url: null,
      },
      {
        name: 'Genres & Moods',
        path: 'spotify--1://categories',
        uri: 'spotify--1://folder/categories',
        provider: 'spotify--1',
        item_id: 'categories',
        is_playable: false,
        image_url: null,
      },
    ];
    document.body.appendChild(el);
    await el.updateComplete;

    Array.from(el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.tab-btn'))[1].click();
    await el.updateComplete;
    Array.from(el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.mode-pill'))
      .find((b) => b.textContent?.includes('Quellen'))!
      .click();
    await el.updateComplete;

    const enqueueEvents: EnqueueContainerDetail[] = [];
    const browseEvents: unknown[] = [];
    el.addEventListener('enqueue-container', (ev) => {
      enqueueEvents.push((ev as CustomEvent<EnqueueContainerDetail>).detail);
    });
    el.addEventListener('browse-path', (ev) => {
      browseEvents.push((ev as CustomEvent).detail);
    });
    browseEvents.length = 0;

    const folderRows = Array.from(el.shadowRoot!.querySelectorAll<HTMLElement>('.folder-row'));
    expect(folderRows).toHaveLength(2);
    const playableButtons = Array.from(folderRows[0].querySelectorAll<HTMLButtonElement>('button'));
    expect(playableButtons.map((b) => b.textContent?.trim())).toEqual([
      '+ Warteschlange',
      '↑ Als Nächstes',
      'Öffnen →',
    ]);
    const nonPlayableButtons = Array.from(folderRows[1].querySelectorAll<HTMLButtonElement>('button'));
    expect(nonPlayableButtons.map((b) => b.textContent?.trim())).toEqual(['Öffnen →']);

    playableButtons[0].click();
    expect(enqueueEvents).toEqual([
      {
        uri: 'filesystem_local--1://folder/Party/90s',
        label: 'Party 90s',
        option: 'add',
      },
    ]);
    expect(browseEvents).toEqual([]);

    el.remove();
  });

  it('renders enqueue actions on library playlists, search containers, and breadcrumb bars', async () => {
    const el = document.createElement('ma-dj-queue-browser') as MaDjQueueBrowser;
    el.lang = 'de';
    el.playlists = [
      {
        uri: 'library://playlist/p1',
        name: 'Party Mix',
        provider: 'library',
        item_id: 'p1',
        image_url: null,
      },
    ];
    document.body.appendChild(el);
    await el.updateComplete;

    const enqueueEvents: EnqueueContainerDetail[] = [];
    const selectPlaylistEvents: unknown[] = [];
    el.addEventListener('enqueue-container', (ev) => {
      enqueueEvents.push((ev as CustomEvent<EnqueueContainerDetail>).detail);
    });
    el.addEventListener('select-playlist', (ev) => {
      selectPlaylistEvents.push((ev as CustomEvent).detail);
    });

    Array.from(el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.tab-btn'))[1].click();
    await el.updateComplete;
    Array.from(el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.mode-pill'))
      .find((b) => b.textContent?.includes('Playlists'))!
      .click();
    await el.updateComplete;

    const plButtons = Array.from(el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.track-row button'));
    expect(plButtons.map((b) => b.textContent?.trim())).toEqual([
      '+ Warteschlange',
      '↑ Als Nächstes',
      'Öffnen →',
    ]);
    plButtons[1].click();
    plButtons[2].click();
    expect(enqueueEvents).toEqual([
      { uri: 'library://playlist/p1', label: 'Party Mix', option: 'next' },
    ]);
    expect(selectPlaylistEvents).toHaveLength(1);

    // Search container (album) + non-playable breadcrumb with track URIs
    Array.from(el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.mode-pill'))
      .find((b) => b.textContent?.includes('Alle'))!
      .click();
    el.browseBreadcrumbs = [{ label: 'House Mix', path: 'radiobrowser--1://category/tag/house', isPlayable: false }];
    el.searchResults = [
      {
        uri: 'spotify--1://album/al1',
        title: 'Peak Time EP',
        artist: 'DJ Album',
        album: null,
        duration: null,
        image_url: null,
        bpm: null,
        provider: 'spotify--1',
        item_id: 'al1',
        media_type: 'album',
        is_seekable: false,
        is_container: true,
      },
      {
        uri: 'spotify--1://track/t1',
        title: 'Track 1',
        artist: 'DJ 1',
        album: null,
        duration: 180,
        image_url: null,
        bpm: null,
        provider: 'spotify--1',
        item_id: 't1',
        media_type: 'track',
        is_seekable: true,
      },
    ];
    await el.updateComplete;

    const containerBtns = Array.from(
      el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.track-list .track-row:first-child button'),
    );
    expect(containerBtns.map((b) => b.textContent?.trim())).toEqual([
      '+ Warteschlange',
      '↑ Als Nächstes',
      'Öffnen →',
    ]);
    containerBtns[0].click();

    const crumbAddAll = Array.from(
      el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.breadcrumb-actions button'),
    );
    crumbAddAll[0].click();

    // Now test playable breadcrumb -> uses container uri instead of uris list
    el.browseBreadcrumbs = [
      {
        label: 'Party 90s',
        path: 'filesystem_local--1://Party/90s',
        uri: 'filesystem_local--1://folder/Party/90s',
        isPlayable: true,
      },
    ];
    await el.updateComplete;
    Array.from(el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.breadcrumb-actions button'))[1].click();

    expect(enqueueEvents).toEqual([
      { uri: 'library://playlist/p1', label: 'Party Mix', option: 'next' },
      { uri: 'spotify--1://album/al1', label: 'Peak Time EP', option: 'add' },
      { uris: ['spotify--1://track/t1'], label: 'House Mix', option: 'add' },
      { uri: 'filesystem_local--1://folder/Party/90s', label: 'Party 90s', option: 'next' },
    ]);

    el.remove();
  });

  it('renders shuffle and repeat controls and dispatches queue-shuffle and queue-repeat', async () => {
    const el = document.createElement('ma-dj-queue-browser') as MaDjQueueBrowser;
    el.lang = 'de';
    el.hasQueueSelected = true;
    el.shuffleEnabled = false;
    el.repeatMode = 'off';
    document.body.appendChild(el);
    await el.updateComplete;

    const shuffleEvents: boolean[] = [];
    const repeatEvents: string[] = [];
    el.addEventListener('queue-shuffle', (ev) => {
      shuffleEvents.push((ev as CustomEvent<{ shuffle_enabled: boolean }>).detail.shuffle_enabled);
    });
    el.addEventListener('queue-repeat', (ev) => {
      repeatEvents.push((ev as CustomEvent<{ repeat_mode: string }>).detail.repeat_mode);
    });

    const shuffleBtn = el.shadowRoot!.querySelector<HTMLButtonElement>('[data-queue-shuffle]')!;
    expect(shuffleBtn.textContent).toContain('Shuffle: AUS');
    shuffleBtn.click();

    el.shuffleEnabled = true;
    el.repeatMode = 'one';
    await el.updateComplete;
    expect(shuffleBtn.classList.contains('active')).toBe(true);
    expect(shuffleBtn.textContent).toContain('Shuffle: AN');
    shuffleBtn.click();

    const repeatOneBtn = el.shadowRoot!.querySelector<HTMLButtonElement>('[data-repeat-mode="one"]')!;
    const repeatAllBtn = el.shadowRoot!.querySelector<HTMLButtonElement>('[data-repeat-mode="all"]')!;
    const repeatOffBtn = el.shadowRoot!.querySelector<HTMLButtonElement>('[data-repeat-mode="off"]')!;
    expect(repeatOneBtn.classList.contains('active')).toBe(true);
    repeatAllBtn.click();
    repeatOneBtn.click();
    repeatOffBtn.click();

    expect(shuffleEvents).toEqual([true, false]);
    expect(repeatEvents).toEqual(['all', 'one', 'off']);

    el.isDynamicQueue = true;
    await el.updateComplete;
    expect(shuffleBtn.disabled).toBe(true);
    expect(repeatAllBtn.disabled).toBe(true);

    el.remove();
  });

  it('progressively renders large queues over 200 items and expands all on demand', async () => {
    const el = document.createElement('ma-dj-queue-browser') as MaDjQueueBrowser;
    el.lang = 'de';
    el.hasQueueSelected = true;
    el.queueItems = Array.from({ length: 260 }, (_, idx) =>
      makeRadioItem({
        queue_item_id: `q_${idx}`,
        index: idx + 1,
        title: `Track ${idx + 1}`,
        is_live: false,
        media_type: 'track',
        duration: 180,
      }),
    );
    document.body.appendChild(el);
    await el.updateComplete;

    expect(el.shadowRoot!.querySelector('.tab-count')?.textContent?.trim()).toBe('260');
    expect(el.shadowRoot!.querySelectorAll('.track-row.queue-row')).toHaveLength(200);
    expect(el.shadowRoot!.querySelector('[data-queue-load-more]')).not.toBeNull();

    const showAllBtn = el.shadowRoot!.querySelector<HTMLButtonElement>('[data-queue-show-all]')!;
    showAllBtn.click();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('.track-row.queue-row')).toHaveLength(260);
    expect(el.shadowRoot!.querySelector('[data-queue-load-more]')).toBeNull();

    el.remove();
  });

  it('adds has-pin grid class in guest mode and replaces broken cover images with fallback', async () => {
    const el = document.createElement('ma-dj-queue-browser') as MaDjQueueBrowser;
    el.lang = 'de';
    el.guestModeEnabled = true;
    el.queueItems = [
      makeRadioItem({
        queue_item_id: 'q1',
        title: 'Kinder brauchen Träume',
        image_url: 'https://example.com/missing-cover.jpg',
        is_live: false,
        media_type: 'track',
        duration: 200,
      }),
    ];
    document.body.appendChild(el);
    await el.updateComplete;

    const row = el.shadowRoot!.querySelector('.track-row.queue-row')!;
    expect(row.classList.contains('has-pin')).toBe(true);
    expect(row.querySelector('.row-btn.pin-btn')).not.toBeNull();

    const img = row.querySelector<HTMLImageElement>('.row-cover img')!;
    expect(img).not.toBeNull();
    img.dispatchEvent(new Event('error'));
    await el.updateComplete;

    expect(row.querySelector('.row-cover img')).toBeNull();
    expect(row.querySelector('.row-cover')?.textContent?.trim()).toBe('♪');

    el.remove();
  });
});

describe('Sticky Mini-Transition-Bar in ma-dj-panel', () => {
  it('shows sticky bar only when main transition button is scrolled out and triggers transition', async () => {
    const callWS = vi.fn().mockResolvedValue({ status: 'accepted', ok: true });
    const panel = document.createElement('ma-dj-panel') as MaDjPanel;
    const deckA = makeDeckA({ queue_item_id: 'a1', duration: 200, elapsed_time: 120 });
    const deckB = makeRadioItem({
      queue_item_id: 'b2',
      title: 'Kinder brauchen Träume',
      is_live: false,
      media_type: 'track',
      is_seekable: true,
      can_seek: true,
      can_transition: true,
      can_hard_cut: true,
      transition_mode: 'flow',
    });

    panel.hass = {
      language: 'de',
      callWS,
      connection: {
        subscribeMessage: async (cb) => {
          cb({
            connected: true,
            reconnecting: false,
            reconnect_attempt: 0,
            last_error: null,
            selected_queue_id: 'living',
            players: [
              {
                queue_id: 'living',
                player_id: 'living',
                display_name: 'Living Room',
                available: true,
                active: true,
                state: 'playing',
                flow_mode: true,
                crossfade_available: true,
                crossfade_enabled: true,
                smart_fades_active: true,
                volume_level: 50,
                volume_muted: false,
                is_group: false,
              },
            ],
            config: {
              dj_mode_enabled: true,
              flow_master_limiter: false,
              crossfade_on_skip: true,
              crossfade_duration: 8,
              dj_transition_preset: 'standard',
              dj_adaptive_transitions: false,
              dj_bpm_sync: false,
              dj_intro_skip_mode: 'off',
              dj_intro_skip_max_seconds: 20,
              dj_outro_trim_mode: 'off',
              dj_live_transitions: false,
            },
            deck_a: deckA,
            deck_b_default: deckB,
            queue_items: [deckB],
          } as unknown as Parameters<typeof cb>[0]);
          return () => {};
        },
      },
    };
    document.body.appendChild(panel);
    await panel.updateComplete;
    await new Promise((r) => setTimeout(r, 0));
    await panel.updateComplete;

    // Default: main button visible -> no sticky bar
    expect(panel.shadowRoot!.querySelector('.sticky-transition-bar')).toBeNull();

    // Scrolled past main button -> sticky bar appears
    (panel as unknown as { _mixerTransitionVisible: boolean })._mixerTransitionVisible = false;
    await panel.updateComplete;

    const stickyBar = panel.shadowRoot!.querySelector('.sticky-transition-bar')!;
    expect(stickyBar).not.toBeNull();
    expect(stickyBar.textContent).toContain('Kinder brauchen Träume');
    expect(stickyBar.textContent).toContain('-01:');

    const mixBtn = stickyBar.querySelector<HTMLButtonElement>('[data-sticky-transition]')!;
    expect(mixBtn.disabled).toBe(false);
    mixBtn.click();
    await new Promise((r) => setTimeout(r, 0));
    await panel.updateComplete;

    expect(callWS).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'ma_dj/trigger_transition',
        queue_id: 'living',
        source_item_id: 'a1',
        queue_item_id: 'b2',
      }),
    );

    const nowMs = 1_700_000_000_000;
    (panel as unknown as { _nowMs: number; _activeTransition: unknown })._nowMs = nowMs;
    (panel as unknown as { _nowMs: number; _activeTransition: unknown })._activeTransition = {
      startedAtMs: nowMs - 3207,
      durationSec: 8,
      targetTitle: 'Nackidei',
      isLiveTarget: false,
    };
    await panel.updateComplete;
    const label = mixBtn.textContent?.trim() ?? '';
    expect(label).toBe('🌊 5s');
    expect(label).not.toContain('.');

    panel.remove();
  });
});

describe('unified Deck B and progressive set builder UI', () => {
  it('renders SET badges, set reset chip, and emits load_deck_b / stage_next / clear_set', async () => {
    const { MaDjQueueBrowser } = await import('../src/components/queue-browser');
    const browser = new MaDjQueueBrowser();
    browser.lang = 'de';
    browser.hasQueueSelected = true;
    browser.stagedCount = 2;
    browser.loadedDeckBId = 'b1';
    browser.queueItems = [
      {
        queue_item_id: 'b1',
        index: 1,
        uri: 'spotify://track/b1',
        title: 'Deck B Track',
        artist: 'Artist 1',
        album: null,
        image_url: null,
        duration: 180,
        bpm: 124,
        is_seekable: true,
        provider: 'spotify',
        item_id: 'b1',
        available: true,
        set_position: null,
      },
      {
        queue_item_id: 's1',
        index: 2,
        uri: 'spotify://track/s1',
        title: 'First Staged',
        artist: 'Artist 2',
        album: null,
        image_url: null,
        duration: 200,
        bpm: 126,
        is_seekable: true,
        provider: 'spotify',
        item_id: 's1',
        available: true,
        set_position: 1,
      },
    ];
    document.body.appendChild(browser);
    await browser.updateComplete;

    const badges = browser.shadowRoot!.querySelectorAll('[data-set-badge]');
    expect(badges.length).toBe(1);
    expect(badges[0].textContent?.trim()).toBe('SET #1');

    const resetBtn = browser.shadowRoot!.querySelector<HTMLButtonElement>('[data-clear-set]')!;
    expect(resetBtn).not.toBeNull();
    expect(resetBtn.textContent?.trim()).toBe('Set: 2 · ✕');

    const events: Array<{ name: string; detail: unknown }> = [];
    for (const name of ['load-deck-b', 'queue-stage-next', 'queue-clear-set', 'search-stage-next']) {
      browser.addEventListener(name, (ev) =>
        events.push({ name, detail: (ev as CustomEvent).detail }),
      );
    }

    browser.shadowRoot!.querySelector<HTMLButtonElement>('[data-stage-next]')!.click();
    resetBtn.click();
    browser.shadowRoot!.querySelector<HTMLButtonElement>('.row-btn.deck-b')!.click();

    // Switch to Search tab with a single track result
    (browser as unknown as { _activeTab: string })._activeTab = 'search';
    browser.searchResults = [
      {
        uri: 'spotify://track/x1',
        title: 'Search Track',
        artist: 'Artist X',
        album: null,
        duration: 210,
        image_url: null,
        bpm: 128,
        provider: 'spotify',
        item_id: 'x1',
        media_type: 'track',
        is_seekable: true,
      },
    ];
    await browser.updateComplete;
    browser.shadowRoot!.querySelector<HTMLButtonElement>('[data-search-stage-next]')!.click();

    expect(events.map((e) => e.name)).toEqual([
      'queue-stage-next',
      'queue-clear-set',
      'load-deck-b',
      'search-stage-next',
    ]);
    browser.remove();
  });

  it('dispatches load_deck_b, stage_next, and clear_set actions from ma-dj-panel', async () => {
    const { MaDjPanel } = await import('../src/ma-dj-panel');
    const calls: Array<Record<string, unknown>> = [];
    const callWS = vi.fn(async (msg: Record<string, unknown>) => {
      calls.push(msg);
      if (msg.action === 'stage_next') {
        return { ok: true, queue_item_id: 'q2', set_position: 1 };
      }
      return { ok: true, queue_item_id: 'q2' };
    });
    const state = {
      connected: true,
      reconnecting: false,
      reconnect_attempt: 0,
      last_error: null,
      selected_queue_id: 'living',
      selected_deck_b_id: null,
      staged_count: 1,
      players: [
        {
          queue_id: 'living',
          player_id: 'living',
          display_name: 'Living',
          available: true,
          active: true,
          state: 'playing',
          flow_mode: true,
          crossfade_available: true,
          crossfade_enabled: true,
          smart_fades_active: false,
          volume_level: 50,
          volume_muted: false,
          is_group: false,
        },
      ],
      providers: [],
      config: {
        dj_mode_enabled: true,
        flow_master_limiter: false,
        crossfade_on_skip: true,
        crossfade_duration: 8,
        dj_transition_preset: 'standard' as const,
        dj_adaptive_transitions: false,
        dj_bpm_sync: false,
        dj_intro_skip_mode: 'off' as const,
        dj_intro_skip_max_seconds: 20,
        dj_outro_trim_mode: 'off' as const,
        dj_live_transitions: false,
      },
      deck_a: null,
      deck_b_default: null,
      queue_items: [],
    };
    const panel = new MaDjPanel();
    panel.hass = {
      language: 'de',
      callWS: callWS as unknown as <T = unknown>(msg: Record<string, unknown>) => Promise<T>,
      connection: {
        subscribeMessage: async (cb: (msg: never) => void) => {
          cb(state as never);
          return () => {};
        },
      },
    };
    document.body.appendChild(panel);
    await panel.updateComplete;
    await new Promise((r) => setTimeout(r, 0));
    await panel.updateComplete;

    const browser = panel.shadowRoot!.querySelector('ma-dj-queue-browser')!;
    browser.dispatchEvent(
      new CustomEvent('load-deck-b', {
        detail: { queue_item_id: 'q2', title: 'Track Q2' },
        bubbles: true,
        composed: true,
      }),
    );
    browser.dispatchEvent(
      new CustomEvent('queue-stage-next', {
        detail: { queue_item_id: 'q3', title: 'Track Q3' },
        bubbles: true,
        composed: true,
      }),
    );
    browser.dispatchEvent(
      new CustomEvent('queue-clear-set', { bubbles: true, composed: true }),
    );
    browser.dispatchEvent(
      new CustomEvent('search-stage-next', {
        detail: { uri: 'spotify://track/s9', title: 'Track S9' },
        bubbles: true,
        composed: true,
      }),
    );
    await new Promise((r) => setTimeout(r, 0));
    await panel.updateComplete;

    expect(calls).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: 'ma_dj/queue_action',
          action: 'load_deck_b',
          queue_id: 'living',
          queue_item_id: 'q2',
        }),
        expect.objectContaining({
          type: 'ma_dj/queue_action',
          action: 'stage_next',
          queue_id: 'living',
          queue_item_id: 'q3',
        }),
        expect.objectContaining({
          type: 'ma_dj/queue_action',
          action: 'clear_set',
          queue_id: 'living',
        }),
        expect.objectContaining({
          type: 'ma_dj/queue_action',
          action: 'stage_next',
          queue_id: 'living',
          uri: 'spotify://track/s9',
        }),
      ]),
    );
    panel.remove();
  });
});

describe('playlist search in DJ Desk (ytmusic_free and all providers)', () => {
  it('shows playlist search bar, filters out radio providers, searches playlists, enqueues, and returns to library', async () => {
    const el = document.createElement('ma-dj-queue-browser') as MaDjQueueBrowser;
    el.lang = 'de';
    el.providers = [
      {
        instance_id: 'ytmusic_free--1',
        domain: 'ytmusic_free',
        name: 'YouTube Music (Free)',
        supports_search: true,
        supports_browse: true,
        is_radio_provider: false,
        is_streaming: true,
      },
      {
        instance_id: 'radiobrowser--1',
        domain: 'radiobrowser',
        name: 'RadioBrowser',
        supports_search: true,
        supports_browse: true,
        is_radio_provider: true,
        is_streaming: true,
      },
    ];
    el.playlists = [
      {
        uri: 'library://playlist/lib1',
        name: 'Library Favorites',
        provider: 'library',
        item_id: 'lib1',
        image_url: null,
      },
    ];
    document.body.appendChild(el);
    await el.updateComplete;

    // Open Search & Sources -> Playlists mode
    Array.from(el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.tab-btn'))[1].click();
    await el.updateComplete;
    Array.from(el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.mode-pill'))
      .find((b) => b.textContent?.includes('Playlists'))!
      .click();
    await el.updateComplete;

    const searchInput = el.shadowRoot!.querySelector<HTMLInputElement>('input[type="search"]')!;
    expect(searchInput).not.toBeNull();
    expect(searchInput.placeholder).toContain('Playlist suchen');

    const provLabels = Array.from(
      el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.provider-chip'),
    ).map((b) => b.textContent?.trim());
    expect(provLabels).toContain('YouTube Music (Free)');
    expect(provLabels).not.toContain('RadioBrowser');

    const quickLabels = Array.from(
      el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.radio-quick-bar .playlist-chip'),
    ).map((b) => b.textContent?.trim());
    expect(quickLabels).toContain('⭐ Meine Playlists');
    expect(el.shadowRoot!.textContent).toContain('Library Favorites');

    const searchEvents: SearchRequestDetail[] = [];
    const enqueueEvents: EnqueueContainerDetail[] = [];
    el.addEventListener('search-tracks', (ev) => {
      searchEvents.push((ev as CustomEvent<SearchRequestDetail>).detail);
    });
    el.addEventListener('enqueue-container', (ev) => {
      enqueueEvents.push((ev as CustomEvent<EnqueueContainerDetail>).detail);
    });

    // Filter to YouTube Music (Free) and submit playlist search
    Array.from(el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.provider-chip'))
      .find((b) => b.textContent?.includes('YouTube Music (Free)'))!
      .click();
    await el.updateComplete;

    searchInput.value = '90s party';
    searchInput.dispatchEvent(new Event('input'));
    el.shadowRoot!.querySelector<HTMLButtonElement>('.search-btn')!.click();
    await el.updateComplete;

    expect(searchEvents).toEqual([
      { query: '90s party', mediaTypes: ['playlist'], providers: ['ytmusic_free--1'] },
    ]);

    el.searchResults = [
      {
        uri: 'ytmusic_free--1://playlist/VLPL123',
        title: '90s Party - Top Hits',
        artist: 'YouTube Music',
        album: null,
        duration: null,
        image_url: null,
        bpm: null,
        provider: 'ytmusic_free--1',
        provider_name: 'YouTube Music (Free)',
        item_id: 'VLPL123',
        media_type: 'playlist',
        is_seekable: false,
        is_container: true,
      },
    ];
    await el.updateComplete;

    const resultRow = el.shadowRoot!.querySelector('.track-list .track-row')!;
    expect(resultRow.textContent).toContain('90s Party - Top Hits');
    expect(resultRow.textContent).toContain('YouTube Music (Free)');
    const resultButtons = Array.from(resultRow.querySelectorAll<HTMLButtonElement>('button'));
    expect(resultButtons.map((b) => b.textContent?.trim())).toEqual([
      '+ Warteschlange',
      '↑ Als Nächstes',
      'Öffnen →',
    ]);
    resultButtons[0].click();
    expect(enqueueEvents).toEqual([
      {
        uri: 'ytmusic_free--1://playlist/VLPL123',
        label: '90s Party - Top Hits',
        option: 'add',
      },
    ]);

    // Clicking "⭐ Meine Playlists" returns to library playlists view
    Array.from(
      el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.radio-quick-bar .playlist-chip'),
    )
      .find((b) => b.textContent?.includes('Meine Playlists'))!
      .click();
    await el.updateComplete;
    expect(el.shadowRoot!.textContent).toContain('Library Favorites');

    el.remove();
  });

  it('restores searched playlists when navigating back from an opened playlist in ma-dj-panel', async () => {
    const playlistItem = {
      uri: 'ytmusic_free--1://playlist/VLPL123',
      title: '90s Party - Top Hits',
      artist: 'YouTube Music',
      album: null,
      duration: null,
      image_url: null,
      bpm: null,
      provider: 'ytmusic_free--1',
      provider_name: 'YouTube Music (Free)',
      item_id: 'VLPL123',
      media_type: 'playlist',
      is_seekable: false,
      is_container: true,
    };
    const trackItem = {
      uri: 'ytmusic_free--1://track/t1',
      title: 'Rhythm Is A Dancer',
      artist: 'Snap!',
      album: null,
      duration: 220,
      image_url: null,
      bpm: null,
      provider: 'ytmusic_free--1',
      item_id: 't1',
      media_type: 'track',
      is_seekable: true,
    };
    const callWS = vi.fn(async (msg: Record<string, unknown>) => {
      if (msg.action === 'search') {
        return { tracks: [playlistItem] };
      }
      if (msg.action === 'playlist_tracks') {
        return { tracks: [trackItem] };
      }
      return {};
    });

    const panel = document.createElement('ma-dj-panel') as MaDjPanel;
    panel.hass = {
      language: 'de',
      callWS: callWS as unknown as <T = unknown>(msg: Record<string, unknown>) => Promise<T>,
      connection: {
        subscribeMessage: async (cb: (msg: never) => void) => {
          cb({
            connected: true,
            reconnecting: false,
            reconnect_attempt: 0,
            last_error: null,
            selected_queue_id: 'living',
            players: [],
            providers: [],
            config: {
              dj_mode_enabled: true,
              flow_master_limiter: false,
              crossfade_on_skip: true,
              crossfade_duration: 8,
              dj_transition_preset: 'standard',
              dj_adaptive_transitions: false,
              dj_bpm_sync: false,
              dj_intro_skip_mode: 'off',
              dj_intro_skip_max_seconds: 20,
              dj_outro_trim_mode: 'off',
              dj_live_transitions: false,
            },
            deck_a: null,
            deck_b_default: null,
            queue_items: [],
          } as never);
          return () => {};
        },
      },
    };
    document.body.appendChild(panel);
    await panel.updateComplete;
    await new Promise((r) => setTimeout(r, 0));

    const browser = panel.shadowRoot!.querySelector('ma-dj-queue-browser') as MaDjQueueBrowser;
    browser.dispatchEvent(
      new CustomEvent<SearchRequestDetail>('search-tracks', {
        detail: { query: '90s party', mediaTypes: ['playlist'], providers: ['ytmusic_free--1'] },
        bubbles: true,
        composed: true,
      }),
    );
    await new Promise((r) => setTimeout(r, 0));
    await panel.updateComplete;
    expect(browser.searchResults).toEqual([playlistItem]);

    browser.dispatchEvent(
      new CustomEvent('select-playlist', {
        detail: playlistItem,
        bubbles: true,
        composed: true,
      }),
    );
    await new Promise((r) => setTimeout(r, 0));
    await panel.updateComplete;
    expect(browser.searchResults).toEqual([trackItem]);
    expect(browser.browseBreadcrumbs).toHaveLength(1);

    browser.dispatchEvent(new CustomEvent('browse-back', { bubbles: true, composed: true }));
    await new Promise((r) => setTimeout(r, 0));
    await panel.updateComplete;
    expect(browser.browseBreadcrumbs).toHaveLength(0);
    expect(browser.searchResults).toEqual([playlistItem]);

    panel.remove();
  });

  it('filters by music genre, year range, decade chip, and renders year badge', async () => {
    const el = document.createElement('ma-dj-queue-browser') as MaDjQueueBrowser;
    el.lang = 'de';
    el.musicGenres = [
      { id: 7, name: 'House', aliases: ['Deep House'] },
      { id: 12, name: 'Techno' },
    ];
    el.searchResults = [
      {
        uri: 'library://track/t94',
        title: 'Classic Groove',
        artist: 'DJ A',
        album: 'Club 94',
        duration: 240,
        image_url: null,
        bpm: 124,
        provider: 'library',
        provider_name: 'Library',
        item_id: 't94',
        media_type: 'track',
        year: 1994,
        genres: ['House'],
        is_seekable: true,
      },
    ];
    document.body.appendChild(el);
    await el.updateComplete;

    const loadedGenres = vi.fn();
    const searchEvents: SearchRequestDetail[] = [];
    el.addEventListener('load-music-genres', loadedGenres);
    el.addEventListener('search-tracks', (ev: Event) => {
      searchEvents.push((ev as CustomEvent<SearchRequestDetail>).detail);
    });

    // Switch to search tab
    el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.tab-btn')[1].click();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.year-badge')?.textContent?.trim()).toBe('1994');

    // Selecting a genre dispatches search immediately even with empty query
    const select = el.shadowRoot!.querySelector<HTMLSelectElement>('.filter-select')!;
    select.value = '7';
    select.dispatchEvent(new Event('change'));
    await el.updateComplete;
    expect(searchEvents[searchEvents.length - 1]).toEqual({
      query: '',
      mediaTypes: ['track', 'radio', 'playlist', 'album'],
      providers: [],
      genreId: 7,
      genre: 'House',
    });

    // Clicking the 90er decade chip combines decade bounds with the active genre
    const chip90 = Array.from(
      el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.decade-strip .playlist-chip'),
    ).find((b) => b.textContent?.trim() === '90er')!;
    chip90.click();
    await el.updateComplete;
    expect(searchEvents[searchEvents.length - 1]).toEqual({
      query: '',
      mediaTypes: ['track', 'radio', 'playlist', 'album'],
      providers: [],
      genreId: 7,
      genre: 'House',
      yearFrom: 1990,
      yearTo: 1999,
    });

    // Reset button clears genre and year filters
    const resetBtn = el.shadowRoot!.querySelector<HTMLButtonElement>('.filter-reset-btn')!;
    resetBtn.click();
    await el.updateComplete;
    expect(select.value).toBe('');
    expect(el.shadowRoot!.querySelector('.filter-reset-btn')).toBeNull();

    // Entering only a single start year submits exact yearFrom == yearTo
    const yearFromInput = el.shadowRoot!.querySelector<HTMLInputElement>('.year-input')!;
    yearFromInput.value = '2003';
    yearFromInput.dispatchEvent(new Event('input'));
    yearFromInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await el.updateComplete;
    expect(searchEvents[searchEvents.length - 1]).toEqual({
      query: '',
      mediaTypes: ['track', 'radio', 'playlist', 'album'],
      providers: [],
      yearFrom: 2003,
      yearTo: 2003,
    });

    // Opening search with empty musicGenres requests them
    el.musicGenres = [];
    el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.tab-btn')[0].click();
    await el.updateComplete;
    el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.tab-btn')[1].click();
    await el.updateComplete;
    expect(loadedGenres).toHaveBeenCalledTimes(1);

    el.remove();
  });
});
