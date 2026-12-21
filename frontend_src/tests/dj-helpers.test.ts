import { describe, expect, it } from 'vitest';
import {
  adjustCuePosition,
  clampCrossfadeDuration,
  computeBpmCompatibility,
  computeLiveElapsed,
  encodeBase64Url,
  formatBpm,
  formatCuePoint,
  formatMediaTime,
  formatRemainingTime,
  isSafeMediaUrl,
  isTrackSeekable,
  isWarningRemaining,
  resolveDeckBTrack,
} from '../src/utils/dj-helpers';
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
    expect(adjustCuePosition(178.5, 1, 180)).toBe(179);
    expect(adjustCuePosition(179, 1, 180)).toBe(179);
  });

  it('clamps crossfade duration between 3 and 15 seconds', () => {
    expect(clampCrossfadeDuration(1)).toBe(3);
    expect(clampCrossfadeDuration(8.4)).toBe(8);
    expect(clampCrossfadeDuration(25)).toBe(15);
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
    expect(computeBpmCompatibility(128, null).tier).toBe('neutral');
    expect(computeBpmCompatibility(null, 128).tier).toBe('neutral');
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
      },
      deck_a: null,
      deck_b_default: t1,
      queue_items: [t1, t2],
    };

    expect(resolveDeckBTrack(state, null)?.queue_item_id).toBe('q1');
    expect(resolveDeckBTrack(state, 'q2')?.queue_item_id).toBe('q2');
    expect(resolveDeckBTrack(state, 'missing')?.queue_item_id).toBe('q1');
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
