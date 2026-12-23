import { describe, expect, it } from 'vitest';
import {
  adjustCuePosition,
  areSameAlbum,
  clampCrossfadeDuration,
  clampVolumeLevel,
  computeBpmCompatibility,
  computeLiveElapsed,
  computePreviewWindowStart,
  computeTransitionCountdown,
  computeWaveformFromSamples,
  describeFlowTransitionStatus,
  encodeBase64Url,
  formatBpm,
  formatCuePoint,
  formatMediaTime,
  formatRemainingTime,
  isSafeMediaUrl,
  isTrackSeekable,
  isWarningRemaining,
  isWithinPreviewWindow,
  resolveDeckBTrack,
} from '../src/utils/dj-helpers';
import { getStrings, resolveDjLanguage } from '../src/utils/i18n';
import type { MaDjDeckA, MaDjQueueItem, MaDjState } from '../src/types';

function makeTrack(overrides: Partial<MaDjQueueItem> = {}): MaDjQueueItem {
  return {
    queue_item_id: 'q1',
    index: 1,
    uri: 'spotify://track/q1',
    title: 'Test Track',
    artist: 'DJ Unit',
    album: null,
    image_url: null,
    duration: 180,
    bpm: 128,
    is_seekable: true,
    provider: 'spotify',
    item_id: 'q1',
    available: true,
    ...overrides,
  };
}

