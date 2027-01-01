"""Constants for the Music Assistant DJ Desk integration."""

from __future__ import annotations

import os
from typing import Any, Final

DOMAIN: Final = "ma_dj"
VERSION: Final = "0.6.6"

# Frontend / sidebar panel registration
FRONTEND_DIR: Final = os.path.join(os.path.dirname(__file__), "frontend")
PWA_DIR: Final = os.path.join(FRONTEND_DIR, "pwa")
STATIC_URL_BASE: Final = "/ma_dj_static"
PANEL_URL_PATH: Final = "ma-dj"
PANEL_TITLE: Final = "DJ Desk"
PANEL_ICON: Final = "mdi:disc-player"
PANEL_WEBCOMPONENT: Final = "ma-dj-panel"
PANEL_JS_FILENAME: Final = "ma-dj-panel.js"

# Standalone PWA hosting & OAuth2 CORS proxy
PWA_URL_PATH: Final = "/ma-dj-app"
PWA_OAUTH_TOKEN_PATH: Final = f"{PWA_URL_PATH}/oauth/token"
OFFICIAL_PWA_BASE_URL: Final = "https://ma-dj.vs-net.uk"
OFFICIAL_PWA_ORIGINS: Final[tuple[str, ...]] = (
    "https://ma-dj.vs-net.uk",
    "https://vitals5.github.io",
)

# HTTP proxy views (Zero-CORS, authenticated)
PREVIEW_PROXY_URL: Final = "/api/ma_dj/preview"
IMAGE_PROXY_URL: Final = "/api/ma_dj/image"

# Guest Mode API paths (party-session authenticated, strictly isolated from HA auth)
GUEST_API_BASE: Final = "/api/ma_dj/guest"
GUEST_SESSION_URL: Final = f"{GUEST_API_BASE}/session"
GUEST_STATE_URL: Final = f"{GUEST_API_BASE}/state"
GUEST_EVENTS_URL: Final = f"{GUEST_API_BASE}/events"
GUEST_SEARCH_URL: Final = f"{GUEST_API_BASE}/search"
GUEST_REQUEST_URL: Final = f"{GUEST_API_BASE}/request"
GUEST_VOTE_URL: Final = f"{GUEST_API_BASE}/vote"
GUEST_SKIP_URL: Final = f"{GUEST_API_BASE}/skip"
GUEST_IMAGE_URL: Final = f"{GUEST_API_BASE}/image"

# Guest Mode storage, cookies & defaults
GUEST_STORAGE_KEY: Final = "ma_dj_guest_state"
GUEST_STORAGE_VERSION: Final = 1
GUEST_COOKIE_NAME: Final = "ma_dj_guest_session"
GUEST_DEFAULT_PARTY_NAME: Final = "DJ Desk Party"
GUEST_ACTIVE_WINDOW_SECONDS: Final = 900.0
GUEST_BRUTEFORCE_MAX_ATTEMPTS: Final = 10
GUEST_BRUTEFORCE_WINDOW_SECONDS: Final = 60.0
GUEST_SEARCH_LIMIT: Final = 20
GUEST_SEARCH_MAX_PER_MIN: Final = 20
GUEST_MAX_INBOX_ITEMS: Final = 100

DEFAULT_GUEST_PERMISSIONS: Final[dict[str, bool]] = {
    "guest_allow_queue_add": True,
    "guest_require_approval": False,
    "guest_allow_play_next": False,
    "guest_allow_load_deck_b": False,
    "guest_allow_skip": False,
}

DEFAULT_GUEST_COOLDOWNS: Final[dict[str, int]] = {
    "request_cooldown_seconds": 300,
    "skip_track_min_elapsed_seconds": 30,
    "skip_global_cooldown_seconds": 60,
    "skip_guest_cooldown_seconds": 900,
}

GUEST_REQUEST_ACTIONS: Final[tuple[str, ...]] = ("add", "play_next", "load_deck_b")
GUEST_INBOX_DECISIONS: Final[tuple[str, ...]] = ("approve", "reject")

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
CONF_DJ_LIVE_TRANSITIONS: Final = "dj_live_transitions"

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
    CONF_DJ_LIVE_TRANSITIONS: False,
}

ALLOWED_DJ_CONFIG_KEYS: Final[frozenset[str]] = frozenset(DEFAULT_DJ_CONFIG.keys())

# Reconnect backoff (seconds)
RECONNECT_INITIAL_DELAY: Final = 1.0
RECONNECT_MAX_DELAY: Final = 30.0
PLAYERS_SYNC_INTERVAL_SECONDS: Final = 45.0
PLAYERS_EMPTY_SYNC_INTERVAL_SECONDS: Final = 10.0
PLAYERS_REFRESH_MIN_INTERVAL_SECONDS: Final = 5.0

