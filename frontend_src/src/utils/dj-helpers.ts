import type {
  ActiveTransitionState,
  BpmCompatibility,
  DjLanguage,
  MaDjDeckA,
  MaDjQueueItem,
  MaDjState,
  TransitionFeedback,
} from '../types';
import { getStrings } from './i18n';

export const MIN_CROSSFADE_SECONDS = 3;
export const MAX_CROSSFADE_SECONDS = 15;
export const WARNING_REMAINING_SECONDS = 15;
export const DEFAULT_PREVIEW_WINDOW_SECONDS = 30;

export function clampCrossfadeDuration(value: number): number {
  if (!Number.isFinite(value)) return 8;
  return Math.max(MIN_CROSSFADE_SECONDS, Math.min(MAX_CROSSFADE_SECONDS, Math.round(value)));
}

export function clampVolumeLevel(level: number): number {
  if (!Number.isFinite(level)) return 0;
  return Math.max(0, Math.min(100, Math.round(level)));
}

export function formatMediaTime(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined || !Number.isFinite(seconds)) {
    return '--:--';
  }
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatRemainingTime(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined || !Number.isFinite(seconds)) {
    return '--:--';
  }
  const safe = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `-${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatCuePoint(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined || !Number.isFinite(seconds)) {
    return '--:--.-';
  }
  const clamped = Math.max(0, Math.round(seconds * 10) / 10);
  const mins = Math.floor(clamped / 60);
  const secs = Math.floor(clamped % 60);
  const tenths = Math.round((clamped - Math.floor(clamped)) * 10);
  if (tenths === 10) {
    return `${mins}:${String(secs + 1).padStart(2, '0')}.0`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}.${tenths}`;
}

export function adjustCuePosition(
  currentCue: number,
  delta: number,
  duration: number | null | undefined,
): number {
  const maxCue =
    duration !== null && duration !== undefined && Number.isFinite(duration) && duration > 5
      ? duration - 4
      : duration !== null && duration !== undefined && Number.isFinite(duration) && duration > 1
        ? duration - 1
        : Math.max(0, currentCue + Math.max(0, delta));
  const next = Math.max(0, Math.min(maxCue, currentCue + delta));
  return Math.round(next * 10) / 10;
}

export function computeWaveformFromSamples(samples: ArrayLike<number>, bins = 48): number[] {
  const len = samples.length;
  if (len === 0 || bins <= 0) return [];
  const countBins = Math.min(bins, len);
  const rmsValues: number[] = [];
  let maxRms = 0;
  for (let i = 0; i < countBins; i += 1) {
    const start = Math.floor((i * len) / countBins);
    const end = Math.max(start + 1, Math.floor(((i + 1) * len) / countBins));
    let sumSq = 0;
    let count = 0;
    for (let j = start; j < end && j < len; j += 1) {
      const sample = samples[j];
      sumSq += sample * sample;
      count += 1;
    }
    const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
    rmsValues.push(rms);
    if (rms > maxRms) {
      maxRms = rms;
    }
  }
  return rmsValues.map((rms) => {
    if (maxRms <= 0) return 0.06;
    const normalized = Math.max(0.06, Math.min(1, rms / maxRms));
    return Math.round(normalized * 1000) / 1000;
  });
}

export function areSameAlbum(
  a?: { album?: string | null } | null,
  b?: { album?: string | null } | null,
): boolean {
  const albumA = a?.album?.trim().toLowerCase() ?? '';
  const albumB = b?.album?.trim().toLowerCase() ?? '';
  return albumA.length > 0 && albumA === albumB;
}

export function describeFlowTransitionStatus(
  status: string | null | undefined,
  lang: DjLanguage = 'de',
): TransitionFeedback | null {
  const s = getStrings(lang).flowStatus;
  switch (status) {
    case 'accepted':
      return null;
    case 'hard_cut':
      return {
        status: 'hard_cut',
        kind: 'info',
        message: s.hard_cut,
      };
    case 'already_buffered':
      return {
        status: 'already_buffered',
        kind: 'info',
        message: s.already_buffered,
      };
    case 'source_changed':
      return {
        status: 'source_changed',
        kind: 'warn',
        message: s.source_changed,
      };
    case 'busy':
      return {
        status: 'busy',
        kind: 'warn',
        message: s.busy,
      };
    case 'not_ready':
      return {
        status: 'not_ready',
        kind: 'warn',
        message: s.not_ready,
      };
    case 'unavailable':
      return {
        status: 'unavailable',
        kind: 'error',
        message: s.unavailable,
      };
    case 'invalid_cue':
      return {
        status: 'invalid_cue',
        kind: 'error',
        message: s.invalid_cue,
      };
    case 'not_mixable':
      return {
        status: 'not_mixable',
        kind: 'error',
        message: s.not_mixable,
      };
    default:
      return {
        status: 'error',
        kind: 'error',
        message: s.fallback,
      };
  }
}