describe('time and cue formatting', () => {
  it('formats cue points with tenths of a second', () => {
    expect(formatCuePoint(0)).toBe('0:00.0');
    expect(formatCuePoint(48.5)).toBe('0:48.5');
    expect(formatCuePoint(125.34)).toBe('2:05.3');
    expect(formatCuePoint(59.99)).toBe('1:00.0');
    expect(formatCuePoint(null)).toBe('--:--.-');
  });

  it('formats remaining and media time cleanly', () => {
    expect(formatRemainingTime(84)).toBe('-01:24');
    expect(formatRemainingTime(0)).toBe('-00:00');
    expect(formatRemainingTime(null)).toBe('--:--');
    expect(formatMediaTime(102.9)).toBe('01:42');
    expect(formatBpm(128)).toBe('128.0 BPM');
    expect(formatBpm(null)).toBe('-- BPM');
  });

  it('clamps cue nudges to valid track bounds', () => {
    expect(adjustCuePosition(0.5, -1, 180)).toBe(0);
    expect(adjustCuePosition(10, -0.2, 180)).toBe(9.8);
    expect(adjustCuePosition(10, 0.2, 180)).toBe(10.2);
    expect(adjustCuePosition(175.5, 1, 180)).toBe(176);
    expect(adjustCuePosition(176, 1, 180)).toBe(176);
    expect(adjustCuePosition(2.5, 2, 4)).toBe(3);
  });

  it('computes normalized RMS waveform bins from decoded PCM samples', () => {
    expect(computeWaveformFromSamples([], 48)).toEqual([]);
    const silent = computeWaveformFromSamples(new Float32Array([0, 0, 0, 0]), 2);
    expect(silent).toEqual([0.06, 0.06]);

    const wave = computeWaveformFromSamples(new Float32Array([0, 0, 1, 1, 0.5, 0.5]), 3);
    expect(wave).toEqual([0.06, 1, 0.5]);
  });

  it('detects matching album names case-insensitively', () => {
    expect(areSameAlbum({ album: 'Club Hits' }, { album: '  club hits ' })).toBe(true);
    expect(areSameAlbum({ album: 'Album A' }, { album: 'Album B' })).toBe(false);
    expect(areSameAlbum({ album: null }, { album: null })).toBe(false);
    expect(areSameAlbum({ album: '' }, { album: '' })).toBe(false);
  });

  it('computes transition countdown progress and expiry', () => {
    const tr = {
      targetQueueItemId: 'q2',
      targetTitle: 'Next Track',
      startedAtMs: 1000,
      durationSec: 10,
    };
    expect(computeTransitionCountdown(null, 5000)).toEqual({
      active: false,
      remainingSec: 0,
      progressPct: 0,
    });
    expect(computeTransitionCountdown(tr, 3500)).toEqual({
      active: true,
      remainingSec: 7.5,
      progressPct: 25,
    });
    expect(computeTransitionCountdown(tr, 12000)).toEqual({
      active: false,
      remainingSec: 0,
      progressPct: 100,
    });
  });

  it('describes all player_queues/flow_transition response statuses', () => {
    expect(describeFlowTransitionStatus('accepted')).toBeNull();
    expect(describeFlowTransitionStatus('already_buffered')?.kind).toBe('info');
    expect(describeFlowTransitionStatus('source_changed')?.kind).toBe('warn');
    expect(describeFlowTransitionStatus('busy')?.kind).toBe('warn');
    expect(describeFlowTransitionStatus('not_ready')?.kind).toBe('warn');
    expect(describeFlowTransitionStatus('unavailable')?.kind).toBe('error');
    expect(describeFlowTransitionStatus('invalid_cue')?.kind).toBe('error');
    expect(describeFlowTransitionStatus('not_mixable')?.kind).toBe('error');
    expect(describeFlowTransitionStatus('unexpected')?.status).toBe('error');
    expect(describeFlowTransitionStatus(undefined)?.status).toBe('error');
  });

  it('computes seekable preview windows and checks window membership', () => {
    expect(computePreviewWindowStart(0, 240)).toBe(0);
    expect(computePreviewWindowStart(1.5, 240)).toBe(0);
    expect(computePreviewWindowStart(80.6, 240)).toBe(78);
    expect(computePreviewWindowStart(239, 240)).toBe(235);
    expect(computePreviewWindowStart(50, null)).toBe(48);

    expect(isWithinPreviewWindow(78, 78, 30)).toBe(true);
    expect(isWithinPreviewWindow(107.8, 78, 30)).toBe(true);
    expect(isWithinPreviewWindow(107.95, 78, 30)).toBe(false);
    expect(isWithinPreviewWindow(77.9, 78, 30)).toBe(false);
    expect(isWithinPreviewWindow(10, 0, null)).toBe(false);
  });

  it('clamps crossfade duration between 3 and 15 seconds', () => {
    expect(clampCrossfadeDuration(1)).toBe(3);
    expect(clampCrossfadeDuration(8.4)).toBe(8);
    expect(clampCrossfadeDuration(25)).toBe(15);
  });

  it('clamps master volume level between 0 and 100', () => {
    expect(clampVolumeLevel(-5)).toBe(0);
    expect(clampVolumeLevel(0)).toBe(0);
    expect(clampVolumeLevel(65.4)).toBe(65);
    expect(clampVolumeLevel(105)).toBe(100);
    expect(clampVolumeLevel(Number.NaN)).toBe(0);
  });
});