# Status indicators
OUTRO_ARMED_WINDOW_SECONDS: Final = 25.0
INTRO_SKIP_OFFSET_THRESHOLD: Final = 0.5
BPM_FETCH_CONCURRENCY: Final = 3
WAVEFORM_DEFAULT_BINS: Final = 160
PREVIEW_CHUNK_SIZE: Final = 16384
DEFAULT_PREVIEW_DURATION: Final = 30
MIN_PREVIEW_DURATION: Final = 5
MAX_PREVIEW_DURATION: Final = 45
LIVE_PREVIEW_MAX_SECONDS: Final = 600
MIN_SEARCH_YEAR: Final = 1900
MAX_SEARCH_YEAR: Final = 2100
LIBRARY_FILTER_PAGE_SIZE: Final = 500
LIBRARY_FILTER_TRACK_MAX_PAGES: Final = 12
LIBRARY_FILTER_ALBUM_MAX_PAGES: Final = 6

# Non-seekable media types
NON_SEEKABLE_MEDIA_TYPES: Final[frozenset[str]] = frozenset({"radio", "audio_source"})

# WebSocket API commands
WS_SUBSCRIBE_STATE: Final = "ma_dj/subscribe_state"
WS_SET_CONFIG: Final = "ma_dj/set_config"
WS_TRIGGER_TRANSITION: Final = "ma_dj/trigger_transition"
WS_QUEUE_ACTION: Final = "ma_dj/queue_action"
WS_SET_VOLUME: Final = "ma_dj/set_volume"
WS_SELECT_PLAYER: Final = "ma_dj/select_player"
WS_REFRESH_PLAYERS: Final = "ma_dj/refresh_players"
WS_SET_CROSSFADE: Final = "ma_dj/set_crossfade"
WS_TRANSPORT: Final = "ma_dj/transport"
WS_SEEK: Final = "ma_dj/seek"
WS_GET_WAVEFORM: Final = "ma_dj/get_waveform"
WS_SET_DECK_B: Final = "ma_dj/set_deck_b"
WS_GUEST_CONFIG_GET: Final = "ma_dj/guest_config_get"
WS_GUEST_CONFIG_SET: Final = "ma_dj/guest_config_set"
WS_GUEST_ROTATE_TOKEN: Final = "ma_dj/guest_rotate_token"
WS_GUEST_INBOX_ACTION: Final = "ma_dj/guest_inbox_action"
WS_QUEUE_PIN_ITEM: Final = "ma_dj/queue_pin_item"

QUEUE_PAGE_SIZE: Final = 500
QUEUE_MAX_PAGES: Final = 20

REPEAT_MODES: Final[tuple[str, ...]] = ("off", "one", "all")

QUEUE_ACTIONS: Final[tuple[str, ...]] = (
    "move",
    "remove",
    "clear",
    "play_next",
    "load_deck_b",
    "stage_next",
    "clear_set",
    "add",
    "shuffle",
    "repeat",
    "search",
    "playlists",
    "playlist_tracks",
    "album_tracks",
    "radios",
    "radio_genres",
    "music_genres",
    "browse",
)
SEARCH_MEDIA_TYPES: Final[tuple[str, ...]] = ("track", "radio", "playlist", "album")
RADIO_PROVIDER_DOMAINS: Final[frozenset[str]] = frozenset(
    {
        "radiobrowser",
        "tunein",
        "radioparadise",
        "iheartradio",
        "abc_radio_network",
        "ai_radio",
        "orf_radiothek",
        "sverigesradio",
        "mammamiradio",
        "radio_playlist",
    }
)
TRANSPORT_COMMANDS: Final[tuple[str, ...]] = ("play", "pause", "play_pause")

# HA data keys
DATA_WS_REGISTERED: Final = f"{DOMAIN}_ws_registered"
DATA_VIEWS_REGISTERED: Final = f"{DOMAIN}_views_registered"
DATA_PWA_VIEWS_REGISTERED: Final = f"{DOMAIN}_pwa_views_registered"
DATA_GUEST_VIEWS_REGISTERED: Final = f"{DOMAIN}_guest_views_registered"
DATA_PANEL_REGISTERED: Final = f"{DOMAIN}_panel_registered"
DATA_STATIC_REGISTERED: Final = f"{DOMAIN}_static_registered"
DATA_PREVIEW_VIEW: Final = f"{DOMAIN}_preview_view"