export function computePreviewWindowStart(
  targetSec: number,
  trackDuration: number | null | undefined,
  leadInSec = 2,
): number {
  const safeTarget = Number.isFinite(targetSec) ? Math.max(0, targetSec) : 0;
  if (safeTarget <= leadInSec) return 0;
  let desired = Math.floor(safeTarget) - leadInSec;
  if (
    trackDuration !== null &&
    trackDuration !== undefined &&
    Number.isFinite(trackDuration) &&
    trackDuration > 5
  ) {
    desired = Math.min(desired, Math.max(0, Math.floor(trackDuration) - 5));
  }
  return Math.max(0, desired);
}

export function isWithinPreviewWindow(
  targetSec: number,
  windowStart: number,
  windowDuration: number | null,
): boolean {
  return (
    windowDuration !== null &&
    Number.isFinite(windowDuration) &&
    windowDuration > 0 &&
    targetSec >= windowStart &&
    targetSec < windowStart + windowDuration - 0.1
  );
}

export function computeTransitionCountdown(
  transition: ActiveTransitionState | null,
  nowMs: number,
): { active: boolean; remainingSec: number; progressPct: number } {
  if (!transition || !Number.isFinite(transition.durationSec) || transition.durationSec <= 0) {
    return { active: false, remainingSec: 0, progressPct: 0 };
  }
  const elapsedSec = Math.max(0, (nowMs - transition.startedAtMs) / 1000);
  const remainingSec = Math.max(0, transition.durationSec - elapsedSec);
  return {
    active: remainingSec > 0,
    remainingSec,
    progressPct: Math.min(100, (elapsedSec / transition.durationSec) * 100),
  };
}

/**
 * Computes BPM compatibility using the exact normalization and thresholds from
 * vitals5/server (music_assistant/controllers/streams/smart_fades/dj.py).
 */
export function computeBpmCompatibility(
  bpmA: number | null | undefined,
  bpmB: number | null | undefined,
  lang: DjLanguage = 'de',
): BpmCompatibility {
  if (
    bpmA === null ||
    bpmA === undefined ||
    bpmB === null ||
    bpmB === undefined ||
    !Number.isFinite(bpmA) ||
    !Number.isFinite(bpmB) ||
    bpmA <= 0 ||
    bpmB <= 0
  ) {
    return {
      tier: 'neutral',
      deltaPct: null,
      formattedDelta: 'N/A',
      recommendedPreset: null,
      label: getStrings(lang).bpm.missing,
      syncCapable: false,
      normalizedBpmB: null,
    };
  }

  const candidates = [bpmB, bpmB * 2, bpmB / 2];
  let normalized = candidates[0];
  let bestDiff = Math.abs(bpmA - normalized);
  for (const candidate of candidates.slice(1)) {
    const d = Math.abs(bpmA - candidate);
    if (d < bestDiff) {
      bestDiff = d;
      normalized = candidate;
    }
  }

  const signedPct = ((normalized - bpmA) / bpmA) * 100;
  const absRatio = Math.abs(normalized - bpmA) / bpmA;
  const roundedPct = Math.round(signedPct * 10) / 10;
  const sign = roundedPct > 0 ? '+' : '';
  const formattedDelta = `${sign}${roundedPct.toFixed(1)}%`;

  if (absRatio <= 0.12) {
    return {
      tier: 'green',
      deltaPct: roundedPct,
      formattedDelta,
      recommendedPreset: 'club_bass_swap',
      label: 'Bass-Swap',
      syncCapable: absRatio <= 0.06,
      normalizedBpmB: normalized,
    };
  }

  if (absRatio <= 0.2) {
    return {
      tier: 'yellow',
      deltaPct: roundedPct,
      formattedDelta,
      recommendedPreset: 'echo_out',
      label: 'Echo-Out',
      syncCapable: false,
      normalizedBpmB: normalized,
    };
  }

  return {
    tier: 'red',
    deltaPct: roundedPct,
    formattedDelta,
    recommendedPreset: 'quick_cut',
    label: 'Quick-Cut',
    syncCapable: false,
    normalizedBpmB: normalized,
  };
}

export function computeLiveElapsed(deckA: MaDjDeckA | null, nowMs: number = Date.now()): number {
  if (!deckA) return 0;
  const base = Number.isFinite(deckA.elapsed_time) ? deckA.elapsed_time : 0;
  if (deckA.state !== 'playing') {
    return Math.max(0, base);
  }
  const lastUpdatedMs = (deckA.elapsed_time_last_updated || nowMs / 1000) * 1000;
  const deltaSec = Math.max(0, (nowMs - lastUpdatedMs) / 1000);
  const speed = Number.isFinite(deckA.playback_speed) && deckA.playback_speed > 0 ? deckA.playback_speed : 1;
  const elapsed = base + deltaSec * speed;
  if (deckA.duration && deckA.duration > 0) {
    return Math.min(deckA.duration, Math.max(0, elapsed));
  }
  return Math.max(0, elapsed);
}