describe('i18n localization (DE / EN)', () => {
  it('resolves language from Home Assistant or navigator with EN default', () => {
    expect(resolveDjLanguage('de', 'en-US')).toBe('de');
    expect(resolveDjLanguage('de-DE', 'en-US')).toBe('de');
    expect(resolveDjLanguage('de-AT', 'fr-FR')).toBe('de');
    expect(resolveDjLanguage('en', 'de-DE')).toBe('en');
    expect(resolveDjLanguage('en-US', 'de-DE')).toBe('en');
    expect(resolveDjLanguage('fr', 'de-DE')).toBe('en');
    expect(resolveDjLanguage(undefined, 'de-CH')).toBe('de');
    expect(resolveDjLanguage('', 'en-GB')).toBe('en');
    expect(resolveDjLanguage(null, null)).toBe('en');
  });

  it('provides localized dictionaries with all intro and outro options', () => {
    const de = getStrings('de');
    const en = getStrings('en');
    const introKeys = ['off', 'silence', 'quiet_intro', 'aggressive', 'drum_beat'] as const;
    const outroKeys = ['off', 'silence', 'energy_drop'] as const;

    for (const key of introKeys) {
      expect(de.mixer.introOptions[key]).toBeTruthy();
      expect(en.mixer.introOptions[key]).toBeTruthy();
    }
    for (const key of outroKeys) {
      expect(de.mixer.outroOptions[key]).toBeTruthy();
      expect(en.mixer.outroOptions[key]).toBeTruthy();
    }
    expect(de.mixer.introOptions.off).toBe('Aus');
    expect(en.mixer.introOptions.off).toBe('Off');
    expect(de.queue.tabQueue).toBe('Warteschlange');
    expect(en.queue.tabQueue).toBe('Up Next');
  });

  it('localizes flow_transition status messages in DE and EN', () => {
    const statuses = [
      'hard_cut',
      'already_buffered',
      'source_changed',
      'busy',
      'not_ready',
      'unavailable',
      'invalid_cue',
      'not_mixable',
      'unexpected',
    ] as const;

    for (const status of statuses) {
      const de = describeFlowTransitionStatus(status, 'de');
      const en = describeFlowTransitionStatus(status, 'en');
      expect(de?.message).toBeTruthy();
      expect(en?.message).toBeTruthy();
      expect(de?.message).not.toBe(en?.message);
    }
    expect(describeFlowTransitionStatus('accepted', 'de')).toBeNull();
    expect(describeFlowTransitionStatus('accepted', 'en')).toBeNull();
  });
});

describe('BPM compatibility logic (matching vitals5/server dj.py)', () => {
  it('classifies close tempos as green / Bass-Swap', () => {
    const exact = computeBpmCompatibility(128, 128);
    expect(exact.tier).toBe('green');
    expect(exact.formattedDelta).toBe('0.0%');
    expect(exact.syncCapable).toBe(true);

    const plus3 = computeBpmCompatibility(125, 129);
    expect(plus3.tier).toBe('green');
    expect(plus3.formattedDelta).toBe('+3.2%');
    expect(plus3.recommendedPreset).toBe('club_bass_swap');
    expect(plus3.syncCapable).toBe(true);

    const boundary = computeBpmCompatibility(100, 112);
    expect(boundary.tier).toBe('green');
    expect(boundary.syncCapable).toBe(false);
  });

  it('classifies moderate deltas as yellow / Echo-Out and large deltas as red / Quick-Cut', () => {
    const yellow = computeBpmCompatibility(100, 115);
    expect(yellow.tier).toBe('yellow');
    expect(yellow.recommendedPreset).toBe('echo_out');
    expect(yellow.formattedDelta).toBe('+15.0%');

    const red = computeBpmCompatibility(100, 125);
    expect(red.tier).toBe('red');
    expect(red.recommendedPreset).toBe('quick_cut');
    expect(red.formattedDelta).toBe('+25.0%');
  });

  it('normalizes half-time and double-time tempos', () => {
    const half = computeBpmCompatibility(128, 64);
    expect(half.tier).toBe('green');
    expect(half.formattedDelta).toBe('0.0%');
    expect(half.normalizedBpmB).toBe(128);

    const dbl = computeBpmCompatibility(128, 250);
    expect(dbl.tier).toBe('green');
    expect(dbl.formattedDelta).toBe('-2.3%');
    expect(dbl.normalizedBpmB).toBe(125);
  });

  it('returns neutral when BPM is missing', () => {
    const de = computeBpmCompatibility(128, null, 'de');
    const en = computeBpmCompatibility(null, 128, 'en');
    expect(de.tier).toBe('neutral');
    expect(de.label).toBe('BPM fehlt');
    expect(en.tier).toBe('neutral');
    expect(en.label).toBe('BPM missing');
  });
});

