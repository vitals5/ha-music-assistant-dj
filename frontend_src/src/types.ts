export type DjLanguage = 'de' | 'en';
export type DjRepeatMode = 'off' | 'one' | 'all';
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
  dj_live_transitions: boolean;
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
  shuffle_enabled?: boolean;
  repeat_mode?: DjRepeatMode;
  is_dynamic?: boolean;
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
  media_type?: string;
  stream_title?: string | null;
  is_live?: boolean;
  single_stream_only?: boolean;
  is_seekable: boolean;
  can_seek?: boolean;
  can_preview?: boolean;
  can_transition?: boolean;
  can_hard_cut?: boolean;
  transition_mode?: 'flow' | 'hard_cut';
  source_warning?: string | null;
  source_warning_code?: string | null;
  provider: string | null;
  item_id: string | null;
  available: boolean;
  vote_count?: number;
  pinned?: boolean;
  set_position?: number | null;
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
  provider_name?: string | null;
  item_id: string | null;
  media_type?: string;
  year?: number | null;
  genres?: string[];
  is_live?: boolean;
  is_seekable: boolean;
  is_container?: boolean;
}

export interface MaDjProvider {
  instance_id: string;
  domain: string;
  name: string;
  supports_search: boolean;
  supports_browse: boolean;
  is_radio_provider: boolean;
  is_streaming: boolean;
}

export interface MaDjBrowseFolder {
  name: string;
  path: string;
  uri?: string;
  provider: string;
  item_id: string;
  is_playable: boolean;
  image_url: string | null;
}

export interface MaDjBrowseBreadcrumb {
  label: string;
  path: string;
  uri?: string | null;
  isPlayable?: boolean;
}

export interface EnqueueContainerDetail {
  uri?: string;
  uris?: string[];
  label: string;
  option: 'add' | 'next';
}

export interface QueueFeedback {
  kind: 'ok' | 'error';
  message: string;
}

export interface MaDjRadioGenre {
  name: string;
  tag: string;
  path: string;
}

export interface MaDjMusicGenre {
  id: number | string;
  name: string;
  aliases?: string[];
}

export interface SearchRequestDetail {
  query: string;
  mediaTypes: Array<'track' | 'radio' | 'playlist' | 'album'>;
  providers: string[];
  genreId?: number | string | null;
  genre?: string | null;
  yearFrom?: number | null;
  yearTo?: number | null;
}

export interface MaDjPlaylist {
  uri: string;
  name: string;
  provider: string;
  item_id: string;
  image_url: string | null;
}

export interface GuestPermissions {
  guest_allow_queue_add: boolean;
  guest_require_approval: boolean;
  guest_allow_play_next: boolean;
  guest_allow_load_deck_b: boolean;
  guest_allow_skip: boolean;
}

export interface GuestCooldowns {
  request_cooldown_seconds: number;
  skip_track_min_elapsed_seconds: number;
  skip_global_cooldown_seconds: number;
  skip_guest_cooldown_seconds: number;
}

export interface GuestRuntimeCooldowns {
  request_retry_after: number;
  skip_retry_after: number;
  skip_track_wait: number;
  skip_global_wait: number;
  skip_guest_wait: number;
}

export interface GuestInboxItem {
  inbox_id: string;
  uri: string;
  title: string;
  artist: string;
  image_url: string | null;
  duration: number | null;
  requested_action: 'add' | 'play_next' | 'load_deck_b';
  guest_id: string;
  requested_at: string | null;
}

export interface GuestDeckBNotice {
  id: string;
  queue_item_id: string | null;
  title: string;
  artist: string;
  guest_id: string;
  created_at: number;
}

export interface GuestAdminState {
  enabled: boolean;
  party_name: string;
  party_token: string;
  expires_at: string | null;
  auto_expire_hours: number;
  public_ha_url: string;
  resolved_public_ha_url: string;
  active_guest_count: number;
  permissions: GuestPermissions;
  cooldowns: GuestCooldowns;
  deck_b_locked: boolean;
  guest_deck_b_item_id: string | null;
  guest_deck_b_notice: GuestDeckBNotice | null;
  inbox: GuestInboxItem[];
  pinned_items: string[];
  vote_counts: Record<string, number>;
}

export interface GuestQueueItem {
  queue_item_id: string;
  position: number;
  uri: string;
  title: string;
  artist: string;
  image_url: string | null;
  duration: number | null;
  vote_count: number;
  user_voted: boolean;
  pinned: boolean;
  is_deck_b: boolean;
  can_vote: boolean;
}

export interface GuestSearchTrack {
  uri: string;
  title: string;
  artist: string;
  album: string | null;
  duration: number | null;
  image_url: string | null;
}

export interface GuestPublicState {
  active: boolean;
  connected: boolean;
  party_name: string;
  deck_b_locked: boolean;
  permissions: GuestPermissions;
  cooldowns: GuestRuntimeCooldowns;
  deck_a: {
    queue_item_id: string;
    title: string;
    artist: string;
    image_url: string | null;
    duration: number | null;
    state: string;
    elapsed_time: number;
    elapsed_time_last_updated: number | null;
    playback_speed: number;
  } | null;
  deck_b: {
    queue_item_id: string;
    title: string;
    artist: string;
    image_url: string | null;
    duration: number | null;
  } | null;
  queue_items: GuestQueueItem[];
}

export interface PwaContext {
  mode: 'same_origin' | 'hosted';
  haBaseUrl: string;
  isStandalone: boolean;
  isIos: boolean;
  canPromptInstall: boolean;
  promptInstall?: () => Promise<boolean>;
  logoutOAuth?: () => Promise<void>;
}

export interface MaDjServerActiveTransition {
  source_item_id: string;
  target_item_id: string;
  target_title: string;
  started_at: number;
  elapsed?: number;
  duration: number;
  is_live_target?: boolean;
}

export interface MaDjState {
  connected: boolean;
  reconnecting: boolean;
  reconnect_attempt: number;
  last_error: string | null;
  selected_queue_id: string | null;
  selected_deck_b_id?: string | null;
  staged_count?: number;
  current_index?: number | null;
  index_in_buffer?: number | null;
  last_locked_index?: number | null;
  shuffle_enabled?: boolean;
  repeat_mode?: DjRepeatMode;
  is_dynamic?: boolean;
  players: MaDjPlayer[];
  providers?: MaDjProvider[];
  config: MaDjConfig;
  deck_a: MaDjDeckA | null;
  deck_b_default: MaDjQueueItem | null;
  active_transition?: MaDjServerActiveTransition | null;
  queue_items: MaDjQueueItem[];
  guest?: GuestAdminState;
}

export interface ActiveTransitionState {
  targetQueueItemId: string;
  targetTitle: string;
  startedAtMs: number;
  durationSec: number;
  isLiveTarget?: boolean;
}

export type FlowTransitionStatus =
  | 'accepted'
  | 'hard_cut'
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
  config?: { external_url?: string | null; internal_url?: string | null; language?: string };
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
