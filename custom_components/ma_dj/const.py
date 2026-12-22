"""Constants for the Music Assistant DJ Desk integration."""

from __future__ import annotations

from typing import Any, Final

DOMAIN: Final = "ma_dj"
VERSION: Final = "0.1.7"

# Frontend / sidebar panel registration
STATIC_URL_BASE: Final = "/ma_dj_static"
PANEL_URL_PATH: Final = "ma-dj"
PANEL_TITLE: Final = "DJ Desk"
PANEL_ICON: Final = "mdi:disc-player"
PANEL_WEBCOMPONENT: Final = "ma-dj-panel"
PANEL_JS_FILENAME: Final = "ma-dj-panel.js"

# HTTP proxy views (Zero-CORS, authenticated)
PREVIEW_PROXY_URL: Final = "/api/ma_dj/preview"
IMAGE_PROXY_URL: Final = "/api/ma_dj/image"

# Config entry keys
CONF_MA_URL: Final = "ma_url"
CONF_MA_TOKEN: Final = "ma_token"
CONF_DEFAULT_PLAYER: Final = "default_player"
DEFAULT_PLAYER_AUTO: Final = ""

# Music Assistant core config domain (verified against build/ha-dj-mode)
MA_CORE_DOMAIN_PLAYER_QUEUES: Final = "player_queues"

# Exact DJ Mode config keys in vitals5/server (build/ha-dj-mode)
CONF_DJ_MODE_ENABLED: Final = "dj_mode_enabled"
CONF_FLOW_MASTER_LIMITER: Final = "flow_master_limiter"
CONF_CROSSFADE_ON_SKIP: Final = "crossfade_on_skip"
CONF_CROSSFADE_DURATION: Final = "crossfade_duration"
CONF_DJ_TRANSITION_PRESET: Final = "dj_transition_preset"
CONF_DJ_ADAPTIVE_TRANSITIONS: Final = "dj_adaptive_transitions"
CONF_DJ_BPM_SYNC: Final = "dj_bpm_sync"
CONF_DJ_INTRO_SKIP_MODE: Final = "dj_intro_skip_mode"
CONF_DJ_INTRO_SKIP_MAX_SECONDS: Final = "dj_intro_skip_max_seconds"
CONF_DJ_OUTRO_TRIM_MODE: Final = "dj_outro_trim_mode"

# Exact option enums from vitals5/server (build/ha-dj-mode)
DJ_TRANSITION_PRESETS: Final[tuple[str, ...]] = (
    "standard",
    "club_bass_swap",
    "quick_cut",
    "echo_out",
)
DJ_INTRO_SKIP_MODES: Final[tuple[str, ...]] = (
    "off",
    "silence",
    "quiet_intro",
    "aggressive",
    "drum_beat",
)
DJ_OUTRO_TRIM_MODES: Final[tuple[str, ...]] = (
    "off",
    "silence",
    "energy_drop",
)

MIN_CROSSFADE_DURATION: Final = 3
MAX_CROSSFADE_DURATION: Final = 15
MIN_INTRO_SKIP_MAX_SECONDS: Final = 5
MAX_INTRO_SKIP_MAX_SECONDS: Final = 45

DEFAULT_DJ_CONFIG: Final[dict[str, Any]] = {
    CONF_DJ_MODE_ENABLED: False,
    CONF_FLOW_MASTER_LIMITER: False,
    CONF_CROSSFADE_ON_SKIP: False,
    CONF_CROSSFADE_DURATION: 8,
    CONF_DJ_TRANSITION_PRESET: "standard",
    CONF_DJ_ADAPTIVE_TRANSITIONS: False,
    CONF_DJ_BPM_SYNC: False,
    CONF_DJ_INTRO_SKIP_MODE: "off",
    CONF_DJ_INTRO_SKIP_MAX_SECONDS: 20,
    CONF_DJ_OUTRO_TRIM_MODE: "off",
}

ALLOWED_DJ_CONFIG_KEYS: Final[frozenset[str]] = frozenset(DEFAULT_DJ_CONFIG.keys())

# Reconnect backoff (seconds)
RECONNECT_INITIAL_DELAY: Final = 1.0
RECONNECT_MAX_DELAY: Final = 30.0

# Status indicators
OUTRO_ARMED_WINDOW_SECONDS: Final = 25.0
INTRO_SKIP_OFFSET_THRESHOLD: Final = 0.5
BPM_FETCH_CONCURRENCY: Final = 3
WAVEFORM_DEFAULT_BINS: Final = 160
PREVIEW_CHUNK_SIZE: Final = 16384
DEFAULT_PREVIEW_DURATION: Final = 30
MIN_PREVIEW_DURATION: Final = 5
MAX_PREVIEW_DURATION: Final = 45

# Non-seekable media types
NON_SEEKABLE_MEDIA_TYPES: Final[frozenset[str]] = frozenset({"radio", "audio_source"})

# WebSocket API commands
WS_SUBSCRIBE_STATE: Final = "ma_dj/subscribe_state"
WS_SET_CONFIG: Final = "ma_dj/set_config"
WS_TRIGGER_TRANSITION: Final = "ma_dj/trigger_transition"
WS_QUEUE_ACTION: Final = "ma_dj/queue_action"
WS_SET_VOLUME: Final = "ma_dj/set_volume"
WS_SELECT_PLAYER: Final = "ma_dj/select_player"
WS_SET_CROSSFADE: Final = "ma_dj/set_crossfade"
WS_TRANSPORT: Final = "ma_dj/transport"
WS_SEEK: Final = "ma_dj/seek"
WS_GET_WAVEFORM: Final = "ma_dj/get_waveform"

QUEUE_ACTIONS: Final[tuple[str, ...]] = (
    "move",
    "remove",
    "play_next",
    "add",
    "search",
    "playlists",
    "playlist_tracks",
)
TRANSPORT_COMMANDS: Final[tuple[str, ...]] = ("play", "pause", "play_pause")

# HA data keys
DATA_WS_REGISTERED: Final = f"{DOMAIN}_ws_registered"
DATA_VIEWS_REGISTERED: Final = f"{DOMAIN}_views_registered"
DATA_PANEL_REGISTERED: Final = f"{DOMAIN}_panel_registered"
DATA_STATIC_REGISTERED: Final = f"{DOMAIN}_static_registered"
DATA_PREVIEW_VIEW: Final = f"{DOMAIN}_preview_view"
