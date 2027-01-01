"""Coordinator managing the Music Assistant WebSocket client and DJ state."""

from __future__ import annotations

import asyncio
import base64
import contextlib
import logging
import math
import re
import time
from collections.abc import Callable
from datetime import date, datetime
from typing import Any
from urllib.parse import quote, urlparse

from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator

from .const import (
    ALLOWED_DJ_CONFIG_KEYS,
    BPM_FETCH_CONCURRENCY,
    CONF_CROSSFADE_DURATION,
    CONF_CROSSFADE_ON_SKIP,
    CONF_DJ_ADAPTIVE_TRANSITIONS,
    CONF_DJ_BPM_SYNC,
    CONF_DJ_INTRO_SKIP_MAX_SECONDS,
    CONF_DJ_INTRO_SKIP_MODE,
    CONF_DJ_LIVE_TRANSITIONS,
    CONF_DJ_MODE_ENABLED,
    CONF_DJ_OUTRO_TRIM_MODE,
    CONF_DJ_TRANSITION_PRESET,
    CONF_FLOW_MASTER_LIMITER,
    DATA_PREVIEW_VIEW,
    DEFAULT_DJ_CONFIG,
    DEFAULT_PREVIEW_DURATION,
    DJ_INTRO_SKIP_MODES,
    DJ_OUTRO_TRIM_MODES,
    DJ_TRANSITION_PRESETS,
    DOMAIN,
    IMAGE_PROXY_URL,
    INTRO_SKIP_OFFSET_THRESHOLD,
    LIBRARY_FILTER_ALBUM_MAX_PAGES,
    LIBRARY_FILTER_PAGE_SIZE,
    LIBRARY_FILTER_TRACK_MAX_PAGES,
    LIVE_PREVIEW_MAX_SECONDS,
    MA_CORE_DOMAIN_PLAYER_QUEUES,
    MAX_CROSSFADE_DURATION,
    MAX_INTRO_SKIP_MAX_SECONDS,
    MAX_PREVIEW_DURATION,
    MAX_SEARCH_YEAR,
    MIN_CROSSFADE_DURATION,
    MIN_INTRO_SKIP_MAX_SECONDS,
    MIN_PREVIEW_DURATION,
    MIN_SEARCH_YEAR,
    NON_SEEKABLE_MEDIA_TYPES,
    OUTRO_ARMED_WINDOW_SECONDS,
    PLAYERS_EMPTY_SYNC_INTERVAL_SECONDS,
    PLAYERS_REFRESH_MIN_INTERVAL_SECONDS,
    PLAYERS_SYNC_INTERVAL_SECONDS,
    QUEUE_MAX_PAGES,
    QUEUE_PAGE_SIZE,
    RADIO_PROVIDER_DOMAINS,
    RECONNECT_INITIAL_DELAY,
    RECONNECT_MAX_DELAY,
    REPEAT_MODES,
    SEARCH_MEDIA_TYPES,
    WAVEFORM_DEFAULT_BINS,
)
from .guest_manager import GuestManager

_LOGGER = logging.getLogger(__name__)

_BOOL_CONFIG_KEYS: frozenset[str] = frozenset(
    {
        CONF_DJ_MODE_ENABLED,
        CONF_FLOW_MASTER_LIMITER,
        CONF_CROSSFADE_ON_SKIP,
        CONF_DJ_ADAPTIVE_TRANSITIONS,
        CONF_DJ_BPM_SYNC,
        CONF_DJ_LIVE_TRANSITIONS,
    }
)


def _get_field(obj: Any, key: str, default: Any = None) -> Any:
    """Safely read an attribute or dictionary key."""
    if obj is None:
        return default
    if isinstance(obj, dict):
        return obj.get(key, default)
    return getattr(obj, key, default)


def _enum_str(val: Any, default: str = "") -> str:
    """Convert an enum or string value into a lowercase string."""
    if val is None:
        return default
    raw = getattr(val, "value", val)
    return str(raw) if raw is not None else default


def _float_or_none(val: Any) -> float | None:
    """Convert a finite numeric value to float, else return None."""
    if val is None or isinstance(val, bool):
        return None
    try:
        num = float(val)
    except (TypeError, ValueError):
        return None
    return num if math.isfinite(num) else None


def parse_track_uri(uri: str | None) -> tuple[str | None, str | None]:
    """Parse a Music Assistant URI (`provider://media_type/item_id`) into `(provider, item_id)`."""
    if not uri or "://" not in uri:
        return None, None
    provider, rest = uri.split("://", 1)
    parts = rest.split("/", 1)
    if len(parts) == 2 and provider and parts[1]:
        return provider, parts[1]
    return None, None


def extract_config_values(raw_config: Any) -> dict[str, Any]:
    """Normalize a MA CoreConfig object or dictionary into plain DJ config values."""
    result = dict(DEFAULT_DJ_CONFIG)
    values = _get_field(raw_config, "values", raw_config)
    if not isinstance(values, dict):
        return result
    for key in ALLOWED_DJ_CONFIG_KEYS:
        if key not in values:
            continue
        raw_entry = values[key]
        val = _get_field(raw_entry, "value", raw_entry) if not isinstance(raw_entry, (bool, int, float, str, type(None))) else raw_entry
        if key in _BOOL_CONFIG_KEYS:
            result[key] = bool(val)
        elif key == CONF_CROSSFADE_DURATION:
            num = _float_or_none(val)
            if num is not None:
                result[key] = max(MIN_CROSSFADE_DURATION, min(MAX_CROSSFADE_DURATION, round(num)))
        elif key == CONF_DJ_INTRO_SKIP_MAX_SECONDS:
            num = _float_or_none(val)
            if num is not None:
                result[key] = max(
                    MIN_INTRO_SKIP_MAX_SECONDS, min(MAX_INTRO_SKIP_MAX_SECONDS, round(num))
                )
        elif (
            (key == CONF_DJ_TRANSITION_PRESET and isinstance(val, str) and val in DJ_TRANSITION_PRESETS)
            or (key == CONF_DJ_INTRO_SKIP_MODE and isinstance(val, str) and val in DJ_INTRO_SKIP_MODES)
            or (key == CONF_DJ_OUTRO_TRIM_MODE and isinstance(val, str) and val in DJ_OUTRO_TRIM_MODES)
        ):
            result[key] = val
    return result


def validate_dj_config_updates(values: dict[str, Any]) -> dict[str, Any]:
    """Validate and coerce DJ configuration updates before sending to MA."""
    if not isinstance(values, dict) or not values:
        raise ValueError("Configuration update must be a non-empty dict")
    cleaned: dict[str, Any] = {}
    for key, val in values.items():
        if key not in ALLOWED_DJ_CONFIG_KEYS:
            raise ValueError(f"Unsupported DJ config key: {key}")
        if key in _BOOL_CONFIG_KEYS:
            if not isinstance(val, bool):
                raise ValueError(f"'{key}' must be a boolean")
            cleaned[key] = val
        elif key == CONF_CROSSFADE_DURATION:
            if isinstance(val, bool) or not isinstance(val, (int, float)):
                raise ValueError(f"'{key}' must be an integer")
            int_val = round(val)
            if not (MIN_CROSSFADE_DURATION <= int_val <= MAX_CROSSFADE_DURATION):
                raise ValueError(
                    f"'{key}' must be between {MIN_CROSSFADE_DURATION} and {MAX_CROSSFADE_DURATION}"
                )
            cleaned[key] = int_val
        elif key == CONF_DJ_INTRO_SKIP_MAX_SECONDS:
            if isinstance(val, bool) or not isinstance(val, (int, float)):
                raise ValueError(f"'{key}' must be an integer")
            int_val = round(val)
            if not (MIN_INTRO_SKIP_MAX_SECONDS <= int_val <= MAX_INTRO_SKIP_MAX_SECONDS):
                raise ValueError(
                    f"'{key}' must be between {MIN_INTRO_SKIP_MAX_SECONDS} and {MAX_INTRO_SKIP_MAX_SECONDS}"
                )
            cleaned[key] = int_val
        elif key == CONF_DJ_TRANSITION_PRESET:
            if val not in DJ_TRANSITION_PRESETS:
                raise ValueError(f"Invalid transition preset: {val}")
            cleaned[key] = str(val)
        elif key == CONF_DJ_INTRO_SKIP_MODE:
            if val not in DJ_INTRO_SKIP_MODES:
                raise ValueError(f"Invalid intro skip mode: {val}")
            cleaned[key] = str(val)
        elif key == CONF_DJ_OUTRO_TRIM_MODE:
            if val not in DJ_OUTRO_TRIM_MODES:
                raise ValueError(f"Invalid outro trim mode: {val}")
            cleaned[key] = str(val)
    return cleaned


def downsample_waveform(samples: list[float] | None, bins: int = WAVEFORM_DEFAULT_BINS) -> list[float] | None:
    """Downsample a waveform array to `bins` normalized values in `[0.0, 1.0]`."""
    if not samples or bins <= 0:
        return None
    n = len(samples)
    if n <= bins:
        return [round(max(0.0, min(1.0, float(s))), 3) for s in samples]
    bucket_size = n / bins
    out: list[float] = []
    for i in range(bins):
        start = int(i * bucket_size)
        end = max(start + 1, int((i + 1) * bucket_size))
        window = samples[start:end]
        peak = max(float(v) for v in window) if window else 0.0
        out.append(round(max(0.0, min(1.0, peak)), 3))
    return out


_YEAR_PREFIX_RE = re.compile(r"^\s*(\d{4})\b")


def _parse_year_value(raw: Any) -> int | None:
    """Parse a 4-digit year integer within configured bounds."""
    if raw is None or isinstance(raw, bool):
        return None
    year: int | None = None
    if isinstance(raw, (datetime, date)):
        year = raw.year
    elif isinstance(raw, int):
        year = raw
    elif isinstance(raw, str):
        match = _YEAR_PREFIX_RE.match(raw)
        if match:
            year = int(match.group(1))
    if year is not None and MIN_SEARCH_YEAR <= year <= MAX_SEARCH_YEAR:
        return year
    return None


def _extract_item_year(item: Any) -> int | None:
    """Extract a release year from album/track fields or metadata.release_date."""
    album = _get_field(item, "album")
    metadata = _get_field(item, "metadata")
    for candidate in (
        _get_field(item, "year"),
        _get_field(album, "year"),
        _get_field(metadata, "release_date"),
        _get_field(item, "release_date"),
    ):
        year = _parse_year_value(candidate)
        if year is not None:
            return year
    return None


def _extract_item_genres(item: Any) -> list[str]:
    """Extract up to 5 deduplicated non-empty genre labels from item metadata."""
    metadata = _get_field(item, "metadata")
    raw_genres = _get_field(metadata, "genres")
    if not isinstance(raw_genres, (list, tuple, set)):
        return []
    result: list[str] = []
    seen: set[str] = set()
    for entry in raw_genres:
        label = str(entry or "").strip()
        low = label.lower()
        if label and low not in seen:
            seen.add(low)
            result.append(label)
            if len(result) >= 5:
                break
    return result


def _normalize_year_bounds(year_from: Any, year_to: Any) -> tuple[int | None, int | None]:
    """Parse and order optional year range bounds."""
    y_from = _parse_year_value(year_from)
    y_to = _parse_year_value(year_to)
    if y_from is not None and y_to is not None and y_from > y_to:
        return y_to, y_from
    return y_from, y_to


def _year_matches(year: int | None, year_from: int | None, year_to: int | None) -> bool:
    """Return True when `year` satisfies the optional inclusive year bounds."""
    if year_from is None and year_to is None:
        return True
    if year is None:
        return False
    if year_from is not None and year < year_from:
        return False
    return not (year_to is not None and year > year_to)


def _compose_provider_filter_query(
    query: str,
    genre_name: str,
    year_from: int | None,
    year_to: int | None,
) -> str:
    """Build a free-text search query combining query, genre name, and year/decade."""
    parts: list[str] = []
    clean_query = query.strip()
    if clean_query:
        parts.append(clean_query)
    clean_genre = genre_name.strip()
    if clean_genre and clean_genre.lower() not in clean_query.lower():
        parts.append(clean_genre)
    year_term = ""
    if year_from is not None and year_to is not None:
        if year_from == year_to:
            year_term = str(year_from)
        elif year_from % 10 == 0 and year_to == year_from + 9:
            if 1950 <= year_from <= 1999:
                year_term = f"{year_from % 100}s"
            elif year_from >= 2000:
                year_term = f"{year_from}s"
            else:
                year_term = f"{year_from}-{year_to}"
        else:
            year_term = f"{year_from}-{year_to}"
    elif year_from is not None:
        year_term = str(year_from)
    elif year_to is not None:
        year_term = str(year_to)
    if year_term and year_term.lower() not in clean_query.lower():
        parts.append(year_term)
    return " ".join(parts).strip()


def _split_title_artist(item: Any) -> tuple[str, str, str | None]:
    """Extract `(title, artist, album)` from a QueueItem or MediaItem."""
    media_item = _get_field(item, "media_item")
    target = media_item if media_item is not None else item
    raw_name = str(_get_field(item, "name", "") or "")
    title = str(_get_field(media_item, "name", "") or "") or raw_name
    artist = ""
    album: str | None = None

    if target is not None:
        artists = _get_field(target, "artists") or []
        if isinstance(artists, (list, tuple)):
            names = [str(_get_field(a, "name", "")) for a in artists if _get_field(a, "name")]
            artist = ", ".join(names)
        if not artist:
            artist = str(_get_field(target, "artist_str", "") or "")
        alb = _get_field(target, "album")
        if alb is not None:
            alb_name = _get_field(alb, "name")
            if alb_name:
                album = str(alb_name)

    if not artist and " - " in raw_name and _extract_media_type(item) == "track":
        parts = raw_name.split(" - ", 1)
        artist, parsed_title = parts[0].strip(), parts[1].strip()
        if not _get_field(media_item, "name"):
            title = parsed_title

    return title, artist, album


def _extract_concrete_provider_mappings(item: Any) -> list[tuple[str, str]]:
    """Extract ordered, deduplicated non-'library' `(provider, item_id)` references."""
    refs: list[tuple[str, str]] = []
    seen: set[tuple[str, str]] = set()

    def _add(prov: Any, iid: Any) -> None:
        if not prov or not iid:
            return
        p_str, i_str = str(prov), str(iid)
        if p_str.lower() == "library":
            return
        pair = (p_str, i_str)
        if pair not in seen:
            seen.add(pair)
            refs.append(pair)

    media_item = _get_field(item, "media_item")
    target = media_item if media_item is not None else item

    # Prefer available provider_mappings first, then unavailable mappings as fallback
    mappings = _get_field(target, "provider_mappings") or []
    available_maps = [m for m in mappings if _get_field(m, "available", True)]
    other_maps = [m for m in mappings if not _get_field(m, "available", True)]
    for mapping in (*available_maps, *other_maps):
        _add(
            _get_field(mapping, "provider_instance") or _get_field(mapping, "provider_domain"),
            _get_field(mapping, "item_id"),
        )

    streamdetails = _get_field(item, "streamdetails")
    if streamdetails is not None:
        _add(_get_field(streamdetails, "provider"), _get_field(streamdetails, "item_id"))

    origin = _get_field(item, "origin")
    if origin is not None:
        _add(_get_field(origin, "provider_instance"), _get_field(origin, "item_id"))

    _add(_get_field(target, "provider"), _get_field(target, "item_id"))

    uri = _get_field(media_item, "uri") or _get_field(item, "uri")
    parsed_p, parsed_i = parse_track_uri(str(uri) if uri else None)
    _add(parsed_p, parsed_i)

    return refs


def _extract_provider_item_id(item: Any) -> tuple[str | None, str | None]:
    """Resolve `(provider, item_id)` preferring concrete non-'library' mappings."""
    concrete = _extract_concrete_provider_mappings(item)
    if concrete:
        return concrete[0]

    media_item = _get_field(item, "media_item")
    target = media_item if media_item is not None else item
    provider = _get_field(target, "provider")
    item_id = _get_field(target, "item_id")
    if provider and item_id:
        return str(provider), str(item_id)

    uri = _get_field(media_item, "uri") or _get_field(item, "uri")
    return parse_track_uri(str(uri) if uri else None)


def _extract_media_type(item: Any) -> str:
    """Resolve the lowercase media type string for a QueueItem or MediaItem."""
    if item is None:
        return "track"
    media_item = _get_field(item, "media_item")
    streamdetails = _get_field(item, "streamdetails")
    raw = _enum_str(
        _get_field(media_item, "media_type")
        or _get_field(streamdetails, "media_type")
        or _get_field(item, "media_type")
    ).lower()
    if raw:
        return raw
    uri = str(_get_field(media_item, "uri") or _get_field(item, "uri") or "").lower()
    if "://radio/" in uri:
        return "radio"
    if "://audio_source/" in uri:
        return "audio_source"
    if "://playlist/" in uri:
        return "playlist"
    if "://album/" in uri:
        return "album"
    return "track"


