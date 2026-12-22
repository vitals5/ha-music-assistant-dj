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
import type { SearchRequestDetail } from '../src/types';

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
      { query: 'club', mediaTypes: ['track', 'radio'], providers: ['spotify--1'] },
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
