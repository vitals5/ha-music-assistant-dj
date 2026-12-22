export type DjLanguage = 'de' | 'en';
export type DjTransitionPreset = 'standard' | 'club_bass_swap' | 'quick_cut' | 'echo_out';
export type DjIntroSkipMode = 'off' | 'silence' | 'quiet_intro' | 'aggressive' | 'drum_beat';
export type DjOutroTrimMode = 'off' | 'silence' | 'energy_drop';

export interface MaDjConfig {
  dj_mode_enabled: boolean;
  flow_master_limiter: boolean;
  crossfade_on_skip: boolean;
  crossfade_duration: number;
  dj_transition_preset: DjTransitionPreset;
  dj_adaptive_transitions: boolean;
  dj_bpm_sync: boolean;
  dj_intro_skip_mode: DjIntroSkipMode;
  dj_intro_skip_max_seconds: number;
  dj_outro_trim_mode: DjOutroTrimMode;
}

export interface MaDjPlayer {
  queue_id: string;
  player_id: string;
  display_name: string;
  available: boolean;
  active: boolean;
  state: string;
  flow_mode: boolean;
  crossfade_available: boolean;
  crossfade_enabled: boolean;
  smart_fades_active: boolean;
  volume_level: number | null;
  volume_muted: boolean;
  is_group: boolean;
}

export interface MaDjQueueItem {
  queue_item_id: string;
  index: number | null;
  uri: string;
  name?: string;
  title: string;
  artist: string;
  album: string | null;
  image_url: string | null;
  duration: number | null;
  bpm: number | null;
  musical_key?: string | null;
  camelot_key?: string | null;
  energy_level?: number | null;
  is_seekable: boolean;
  provider: string | null;
  item_id: string | null;
  available: boolean;
}

export interface MaDjDeckA extends MaDjQueueItem {
  state: string;
  elapsed_time: number;
  elapsed_time_last_updated: number;
  playback_speed: number;
  seek_offset: number;
  intro_skipped: boolean;
  outro_armed: boolean;
  flow_active: boolean;
}

export interface MaDjSearchTrack {
  uri: string;
  title: string;
  artist: string;
  album: string | null;
  duration: number | null;
  image_url: string | null;
  bpm: number | null;
  provider: string | null;
  item_id: string | null;
  is_seekable: boolean;
}

export interface MaDjPlaylist {
  uri: string;
  name: string;
  provider: string;
  item_id: string;
  image_url: string | null;
}

export interface MaDjState {
  connected: boolean;
  reconnecting: boolean;
  reconnect_attempt: number;
  last_error: string | null;
  selected_queue_id: string | null;
  current_index?: number | null;
  index_in_buffer?: number | null;
  last_locked_index?: number | null;
  players: MaDjPlayer[];
  config: MaDjConfig;
  deck_a: MaDjDeckA | null;
  deck_b_default: MaDjQueueItem | null;
  queue_items: MaDjQueueItem[];
}

export interface ActiveTransitionState {
  targetQueueItemId: string;
  targetTitle: string;
  startedAtMs: number;
  durationSec: number;
}

export type FlowTransitionStatus =
  | 'accepted'
  | 'already_buffered'
  | 'source_changed'
  | 'busy'
  | 'not_ready'
  | 'unavailable'
  | 'invalid_cue'
  | 'not_mixable';

export interface TransitionFeedback {
  status: FlowTransitionStatus | 'error';
  kind: 'info' | 'warn' | 'error';
  message: string;
}

export interface PreviewRequestDetail {
  track: MaDjQueueItem;
  start: number;
  duration?: number;
  targetTime?: number;
}

export interface HassConnection {
  subscribeMessage<T>(
    callback: (msg: T) => void,
    subscribeMessage: Record<string, unknown>,
  ): Promise<() => void>;
}

export interface HomeAssistant {
  connection: HassConnection;
  callWS<T = unknown>(msg: Record<string, unknown>): Promise<T>;
  themes?: { darkMode?: boolean };
  language?: string;
  locale?: { language?: string };
}

export type BpmTier = 'green' | 'yellow' | 'red' | 'neutral';

export interface BpmCompatibility {
  tier: BpmTier;
  deltaPct: number | null;
  formattedDelta: string;
  recommendedPreset: DjTransitionPreset | null;
  label: string;
  syncCapable: boolean;
  normalizedBpmB: number | null;
}