describe('playback timing, seekability, and Deck B state helpers', () => {
  it('interpolates live elapsed time and detects 15s warning', () => {
    const deckA: MaDjDeckA = {
      ...makeTrack({ duration: 100 }),
      state: 'playing',
      elapsed_time: 80,
      elapsed_time_last_updated: 1000,
      playback_speed: 1,
      seek_offset: 0,
      intro_skipped: false,
      outro_armed: true,
      flow_active: true,
    };
    expect(computeLiveElapsed(deckA, 1006000)).toBe(86);
    expect(isWarningRemaining(15, 'playing')).toBe(true);
    expect(isWarningRemaining(15.1, 'playing')).toBe(false);
    expect(isWarningRemaining(5, 'paused')).toBe(false);
  });

  it('detects non-seekable live radio tracks', () => {
    expect(isTrackSeekable(makeTrack({ is_seekable: false }))).toBe(false);
    expect(isTrackSeekable(makeTrack({ duration: null }))).toBe(false);
    expect(isTrackSeekable(makeTrack({ is_seekable: true, duration: 200 }))).toBe(true);
  });

  it('resolves Deck B from manual selection or falls back to next queue item', () => {
    const t1 = makeTrack({ queue_item_id: 'q1', title: 'Next' });
    const t2 = makeTrack({ queue_item_id: 'q2', title: 'Manual Pick' });
    const state: MaDjState = {
      connected: true,
      reconnecting: false,
      reconnect_attempt: 0,
      last_error: null,
      selected_queue_id: 'living',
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
      deck_a: null,
      deck_b_default: t1,
      queue_items: [t1, t2],
    };

    expect(resolveDeckBTrack(state, null)?.queue_item_id).toBe('q1');
    expect(resolveDeckBTrack(state, 'q2')?.queue_item_id).toBe('q2');
    expect(resolveDeckBTrack(state, 'missing')?.queue_item_id).toBe('q1');

    // During an active server-tracked flow transition, Deck B stays pinned to deck_b_default
    // even when queue_items[0] has already advanced to Song C.
    const pinnedState: MaDjState = {
      ...state,
      deck_b_default: t1,
      queue_items: [t2],
      active_transition: {
        source_item_id: 'q0',
        target_item_id: 'q1',
        target_title: 'Next',
        started_at: 1000,
        duration: 8,
      },
    };
    expect(resolveDeckBTrack(pinnedState, null)?.queue_item_id).toBe('q1');
    expect(resolveDeckBTrack(pinnedState, 'q1')?.queue_item_id).toBe('q1');
    expect(resolveDeckBTrack(pinnedState, 'q2')?.queue_item_id).toBe('q2');
  });
});

describe('media URL safety and base64url encoding', () => {
  it('blocks unsigned /api/ma_dj/ proxy URLs to prevent HA 401 IP bans', () => {
    expect(isSafeMediaUrl(null)).toBe(false);
    expect(isSafeMediaUrl(undefined)).toBe(false);
    expect(isSafeMediaUrl('')).toBe(false);
    expect(isSafeMediaUrl('/api/ma_dj/image?b64=abc')).toBe(false);
    expect(isSafeMediaUrl('/api/ma_dj/preview?b64=xyz')).toBe(false);
    expect(isSafeMediaUrl('/api/ma_dj/image?b64=abc&authSig=TOKEN')).toBe(true);
    expect(isSafeMediaUrl('/api/ma_dj/preview?b64=xyz&authSig=TOKEN')).toBe(true);
    expect(isSafeMediaUrl('https://i.scdn.co/image/cover.jpg')).toBe(true);
  });

  it('encodes UTF-8 and special URI characters into unpadded base64url', () => {
    const raw = JSON.stringify({
      uri: 'filesystem://track/100% Pure & Loud #1 — Café.flac',
      provider: 'filesystem',
    });
    const encoded = encodeBase64Url(raw);
    expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/);
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (encoded.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    expect(new TextDecoder().decode(bytes)).toBe(raw);
  });
});