def _extract_stream_title(item: Any) -> str | None:
    """Extract an optional live ICY/HLS stream title from streamdetails."""
    streamdetails = _get_field(item, "streamdetails")
    raw = _get_field(streamdetails, "stream_title")
    if isinstance(raw, str):
        cleaned = raw.strip()
        if cleaned:
            return cleaned
    return None


def _is_item_live(item: Any) -> bool:
    """Return True for internet radio, realtime streams, and unknown-length non-track sources."""
    if item is None:
        return False
    media_type = _extract_media_type(item)
    if media_type in NON_SEEKABLE_MEDIA_TYPES:
        return True
    streamdetails = _get_field(item, "streamdetails")
    if bool(_get_field(streamdetails, "is_realtime", False)):
        return True
    if media_type == "track":
        if streamdetails is None:
            return False
        stream_type = _enum_str(_get_field(streamdetails, "stream_type")).lower()
        provider, _ = _extract_provider_item_id(item)
        media_item = _get_field(item, "media_item")
        uri = str(_get_field(media_item, "uri") or _get_field(item, "uri") or "").lower()
        if (
            stream_type == "local_file"
            or (provider and provider.lower().startswith("filesystem"))
            or uri.startswith("filesystem")
        ):
            return False
    media_item = _get_field(item, "media_item")
    duration = _float_or_none(
        _get_field(item, "duration")
        or _get_field(media_item, "duration")
        or _get_field(streamdetails, "duration")
    )
    return duration is None or duration <= 0


def _is_item_single_stream(item: Any, single_stream_providers: set[str]) -> bool:
    """Return True if the item belongs to a single-concurrent-stream provider."""
    if item is None:
        return False
    streamdetails = _get_field(item, "streamdetails")
    media_item = _get_field(item, "media_item")
    if bool(_get_field(streamdetails, "single_stream_only", False)):
        return True
    if bool(_get_field(media_item, "single_stream_only", False)):
        return True
    if bool(_get_field(item, "single_stream_only", False)):
        return True
    sd_data = _get_field(streamdetails, "data")
    if isinstance(sd_data, dict) and sd_data.get("single_stream_only") is True:
        return True
    if not single_stream_providers:
        return False
    provider, _ = _extract_provider_item_id(item)
    return bool(provider and provider in single_stream_providers)


def _is_item_seekable(item: Any) -> bool:
    """Return False for live radio, live audio sources, realtime streams, or unknown duration."""
    if item is None or _is_item_live(item):
        return False
    streamdetails = _get_field(item, "streamdetails")
    if _get_field(streamdetails, "allow_seek", True) is False:
        return False
    media_item = _get_field(item, "media_item")
    duration = _float_or_none(
        _get_field(item, "duration")
        or _get_field(media_item, "duration")
        or _get_field(streamdetails, "duration")
    )
    return duration is not None and duration > 0


def _pick_best_image(images: Any) -> Any | None:
    """Prefer a thumb image carrying `proxy_id`, then any `proxy_id`, then thumb, then first."""
    if not images:
        return None
    best_thumb_proxy = None
    best_proxy = None
    best_thumb = None
    first = None
    for img in images:
        if img is None:
            continue
        if first is None:
            first = img
        has_proxy = bool(_get_field(img, "proxy_id"))
        img_type = _enum_str(_get_field(img, "type")).lower()
        if has_proxy and img_type == "thumb" and best_thumb_proxy is None:
            best_thumb_proxy = img
        elif has_proxy and best_proxy is None:
            best_proxy = img
        elif img_type == "thumb" and best_thumb is None:
            best_thumb = img
    return best_thumb_proxy or best_proxy or best_thumb or first


def _build_proxy_image_url(item: Any, ma_url: str, size: int = 256) -> str | None:
    """Construct a local HA-proxied image URL for MA-hosted images."""
    media_item = _get_field(item, "media_item")
    album = _get_field(media_item, "album") if media_item is not None else None
    candidates = [
        _get_field(item, "image"),
        _get_field(media_item, "image"),
        _get_field(album, "image"),
        _pick_best_image(_get_field(_get_field(media_item, "metadata"), "images")),
        _pick_best_image(_get_field(_get_field(album, "metadata"), "images")),
        _pick_best_image(_get_field(_get_field(item, "metadata"), "images")),
    ]

    base = urlparse(ma_url)
    for image in candidates:
        if image is None:
            continue
        path = _get_field(image, "path")
        proxy_id = _get_field(image, "proxy_id")
        provider = _get_field(image, "provider")
        remotely_accessible = bool(_get_field(image, "remotely_accessible", False))

        raw_url: str | None = None
        if proxy_id:
            raw_url = f"{ma_url}/imageproxy/{quote(str(proxy_id), safe='')}?size={size}"
        elif path:
            path_str = str(path)
            if remotely_accessible and path_str.startswith(("http://", "https://")):
                return path_str
            if path_str.startswith("/"):
                raw_url = f"{ma_url}{path_str}"
            elif provider:
                encoded = quote(quote(path_str, safe=""), safe="")
                raw_url = f"{ma_url}/imageproxy?path={encoded}&provider={quote(str(provider), safe='')}&size={size}"
            elif path_str.startswith(("http://", "https://")):
                raw_url = path_str

        if not raw_url:
            continue
        target = urlparse(raw_url)
        if target.scheme == base.scheme and (target.hostname or "").lower() == (base.hostname or "").lower():
            # Use unpadded base64url so HA's async_sign_path / yarl never alters encoded characters.
            b64 = base64.urlsafe_b64encode(raw_url.encode("utf-8")).decode("ascii").rstrip("=")
            return f"{IMAGE_PROXY_URL}?b64={b64}"
        return raw_url
    return None


class MaDjCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    """Coordinates live Music Assistant state, DJ config, BPM cache, and actions."""

    def __init__(
        self,
        hass: HomeAssistant,
        ma_url: str,
        ma_token: str | None = None,
        default_player: str | None = None,
        client_factory: Callable[..., Any] | None = None,
    ) -> None:
        """Initialize the coordinator."""
        super().__init__(hass, _LOGGER, name=DOMAIN)
        self.ma_url = ma_url.strip().rstrip("/")
        self.ma_token = ma_token.strip() if ma_token and ma_token.strip() else None
        self.default_player = default_player or None
        self._client_factory = client_factory

        self._client: Any = None
        self._unsub_events: Callable[[], None] | None = None
        self._listener_task: asyncio.Task[None] | None = None
        self._client_listen_task: asyncio.Task[None] | None = None
        self._player_sync_task: asyncio.Task[None] | None = None
        self._player_sync_stop = asyncio.Event()
        self._players_refresh_task: asyncio.Task[None] | None = None
        self._last_players_refresh: float = 0.0
        self._bg_tasks: set[asyncio.Task[Any]] = set()
        self._stopping = False

        # Connection state
        self._connected = False
        self._reconnecting = False
        self._reconnect_attempt = 0
        self._last_error: str | None = None

        # Cached MA state
        self._players: dict[str, Any] = {}
        self._last_known_volume: dict[str, int] = {}
        self._volume_refresh_tasks: dict[str, asyncio.Task[None]] = {}
        self._queues: dict[str, Any] = {}
        self._queue_items: dict[str, list[Any]] = {}
        self._queue_items_offset: dict[str, int] = {}
        self._dj_config: dict[str, Any] = dict(DEFAULT_DJ_CONFIG)
        self._selected_queue_id: str | None = self.default_player
        self._preferred_queue_id: str | None = self.default_player
        self._selected_deck_b_item_id: str | None = None
        self._active_transition: dict[str, Any] | None = None
        self._transition_watchdog_task: asyncio.Task[None] | None = None
        self._staged_item_ids: dict[str, list[str]] = {}
        self._last_guest_time_push: float = 0.0

        # Metadata / waveform caches keyed by track URI
        self._audio_meta_cache: dict[str, dict[str, Any]] = {}
        self._audio_meta_inflight: set[str] = set()
        self._audio_meta_sem = asyncio.Semaphore(BPM_FETCH_CONCURRENCY)
        self._waveform_cache: dict[str, list[float] | None] = {}
        self._item_ref_cache: dict[str, tuple[str, str]] = {}
        self._concrete_refs_cache: dict[str, list[tuple[str, str]]] = {}
        self._single_stream_providers: set[str] = set()
        self._music_providers: list[dict[str, Any]] = []
        self._music_genres_cache: list[dict[str, Any]] = []
        self._live_uris: set[str] = set()

        # HA WebSocket subscribers
        self._ws_listeners: list[Callable[[dict[str, Any]], None]] = []

        # Guest Mode manager (party token, votes, pins, inbox, cooldowns)
        self._guest_notifying = False
        self.guest_manager = GuestManager(hass, on_change=self._on_guest_state_changed)

    def _on_guest_state_changed(self) -> None:
        if self._guest_notifying:
            return
        self._guest_notifying = True
        try:
            self._emit_state()
        finally:
            self._guest_notifying = False

    def _create_client(self) -> Any:
        """Instantiate the MusicAssistantClient."""
        if self._client_factory is not None:
            return self._client_factory(self.ma_url, self.ma_token)
        from music_assistant_client import MusicAssistantClient

        session = async_get_clientsession(self.hass)
        return MusicAssistantClient(self.ma_url, session, token=self.ma_token)

    def register_ws_listener(self, callback: Callable[[dict[str, Any]], None]) -> Callable[[], None]:
        """Register a listener notified on every state snapshot update."""
        self._ws_listeners.append(callback)

        def _unsubscribe() -> None:
            if callback in self._ws_listeners:
                self._ws_listeners.remove(callback)

        return _unsubscribe

    @property
    def selected_deck_b_id(self) -> str | None:
        """Return the host- or guest-selected Deck B queue item ID, if any."""
        return self._selected_deck_b_item_id

    def set_selected_deck_b(self, queue_item_id: str | None, *, emit: bool = True) -> None:
        """Set or clear the explicitly selected Deck B item and notify listeners."""
        cleaned = str(queue_item_id).strip() if queue_item_id else None
        if cleaned is not None:
            snapshot = self.build_state_snapshot()
            upcoming_ids = {
                str(it.get("queue_item_id") or "")
                for it in (snapshot.get("queue_items") or [])
            }
            if cleaned not in upcoming_ids:
                cleaned = None
        if (
            cleaned is not None
            and self._active_transition is not None
            and cleaned != self._active_transition["target_item_id"]
        ):
            self._clear_active_transition()
        changed = cleaned != self._selected_deck_b_item_id
        self._selected_deck_b_item_id = cleaned
        if emit and changed:
            self._emit_state()

    def _clear_active_transition(self) -> bool:
        """Clear any active flow transition pin and cancel its watchdog task."""
        had_transition = self._active_transition is not None
        self._active_transition = None
        task = self._transition_watchdog_task
        if task is not None:
            self._transition_watchdog_task = None
            if task is not asyncio.current_task() and not task.done():
                task.cancel()
        return had_transition

    def _start_transition_watchdog(self, initial_delay: float) -> None:
        """Schedule background reconciliation so Deck B unlocks when the transition finishes."""
        existing = self._transition_watchdog_task
        if existing is not None and existing is not asyncio.current_task() and not existing.done():
            existing.cancel()

        async def _watchdog() -> None:
            try:
                await asyncio.sleep(max(0.2, initial_delay))
                while self._active_transition is not None and not self._stopping:
                    if self._reconcile_active_transition():
                        self._emit_state()
                        return
                    await asyncio.sleep(2.0)
            except asyncio.CancelledError:
                return
            finally:
                if self._transition_watchdog_task is asyncio.current_task():
                    self._transition_watchdog_task = None

        self._transition_watchdog_task = asyncio.create_task(_watchdog())

    def _reconcile_active_transition(self) -> bool:
        """Return True and clear active transition once Deck B should advance to Song C."""
        tr = self._active_transition
        if tr is None:
            return False
        if tr["queue_id"] != self._selected_queue_id:
            self._clear_active_transition()
            return True
        queue = self._queues.get(tr["queue_id"])
        if queue is None:
            self._clear_active_transition()
            return True
        queue_state = _enum_str(_get_field(queue, "state"), "idle").lower()
        if queue_state in ("idle", "off"):
            self._clear_active_transition()
            return True

        cur_item = _get_field(queue, "current_item")
        if cur_item is None:
            cur_idx = _get_field(queue, "current_index")
            if isinstance(cur_idx, int):
                cur_item = self._get_queue_item_at(tr["queue_id"], cur_idx)
        cur_item_id = str(_get_field(cur_item, "queue_item_id") or "") or None

        wall_elapsed = time.time() - float(tr["started_at"])
        duration = float(tr["duration"])
        if wall_elapsed >= duration + 45.0:
            self._clear_active_transition()
            return True
        if cur_item_id == tr["source_item_id"]:
            return False
        if cur_item_id == tr["target_item_id"]:
            if wall_elapsed >= duration:
                self._clear_active_transition()
                return True
            return False
        if cur_item_id and cur_item_id not in (tr["source_item_id"], tr["target_item_id"]):
            self._clear_active_transition()
            return True
        return False

    def _emit_state(self, *, time_only: bool = False) -> dict[str, Any]:
        """Build state snapshot, update HA coordinator entities, and notify WS/SSE clients."""
        snapshot = self.build_state_snapshot()
        self.async_set_updated_data(snapshot)
        for listener in list(self._ws_listeners):
            try:
                listener(snapshot)
            except Exception:
                _LOGGER.debug("Error in MA DJ WS listener", exc_info=True)
        if not self._guest_notifying:
            now = time.monotonic()
            should_push_guests = (not time_only) or (
                now - self._last_guest_time_push >= 5.0
            )
            if should_push_guests:
                self._last_guest_time_push = now
                for guest_cb in list(self.guest_manager._change_listeners):
                    with contextlib.suppress(Exception):
                        guest_cb()
        return snapshot

    def _spawn_task(self, coro: Any) -> None:
        """Track a fire-and-forget task for clean shutdown."""
        task = asyncio.create_task(coro)
        self._bg_tasks.add(task)
        task.add_done_callback(self._bg_tasks.discard)

    async def async_start(self) -> None:
        """Connect to Music Assistant and begin listening with reconnect backoff."""
        self._stopping = False
        self._player_sync_stop.clear()
        await self.guest_manager.async_load()
        self.data = self.build_state_snapshot()
        try:
            await self._connect_and_sync()
        except Exception as err:
            _LOGGER.warning("Initial connection to Music Assistant failed: %s", err)
            self._connected = False
            self._reconnecting = True
            self._last_error = str(err)
            self._emit_state()

        if self._listener_task is None or self._listener_task.done():
            self._listener_task = asyncio.create_task(self._run_supervisor())

    async def async_stop(self) -> None:
        """Disconnect cleanly and cancel background tasks."""
        self._stopping = True
        self._player_sync_stop.set()
        self._clear_active_transition()
        if self._player_sync_task is not None:
            self._player_sync_task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await self._player_sync_task
            self._player_sync_task = None
        if self._players_refresh_task is not None:
            self._players_refresh_task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await self._players_refresh_task
            self._players_refresh_task = None
        for task in list(self._volume_refresh_tasks.values()):
            if not task.done():
                task.cancel()
        if self._volume_refresh_tasks:
            await asyncio.gather(*self._volume_refresh_tasks.values(), return_exceptions=True)
            self._volume_refresh_tasks.clear()
        if self._listener_task is not None:
            self._listener_task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await self._listener_task
            self._listener_task = None

        for task in list(self._bg_tasks):
            task.cancel()
        if self._bg_tasks:
            await asyncio.gather(*self._bg_tasks, return_exceptions=True)
            self._bg_tasks.clear()

        await self._disconnect_client()

    async def _disconnect_client(self) -> None:
        """Unsubscribe and disconnect the current MA client."""
        listen_task = self._client_listen_task
        self._client_listen_task = None
        if (
            listen_task is not None
            and listen_task is not asyncio.current_task()
            and not listen_task.done()
        ):
            listen_task.cancel()
            with contextlib.suppress(asyncio.CancelledError, Exception):
                await listen_task

        refresh_task = self._players_refresh_task
        self._players_refresh_task = None
        if (
            refresh_task is not None
            and refresh_task is not asyncio.current_task()
            and not refresh_task.done()
        ):
            refresh_task.cancel()
            with contextlib.suppress(asyncio.CancelledError, Exception):
                await refresh_task

        if self._unsub_events is not None:
            with contextlib.suppress(Exception):
                self._unsub_events()
            self._unsub_events = None
        if self._client is not None:
            with contextlib.suppress(Exception):
                await self._client.disconnect()
            self._client = None

    async def _connect_and_sync(self) -> None:
        """Connect to MA, subscribe to events, and pull initial state."""
        await self._disconnect_client()
        client = self._create_client()
        self._client = client

        await client.connect()
        # Newer MA dev builds can emit EventType values not yet present in the
        # installed music-assistant-client enum; ignore those instead of dropping WS.
        orig_handle_msg = getattr(client, "_handle_incoming_message", None)
        if callable(orig_handle_msg):

            def _safe_handle_incoming_message(raw: dict[str, Any]) -> None:
                try:
                    orig_handle_msg(raw)
                except (ValueError, KeyError) as err:
                    if isinstance(raw, dict) and "event" in raw:
                        _LOGGER.debug(
                            "Ignoring unsupported MA event %r: %s",
                            raw.get("event"),
                            err,
                        )
                        return
                    raise

            client._handle_incoming_message = _safe_handle_incoming_message

        if hasattr(client, "subscribe"):
            self._unsub_events = client.subscribe(self._handle_ma_event)

        # Start the client's listener loop before sending concurrent commands so
        # background metadata/player refreshes never collide on ws.receive().
        if hasattr(client, "_listening") and hasattr(client, "start_listening"):
            listen_task = asyncio.create_task(client.start_listening())
            self._client_listen_task = listen_task
            for _ in range(50):
                if getattr(client, "_listening", False) or listen_task.done():
                    break
                await asyncio.sleep(0.01)
            if listen_task.done():
                listen_task.result()

        await self._refresh_all_state()
        self._connected = True
        self._reconnecting = False
        self._reconnect_attempt = 0
        self._last_error = None
        self._last_players_refresh = time.monotonic()
        self._emit_state()

    def _ensure_player_sync_task(self) -> None:
        """Ensure periodic player/queue reconciliation runs while connected."""
        if self._stopping:
            return
        if self._player_sync_task is not None and not self._player_sync_task.done():
            return

        async def _run_player_sync_loop() -> None:
            while not self._stopping:
                interval = (
                    PLAYERS_EMPTY_SYNC_INTERVAL_SECONDS
                    if not self.get_eligible_players()
                    else PLAYERS_SYNC_INTERVAL_SECONDS
                )
                try:
                    await asyncio.wait_for(self._player_sync_stop.wait(), timeout=interval)
                    return
                except TimeoutError:
                    if self._connected and not self._stopping:
                        await self.async_refresh_players(force=False)

        self._player_sync_task = asyncio.create_task(_run_player_sync_loop())

    async def _run_supervisor(self) -> None:
        """Maintain the MA event stream with exponential backoff on disconnect."""
        delay = RECONNECT_INITIAL_DELAY
        while not self._stopping:
            if not self._connected:
                self._reconnecting = True
                self._reconnect_attempt += 1
                self._emit_state()
                try:
                    await self._connect_and_sync()
                    delay = RECONNECT_INITIAL_DELAY
                except asyncio.CancelledError:
                    raise
                except Exception as err:
                    self._connected = False
                    self._last_error = str(err)
                    _LOGGER.warning(
                        "MA DJ reconnect attempt %d failed (%s); retrying in %.1fs",
                        self._reconnect_attempt,
                        err,
                        delay,
                    )
                    self._emit_state()
                    await asyncio.sleep(delay)
                    delay = min(delay * 2, RECONNECT_MAX_DELAY)
                    continue

            self._ensure_player_sync_task()
            try:
                if self._client_listen_task is not None:
                    listen_task = self._client_listen_task
                    self._client_listen_task = None
                    try:
                        await listen_task
                    except asyncio.CancelledError:
                        if not listen_task.done():
                            listen_task.cancel()
                            with contextlib.suppress(asyncio.CancelledError, Exception):
                                await listen_task
                        raise
                elif self._client is not None and hasattr(self._client, "start_listening"):
                    await self._client.start_listening()
                # If start_listening returned normally while not stopping, treat as disconnect.
                if not self._stopping:
                    self._connected = False
                    self._reconnecting = True
                    self._last_error = "Connection closed by Music Assistant server"
                    self._emit_state()
            except asyncio.CancelledError:
                raise
            except Exception as err:
                if self._stopping:
                    return
                self._connected = False
                self._reconnecting = True
                self._last_error = str(err)
                _LOGGER.warning("MA DJ event stream disconnected: %s", err)
                self._emit_state()
                await asyncio.sleep(delay)
                delay = min(delay * 2, RECONNECT_MAX_DELAY)

    async def async_refresh_players(self, *, force: bool = False) -> bool:
        """Reconcile cached players and queues directly from Music Assistant."""
        if self._client is None or self._stopping or not self._connected:
            return False
        now = time.monotonic()
        if (
            not force
            and self.get_eligible_players()
            and (now - self._last_players_refresh) < PLAYERS_REFRESH_MIN_INTERVAL_SECONDS
        ):
            return False
        self._last_players_refresh = now
        client = self._client
        updated = False
        try:
            players = await client.send_command("players/all")
            if self._client is not client or self._stopping:
                return False
            if isinstance(players, list):
                self._players = {
                    str(_get_field(p, "player_id")): p
                    for p in players
                    if _get_field(p, "player_id")
                }
                updated = True
        except Exception as err:
            _LOGGER.debug("Failed to refresh players list: %s", err)
        try:
            queues = await client.send_command("player_queues/all")
            if self._client is not client or self._stopping:
                return False
            if isinstance(queues, list):
                self._queues = {
                    str(_get_field(q, "queue_id")): q
                    for q in queues
                    if _get_field(q, "queue_id")
                }
                updated = True
        except Exception as err:
            _LOGGER.debug("Failed to refresh player queues list: %s", err)
        if not updated:
            return False
        prev_selected = self._selected_queue_id
        self._ensure_selected_queue()
        if self._selected_queue_id and (
            self._selected_queue_id != prev_selected
            or not self._queue_items.get(self._selected_queue_id)
        ):
            await self._refresh_queue_items(self._selected_queue_id)
        self._emit_state()
        return True

    def request_players_refresh(self, *, force: bool = False) -> None:
        """Schedule a background player/queue reconciliation if none is currently running."""
        if self._stopping or not self._connected or self._client is None:
            return
        if self._players_refresh_task is not None and not self._players_refresh_task.done():
            return

        async def _run() -> None:
            try:
                await self.async_refresh_players(force=force)
            finally:
                if self._players_refresh_task is asyncio.current_task():
                    self._players_refresh_task = None

        self._players_refresh_task = asyncio.create_task(_run())

    async def _refresh_all_state(self) -> None:
        """Fetch players, queues, DJ core config, and active queue items."""
        if self._client is None:
            return
        players = await self._client.send_command("players/all") or []
        self._players = {
            str(_get_field(p, "player_id")): p for p in players if _get_field(p, "player_id")
        }

        queues = await self._client.send_command("player_queues/all") or []
        self._queues = {
            str(_get_field(q, "queue_id")): q for q in queues if _get_field(q, "queue_id")
        }

        try:
            core_cfg = await self._client.send_command(
                "config/core/get", domain=MA_CORE_DOMAIN_PLAYER_QUEUES
            )
            self._dj_config = extract_config_values(core_cfg)
        except Exception as err:
            _LOGGER.debug("Could not fetch player_queues core config: %s", err)

        try:
            providers: list[Any] = []
            try:
                providers = await self._client.send_command("providers") or []
            except Exception:
                providers = []
            if not providers:
                with contextlib.suppress(Exception):
                    providers = await self._client.send_command("providers/all") or []

            single_set: set[str] = set()
            music_providers: list[dict[str, Any]] = []
            for prov in providers:
                instance_id = str(_get_field(prov, "instance_id") or "").strip()
                domain = str(_get_field(prov, "domain") or "").strip().lower()
                max_streams = _get_field(prov, "max_concurrent_streams")
                if max_streams == 1 and instance_id:
                    single_set.add(instance_id)

                prov_type = _enum_str(_get_field(prov, "type")).lower()
                available = bool(_get_field(prov, "available", True))
                if prov_type == "music" and available and instance_id:
                    raw_features = _get_field(prov, "supported_features") or []
                    features = {_enum_str(f).lower() for f in raw_features}
                    music_providers.append(
                        {
                            "instance_id": instance_id,
                            "domain": domain,
                            "name": str(_get_field(prov, "name") or domain or instance_id),
                            "supports_search": "search" in features,
                            "supports_browse": "browse" in features,
                            "is_radio_provider": domain in RADIO_PROVIDER_DOMAINS,
                            "is_streaming": bool(_get_field(prov, "is_streaming_provider", False)),
                        }
                    )
            music_providers.sort(key=lambda item: item["name"].lower())
            self._single_stream_providers = single_set
            self._music_providers = music_providers
        except Exception as err:
            _LOGGER.debug("Could not inspect provider metadata: %s", err)

        self._ensure_selected_queue()
        if self._selected_queue_id:
            await self._refresh_queue_items(self._selected_queue_id)

    def _get_queue_item_at(self, queue_id: str, abs_index: int) -> Any | None:
        """Return cached queue item at `abs_index`, respecting `_queue_items_offset`."""
        items = self._queue_items.get(queue_id, [])
        rel = abs_index - self._queue_items_offset.get(queue_id, 0)
        if 0 <= rel < len(items):
            return items[rel]
        return None

    def _queue_abs_index(self, queue_id: str, queue_item_id: str) -> int | None:
        """Return absolute queue index for `queue_item_id`, respecting `_queue_items_offset`."""
        items = self._queue_items.get(queue_id, [])
        base_offset = self._queue_items_offset.get(queue_id, 0)
        for rel_idx, it in enumerate(items):
            if str(_get_field(it, "queue_item_id")) == queue_item_id:
                return base_offset + rel_idx
        return None

    def _queue_lowest_movable_index(self, queue_id: str) -> int:
        """Return the first queue index not locked by current or buffered playback."""
        queue = self._queues.get(queue_id)
        boundary_raw = _get_field(queue, "last_locked_index")
        if not isinstance(boundary_raw, int):
            cur_q_idx = _get_field(queue, "current_index")
            boundary_raw = cur_q_idx if isinstance(cur_q_idx, int) else -1
        return boundary_raw + 1

    def _prune_staged_items(self, queue_id: str) -> list[str]:
        """Retain only staged set IDs still upcoming strictly after Deck A."""
        staged = self._staged_item_ids.get(queue_id)
        if not staged:
            return []
        queue = self._queues.get(queue_id)
        cur_idx = _get_field(queue, "current_index")
        cur_item = _get_field(queue, "current_item")
        cur_item_id = str(_get_field(cur_item, "queue_item_id") or "") or None
        items = self._queue_items.get(queue_id, [])
        base_offset = self._queue_items_offset.get(queue_id, 0)
        valid_ids: set[str] = set()
        for rel_idx, it in enumerate(items):
            qid = str(_get_field(it, "queue_item_id") or "")
            if not qid or qid == cur_item_id:
                continue
            abs_idx = base_offset + rel_idx
            if isinstance(cur_idx, int) and abs_idx <= cur_idx:
                continue
            valid_ids.add(qid)
        kept: list[str] = []
        seen: set[str] = set()
        for sid in staged:
            if sid in valid_ids and sid not in seen:
                kept.append(sid)
                seen.add(sid)
        self._staged_item_ids[queue_id] = kept
        return kept

    def _find_new_inserted_item_id(
        self, queue_id: str, uri: str, before_ids: set[str]
    ) -> str | None:
        """Return the queue_item_id of a newly inserted track, preferring new IDs matching `uri`."""
        items = self._queue_items.get(queue_id, [])
        base_offset = self._queue_items_offset.get(queue_id, 0)
        queue = self._queues.get(queue_id)
        cur_idx = _get_field(queue, "current_index")
        start_abs = max(0, cur_idx + 1) if isinstance(cur_idx, int) else 0
        rel_start = max(0, start_abs - base_offset)
        upcoming = items[rel_start:]
        first_new_id: str | None = None
        for item in upcoming:
            qid = str(_get_field(item, "queue_item_id") or "")
            if not qid or qid in before_ids:
                continue
            if first_new_id is None:
                first_new_id = qid
            item_uri = str(
                _get_field(_get_field(item, "media_item"), "uri")
                or _get_field(item, "uri")
                or ""
            )
            if item_uri == uri:
                return qid
        if first_new_id is not None:
            return first_new_id
        return self._find_inserted_item_id(queue_id, uri)

    def _resolve_stage_anchor_id(
        self, queue_id: str, exclude_id: str | None = None
    ) -> str | None:
        """Return the ID after which the next staged track should be placed."""
        staged = [sid for sid in self._prune_staged_items(queue_id) if sid != exclude_id]
        if staged:
            best_id: str | None = None
            best_idx = -1
            for sid in staged:
                idx = self._queue_abs_index(queue_id, sid)
                if idx is not None and idx > best_idx:
                    best_idx = idx
                    best_id = sid
            if best_id is not None:
                return best_id
        items = self._queue_items.get(queue_id, [])
        base_offset = self._queue_items_offset.get(queue_id, 0)
        queue = self._queues.get(queue_id)
        cur_idx = _get_field(queue, "current_index")
        cur_item = _get_field(queue, "current_item")
        cur_item_id = str(_get_field(cur_item, "queue_item_id") or "") or None
        start_abs = (cur_idx + 1) if isinstance(cur_idx, int) else 0
        rel_start = max(0, start_abs - base_offset)
        upcoming_ids: list[str] = []
        for it in items[rel_start:]:
            qid = str(_get_field(it, "queue_item_id") or "")
            if qid and qid != cur_item_id and qid != exclude_id:
                upcoming_ids.append(qid)
        if (
            self._selected_deck_b_item_id
            and self._selected_deck_b_item_id != exclude_id
            and self._selected_deck_b_item_id in upcoming_ids
        ):
            return self._selected_deck_b_item_id
        return upcoming_ids[0] if upcoming_ids else None

    def _compute_set_positions(
        self, queue_id: str, upcoming_items: list[dict[str, Any]]
    ) -> int:
        """Annotate upcoming items with 1-based `set_position` in queue order."""
        staged_set = set(self._prune_staged_items(queue_id))
        rank = 0
        for item in upcoming_items:
            if item.get("queue_item_id") in staged_set:
                rank += 1
                item["set_position"] = rank
            else:
                item["set_position"] = None
        return rank

    async def _fetch_queue_items_paginated(
        self, queue_id: str, start_offset: int
    ) -> list[Any]:
        """Fetch all queue items starting at `start_offset` across pages."""
        assert self._client is not None
        items: list[Any] = []
        offset = max(0, start_offset)
        for _ in range(QUEUE_MAX_PAGES):
            batch = list(
                await self._client.send_command(
                    "player_queues/items",
                    queue_id=queue_id,
                    limit=QUEUE_PAGE_SIZE,
                    offset=offset,
                )
                or []
            )
            if not batch:
                break
            items.extend(batch)
            if len(batch) < QUEUE_PAGE_SIZE:
                break
            offset += len(batch)
        return items

    async def _refresh_queue_items(self, queue_id: str) -> None:
        """Fetch queue items from `current_index` onward (paginated) and schedule BPM lookup."""
        if self._client is None:
            return
        try:
            queue = self._queues.get(queue_id)
            cur_idx = _get_field(queue, "current_index")
            base_offset = cur_idx if isinstance(cur_idx, int) and cur_idx >= 0 else 0
            items = await self._fetch_queue_items_paginated(queue_id, base_offset)
            if not items and base_offset > 0:
                base_offset = 0
                items = await self._fetch_queue_items_paginated(queue_id, 0)
            self._queue_items[queue_id] = items
            self._queue_items_offset[queue_id] = base_offset
            window: list[Any] = []
            for extra in (_get_field(queue, "current_item"), _get_field(queue, "next_item")):
                if extra is not None:
                    window.append(extra)
            rel_start = max(0, cur_idx - base_offset) if isinstance(cur_idx, int) else 0
            window.extend(items[rel_start : rel_start + 60])
            self._schedule_metadata_fetches(window)
            cur_item = _get_field(queue, "current_item")
            cur_item_id = str(_get_field(cur_item, "queue_item_id") or "") or None
            upcoming_ids = {
                str(_get_field(it, "queue_item_id") or "")
                for it in items
                if _get_field(it, "queue_item_id")
            }
            self.guest_manager.cleanup_removed_items(upcoming_ids, cur_item_id)
            if self._selected_deck_b_item_id and (
                self._selected_deck_b_item_id not in upcoming_ids
                or self._selected_deck_b_item_id == cur_item_id
            ):
                self._selected_deck_b_item_id = None
            self._prune_staged_items(queue_id)
        except Exception as err:
            _LOGGER.debug("Failed to fetch queue items for %s: %s", queue_id, err)

    async def _refresh_dj_config(self) -> None:
        """Re-fetch global DJ settings from MA core config."""
        if self._client is None:
            return
        try:
            core_cfg = await self._client.send_command(
                "config/core/get", domain=MA_CORE_DOMAIN_PLAYER_QUEUES
            )
            self._dj_config = extract_config_values(core_cfg)
        except Exception as err:
            _LOGGER.debug("Failed to refresh DJ core config: %s", err)

    def _ensure_selected_queue(self) -> None:
        """Ensure `selected_queue_id` points to a valid eligible queue when possible."""
        eligible = self.get_eligible_players()
        eligible_ids = [p["queue_id"] for p in eligible]
        if self._selected_queue_id and self._selected_queue_id in eligible_ids:
            return
        if self._preferred_queue_id and self._preferred_queue_id in eligible_ids:
            self._selected_queue_id = self._preferred_queue_id
            return
        if self.default_player and self.default_player in eligible_ids:
            self._selected_queue_id = self.default_player
            return
        for p in eligible:
            if p["state"] == "playing":
                self._selected_queue_id = p["queue_id"]
                return
        self._selected_queue_id = eligible_ids[0] if eligible_ids else None

    def _handle_ma_event(self, event: Any) -> None:
        """Handle real-time events from MusicAssistantClient."""
        evt_type = _enum_str(_get_field(event, "event")).lower()
        object_id = str(_get_field(event, "object_id") or "")
        data = _get_field(event, "data")

        if evt_type in ("queue_added", "queue_updated"):
            if data is not None:
                qid = str(_get_field(data, "queue_id") or object_id)
                prev_queue = self._queues.get(qid)
                prev_index = _get_field(prev_queue, "current_index")
                prev_count = _get_field(prev_queue, "items")
                prev_cur_id = _get_field(_get_field(prev_queue, "current_item"), "queue_item_id")
                prev_next_id = _get_field(_get_field(prev_queue, "next_item"), "queue_item_id")
                prev_shuffle = bool(_get_field(prev_queue, "shuffle_enabled", False))
                prev_repeat = _enum_str(_get_field(prev_queue, "repeat_mode"), "off").lower()
                self._queues[qid] = data
                new_index = _get_field(data, "current_index")
                new_count = _get_field(data, "items")
                new_cur_id = _get_field(_get_field(data, "current_item"), "queue_item_id")
                new_next_id = _get_field(_get_field(data, "next_item"), "queue_item_id")
                new_shuffle = bool(_get_field(data, "shuffle_enabled", False))
                new_repeat = _enum_str(_get_field(data, "repeat_mode"), "off").lower()
                self._ensure_selected_queue()
                if qid == self._selected_queue_id and (
                    prev_index != new_index
                    or prev_count != new_count
                    or prev_cur_id != new_cur_id
                    or prev_next_id != new_next_id
                    or prev_shuffle != new_shuffle
                    or prev_repeat != new_repeat
                ):
                    self._spawn_task(self._refresh_and_emit(qid))
                    return
                current_item = _get_field(data, "current_item")
                next_item = _get_field(data, "next_item")
                self._schedule_metadata_fetches([i for i in (current_item, next_item) if i])
            self._emit_state()
        elif evt_type == "queue_items_updated":
            qid = object_id or str(_get_field(data, "queue_id") or "")
            if qid and qid == self._selected_queue_id:
                self._spawn_task(self._refresh_and_emit(qid))
        elif evt_type == "queue_time_updated":
            qid = object_id
            if qid in self._queues and data is not None:
                q = self._queues[qid]
                elapsed = _float_or_none(data)
                if elapsed is not None:
                    if isinstance(q, dict):
                        q["elapsed_time"] = elapsed
                        q["elapsed_time_last_updated"] = time.time()
                    else:
                        q.elapsed_time = elapsed
                        q.elapsed_time_last_updated = time.time()
                    if qid == self._selected_queue_id:
                        self._emit_state(time_only=True)
        elif evt_type in ("player_added", "player_updated"):
            if data is not None:
                pid = str(_get_field(data, "player_id") or object_id)
                self._players[pid] = data
                prev_selected = self._selected_queue_id
                self._ensure_selected_queue()
                if (
                    pid not in self._queues
                    and bool(_get_field(data, "available", False))
                    and _get_field(data, "enabled", True) is not False
                    and _get_field(data, "hide_in_ui", False) is not True
                ):
                    self.request_players_refresh(force=True)
                if self._selected_queue_id and self._selected_queue_id != prev_selected:
                    self._spawn_task(self._refresh_and_emit(self._selected_queue_id))
                    return
                self._emit_state()
        elif evt_type == "player_removed":
            self._players.pop(object_id, None)
            self._queues.pop(object_id, None)
            self._ensure_selected_queue()
            self._emit_state()
        elif evt_type == "core_state_updated":
            self._spawn_task(self._refresh_config_and_emit())

    async def _refresh_and_emit(self, queue_id: str) -> None:
        """Refresh queue items and emit updated state."""
        await self._refresh_queue_items(queue_id)
        self._emit_state()

    async def _refresh_config_and_emit(self) -> None:
        """Refresh DJ config and emit updated state."""
        await self._refresh_dj_config()
        self._emit_state()

    def _schedule_metadata_fetches(self, items: list[Any]) -> None:
        """Fetch full Track `audio_metadata` (BPM/key/energy) in background for uncached items."""
        if (
            self._client is None
            or self._stopping
            or getattr(self._client, "_listening", True) is False
        ):
            return
        for item in items:
            media_item = _get_field(item, "media_item")
            uri = str(_get_field(media_item, "uri") or _get_field(item, "uri") or "")
            if not uri:
                continue
            concrete = _extract_concrete_provider_mappings(item)
            if concrete:
                self._concrete_refs_cache[uri] = concrete
                self._item_ref_cache[uri] = concrete[0]
            provider, item_id = _extract_provider_item_id(item)
            if provider and item_id and uri not in self._item_ref_cache:
                self._item_ref_cache[uri] = (provider, item_id)
            inline_meta = _get_field(media_item, "audio_metadata")
            inline_img = _build_proxy_image_url(item, self.ma_url)
            cached = self._audio_meta_cache.get(uri)
            if inline_meta is not None:
                existing_img = inline_img or (cached.get("image_url") if cached else None)
                already_fetched = bool(cached and cached.get("fetched"))
                self._audio_meta_cache[uri] = {
                    "bpm": _float_or_none(_get_field(inline_meta, "bpm")),
                    "musical_key": _get_field(inline_meta, "musical_key"),
                    "camelot_key": _get_field(inline_meta, "camelot_key"),
                    "energy_level": _get_field(inline_meta, "energy_level"),
                    "image_url": existing_img,
                    "fetched": already_fetched,
                }
                if existing_img or already_fetched:
                    continue
            elif uri in self._audio_meta_cache:
                continue
            if uri in self._audio_meta_inflight:
                continue
            media_type = _extract_media_type(item)
            streamdetails = _get_field(item, "streamdetails")
            if media_type in NON_SEEKABLE_MEDIA_TYPES or bool(
                _get_field(streamdetails, "is_realtime", False)
            ):
                continue
            if provider and item_id:
                self._audio_meta_inflight.add(uri)
                self._spawn_task(self._fetch_track_audio_metadata(uri, provider, item_id))

    async def _fetch_track_audio_metadata(self, uri: str, provider: str, item_id: str) -> None:
        """Fetch BPM, harmonic metadata, cover art, and concrete provider mappings."""
        try:
            async with self._audio_meta_sem:
                if self._client is None or self._stopping:
                    return
                track = await self._client.send_command(
                    "music/tracks/get",
                    item_id=item_id,
                    provider_instance_id_or_domain=provider,
                    allow_update_metadata=False,
                    recursive=False,
                )
                concrete = _extract_concrete_provider_mappings(track)
                if concrete:
                    self._concrete_refs_cache[uri] = concrete
                    self._item_ref_cache[uri] = concrete[0]
                meta = _get_field(track, "audio_metadata")
                img_url = _build_proxy_image_url(track, self.ma_url)
                prev = self._audio_meta_cache.get(uri, {})
                self._audio_meta_cache[uri] = {
                    "bpm": _float_or_none(_get_field(meta, "bpm"))
                    if meta is not None
                    else prev.get("bpm"),
                    "musical_key": _get_field(meta, "musical_key")
                    if meta is not None
                    else prev.get("musical_key"),
                    "camelot_key": _get_field(meta, "camelot_key")
                    if meta is not None
                    else prev.get("camelot_key"),
                    "energy_level": _get_field(meta, "energy_level")
                    if meta is not None
                    else prev.get("energy_level"),
                    "image_url": img_url or prev.get("image_url"),
                    "fetched": True,
                }
                if self._audio_meta_cache[uri].get("bpm") is not None or img_url:
                    self._emit_state()
        except Exception as err:
            _LOGGER.debug("Audio metadata lookup failed for %s: %s", uri, err)
            prev = self._audio_meta_cache.get(uri)
            if prev:
                prev["fetched"] = True
            else:
                self._audio_meta_cache[uri] = {"fetched": True}
        finally:
            self._audio_meta_inflight.discard(uri)

    def get_eligible_players(self) -> list[dict[str, Any]]:
        """Return queues/players that are available and support Flow Mode or Crossfade."""
        result: list[dict[str, Any]] = []
        for queue_id, queue in self._queues.items():
            player = self._players.get(queue_id)
            queue_available = bool(_get_field(queue, "available", False))
            if player is not None:
                if _get_field(player, "enabled", True) is False:
                    continue
                if _get_field(player, "hide_in_ui", False) is True:
                    continue
                player_avail = _get_field(player, "available")
                available = bool(player_avail) if player_avail is not None else queue_available
            else:
                available = queue_available
            flow_mode = bool(_get_field(queue, "flow_mode", False))
            raw_cf_avail = _get_field(queue, "crossfade_available")
            crossfade_available = True if raw_cf_avail is None else bool(raw_cf_avail)
            is_selected = queue_id == self._selected_queue_id
            if not available or (not is_selected and not (flow_mode or crossfade_available)):
                continue
            p_type = _enum_str(_get_field(player, "type")).lower()
            is_group = p_type == "group" or bool(_get_field(player, "group_members"))
            volume_level = (
                _get_field(player, "group_volume")
                if is_group and _get_field(player, "group_volume") is not None
                else _get_field(player, "volume_level")
            )
            volume_muted = (
                _get_field(player, "group_volume_muted")
                if is_group and _get_field(player, "group_volume_muted") is not None
                else _get_field(player, "volume_muted")
            )
            parsed_vol = (
                max(0, min(100, round(float(volume_level))))
                if isinstance(volume_level, (int, float)) and not isinstance(volume_level, bool)
                else None
            )
            if parsed_vol is not None:
                self._last_known_volume[queue_id] = parsed_vol
            elif available:
                parsed_vol = self._last_known_volume.get(queue_id)
            raw_queue_name = str(_get_field(queue, "display_name") or "").strip()
            display_name = raw_queue_name or str(
                _get_field(player, "display_name") or _get_field(player, "name") or queue_id
            )
            result.append(
                {
                    "queue_id": queue_id,
                    "player_id": queue_id,
                    "display_name": display_name,
                    "available": available,
                    "active": bool(_get_field(queue, "active", False)),
                    "state": _enum_str(_get_field(queue, "state"), "idle").lower(),
                    "flow_mode": flow_mode,
                    "crossfade_available": crossfade_available,
                    "crossfade_enabled": bool(_get_field(queue, "crossfade_enabled", False)),
                    "smart_fades_active": bool(_get_field(queue, "smart_fades_active", False)),
                    "shuffle_enabled": bool(_get_field(queue, "shuffle_enabled", False)),
                    "repeat_mode": _enum_str(_get_field(queue, "repeat_mode"), "off").lower(),
                    "is_dynamic": bool(_get_field(queue, "is_dynamic", False)),
                    "volume_level": parsed_vol,
                    "volume_muted": bool(volume_muted) if volume_muted is not None else False,
                    "is_group": is_group,
                }
            )
        result.sort(key=lambda item: item["display_name"].lower())
        return result

    def _serialize_track_item(self, item: Any, index: int | None = None) -> dict[str, Any]:
        """Serialize a QueueItem for the frontend."""
        media_item = _get_field(item, "media_item")
        uri = str(_get_field(media_item, "uri") or _get_field(item, "uri") or "")
        concrete = _extract_concrete_provider_mappings(item)
        if uri and concrete:
            self._concrete_refs_cache[uri] = concrete
            self._item_ref_cache[uri] = concrete[0]
        provider, item_id = _extract_provider_item_id(item)
        if uri and provider and item_id and uri not in self._item_ref_cache:
            self._item_ref_cache[uri] = (provider, item_id)

        title, artist, album = _split_title_artist(item)
        streamdetails = _get_field(item, "streamdetails")
        duration = _float_or_none(
            _get_field(item, "duration")
            or _get_field(media_item, "duration")
            or _get_field(streamdetails, "duration")
        )
        cached_meta = self._audio_meta_cache.get(uri, {})
        inline_meta = _get_field(media_item, "audio_metadata")
        bpm = _float_or_none(_get_field(inline_meta, "bpm")) or _float_or_none(cached_meta.get("bpm"))
        musical_key = _get_field(inline_meta, "musical_key") or cached_meta.get("musical_key")
        camelot_key = _get_field(inline_meta, "camelot_key") or cached_meta.get("camelot_key")
        energy_level = _get_field(inline_meta, "energy_level") or cached_meta.get("energy_level")
        image_url = _build_proxy_image_url(item, self.ma_url) or cached_meta.get("image_url")
        media_type = _extract_media_type(item)
        stream_title = _extract_stream_title(item)
        is_live = _is_item_live(item)
        single_stream_only = _is_item_single_stream(item, self._single_stream_providers)
        if uri and is_live:
            self._live_uris.add(uri)

        return {
            "queue_item_id": str(_get_field(item, "queue_item_id", "")),
            "index": index if index is not None else _get_field(item, "index"),
            "uri": uri,
            "name": str(_get_field(item, "name", title)),
            "title": title,
            "artist": artist,
            "album": album,
            "image_url": image_url,
            "duration": duration,
            "bpm": bpm,
            "musical_key": musical_key,
            "camelot_key": camelot_key,
            "energy_level": energy_level,
            "media_type": media_type,
            "stream_title": stream_title,
            "is_live": is_live,
            "single_stream_only": single_stream_only,
            "is_seekable": _is_item_seekable(item),
            "can_seek": not is_live and not single_stream_only and _is_item_seekable(item),
            "can_preview": True,
            "can_transition": True,
            "source_warning": None,
            "source_warning_code": None,
            "provider": provider,
            "item_id": item_id,
            "available": bool(_get_field(item, "available", True)),
        }

    def _apply_capabilities(
        self,
        item: dict[str, Any],
        *,
        deck_a: dict[str, Any] | None,
        dj_enabled: bool,
        live_transitions: bool,
        crossfade_enabled: bool,
        crossfade_on_skip: bool = False,
        is_deck_a: bool = False,
    ) -> None:
        """Annotate serialized deck/queue items with live/single-stream capability flags."""
        is_live = bool(item.get("is_live", False))
        single_stream = bool(item.get("single_stream_only", False))
        item["can_seek"] = bool(item.get("is_seekable", False)) and not is_live and not single_stream
        item["source_warning"] = None
        item["source_warning_code"] = None
        deck_a_single_prov = (
            deck_a.get("provider")
            if deck_a is not None and deck_a.get("single_stream_only")
            else None
        )
        if not is_deck_a and deck_a_single_prov and single_stream and item.get("provider") == deck_a_single_prov:
            item["can_preview"] = False
            item["source_warning_code"] = "single_stream_conflict"
            item["source_warning"] = "Preview gesperrt: Quelle erlaubt nur einen aktiven Stream"
        else:
            item["can_preview"] = True
        involves_live = is_live or bool(deck_a and deck_a.get("is_live"))
        if involves_live:
            item["can_transition"] = dj_enabled and live_transitions and crossfade_enabled
        else:
            item["can_transition"] = True
        item["can_hard_cut"] = bool(item.get("available", True))
        flow_ready = (
            bool(deck_a and deck_a.get("flow_active"))
            and dj_enabled
            and crossfade_enabled
            and crossfade_on_skip
            and (not involves_live or live_transitions)
        )
        item["transition_mode"] = "flow" if flow_ready else "hard_cut"

    def build_state_snapshot(self) -> dict[str, Any]:
        """Build a JSON-serializable state snapshot for HA entities and the DJ Desk UI."""
        self._reconcile_active_transition()
        players = self.get_eligible_players()
        queue = self._queues.get(self._selected_queue_id) if self._selected_queue_id else None
        config = dict(self._dj_config)

        deck_a: dict[str, Any] | None = None
        deck_b_default: dict[str, Any] | None = None
        active_transition_payload: dict[str, Any] | None = None
        upcoming_items: list[dict[str, Any]] = []

        if queue is not None:
            queue_state = _enum_str(_get_field(queue, "state"), "idle").lower()
            elapsed = _float_or_none(_get_field(queue, "elapsed_time")) or 0.0
            elapsed_updated = _float_or_none(_get_field(queue, "elapsed_time_last_updated")) or time.time()
            speed = _float_or_none(_get_field(queue, "playback_speed")) or 1.0
            current_index = _get_field(queue, "current_index")
            flow_mode = bool(_get_field(queue, "flow_mode", False))
            crossfade_enabled = bool(_get_field(queue, "crossfade_enabled", False))
            dj_enabled = bool(config.get(CONF_DJ_MODE_ENABLED, False))
            live_transitions = bool(config.get(CONF_DJ_LIVE_TRANSITIONS, False))
            crossfade_on_skip = bool(config.get(CONF_CROSSFADE_ON_SKIP, False))

            raw_items = self._queue_items.get(self._selected_queue_id or "", [])
            base_offset = self._queue_items_offset.get(self._selected_queue_id or "", 0)
            current_item = _get_field(queue, "current_item")
            if current_item is None and isinstance(current_index, int):
                current_item = self._get_queue_item_at(
                    self._selected_queue_id or "", current_index
                )

            if current_item is not None:
                deck_a = self._serialize_track_item(current_item, index=current_index)
                streamdetails = _get_field(current_item, "streamdetails")
                seek_offset = _float_or_none(_get_field(streamdetails, "seek_position")) or 0.0
                duration = deck_a["duration"]
                live_elapsed = elapsed + (
                    max(0.0, time.time() - elapsed_updated) * speed if queue_state == "playing" else 0.0
                )
                remaining = (duration - live_elapsed) if duration is not None else None
                cf_dur = float(config.get(CONF_CROSSFADE_DURATION, 8))

                intro_skipped = (
                    dj_enabled
                    and config.get(CONF_DJ_INTRO_SKIP_MODE, "off") != "off"
                    and seek_offset > INTRO_SKIP_OFFSET_THRESHOLD
                )
                outro_armed = (
                    dj_enabled
                    and deck_a["is_seekable"]
                    and (config.get(CONF_DJ_OUTRO_TRIM_MODE, "off") != "off" or crossfade_enabled)
                    and (
                        (remaining is not None and remaining <= max(OUTRO_ARMED_WINDOW_SECONDS, cf_dur))
                        or (config.get(CONF_DJ_OUTRO_TRIM_MODE, "off") != "off" and queue_state == "playing")
                    )
                )
                deck_a.update(
                    {
                        "state": queue_state,
                        "elapsed_time": round(elapsed, 2),
                        "elapsed_time_last_updated": elapsed_updated,
                        "playback_speed": speed,
                        "seek_offset": round(seek_offset, 2),
                        "intro_skipped": intro_skipped,
                        "outro_armed": outro_armed,
                        "flow_active": flow_mode and queue_state == "playing" and dj_enabled,
                    }
                )

            if deck_a is not None:
                self._apply_capabilities(
                    deck_a,
                    deck_a=deck_a,
                    dj_enabled=dj_enabled,
                    live_transitions=live_transitions,
                    crossfade_enabled=crossfade_enabled,
                    crossfade_on_skip=crossfade_on_skip,
                    is_deck_a=True,
                )

            start_abs = current_index + 1 if isinstance(current_index, int) else 0
            rel_start = max(0, start_abs - base_offset)
            for rel_idx in range(rel_start, len(raw_items)):
                abs_idx = base_offset + rel_idx
                serialized = self._serialize_track_item(raw_items[rel_idx], index=abs_idx)
                self._apply_capabilities(
                    serialized,
                    deck_a=deck_a,
                    dj_enabled=dj_enabled,
                    live_transitions=live_transitions,
                    crossfade_enabled=crossfade_enabled,
                    crossfade_on_skip=crossfade_on_skip,
                )
                qid = serialized["queue_item_id"]
                serialized["vote_count"] = self.guest_manager.get_vote_count(qid)
                serialized["pinned"] = self.guest_manager.is_pinned(qid)
                upcoming_items.append(serialized)

            if upcoming_items:
                deck_b_default = upcoming_items[0]
            else:
                next_item = _get_field(queue, "next_item")
                deck_a_id = str(deck_a["queue_item_id"]) if deck_a is not None else None
                next_item_id = (
                    str(_get_field(next_item, "queue_item_id") or "")
                    if next_item is not None
                    else ""
                )
                if next_item is not None and (not deck_a_id or next_item_id != deck_a_id):
                    deck_b_default = self._serialize_track_item(
                        next_item,
                        index=(current_index + 1) if isinstance(current_index, int) else None,
                    )
                    self._apply_capabilities(
                        deck_b_default,
                        deck_a=deck_a,
                        dj_enabled=dj_enabled,
                        live_transitions=live_transitions,
                        crossfade_enabled=crossfade_enabled,
                        crossfade_on_skip=crossfade_on_skip,
                    )

            if (
                self._active_transition is not None
                and self._active_transition["queue_id"] == self._selected_queue_id
            ):
                tr = self._active_transition
                target_id = str(tr["target_item_id"])
                pinned_target = next(
                    (
                        it
                        for it in upcoming_items
                        if str(it.get("queue_item_id") or "") == target_id
                    ),
                    None,
                )
                if pinned_target is None:
                    raw_target = next(
                        (
                            it
                            for it in raw_items
                            if str(_get_field(it, "queue_item_id") or "") == target_id
                        ),
                        None,
                    )
                    if raw_target is not None:
                        abs_target_idx = self._queue_abs_index(
                            self._selected_queue_id or "", target_id
                        )
                        pinned_target = self._serialize_track_item(
                            raw_target, index=abs_target_idx
                        )
                    elif tr.get("target_item") is not None:
                        pinned_target = dict(tr["target_item"])
                    if pinned_target is not None:
                        self._apply_capabilities(
                            pinned_target,
                            deck_a=deck_a,
                            dj_enabled=dj_enabled,
                            live_transitions=live_transitions,
                            crossfade_enabled=crossfade_enabled,
                            crossfade_on_skip=crossfade_on_skip,
                        )
                        pinned_target["vote_count"] = self.guest_manager.get_vote_count(target_id)
                        pinned_target["pinned"] = self.guest_manager.is_pinned(target_id)
                if pinned_target is not None:
                    deck_b_default = pinned_target
                active_transition_payload = {
                    "source_item_id": tr["source_item_id"],
                    "target_item_id": target_id,
                    "target_title": (pinned_target or tr.get("target_item") or {}).get("title")
                    or "",
                    "started_at": tr["started_at"],
                    "elapsed": round(max(0.0, time.time() - float(tr["started_at"])), 3),
                    "duration": tr["duration"],
                    "is_live_target": bool(tr["is_live_target"]),
                }

        staged_count = (
            self._compute_set_positions(self._selected_queue_id, upcoming_items)
            if self._selected_queue_id
            else 0
        )
        last_locked_index = _get_field(queue, "last_locked_index") if queue is not None else None
        index_in_buffer = _get_field(queue, "index_in_buffer") if queue is not None else None
        current_index_top = _get_field(queue, "current_index") if queue is not None else None
        shuffle_enabled = bool(_get_field(queue, "shuffle_enabled", False)) if queue is not None else False
        repeat_mode = _enum_str(_get_field(queue, "repeat_mode"), "off").lower() if queue is not None else "off"
        is_dynamic = bool(_get_field(queue, "is_dynamic", False)) if queue is not None else False
        return {
            "connected": self._connected,
            "reconnecting": self._reconnecting,
            "reconnect_attempt": self._reconnect_attempt,
            "last_error": self._last_error,
            "selected_queue_id": self._selected_queue_id,
            "selected_deck_b_id": self._selected_deck_b_item_id,
            "staged_count": staged_count,
            "current_index": current_index_top if isinstance(current_index_top, int) else None,
            "index_in_buffer": index_in_buffer if isinstance(index_in_buffer, int) else None,
            "last_locked_index": last_locked_index if isinstance(last_locked_index, int) else None,
            "shuffle_enabled": shuffle_enabled,
            "repeat_mode": repeat_mode if repeat_mode in REPEAT_MODES else "off",
            "is_dynamic": is_dynamic,
            "players": players,
            "providers": list(self._music_providers),
            "config": config,
            "deck_a": deck_a,
            "deck_b_default": deck_b_default,
            "active_transition": active_transition_payload,
            "queue_items": upcoming_items,
            "guest": self.guest_manager.build_admin_snapshot(),
        }

    def get_deck_a_live_elapsed(self) -> float | None:
        """Return live elapsed seconds for Deck A, or None if unavailable."""
        queue = self._queues.get(self._selected_queue_id) if self._selected_queue_id else None
        if queue is None:
            return None
        elapsed = _float_or_none(_get_field(queue, "elapsed_time"))
        if elapsed is None:
            return None
        state = _enum_str(_get_field(queue, "state"), "idle").lower()
        if state != "playing":
            return max(0.0, elapsed)
        updated = _float_or_none(_get_field(queue, "elapsed_time_last_updated")) or time.time()
        speed = _float_or_none(_get_field(queue, "playback_speed")) or 1.0
        return max(0.0, elapsed + max(0.0, time.time() - updated) * speed)

    def get_queue_sort_context(self) -> tuple[str | None, list[str], int | None, int | None]:
        """Return `(queue_id, raw_item_ids, current_index, last_locked_index)` for vote sorting."""
        qid = self._selected_queue_id
        if not qid:
            return None, [], None, None
        raw_items = self._queue_items.get(qid, [])
        base_offset = self._queue_items_offset.get(qid, 0)
        queue = self._queues.get(qid)
        item_ids = [str(_get_field(it, "queue_item_id") or "") for it in raw_items]
        cur_idx = _get_field(queue, "current_index")
        locked_idx = _get_field(queue, "last_locked_index")
        return (
            qid,
            item_ids,
            (cur_idx - base_offset) if isinstance(cur_idx, int) else None,
            (locked_idx - base_offset) if isinstance(locked_idx, int) else None,
        )

    async def async_move_items_sequence(
        self, queue_id: str, moves: list[tuple[str, int]]
    ) -> None:
        """Execute a sequence of `player_queues/move_item` shifts and refresh queue items."""
        client = self._require_client()
        for queue_item_id, pos_shift in moves:
            if pos_shift == 0:
                continue
            await client.send_command(
                "player_queues/move_item",
                queue_id=queue_id,
                queue_item_id=str(queue_item_id),
                pos_shift=int(pos_shift),
            )
        await self._refresh_queue_items(queue_id)
        self._emit_state()

    # --- Actions called by WebSocket API and HA entities ---

    def _require_client(self) -> Any:
        if self._client is None:
            raise ConnectionError("Not connected to Music Assistant server")
        return self._client

    async def async_set_dj_config(self, values: dict[str, Any]) -> dict[str, Any]:
        """Validate and save DJ config values in MA's `player_queues` core config."""
        cleaned = validate_dj_config_updates(values)
        client = self._require_client()
        result = await client.send_command(
            "config/core/save",
            domain=MA_CORE_DOMAIN_PLAYER_QUEUES,
            values=cleaned,
        )
        if result is not None:
            self._dj_config = extract_config_values(result)
        else:
            self._dj_config.update(cleaned)
        # Ensure keys written explicitly reflect immediately even if server returned partial dict
        self._dj_config.update(cleaned)
        self._emit_state()
        return dict(self._dj_config)

    async def async_trigger_transition(
        self,
        queue_id: str,
        queue_item_id: str,
        source_item_id: str | None = None,
        seek_position: float | None = None,
        hard_cut: bool = False,
    ) -> dict[str, Any]:
        """Request a flow transition via `player_queues/flow_transition`, or hard-cut when Flow is inactive.

        Always closes active preview proxy streams first so limited providers can
        release their source slot. During active Flow crossfades, declined statuses
        like `already_buffered`, `busy`, `source_changed`, `invalid_cue`, `unavailable`,
        and non-live `not_mixable` never fall back to `play_index`.
        """
        preview_view = self.hass.data.get(DATA_PREVIEW_VIEW)
        if preview_view is not None and hasattr(preview_view, "async_close_active_previews"):
            await preview_view.async_close_active_previews()

        client = self._require_client()
        queue = self._queues.get(queue_id)
        queue_flow_mode = bool(_get_field(queue, "flow_mode", False))
        queue_state = _enum_str(_get_field(queue, "state"), "idle").lower()

        raw_items = self._queue_items.get(queue_id, [])
        current_item = _get_field(queue, "current_item")
        if current_item is None:
            current_index = _get_field(queue, "current_index")
            if isinstance(current_index, int):
                current_item = self._get_queue_item_at(queue_id, current_index)

        resolved_source_id = source_item_id.strip() if isinstance(source_item_id, str) else ""
        if not resolved_source_id:
            resolved_source_id = str(_get_field(current_item, "queue_item_id") or "").strip()

        source_item = current_item
        if source_item is None and resolved_source_id:
            for candidate in raw_items:
                if str(_get_field(candidate, "queue_item_id")) == resolved_source_id:
                    source_item = candidate
                    break
        source_is_live = _is_item_live(source_item) if source_item is not None else False

        target_raw: Any = None
        target_is_live = False
        for candidate in raw_items:
            if str(_get_field(candidate, "queue_item_id")) == str(queue_item_id):
                target_raw = candidate
                target_is_live = _is_item_live(candidate)
                break
        if target_raw is None:
            next_item = _get_field(queue, "next_item")
            if next_item is not None and str(_get_field(next_item, "queue_item_id")) == str(
                queue_item_id
            ):
                target_raw = next_item
                target_is_live = _is_item_live(next_item)
        target_snapshot = (
            self._serialize_track_item(
                target_raw, index=self._queue_abs_index(queue_id, str(queue_item_id))
            )
            if target_raw is not None
            else None
        )
        int_seek = (
            0
            if target_is_live
            else (max(0, round(float(seek_position))) if seek_position is not None else 0)
        )

        async def _run_hard_cut() -> dict[str, Any]:
            play_kwargs: dict[str, Any] = {
                "queue_id": queue_id,
                "index": str(queue_item_id),
                "fade_in": not target_is_live,
            }
            if int_seek > 0 and not target_is_live:
                play_kwargs["seek_position"] = int_seek
            await client.send_command("player_queues/play_index", **play_kwargs)
            self._clear_active_transition()
            self._selected_deck_b_item_id = None
            await self._refresh_all_state()
            self._emit_state()
            return {"status": "hard_cut", "ok": True, "mode": "hard_cut"}

        if hard_cut or not queue_flow_mode or queue_state != "playing":
            return await _run_hard_cut()

        if not resolved_source_id:
            await self._refresh_all_state()
            self._emit_state()
            return {"status": "not_ready", "ok": False}

        raw_result = await client.send_command(
            "player_queues/flow_transition",
            queue_id=queue_id,
            source_item_id=str(resolved_source_id),
            queue_item_id=str(queue_item_id),
            seek_position=int_seek,
        )
        status = (
            str(raw_result.get("status"))
            if isinstance(raw_result, dict) and raw_result.get("status")
            else "not_ready"
        )
        if status == "accepted":
            adaptive = bool(self._dj_config.get(CONF_DJ_ADAPTIVE_TRANSITIONS, False))
            preset = str(self._dj_config.get(CONF_DJ_TRANSITION_PRESET, "standard"))
            cf_dur = float(self._dj_config.get(CONF_CROSSFADE_DURATION, 8))
            involves_live = source_is_live or target_is_live
            effective_duration = (
                2.0
                if (not adaptive and preset == "quick_cut")
                else (min(cf_dur, 6.0) if involves_live else cf_dur)
            )
            self._active_transition = {
                "queue_id": queue_id,
                "source_item_id": str(resolved_source_id),
                "target_item_id": str(queue_item_id),
                "target_item": target_snapshot,
                "started_at": time.time(),
                "duration": effective_duration,
                "is_live_target": target_is_live,
            }
            self._start_transition_watchdog(effective_duration + 0.3)
            self._selected_deck_b_item_id = None
            self._emit_state()
            return {"status": "accepted", "ok": True}
        if status == "not_ready" or (status == "not_mixable" and (source_is_live or target_is_live)):
            return await _run_hard_cut()
        if status in ("source_changed", "busy"):
            await self._refresh_all_state()
            self._emit_state()
        return {"status": status, "ok": False}

    async def async_queue_action(self, action: str, **kwargs: Any) -> dict[str, Any]:
        """Execute queue manipulation or catalog search/playlist queries."""
        client = self._require_client()
        queue_id = kwargs.get("queue_id") or self._selected_queue_id

        if action == "move":
            if not queue_id:
                raise ValueError("queue_id is required for move")
            queue_item_id = kwargs.get("queue_item_id")
            if not queue_item_id:
                raise ValueError("queue_item_id is required for move")
            pos_shift = kwargs.get("pos_shift")
            items = self._queue_items.get(queue_id, [])
            total_end = self._queue_items_offset.get(queue_id, 0) + len(items)
            cur_idx = self._queue_abs_index(queue_id, str(queue_item_id))
            lowest_index = self._queue_lowest_movable_index(queue_id)
            target_idx: int | None = None

            if pos_shift is None and kwargs.get("target_index") is not None:
                if cur_idx is None:
                    raise ValueError(f"Queue item {queue_item_id} not found")
                target_idx = max(lowest_index, min(total_end, int(kwargs["target_index"])))
                shift = target_idx - cur_idx
            else:
                shift = int(pos_shift or 0)
                if cur_idx is not None and shift != 0:
                    target_idx = max(lowest_index, min(total_end, cur_idx + shift))
                    shift = target_idx - cur_idx
            if shift != 0:
                await client.send_command(
                    "player_queues/move_item",
                    queue_id=queue_id,
                    queue_item_id=str(queue_item_id),
                    pos_shift=shift,
                )
            if target_idx is not None:
                qid_str = str(queue_item_id)
                if target_idx == lowest_index:
                    self._selected_deck_b_item_id = None
                    staged = self._staged_item_ids.get(queue_id)
                    if staged and qid_str in staged:
                        staged.remove(qid_str)
                elif self._selected_deck_b_item_id == qid_str and target_idx > lowest_index:
                    self._selected_deck_b_item_id = None
            await self._refresh_queue_items(queue_id)
            self._emit_state()
            return {"ok": True}

        if action == "remove":
            if not queue_id:
                raise ValueError("queue_id is required for remove")
            target = kwargs.get("queue_item_id") or kwargs.get("item_id_or_index")
            if target is None:
                raise ValueError("queue_item_id is required for remove")
            await client.send_command(
                "player_queues/delete_item",
                queue_id=queue_id,
                item_id_or_index=target,
            )
            await self._refresh_queue_items(queue_id)
            self._emit_state()
            return {"ok": True}

        if action == "clear":
            if not queue_id:
                raise ValueError("queue_id is required for clear")
            queue = self._queues.get(queue_id)
            is_playing = _enum_str(_get_field(queue, "state"), "idle").lower() == "playing"
            keep_current = bool(kwargs.get("keep_current_item", is_playing))
            kept_current = False
            if keep_current and is_playing:
                try:
                    await client.send_command(
                        "player_queues/clear",
                        queue_id=queue_id,
                        keep_current_item=True,
                    )
                    kept_current = True
                except Exception as err:
                    _LOGGER.debug(
                        "player_queues/clear(keep_current_item=True) unsupported for %s (%s); "
                        "falling back to deleting upcoming items",
                        queue_id,
                        err,
                    )
                    kept_current = await self._clear_upcoming_via_delete(client, queue_id)
            if not kept_current:
                await client.send_command("player_queues/clear", queue_id=queue_id)
            self._clear_active_transition()
            self._selected_deck_b_item_id = None
            self._staged_item_ids[queue_id] = []
            if kept_current:
                await self._refresh_all_state()
                refreshed_q = self._queues.get(queue_id)
                cur_item = _get_field(refreshed_q, "current_item")
                cur_id = str(_get_field(cur_item, "queue_item_id") or "").strip()
                keep_ids = {cur_id} if cur_id else set()
                self.guest_manager.cleanup_removed_items(keep_ids, None)
            else:
                self._queue_items[queue_id] = []
                self._queue_items_offset[queue_id] = 0
                self.guest_manager.cleanup_removed_items(set(), None)
                await self._refresh_all_state()
            self._emit_state()
            return {"ok": True, "kept_current": kept_current}

        if action == "clear_set":
            if not queue_id:
                raise ValueError("queue_id is required for clear_set")
            self._staged_item_ids[queue_id] = []
            self._emit_state()
            return {"ok": True}

        if action == "shuffle":
            if not queue_id:
                raise ValueError("queue_id is required for shuffle")
            if "shuffle_enabled" not in kwargs:
                raise ValueError("shuffle_enabled is required for shuffle")
            enabled = bool(kwargs["shuffle_enabled"])
            await client.send_command(
                "player_queues/shuffle",
                queue_id=queue_id,
                shuffle_enabled=enabled,
            )
            self._staged_item_ids[queue_id] = []
            with contextlib.suppress(Exception):
                updated_q = await client.send_command("player_queues/get", queue_id=queue_id)
                if updated_q is not None:
                    self._queues[queue_id] = updated_q
            await self._refresh_queue_items(queue_id)
            self._emit_state()
            return {"ok": True, "shuffle_enabled": enabled}

        if action == "repeat":
            if not queue_id:
                raise ValueError("queue_id is required for repeat")
            repeat_mode = str(kwargs.get("repeat_mode") or "").lower()
            if repeat_mode not in REPEAT_MODES:
                raise ValueError(f"Invalid repeat_mode: {repeat_mode}")
            await client.send_command(
                "player_queues/repeat",
                queue_id=queue_id,
                repeat_mode=repeat_mode,
            )
            with contextlib.suppress(Exception):
                updated_q = await client.send_command("player_queues/get", queue_id=queue_id)
                if updated_q is not None:
                    self._queues[queue_id] = updated_q
            await self._refresh_queue_items(queue_id)
            self._emit_state()
            return {"ok": True, "repeat_mode": repeat_mode}

        if action == "load_deck_b":
            if not queue_id:
                raise ValueError("queue_id is required for load_deck_b")
            queue_item_id = kwargs.get("queue_item_id")
            uri = str(kwargs.get("uri") or "").strip()
            if queue_item_id:
                qid = str(queue_item_id)
                cur_idx = self._queue_abs_index(queue_id, qid)
                lowest_index = self._queue_lowest_movable_index(queue_id)
                if cur_idx is not None and cur_idx > lowest_index:
                    await client.send_command(
                        "player_queues/move_item",
                        queue_id=queue_id,
                        queue_item_id=qid,
                        pos_shift=0,
                    )
                await self._refresh_queue_items(queue_id)
                staged = self._staged_item_ids.get(queue_id)
                if staged and qid in staged:
                    staged.remove(qid)
                self.set_selected_deck_b(qid, emit=False)
                self._emit_state()
                return {"ok": True, "queue_item_id": qid}
            if not uri:
                raise ValueError("Either queue_item_id or uri is required for load_deck_b")
            before_ids = {
                str(_get_field(it, "queue_item_id") or "")
                for it in self._queue_items.get(queue_id, [])
                if _get_field(it, "queue_item_id")
            }
            await client.send_command(
                "player_queues/play_media",
                queue_id=queue_id,
                media=uri,
                option="next",
            )
            with contextlib.suppress(Exception):
                updated_q = await client.send_command("player_queues/get", queue_id=queue_id)
                if updated_q is not None:
                    self._queues[queue_id] = updated_q
            await self._refresh_queue_items(queue_id)
            inserted_id = self._find_new_inserted_item_id(queue_id, uri, before_ids)
            if inserted_id:
                staged = self._staged_item_ids.get(queue_id)
                if staged and inserted_id in staged:
                    staged.remove(inserted_id)
                self.set_selected_deck_b(inserted_id, emit=False)
            self._emit_state()
            return {"ok": True, "queue_item_id": inserted_id}

        if action == "stage_next":
            if not queue_id:
                raise ValueError("queue_id is required for stage_next")
            queue_item_id = kwargs.get("queue_item_id")
            uri = str(kwargs.get("uri") or "").strip()
            target_id: str | None = None
            if queue_item_id:
                qid = str(queue_item_id)
                cur_idx = self._queue_abs_index(queue_id, qid)
                if cur_idx is None:
                    raise ValueError(f"Queue item {qid} not found")
                lowest_index = self._queue_lowest_movable_index(queue_id)
                anchor_id = self._resolve_stage_anchor_id(queue_id, exclude_id=qid)
                moved = False
                if cur_idx >= lowest_index and anchor_id is not None:
                    anchor_idx = self._queue_abs_index(queue_id, anchor_id)
                    if anchor_idx is not None:
                        shift = 0
                        if cur_idx > anchor_idx:
                            desired = anchor_idx + 1
                            if desired >= lowest_index:
                                shift = desired - cur_idx
                        elif cur_idx < anchor_idx:
                            shift = anchor_idx - cur_idx
                        if shift != 0:
                            await client.send_command(
                                "player_queues/move_item",
                                queue_id=queue_id,
                                queue_item_id=qid,
                                pos_shift=shift,
                            )
                            moved = True
                            if self._selected_deck_b_item_id == qid and shift > 0:
                                self._selected_deck_b_item_id = None
                if moved:
                    await self._refresh_queue_items(queue_id)
                staged = self._staged_item_ids.setdefault(queue_id, [])
                if qid not in staged:
                    staged.append(qid)
                target_id = qid
            else:
                if not uri:
                    raise ValueError("Either queue_item_id or uri is required for stage_next")
                anchor_id = self._resolve_stage_anchor_id(queue_id)
                before_ids = {
                    str(_get_field(it, "queue_item_id") or "")
                    for it in self._queue_items.get(queue_id, [])
                    if _get_field(it, "queue_item_id")
                }
                await client.send_command(
                    "player_queues/play_media",
                    queue_id=queue_id,
                    media=uri,
                    option="next",
                )
                with contextlib.suppress(Exception):
                    updated_q = await client.send_command("player_queues/get", queue_id=queue_id)
                    if updated_q is not None:
                        self._queues[queue_id] = updated_q
                await self._refresh_queue_items(queue_id)
                inserted_id = self._find_new_inserted_item_id(queue_id, uri, before_ids)
                if inserted_id:
                    if anchor_id is not None:
                        inserted_idx = self._queue_abs_index(queue_id, inserted_id)
                        anchor_idx = self._queue_abs_index(queue_id, anchor_id)
                        if (
                            inserted_idx is not None
                            and anchor_idx is not None
                            and inserted_idx < anchor_idx
                        ):
                            shift = anchor_idx - inserted_idx
                            await client.send_command(
                                "player_queues/move_item",
                                queue_id=queue_id,
                                queue_item_id=inserted_id,
                                pos_shift=shift,
                            )
                            await self._refresh_queue_items(queue_id)
                    staged = self._staged_item_ids.setdefault(queue_id, [])
                    if inserted_id not in staged:
                        staged.append(inserted_id)
                    target_id = inserted_id
            pruned = self._prune_staged_items(queue_id)
            ordered_staged = sorted(
                pruned,
                key=lambda sid: (
                    idx if (idx := self._queue_abs_index(queue_id, sid)) is not None else 10**9
                ),
            )
            set_pos = (
                ordered_staged.index(target_id) + 1
                if target_id and target_id in ordered_staged
                else None
            )
            self._emit_state()
            return {"ok": True, "queue_item_id": target_id, "set_position": set_pos}

        if action == "play_next":
            if not queue_id:
                raise ValueError("queue_id is required for play_next")
            queue_item_id = kwargs.get("queue_item_id")
            uri = str(kwargs.get("uri") or "").strip()
            raw_uris = kwargs.get("uris")
            clean_uris = (
                [str(u).strip() for u in raw_uris if str(u).strip()]
                if isinstance(raw_uris, (list, tuple))
                else []
            )
            if queue_item_id:
                # MA server contract: pos_shift=0 moves item to the front of upcoming items
                # (last_locked_index + 1), cleanly respecting buffered tracks.
                await client.send_command(
                    "player_queues/move_item",
                    queue_id=queue_id,
                    queue_item_id=str(queue_item_id),
                    pos_shift=0,
                )
                await self._refresh_queue_items(queue_id)
                self._emit_state()
                return {"ok": True, "queue_item_id": str(queue_item_id)}

            if not clean_uris and not uri:
                raise ValueError("Either queue_item_id, uri, or uris is required for play_next")
            media_arg: str | list[str] = (
                (clean_uris[0] if len(clean_uris) == 1 else clean_uris)
                if clean_uris
                else uri
            )
            await client.send_command(
                "player_queues/play_media",
                queue_id=queue_id,
                media=media_arg,
                option="next",
            )
            with contextlib.suppress(Exception):
                updated_q = await client.send_command("player_queues/get", queue_id=queue_id)
                if updated_q is not None:
                    self._queues[queue_id] = updated_q
            await self._refresh_queue_items(queue_id)
            self._emit_state()
            first_uri = clean_uris[0] if clean_uris else uri
            inserted_id = self._find_inserted_item_id(queue_id, first_uri)
            return {"ok": True, "queue_item_id": inserted_id}

        if action == "add":
            if not queue_id:
                raise ValueError("queue_id is required for add")
            uri = str(kwargs.get("uri") or "").strip()
            raw_uris = kwargs.get("uris")
            clean_uris = (
                [str(u).strip() for u in raw_uris if str(u).strip()]
                if isinstance(raw_uris, (list, tuple))
                else []
            )
            if not clean_uris and not uri:
                raise ValueError("uri or uris is required for add")
            media_arg = (
                (clean_uris[0] if len(clean_uris) == 1 else clean_uris)
                if clean_uris
                else uri
            )
            await client.send_command(
                "player_queues/play_media",
                queue_id=queue_id,
                media=media_arg,
                option="add",
            )
            with contextlib.suppress(Exception):
                updated_q = await client.send_command("player_queues/get", queue_id=queue_id)
                if updated_q is not None:
                    self._queues[queue_id] = updated_q
            await self._refresh_queue_items(queue_id)
            self._emit_state()
            return {"ok": True}

        if action == "search":
            query = str(kwargs.get("query", "")).strip()
            raw_genre_id = kwargs.get("genre_id")
            genre_id: int | None = None
            if isinstance(raw_genre_id, int) and not isinstance(raw_genre_id, bool):
                genre_id = raw_genre_id
            elif isinstance(raw_genre_id, str) and raw_genre_id.strip().isdigit():
                genre_id = int(raw_genre_id.strip())
            genre_name = str(kwargs.get("genre") or "").strip()
            year_from, year_to = _normalize_year_bounds(
                kwargs.get("year_from"), kwargs.get("year_to")
            )
            has_genre_filter = genre_id is not None or bool(genre_name)
            has_year_filter = year_from is not None or year_to is not None
            has_filters = has_genre_filter or has_year_filter

            if not query and not has_filters:
                return {"tracks": []}
            limit = int(kwargs.get("limit", 25))
            raw_media_types = kwargs.get("media_types")
            if isinstance(raw_media_types, (list, tuple)) and raw_media_types:
                req_media_types = [
                    str(mt).lower()
                    for mt in raw_media_types
                    if str(mt).lower() in SEARCH_MEDIA_TYPES
                ] or ["track", "radio"]
            else:
                req_media_types = ["track", "radio"]

            raw_providers = kwargs.get("providers")
            req_providers = (
                [str(p).strip() for p in raw_providers if str(p).strip()]
                if isinstance(raw_providers, (list, tuple))
                else []
            )

            combined: list[dict[str, Any]] = []
            seen_uris: set[str] = set()

            def _append_unique(items_seq: Any) -> None:
                for entry in items_seq or []:
                    serialized = self._serialize_search_track(entry)
                    uri_key = (
                        serialized["uri"] or f"{serialized['provider']}:{serialized['item_id']}"
                    )
                    if uri_key and uri_key in seen_uris:
                        continue
                    if uri_key:
                        seen_uris.add(uri_key)
                    combined.append(serialized)

            if not has_filters:
                search_kwargs: dict[str, Any] = {
                    "search_query": query,
                    "media_types": req_media_types,
                    "limit": limit,
                }
                if req_providers:
                    search_kwargs["providers"] = req_providers

                raw = await client.send_command("music/search", **search_kwargs)
                tracks = _get_field(raw, "tracks", []) or []
                radios = _get_field(raw, "radio", None)
                if radios is None:
                    radios = _get_field(raw, "radios", []) or []
                playlists_found = _get_field(raw, "playlists", []) or []
                albums_found = _get_field(raw, "albums", []) or []

                _append_unique(tracks)
                _append_unique(radios)
                _append_unique(playlists_found)
                _append_unique(albums_found)

                # RadioBrowser `search` only matches station names; also query exact genre tag
                # so searching "house", "techno", "80s", "jazz", etc. finds genre stations too.
                if "radio" in req_media_types:
                    rb_instances = self._find_radiobrowser_instances(req_providers or None)
                    if rb_instances:
                        tag_query = query.lower()
                        with contextlib.suppress(Exception):
                            tag_items = (
                                await client.send_command(
                                    "music/browse",
                                    path=f"{rb_instances[0]}://category/tag/{tag_query}",
                                    limit=min(limit, 25),
                                )
                                or []
                            )
                            radio_tag_hits = [
                                it
                                for it in tag_items
                                if _enum_str(_get_field(it, "media_type")).lower() != "folder"
                                and str(_get_field(it, "name") or "") != ".."
                            ]
                            _append_unique(radio_tag_hits)

                return {"tracks": combined}

            # Filtered search by genre and/or year/decade.
            resolved_genre_ids: list[int] = []
            if genre_id is not None:
                resolved_genre_ids = [genre_id]
                if not genre_name:
                    genres_list = self._music_genres_cache or await self._fetch_music_genres(client)
                    for g in genres_list:
                        if str(g.get("id")) == str(genre_id):
                            genre_name = str(g.get("name") or "").strip()
                            break
            elif genre_name:
                genres_list = await self._fetch_music_genres(client)
                needle = genre_name.lower()
                exact_ids: list[int] = []
                partial_ids: list[int] = []
                for g in genres_list:
                    g_id_raw = g.get("id")
                    if not isinstance(g_id_raw, int):
                        continue
                    names = [str(g.get("name") or "").strip().lower()]
                    names.extend(str(a).strip().lower() for a in (g.get("aliases") or []))
                    if needle in names:
                        exact_ids.append(g_id_raw)
                    elif any(needle in candidate for candidate in names if candidate):
                        partial_ids.append(g_id_raw)
                resolved_genre_ids = exact_ids or partial_ids

            req_lower = [p.lower() for p in req_providers]
            library_only_selected = bool(req_providers) and all(p == "library" for p in req_lower)
            non_radio_concrete = [
                p
                for p in req_providers
                if p.lower() != "library" and not self._is_radio_provider_id(p)
            ]
            streaming_selected = [
                p for p in non_radio_concrete if self._is_streaming_provider_id(p)
            ]
            include_library = (
                (not req_providers) or ("library" in req_lower) or bool(non_radio_concrete)
            )
            library_provider_arg = (
                non_radio_concrete
                if (non_radio_concrete and "library" not in req_lower)
                else None
            )

            # A. Exact library filtering for tracks and albums.
            if include_library and (not has_genre_filter or bool(resolved_genre_ids)):
                if "track" in req_media_types:
                    lib_tracks = await self._fetch_filtered_library_items(
                        client,
                        "music/tracks/library_items",
                        query=query,
                        genre_ids=resolved_genre_ids,
                        provider=library_provider_arg,
                        year_from=year_from,
                        year_to=year_to,
                        limit=limit,
                        max_pages=LIBRARY_FILTER_TRACK_MAX_PAGES,
                    )
                    _append_unique(lib_tracks)
                if "album" in req_media_types and len(combined) < limit:
                    lib_albums = await self._fetch_filtered_library_items(
                        client,
                        "music/albums/library_items",
                        query=query,
                        genre_ids=resolved_genre_ids,
                        provider=library_provider_arg,
                        year_from=year_from,
                        year_to=year_to,
                        limit=limit - len(combined),
                        max_pages=LIBRARY_FILTER_ALBUM_MAX_PAGES,
                    )
                    _append_unique(lib_albums)

            # B. RadioBrowser tag browse when filtering by genre without a year bound.
            if (
                "radio" in req_media_types
                and genre_name
                and not has_year_filter
                and not library_only_selected
            ):
                rb_instances = self._find_radiobrowser_instances(req_providers or None)
                if rb_instances:
                    tag_query = genre_name.lower()
                    query_low = query.lower()
                    with contextlib.suppress(Exception):
                        tag_items = (
                            await client.send_command(
                                "music/browse",
                                path=f"{rb_instances[0]}://category/tag/{tag_query}",
                                limit=min(limit, 25),
                            )
                            or []
                        )
                        radio_tag_hits = []
                        for it in tag_items:
                            if (
                                _enum_str(_get_field(it, "media_type")).lower() == "folder"
                                or str(_get_field(it, "name") or "") == ".."
                            ):
                                continue
                            if query_low:
                                name_low = str(_get_field(it, "name") or "").lower()
                                genres_low = " ".join(_extract_item_genres(it)).lower()
                                if query_low not in name_low and query_low not in genres_low:
                                    continue
                            radio_tag_hits.append(it)
                        _append_unique(radio_tag_hits)

            # C. External / streaming music search for playlists or additional hits.
            should_search_external = (
                library_only_selected and "playlist" in req_media_types
            ) or (
                not library_only_selected
                and (
                    bool(streaming_selected)
                    or "playlist" in req_media_types
                    or (not req_providers and len(combined) < limit)
                )
            )
            if should_search_external:
                provider_query = _compose_provider_filter_query(
                    query, genre_name, year_from, year_to
                )
                if provider_query:
                    ext_media_types = [
                        mt
                        for mt in req_media_types
                        if not (has_year_filter and mt == "radio")
                    ]
                    if library_only_selected or (
                        not req_providers
                        and len(combined) >= limit
                        and "playlist" in ext_media_types
                    ):
                        ext_media_types = ["playlist"]

                    if library_only_selected:
                        ext_providers = ["library"]
                    elif req_providers:
                        ext_providers = [p for p in req_providers if p.lower() != "library"]
                    else:
                        ext_providers = [
                            str(p["instance_id"])
                            for p in self._music_providers
                            if p.get("instance_id")
                            and not p.get("is_radio_provider")
                            and p.get("is_streaming")
                            and p.get("supports_search", True)
                        ]
                        if self._music_providers and not ext_providers:
                            ext_media_types = [mt for mt in ext_media_types if mt == "playlist"]

                    skip_external = not ext_media_types or (
                        bool(req_providers) and not ext_providers
                    )
                    if not skip_external:
                        ext_kwargs: dict[str, Any] = {
                            "search_query": provider_query,
                            "media_types": ext_media_types,
                            "limit": limit,
                        }
                        if ext_providers:
                            ext_kwargs["providers"] = ext_providers
                        raw_ext = await client.send_command("music/search", **ext_kwargs)
                        ext_groups = (
                            _get_field(raw_ext, "tracks", []) or [],
                            (
                                _get_field(raw_ext, "radio", None)
                                if _get_field(raw_ext, "radio", None) is not None
                                else (_get_field(raw_ext, "radios", []) or [])
                            ),
                            _get_field(raw_ext, "playlists", []) or [],
                            _get_field(raw_ext, "albums", []) or [],
                        )
                        cap = max(limit, 50)
                        for group in ext_groups:
                            if len(combined) >= cap:
                                break
                            filtered_group = []
                            for entry in group or []:
                                if has_year_filter:
                                    item_year = _extract_item_year(entry)
                                    if item_year is not None and not _year_matches(
                                        item_year, year_from, year_to
                                    ):
                                        continue
                                filtered_group.append(entry)
                            before = len(combined)
                            _append_unique(filtered_group)
                            if len(combined) > cap and len(combined) > before:
                                del combined[cap:]
                                break

            return {"tracks": combined}

        if action == "radios":
            limit = int(kwargs.get("limit", 50))
            query = str(kwargs.get("query") or kwargs.get("search") or "").strip()
            cmd_kwargs: dict[str, Any] = {"limit": limit}
            if query:
                cmd_kwargs["search"] = query
            raw = await client.send_command("music/radios/library_items", **cmd_kwargs) or []
            rb_instances = self._find_radiobrowser_instances()
            return {
                "tracks": [self._serialize_search_track(r) for r in raw],
                "radio_provider_id": rb_instances[0] if rb_instances else None,
            }

        if action == "radio_genres":
            req_provider = str(kwargs.get("provider") or "").strip()
            rb_instances = self._find_radiobrowser_instances()
            rb_id = req_provider or (rb_instances[0] if rb_instances else "")
            if not rb_id:
                return {"genres": [], "provider": None}
            raw = (
                await client.send_command(
                    "music/browse",
                    path=f"{rb_id}://category/tag",
                    limit=150,
                )
                or []
            )
            genres: list[dict[str, str]] = []
            for entry in raw:
                name = str(_get_field(entry, "name") or "").strip()
                path = str(_get_field(entry, "path") or "").strip()
                tag = str(_get_field(entry, "item_id") or name.lower()).strip()
                if not path or not name or name == "..":
                    continue
                genres.append({"name": name, "tag": tag, "path": path})
            return {"genres": genres, "provider": rb_id}

        if action == "music_genres":
            genres = await self._fetch_music_genres(client, force_refresh=True)
            return {"genres": genres}

        if action == "browse":
            path = str(kwargs.get("path") or "root").strip() or "root"
            limit = int(kwargs.get("limit", 100))
            search_text = str(kwargs.get("search") or "").strip()
            browse_kwargs: dict[str, Any] = {"path": path, "limit": limit}
            if search_text:
                browse_kwargs["search"] = search_text
            raw = await client.send_command("music/browse", **browse_kwargs) or []
            folders: list[dict[str, Any]] = []
            tracks: list[dict[str, Any]] = []
            for entry in raw:
                name = str(_get_field(entry, "name") or "").strip()
                if name == "..":
                    continue
                entry_type = _enum_str(_get_field(entry, "media_type")).lower()
                if entry_type == "folder" or (_get_field(entry, "path") and not _get_field(entry, "uri")):
                    folder_path = str(_get_field(entry, "path") or _get_field(entry, "uri") or "").strip()
                    if not folder_path:
                        continue
                    raw_uri = str(_get_field(entry, "uri") or "").strip()
                    prov_str = str(_get_field(entry, "provider") or "").strip()
                    iid_str = str(_get_field(entry, "item_id") or "").strip()
                    if raw_uri and "://folder/" in raw_uri:
                        folder_uri = raw_uri
                    elif prov_str and iid_str and iid_str not in ("root", "back"):
                        folder_uri = f"{prov_str}://folder/{iid_str}"
                    else:
                        folder_uri = raw_uri
                    folders.append(
                        {
                            "name": name or folder_path,
                            "path": folder_path,
                            "uri": folder_uri,
                            "provider": prov_str,
                            "item_id": iid_str,
                            "is_playable": bool(_get_field(entry, "is_playable", False)),
                            "image_url": _build_proxy_image_url(entry, self.ma_url, size=160),
                        }
                    )
                elif entry_type in ("track", "radio", "playlist", "album", ""):
                    tracks.append(self._serialize_search_track(entry))
            return {"path": path, "folders": folders, "tracks": tracks}

        if action == "playlists":
            limit = int(kwargs.get("limit", 50))
            raw = await client.send_command("music/playlists/library_items", limit=limit) or []
            playlists = []
            for pl in raw:
                provider, item_id = _extract_provider_item_id(pl)
                playlists.append(
                    {
                        "uri": str(_get_field(pl, "uri", "")),
                        "name": str(_get_field(pl, "name", "")),
                        "provider": provider or str(_get_field(pl, "provider", "")),
                        "item_id": item_id or str(_get_field(pl, "item_id", "")),
                        "image_url": _build_proxy_image_url(pl, self.ma_url, size=160),
                    }
                )
            return {"playlists": playlists}

        if action == "playlist_tracks":
            item_id = kwargs.get("item_id")
            provider = kwargs.get("provider")
            if not item_id or not provider:
                raise ValueError("item_id and provider are required for playlist_tracks")
            raw = await client.send_command(
                "music/playlists/playlist_tracks",
                item_id=str(item_id),
                provider_instance_id_or_domain=str(provider),
            ) or []
            return {"tracks": [self._serialize_search_track(t) for t in raw]}

        if action == "album_tracks":
            item_id = kwargs.get("item_id")
            provider = kwargs.get("provider")
            if not item_id or not provider:
                raise ValueError("item_id and provider are required for album_tracks")
            raw = await client.send_command(
                "music/albums/album_tracks",
                item_id=str(item_id),
                provider_instance_id_or_domain=str(provider),
            ) or []
            return {"tracks": [self._serialize_search_track(t) for t in raw]}

        raise ValueError(f"Unsupported queue action: {action}")

    def _provider_display_name(self, provider_id: str | None) -> str | None:
        """Resolve a human-readable provider display name for badges in search/browse."""
        if not provider_id:
            return None
        low = provider_id.lower()
        if low == "library":
            return "Library"
        for prov in self._music_providers:
            if prov["instance_id"].lower() == low or prov["domain"].lower() == low:
                return str(prov["name"])
        return provider_id.split("--", 1)[0].replace("_", " ").title()

    def _is_radio_provider_id(self, provider_id: str) -> bool:
        """Return True if a provider instance ID or domain belongs to a radio provider."""
        low = provider_id.lower()
        for prov in self._music_providers:
            if prov["instance_id"].lower() == low or prov["domain"].lower() == low:
                return bool(prov.get("is_radio_provider"))
        domain = low.split("--", 1)[0]
        return domain in RADIO_PROVIDER_DOMAINS

    def _is_streaming_provider_id(self, provider_id: str) -> bool:
        """Return True if a provider instance ID or domain is a streaming provider."""
        low = provider_id.lower()
        for prov in self._music_providers:
            if prov["instance_id"].lower() == low or prov["domain"].lower() == low:
                return bool(prov.get("is_streaming"))
        return False

    async def _fetch_music_genres(
        self, client: Any, *, force_refresh: bool = False
    ) -> list[dict[str, Any]]:
        """Fetch and cache non-empty music genres from MA `music/genres/library_items`."""
        if self._music_genres_cache and not force_refresh:
            return self._music_genres_cache
        try:
            raw = (
                await client.send_command(
                    "music/genres/library_items",
                    hide_empty=True,
                    content_type="music",
                    limit=500,
                )
                or []
            )
        except Exception:
            raw = (
                await client.send_command("music/genres/library_items", limit=500)
                or []
            )
        genres: list[dict[str, Any]] = []
        for entry in raw:
            content_type = _enum_str(_get_field(entry, "content_type")).lower()
            if content_type in ("podcast", "audiobook"):
                continue
            name = str(_get_field(entry, "name") or "").strip()
            raw_id = _get_field(entry, "item_id")
            if not name or raw_id is None or str(raw_id).strip() == "":
                continue
            genre_id: int | str
            if isinstance(raw_id, int) and not isinstance(raw_id, bool):
                genre_id = raw_id
            elif isinstance(raw_id, str) and raw_id.strip().isdigit():
                genre_id = int(raw_id.strip())
            else:
                genre_id = str(raw_id).strip()
            raw_aliases = _get_field(entry, "genre_aliases") or []
            aliases = (
                [str(a).strip() for a in raw_aliases if str(a).strip()]
                if isinstance(raw_aliases, (list, tuple, set))
                else []
            )
            genres.append({"id": genre_id, "name": name, "aliases": aliases})
        genres.sort(key=lambda item: str(item["name"]).lower())
        self._music_genres_cache = genres
        return genres

    async def _fetch_filtered_library_items(
        self,
        client: Any,
        command: str,
        *,
        query: str,
        genre_ids: list[int],
        provider: list[str] | None,
        year_from: int | None,
        year_to: int | None,
        limit: int,
        max_pages: int,
    ) -> list[Any]:
        """Fetch library tracks or albums filtered by optional query, genre IDs, and year."""
        has_year = year_from is not None or year_to is not None
        base_kwargs: dict[str, Any] = {
            "limit": LIBRARY_FILTER_PAGE_SIZE if has_year else limit
        }
        if query:
            base_kwargs["search"] = query
        if genre_ids:
            base_kwargs["genre"] = genre_ids
        if provider:
            base_kwargs["provider"] = provider

        if not has_year:
            raw = await client.send_command(command, **base_kwargs) or []
            return list(raw)[:limit]

        matched: list[Any] = []
        for page in range(max_pages):
            page_kwargs = dict(base_kwargs)
            page_kwargs["offset"] = page * LIBRARY_FILTER_PAGE_SIZE
            batch = list(await client.send_command(command, **page_kwargs) or [])
            if not batch:
                break
            for item in batch:
                if _year_matches(_extract_item_year(item), year_from, year_to):
                    matched.append(item)
                    if len(matched) >= limit:
                        return matched[:limit]
            if len(batch) < LIBRARY_FILTER_PAGE_SIZE:
                break
        return matched[:limit]

    def _find_radiobrowser_instances(
        self, provider_filter: list[str] | None = None
    ) -> list[str]:
        """Return active RadioBrowser instance IDs, optionally filtered by requested providers."""
        rb_instances = [
            str(prov["instance_id"])
            for prov in self._music_providers
            if prov.get("domain") == "radiobrowser" and prov.get("instance_id")
        ]
        if not provider_filter:
            return rb_instances
        req_low = {p.lower() for p in provider_filter}
        return [
            inst
            for inst in rb_instances
            if inst.lower() in req_low or "radiobrowser" in req_low
        ]

    async def _clear_upcoming_via_delete(self, client: Any, queue_id: str) -> bool:
        """Delete upcoming queue items in reverse order on servers without keep_current_item."""
        queue = self._queues.get(queue_id)
        with contextlib.suppress(Exception):
            updated_q = await client.send_command("player_queues/get", queue_id=queue_id)
            if updated_q is not None:
                self._queues[queue_id] = updated_q
                queue = updated_q
        if _enum_str(_get_field(queue, "state"), "idle").lower() != "playing":
            return False
        cur_idx = _get_field(queue, "current_index")
        last_locked = _get_field(queue, "last_locked_index")
        candidates = [v for v in (cur_idx, last_locked) if isinstance(v, int)]
        if not candidates:
            return False
        boundary = max(candidates)
        await self._refresh_queue_items(queue_id)
        items = list(self._queue_items.get(queue_id, []))
        base_offset = self._queue_items_offset.get(queue_id, 0)
        to_delete: list[str] = []
        for rel_idx in range(len(items) - 1, -1, -1):
            abs_idx = base_offset + rel_idx
            if abs_idx > boundary:
                qid = str(_get_field(items[rel_idx], "queue_item_id") or "").strip()
                if qid:
                    to_delete.append(qid)
        for qid in to_delete:
            with contextlib.suppress(Exception):
                await client.send_command(
                    "player_queues/delete_item",
                    queue_id=queue_id,
                    item_id_or_index=qid,
                )
        return True

    def _find_inserted_item_id(self, queue_id: str, uri: str) -> str | None:
        """Find the queue_item_id of a newly inserted track matching `uri`."""
        items = self._queue_items.get(queue_id, [])
        base_offset = self._queue_items_offset.get(queue_id, 0)
        queue = self._queues.get(queue_id)
        cur_idx = _get_field(queue, "current_index")
        start_abs = max(0, cur_idx + 1) if isinstance(cur_idx, int) else 0
        rel_start = max(0, start_abs - base_offset)
        for item in items[rel_start:]:
            item_uri = str(_get_field(_get_field(item, "media_item"), "uri") or _get_field(item, "uri") or "")
            if item_uri == uri:
                return str(_get_field(item, "queue_item_id"))
        return None

    def _serialize_search_track(self, track: Any) -> dict[str, Any]:
        """Serialize a track, radio, playlist, or album from search or browse."""
        uri = str(_get_field(track, "uri", "") or "")
        provider, item_id = _extract_provider_item_id(track)
        if uri and provider and item_id:
            self._item_ref_cache[uri] = (provider, item_id)
        title, artist, album = _split_title_artist(track)
        meta = _get_field(track, "audio_metadata")
        cached = self._audio_meta_cache.get(uri, {})
        bpm = _float_or_none(_get_field(meta, "bpm")) or _float_or_none(cached.get("bpm"))
        media_type = _extract_media_type(track)
        is_container = media_type in ("playlist", "album")
        is_live = False if is_container else _is_item_live(track)
        is_seekable = False if is_container else _is_item_seekable(track)
        provider_name = self._provider_display_name(provider)

        if not artist:
            if media_type == "playlist":
                artist = str(_get_field(track, "owner") or provider_name or "")
            elif media_type == "radio":
                item_meta = _get_field(track, "metadata")
                genres = _get_field(item_meta, "genres") or []
                if isinstance(genres, (list, tuple, set)):
                    genre_labels = [str(g).strip() for g in genres if str(g).strip()][:3]
                    artist = ", ".join(genre_labels)
                if not artist and provider_name:
                    artist = provider_name

        if uri and is_live:
            self._live_uris.add(uri)
        return {
            "uri": uri,
            "title": title,
            "artist": artist,
            "album": album,
            "duration": None if is_container else _float_or_none(_get_field(track, "duration")),
            "image_url": _build_proxy_image_url(track, self.ma_url, size=160),
            "bpm": None if is_container else bpm,
            "provider": provider,
            "provider_name": provider_name,
            "item_id": item_id,
            "media_type": media_type,
            "year": _extract_item_year(track),
            "genres": _extract_item_genres(track),
            "is_live": is_live,
            "is_seekable": is_seekable,
            "is_container": is_container,
        }

    def _schedule_player_volume_refresh(self, player_id: str, delay: float = 0.8) -> None:
        """Schedule a debounced `players/get` read to reconcile final hardware volume."""
        prev = self._volume_refresh_tasks.pop(player_id, None)
        if prev is not None and not prev.done():
            prev.cancel()

        async def _refresh() -> None:
            try:
                await asyncio.sleep(delay)
                if self._stopping or self._client is None:
                    return
                updated = await self._client.send_command("players/get", player_id=player_id)
                if updated is not None:
                    self._players[player_id] = updated
                    self._emit_state()
            except asyncio.CancelledError:
                return
            except Exception as err:
                _LOGGER.debug("Volume verification refresh failed for %s: %s", player_id, err)
            finally:
                if self._volume_refresh_tasks.get(player_id) is asyncio.current_task():
                    self._volume_refresh_tasks.pop(player_id, None)

        self._volume_refresh_tasks[player_id] = asyncio.create_task(_refresh())

    async def async_set_volume(
        self,
        player_id: str,
        volume_level: int | None = None,
        volume_muted: bool | None = None,
    ) -> None:
        """Adjust player or group volume / mute and reconcile with the speaker."""
        client = self._require_client()
        player = self._players.get(player_id)
        p_type = _enum_str(_get_field(player, "type")).lower()
        is_group = p_type == "group" or bool(_get_field(player, "group_members"))
        mutated = False

        if volume_level is not None:
            level = max(0, min(100, round(float(volume_level))))
            cmd = "players/cmd/group_volume" if is_group else "players/cmd/volume_set"
            await client.send_command(cmd, player_id=player_id, volume_level=level)
            self._last_known_volume[player_id] = level
            if player is not None:
                vol_field = "group_volume" if is_group else "volume_level"
                if isinstance(player, dict):
                    player[vol_field] = level
                else:
                    with contextlib.suppress(Exception):
                        setattr(player, vol_field, level)
            mutated = True

        if volume_muted is not None:
            muted_bool = bool(volume_muted)
            cmd = "players/cmd/group_volume_mute" if is_group else "players/cmd/volume_mute"
            await client.send_command(cmd, player_id=player_id, muted=muted_bool)
            if player is not None:
                mute_field = "group_volume_muted" if is_group else "volume_muted"
                if isinstance(player, dict):
                    player[mute_field] = muted_bool
                else:
                    with contextlib.suppress(Exception):
                        setattr(player, mute_field, muted_bool)
            mutated = True

        if mutated:
            self._emit_state()
            self._schedule_player_volume_refresh(player_id)

    async def async_set_queue_crossfade(self, queue_id: str, enabled: bool) -> None:
        """Toggle crossfade on the specified queue."""
        client = self._require_client()
        await client.send_command(
            "player_queues/crossfade", queue_id=queue_id, crossfade_enabled=bool(enabled)
        )

    async def async_transport(self, queue_id: str, command: str) -> None:
        """Execute play/pause/play_pause on the target queue."""
        client = self._require_client()
        if command == "play":
            await client.send_command("player_queues/play", queue_id=queue_id)
        elif command == "pause":
            await client.send_command("player_queues/pause", queue_id=queue_id)
        elif command == "play_pause":
            queue = self._queues.get(queue_id)
            state = _enum_str(_get_field(queue, "state"), "idle").lower()
            cmd = "player_queues/pause" if state == "playing" else "player_queues/play"
            await client.send_command(cmd, queue_id=queue_id)
        else:
            raise ValueError(f"Unsupported transport command: {command}")

    async def async_seek(self, queue_id: str, position: float) -> None:
        """Seek the active Deck A queue track to `position` seconds."""
        client = self._require_client()
        pos = max(0, round(float(position)))
        await client.send_command("player_queues/seek", queue_id=queue_id, position=pos)

    async def async_select_queue(self, queue_id: str) -> None:
        """Switch the active target player/queue shown in DJ Desk."""
        self._selected_queue_id = queue_id
        self._preferred_queue_id = queue_id
        self._clear_active_transition()
        self._selected_deck_b_item_id = None
        if self._client is not None:
            with contextlib.suppress(Exception):
                player = await self._client.send_command("players/get", player_id=queue_id)
                if player is not None:
                    self._players[queue_id] = player
        await self._refresh_queue_items(queue_id)
        self._emit_state()

    async def _resolve_concrete_provider_mappings(
        self,
        uri: str,
        provider: str | None = None,
        item_id: str | None = None,
    ) -> list[tuple[str, str]]:
        """Resolve concrete non-'library' `(provider, item_id)` mappings for a track URI.

        Music Assistant's `music/tracks/preview` and `audio_analysis/wave_form` require a real
        music provider instance/domain (never the virtual `'library'` provider).
        """
        refs: list[tuple[str, str]] = []
        seen: set[tuple[str, str]] = set()

        def _add(prov: str | None, iid: str | None) -> None:
            if not prov or not iid or prov.lower() == "library":
                return
            pair = (prov, iid)
            if pair not in seen:
                seen.add(pair)
                refs.append(pair)

        _add(provider, item_id)
        for pair in self._concrete_refs_cache.get(uri, []):
            _add(pair[0], pair[1])
        parsed_prov, parsed_id = parse_track_uri(uri)
        _add(parsed_prov, parsed_id)

        if refs:
            return refs

        client = self._require_client()
        item: Any = None
        if (provider and provider.lower() == "library" and item_id) or (
            parsed_prov and parsed_prov.lower() == "library" and parsed_id
        ):
            lib_id = item_id if provider and provider.lower() == "library" else parsed_id
            with contextlib.suppress(Exception):
                item = await client.send_command(
                    "music/tracks/get",
                    item_id=str(lib_id),
                    provider_instance_id_or_domain="library",
                    allow_update_metadata=False,
                    recursive=False,
                )
        if item is None:
            with contextlib.suppress(Exception):
                item = await client.send_command(
                    "music/item_by_uri",
                    uri=uri,
                    allow_update_metadata=False,
                )

        if item is not None:
            concrete = _extract_concrete_provider_mappings(item)
            if concrete:
                self._concrete_refs_cache[uri] = concrete
                self._item_ref_cache[uri] = concrete[0]
                for pair in concrete:
                    _add(pair[0], pair[1])

        return refs

    def check_preview_conflict(self, uri: str, provider: str | None = None) -> str | None:
        """Return an error message if previewing `uri` would collide with a 1-stream Deck A."""
        queue = self._queues.get(self._selected_queue_id) if self._selected_queue_id else None
        if queue is None:
            return None
        current_item = _get_field(queue, "current_item")
        if current_item is None:
            current_index = _get_field(queue, "current_index")
            if isinstance(current_index, int):
                current_item = self._get_queue_item_at(
                    self._selected_queue_id or "", current_index
                )
        if current_item is None or not _is_item_single_stream(
            current_item, self._single_stream_providers
        ):
            return None
        deck_a_prov, _ = _extract_provider_item_id(current_item)
        if not deck_a_prov:
            return None
        target_prov = provider
        if not target_prov or target_prov.lower() == "library":
            cached = self._concrete_refs_cache.get(uri)
            if cached:
                target_prov = cached[0][0]
            else:
                parsed_prov, _ = parse_track_uri(uri)
                target_prov = parsed_prov
        if target_prov and target_prov == deck_a_prov:
            return "Preview gesperrt: Quelle erlaubt nur einen aktiven Stream"
        return None

    def is_live_preview_target(self, uri: str, media_type: str | None = None) -> bool:
        """Return True if the preview target is internet radio or another live source."""
        if media_type and media_type.lower() in NON_SEEKABLE_MEDIA_TYPES:
            return True
        if uri in self._live_uris:
            return True
        lowered = uri.lower()
        return "://radio/" in lowered or "://audio_source/" in lowered

    async def async_resolve_preview_url(
        self,
        uri: str,
        provider: str | None = None,
        item_id: str | None = None,
        start: float | None = None,
        duration: int = DEFAULT_PREVIEW_DURATION,
        *,
        live: bool = False,
    ) -> tuple[str, dict[str, str]]:
        """Resolve a preview URL via `music/radios/live_preview` (live) or `cue_preview` (track)."""
        is_live = live or self.is_live_preview_target(uri)
        start_int = 0 if is_live else (max(0, math.floor(float(start))) if start is not None else 0)
        dur_int = (
            max(10, min(LIVE_PREVIEW_MAX_SECONDS, round(float(duration))))
            if is_live
            else max(MIN_PREVIEW_DURATION, min(MAX_PREVIEW_DURATION, round(float(duration))))
        )
        client = self._require_client()
        mappings = await self._resolve_concrete_provider_mappings(uri, provider, item_id)
        if not mappings:
            raise LookupError(f"Could not resolve a concrete music provider for {uri}")

        raw_preview: str | None = None
        last_err: Exception | None = None
        if is_live:
            for prov, iid in mappings:
                try:
                    candidate = await client.send_command(
                        "music/radios/live_preview",
                        provider_instance_id_or_domain=prov,
                        item_id=iid,
                        duration=dur_int,
                    )
                    if (
                        isinstance(candidate, dict)
                        and isinstance(candidate.get("url"), str)
                        and candidate["url"]
                    ):
                        raw_preview = candidate["url"]
                        break
                except Exception as err:
                    last_err = err
                    _LOGGER.debug("Live radio preview lookup failed on %s/%s: %s", prov, iid, err)
        else:
            for prov, iid in mappings:
                try:
                    candidate = await client.send_command(
                        "music/tracks/cue_preview",
                        provider_instance_id_or_domain=prov,
                        item_id=iid,
                        start=start_int,
                        duration=dur_int,
                    )
                    if (
                        isinstance(candidate, dict)
                        and isinstance(candidate.get("url"), str)
                        and candidate["url"]
                    ):
                        raw_preview = candidate["url"]
                        break
                except Exception as err:
                    last_err = err
                    _LOGGER.debug("Cue preview lookup failed on %s/%s: %s", prov, iid, err)

            if not raw_preview and start_int == 0:
                for prov, iid in mappings:
                    try:
                        candidate = await client.send_command(
                            "music/tracks/preview",
                            provider_instance_id_or_domain=prov,
                            item_id=iid,
                        )
                        if candidate and isinstance(candidate, str):
                            raw_preview = candidate
                            break
                    except Exception as err:
                        last_err = err
                        _LOGGER.debug("Preview lookup failed on %s/%s: %s", prov, iid, err)

        if not raw_preview:
            if last_err is not None:
                raise LookupError(f"No preview stream available for {uri}: {last_err}") from last_err
            raise LookupError(f"No preview stream available for {uri}")

        headers: dict[str, str] = {}
        if raw_preview.startswith("/"):
            url = f"{self.ma_url}{raw_preview}"
            if self.ma_token:
                headers["Authorization"] = f"Bearer {self.ma_token}"
            return url, headers

        base = urlparse(self.ma_url)
        parsed = urlparse(raw_preview)
        if (
            parsed.scheme == base.scheme
            and (parsed.hostname or "").lower() == (base.hostname or "").lower()
            and self.ma_token
        ):
            headers["Authorization"] = f"Bearer {self.ma_token}"
        return raw_preview, headers

    async def async_get_waveform(
        self,
        uri: str,
        provider: str | None = None,
        item_id: str | None = None,
        bins: int = WAVEFORM_DEFAULT_BINS,
    ) -> list[float] | None:
        """Fetch and downsample the RMS energy waveform from MA `audio_analysis/wave_form`."""
        if uri in self._waveform_cache:
            return self._waveform_cache[uri]
        client = self._require_client()
        mappings = await self._resolve_concrete_provider_mappings(uri, provider, item_id)
        if not mappings:
            return None

        had_success = False
        for prov, iid in mappings:
            try:
                raw = await client.send_command(
                    "audio_analysis/wave_form",
                    item_id=iid,
                    provider_instance_id_or_domain=prov,
                )
                had_success = True
                if isinstance(raw, list) and raw:
                    waveform = downsample_waveform(raw, bins=bins)
                    self._waveform_cache[uri] = waveform
                    return waveform
            except Exception as err:
                _LOGGER.debug("Waveform lookup failed on %s/%s for %s: %s", prov, iid, uri, err)

        if had_success:
            self._waveform_cache[uri] = None
        return None