export function isWarningRemaining(
  remainingSeconds: number | null | undefined,
  state: string | undefined,
): boolean {
  return (
    state === 'playing' &&
    remainingSeconds !== null &&
    remainingSeconds !== undefined &&
    Number.isFinite(remainingSeconds) &&
    remainingSeconds <= WARNING_REMAINING_SECONDS
  );
}

export function isTrackSeekable(item: Partial<MaDjQueueItem> | null | undefined): boolean {
  if (!item) return false;
  if (item.is_seekable === false) return false;
  return item.duration !== null && item.duration !== undefined && item.duration > 0;
}

export function resolveDeckBTrack(
  state: MaDjState | null,
  manualQueueItemId: string | null,
): MaDjQueueItem | null {
  if (!state) return null;
  const activeTargetId = state.active_transition?.target_item_id ?? null;
  if (
    activeTargetId &&
    (!manualQueueItemId || manualQueueItemId === activeTargetId) &&
    state.deck_b_default?.queue_item_id === activeTargetId
  ) {
    return state.deck_b_default;
  }
  if (manualQueueItemId) {
    const match = state.queue_items.find((item) => item.queue_item_id === manualQueueItemId);
    if (match) return match;
    if (state.deck_b_default?.queue_item_id === manualQueueItemId) {
      return state.deck_b_default;
    }
  }
  return state.deck_b_default ?? state.queue_items[0] ?? null;
}

export function formatBpm(bpm: number | null | undefined): string {
  if (bpm === null || bpm === undefined || !Number.isFinite(bpm) || bpm <= 0) {
    return '-- BPM';
  }
  return `${bpm.toFixed(1)} BPM`;
}

/**
 * Returns true only when a media URL is safe to bind to `<img>` or `<audio>`
 * without triggering a Home Assistant 401 Unauthorized (and IP ban).
 */
export function isSafeMediaUrl(url: string | null | undefined): url is string {
  if (!url || typeof url !== 'string') return false;
  if (url.includes('/api/ma_dj/guest/image')) {
    return true;
  }
  if (url.includes('/api/ma_dj/')) {
    return url.includes('authSig=');
  }
  return true;
}

export const OFFICIAL_PWA_ORIGIN = 'https://ma-dj.vs-net.uk';

export function resolveGuestQrUrl(
  partyToken: string,
  publicHaUrl?: string | null,
  baseUrl = `${OFFICIAL_PWA_ORIGIN}/guest`,
): string {
  const cleanToken = String(partyToken || '').trim();
  const base = baseUrl.replace(/\/+$/, '');
  const params = new URLSearchParams();
  if (cleanToken) params.set('token', cleanToken);
  const rawHa = typeof publicHaUrl === 'string' ? publicHaUrl.trim().replace(/\/+$/, '') : '';
  if (rawHa && /^https:\/\//i.test(rawHa)) {
    try {
      const haOrigin = new URL(rawHa).origin;
      const baseOrigin = new URL(base).origin;
      if (haOrigin !== baseOrigin) {
        params.set('ha', haOrigin);
      }
    } catch {
      // ignore invalid URL
    }
  }
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

export function resolveLocalGuestUrl(partyToken: string, haOrigin: string): string {
  const cleanHa = String(haOrigin || '').trim().replace(/\/+$/, '');
  const params = new URLSearchParams();
  if (partyToken) params.set('token', partyToken.trim());
  const qs = params.toString();
  return `${cleanHa}/ma-dj-app/guest${qs ? `?${qs}` : ''}`;
}

export function resolvePwaLaunchUrl(
  haOrigin?: string | null,
  hostedBaseUrl = `${OFFICIAL_PWA_ORIGIN}/`,
): string {
  const base = hostedBaseUrl.endsWith('/') ? hostedBaseUrl : `${hostedBaseUrl}/`;
  const cleanHa = typeof haOrigin === 'string' ? haOrigin.trim().replace(/\/+$/, '') : '';
  if (cleanHa && /^https:\/\//i.test(cleanHa)) {
    try {
      return `${base}?ha=${encodeURIComponent(new URL(cleanHa).origin)}`;
    } catch {
      // ignore invalid URL
    }
  }
  return base;
}

export function formatCooldownLabel(seconds: number): string {
  const safe = Math.max(0, Math.ceil(seconds));
  if (safe < 60) return `${safe}s`;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
}

/**
 * Encodes a UTF-8 string into unpadded URL-safe base64 (`[A-Za-z0-9_-]` only)
 * so HA's `auth/sign_path` / `yarl` round-trip never mutates query parameter bytes.
 */
export function encodeBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}
