"""Shared pytest fixtures and lightweight Home Assistant / MA stubs."""

from __future__ import annotations

import asyncio
import sys
import types
from pathlib import Path
from typing import Any
from unittest.mock import AsyncMock, MagicMock

import pytest

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))


def _install_ha_stubs() -> None:
    """Install minimal Home Assistant & music_assistant_client stubs into sys.modules."""
    if "homeassistant" in sys.modules:
        return

    # homeassistant root
    ha = types.ModuleType("homeassistant")
    sys.modules["homeassistant"] = ha

    # homeassistant.const
    ha_const = types.ModuleType("homeassistant.const")

    class Platform:
        SWITCH = "switch"
        SELECT = "select"
        SENSOR = "sensor"

    ha_const.Platform = Platform
    sys.modules["homeassistant.const"] = ha_const

    # homeassistant.core
    ha_core = types.ModuleType("homeassistant.core")

    class HomeAssistant:
        def __init__(self) -> None:
            self.data: dict[str, Any] = {}
            self.http = MagicMock()
            self.config_entries = MagicMock()
            self.config_entries.async_forward_entry_setups = AsyncMock()
            self.config_entries.async_unload_platforms = AsyncMock(return_value=True)
            self.config_entries.async_reload = AsyncMock()

        def async_create_task(self, coro: Any) -> asyncio.Task[Any]:
            return asyncio.create_task(coro)

    def callback(func: Any) -> Any:
        return func

    ha_core.HomeAssistant = HomeAssistant
    ha_core.callback = callback
    sys.modules["homeassistant.core"] = ha_core

    # homeassistant.config_entries
    ha_ce = types.ModuleType("homeassistant.config_entries")

    class ConfigEntry:
        def __init__(
            self,
            entry_id: str = "entry_1",
            data: dict[str, Any] | None = None,
            options: dict[str, Any] | None = None,
            title: str = "DJ Desk",
        ) -> None:
            self.entry_id = entry_id
            self.data = dict(data or {})
            self.options = dict(options or {})
            self.title = title
            self._unload_callbacks: list[Any] = []

        def add_update_listener(self, cb: Any) -> Any:
            return cb

        def async_on_unload(self, cb: Any) -> None:
            self._unload_callbacks.append(cb)

    class ConfigFlow:
        def __init_subclass__(cls, domain: str | None = None, **kwargs: Any) -> None:
            super().__init_subclass__(**kwargs)
            cls.domain = domain

        def __init__(self) -> None:
            self.hass: Any = None
            self._unique_id: str | None = None
            self._configured_ids: set[str] = set()

        async def async_set_unique_id(self, unique_id: str) -> None:
            self._unique_id = unique_id

        def _abort_if_unique_id_configured(self) -> None:
            if self._unique_id in self._configured_ids:
                raise AbortFlow("already_configured")

        def async_show_form(
            self,
            step_id: str,
            data_schema: Any = None,
            errors: dict[str, str] | None = None,
        ) -> dict[str, Any]:
            return {
                "type": "form",
                "step_id": step_id,
                "data_schema": data_schema,
                "errors": errors or {},
            }

        def async_create_entry(
            self, title: str, data: dict[str, Any]
        ) -> dict[str, Any]:
            return {"type": "create_entry", "title": title, "data": data}

    class OptionsFlow:
        def async_show_form(
            self,
            step_id: str,
            data_schema: Any = None,
            errors: dict[str, str] | None = None,
        ) -> dict[str, Any]:
            return {
                "type": "form",
                "step_id": step_id,
                "data_schema": data_schema,
                "errors": errors or {},
            }

        def async_create_entry(
            self, title: str, data: dict[str, Any]
        ) -> dict[str, Any]:
            return {"type": "create_entry", "title": title, "data": data}

    class AbortFlow(Exception):
        def __init__(self, reason: str) -> None:
            super().__init__(reason)
            self.reason = reason

    ha_ce.ConfigEntry = ConfigEntry
    ha_ce.ConfigFlow = ConfigFlow
    ha_ce.OptionsFlow = OptionsFlow
    ha_ce.AbortFlow = AbortFlow
    sys.modules["homeassistant.config_entries"] = ha_ce

    # homeassistant.data_entry_flow
    ha_def = types.ModuleType("homeassistant.data_entry_flow")
    ha_def.FlowResult = dict[str, Any]
    sys.modules["homeassistant.data_entry_flow"] = ha_def

    # homeassistant.helpers
    ha_helpers = types.ModuleType("homeassistant.helpers")
    sys.modules["homeassistant.helpers"] = ha_helpers

    ha_aiohttp = types.ModuleType("homeassistant.helpers.aiohttp_client")
    ha_aiohttp.async_get_clientsession = MagicMock(return_value=MagicMock())
    sys.modules["homeassistant.helpers.aiohttp_client"] = ha_aiohttp

    ha_entity = types.ModuleType("homeassistant.helpers.entity")

    class DeviceInfo(dict):
        pass

    ha_entity.DeviceInfo = DeviceInfo
    sys.modules["homeassistant.helpers.entity"] = ha_entity

    ha_ep = types.ModuleType("homeassistant.helpers.entity_platform")
    ha_ep.AddEntitiesCallback = Any
    sys.modules["homeassistant.helpers.entity_platform"] = ha_ep

    ha_storage = types.ModuleType("homeassistant.helpers.storage")

    class Store:
        def __init__(self, hass: Any, version: int, key: str) -> None:
            self.hass = hass
            self.version = version
            self.key = key
            self.saved_count = 0

        def _bucket(self) -> dict[str, Any]:
            return self.hass.data.setdefault("_test_storage", {})

        async def async_load(self) -> Any:
            import copy

            return copy.deepcopy(self._bucket().get(self.key))

        async def async_save(self, data: Any) -> None:
            import copy

            self._bucket()[self.key] = copy.deepcopy(data)
            self.saved_count += 1

        def async_delay_save(self, data_func: Any, delay: float = 0.0) -> None:
            import copy

            self._bucket()[self.key] = copy.deepcopy(data_func())
            self.saved_count += 1

    ha_storage.Store = Store
    sys.modules["homeassistant.helpers.storage"] = ha_storage

    ha_network = types.ModuleType("homeassistant.helpers.network")
    ha_network.get_url = lambda hass, **kwargs: ""
    sys.modules["homeassistant.helpers.network"] = ha_network

    ha_uc = types.ModuleType("homeassistant.helpers.update_coordinator")

    class DataUpdateCoordinator:
        def __init__(self, hass: Any, logger: Any, name: str = "") -> None:
            self.hass = hass
            self.logger = logger
            self.name = name
            self.data: Any = None
            self._listeners: list[Any] = []

        def async_set_updated_data(self, data: Any) -> None:
            self.data = data
            for cb in list(self._listeners):
                cb()

        def async_add_listener(self, cb: Any) -> Any:
            self._listeners.append(cb)
            return lambda: self._listeners.remove(cb) if cb in self._listeners else None

        def __class_getitem__(cls, item: Any) -> type:
            return cls

    class CoordinatorEntity:
        def __init__(self, coordinator: Any) -> None:
            self.coordinator = coordinator

        def __class_getitem__(cls, item: Any) -> type:
            return cls

    ha_uc.DataUpdateCoordinator = DataUpdateCoordinator
    ha_uc.CoordinatorEntity = CoordinatorEntity
    sys.modules["homeassistant.helpers.update_coordinator"] = ha_uc

    # homeassistant.components
    ha_comp = types.ModuleType("homeassistant.components")
    sys.modules["homeassistant.components"] = ha_comp

    # frontend & panel_custom
    ha_fe = types.ModuleType("homeassistant.components.frontend")
    ha_fe.async_remove_panel = MagicMock()
    sys.modules["homeassistant.components.frontend"] = ha_fe

    ha_pc = types.ModuleType("homeassistant.components.panel_custom")
    ha_pc.async_register_panel = AsyncMock()
    sys.modules["homeassistant.components.panel_custom"] = ha_pc

    # http
    ha_http = types.ModuleType("homeassistant.components.http")

    class HomeAssistantView:
        url: str = ""
        name: str = ""
        requires_auth: bool = True

    class StaticPathConfig:
        def __init__(self, url_path: str, path: str, cache_headers: bool = True) -> None:
            self.url_path = url_path
            self.path = path
            self.cache_headers = cache_headers

    ha_http.HomeAssistantView = HomeAssistantView
    ha_http.StaticPathConfig = StaticPathConfig
    sys.modules["homeassistant.components.http"] = ha_http

    # websocket_api
    ha_ws = types.ModuleType("homeassistant.components.websocket_api")
    registered_commands: dict[str, Any] = {}

    class ActiveConnection:
        def __init__(self) -> None:
            self.subscriptions: dict[int, Any] = {}
            self.messages: list[dict[str, Any]] = []
            self.results: list[tuple[int, Any]] = []
            self.errors: list[tuple[int, str, str]] = []

        def send_message(self, msg: dict[str, Any]) -> None:
            self.messages.append(msg)

        def send_result(self, msg_id: int, payload: Any = None) -> None:
            self.results.append((msg_id, payload))

        def send_error(self, msg_id: int, code: str, message: str) -> None:
            self.errors.append((msg_id, code, message))

    def websocket_command(schema: Any) -> Any:
        import voluptuous as vol

        compiled = vol.Schema(schema) if not isinstance(schema, vol.Schema) else schema

        def decorator(func: Any) -> Any:
            func._ws_schema = compiled
            func._ws_type = (
                schema["type"]
                if isinstance(schema, dict) and "type" in schema
                else None
            )
            return func

        return decorator

    def async_response(func: Any) -> Any:
        return func

    def async_register_command(hass: Any, handler: Any) -> None:
        ws_type = getattr(handler, "_ws_type", None)
        if ws_type is None:
            # Extract type key from voluptuous Required("type") marker
            for key, val in handler._ws_schema.schema.items():
                if getattr(key, "schema", key) == "type":
                    ws_type = val
                    break
        registered_commands[str(ws_type)] = handler

    def event_message(msg_id: int, payload: Any) -> dict[str, Any]:
        return {"id": msg_id, "type": "event", "event": payload}

    ha_ws.ActiveConnection = ActiveConnection
    ha_ws.websocket_command = websocket_command
    ha_ws.async_response = async_response
    ha_ws.async_register_command = async_register_command
    ha_ws.event_message = event_message
    ha_ws._registered_commands = registered_commands
    sys.modules["homeassistant.components.websocket_api"] = ha_ws

    # switch / select / sensor
    ha_sw = types.ModuleType("homeassistant.components.switch")

    class SwitchEntity:
        _attr_is_on: bool | None = None

    ha_sw.SwitchEntity = SwitchEntity
    sys.modules["homeassistant.components.switch"] = ha_sw

    ha_sel = types.ModuleType("homeassistant.components.select")

    class SelectEntity:
        _attr_options: list[str] = []

    ha_sel.SelectEntity = SelectEntity
    sys.modules["homeassistant.components.select"] = ha_sel

    ha_sen = types.ModuleType("homeassistant.components.sensor")

    class SensorStateClass:
        MEASUREMENT = "measurement"

    class SensorEntity:
        pass

    ha_sen.SensorEntity = SensorEntity
    ha_sen.SensorStateClass = SensorStateClass
    sys.modules["homeassistant.components.sensor"] = ha_sen

    # music_assistant_client stub
    ma_mod = types.ModuleType("music_assistant_client")

    class MusicAssistantClient:
        def __init__(self, server_url: str, session: Any, token: str | None = None) -> None:
            self.server_url = server_url
            self.session = session
            self.token = token
            self.server_info: Any = None

        async def connect(self) -> None:
            pass

        async def disconnect(self) -> None:
            pass

        async def start_listening(self) -> None:
            pass

        def subscribe(self, cb: Any) -> Any:
            return lambda: None

        async def send_command(self, command: str, **kwargs: Any) -> Any:
            return None

    ma_mod.MusicAssistantClient = MusicAssistantClient
    sys.modules["music_assistant_client"] = ma_mod

    # Attach submodules on parent namespaces
    ha.const = ha_const
    ha.core = ha_core
    ha.config_entries = ha_ce
    ha.components = ha_comp
    ha_comp.frontend = ha_fe
    ha_comp.panel_custom = ha_pc
    ha_comp.http = ha_http
    ha_comp.websocket_api = ha_ws
    ha_comp.switch = ha_sw
    ha_comp.select = ha_sel
    ha_comp.sensor = ha_sen


_install_ha_stubs()


@pytest.fixture
def hass() -> Any:
    """Provide a fresh stubbed HomeAssistant instance."""
    from homeassistant.core import HomeAssistant

    return HomeAssistant()


@pytest.fixture
def config_entry() -> Any:
    """Provide a stubbed ConfigEntry."""
    from homeassistant.config_entries import ConfigEntry

    return ConfigEntry(
        entry_id="test_entry",
        data={
            "ma_url": "http://ma.local:8095",
            "ma_token": "secret-admin-token",
            "default_player": "living_room",
        },
    )


class FakeMaClient:
    """Reusable mock MusicAssistantClient with event emission and command recording."""

    def __init__(
        self,
        server_url: str = "http://ma.local:8095",
        token: str | None = "secret-admin-token",
        *,
        queues: list[dict[str, Any]] | None = None,
        players: list[dict[str, Any]] | None = None,
        queue_items: dict[str, list[dict[str, Any]]] | None = None,
        core_config: dict[str, Any] | None = None,
    ) -> None:
        self.server_url = server_url
        self.token = token
        self.server_info = types.SimpleNamespace(
            server_id="ma-server-01",
            server_name="Home MA",
            base_url=server_url,
            schema_version=35,
        )
        self.commands: list[tuple[str, dict[str, Any]]] = []
        self._callbacks: list[Any] = []
        self._listen_event = asyncio.Event()
        self.connected = False
        self.queues = queues if queues is not None else []
        self.players = players if players is not None else []
        self.queue_items = queue_items if queue_items is not None else {}
        self.core_config = core_config if core_config is not None else {"values": {}}
        self.preview_url: str = "/preview?token=tok123"
        self.cue_preview_error: Exception | None = None
        self.waveform: list[float] | None = [0.2, 0.8, 0.4, 0.9]
        self.flow_transition_status: str = "accepted"
        self.flow_transition_error: Exception | None = None
        self.connect_error: Exception | None = None
        self.listen_error: Exception | None = None

    async def connect(self) -> None:
        if self.connect_error is not None:
            raise self.connect_error
        self._listen_event = asyncio.Event()
        self.connected = True

    async def disconnect(self) -> None:
        self.connected = False
        self._listen_event.set()

    def subscribe(self, cb: Any) -> Any:
        self._callbacks.append(cb)
        return lambda: self._callbacks.remove(cb) if cb in self._callbacks else None

    def emit_event(self, event: str, object_id: str = "", data: Any = None) -> None:
        evt = types.SimpleNamespace(event=event, object_id=object_id, data=data)
        for cb in list(self._callbacks):
            cb(evt)

    async def start_listening(self) -> None:
        if self.listen_error is not None:
            err = self.listen_error
            self.listen_error = None
            raise err
        await self._listen_event.wait()

    async def send_command(self, command: str, **kwargs: Any) -> Any:
        self.commands.append((command, kwargs))
        if command == "player_queues/flow_transition":
            if self.flow_transition_error is not None:
                raise self.flow_transition_error
            return {"status": self.flow_transition_status}
        if command == "players/all":
            return self.players
        if command == "player_queues/all":
            return self.queues
        if command == "player_queues/items":
            items = self.queue_items.get(kwargs["queue_id"], [])
            offset = int(kwargs.get("offset", 0))
            limit = int(kwargs.get("limit", 500))
            return items[offset : offset + limit]
        if command == "player_queues/shuffle":
            qid = kwargs["queue_id"]
            for q in self.queues:
                if q.get("queue_id") == qid:
                    q["shuffle_enabled"] = bool(kwargs["shuffle_enabled"])
                    break
            return None
        if command == "player_queues/repeat":
            qid = kwargs["queue_id"]
            for q in self.queues:
                if q.get("queue_id") == qid:
                    q["repeat_mode"] = str(kwargs["repeat_mode"])
                    break
            return None
        if command == "player_queues/move_item":
            qid = kwargs["queue_id"]
            target_id = str(kwargs["queue_item_id"])
            shift = int(kwargs["pos_shift"])
            items = self.queue_items.get(qid, [])
            cur_idx = next(
                (i for i, it in enumerate(items) if str(it.get("queue_item_id")) == target_id),
                None,
            )
            if cur_idx is not None:
                item = items.pop(cur_idx)
                dest = 0 if shift == 0 else max(0, min(len(items), cur_idx + shift))
                items.insert(dest, item)
            return None
        if command == "player_queues/get":
            qid = kwargs["queue_id"]
            return next((q for q in self.queues if q.get("queue_id") == qid), None)
        if command == "player_queues/clear":
            qid = kwargs["queue_id"]
            keep_current = bool(kwargs.get("keep_current_item", False))
            q = next((x for x in self.queues if x.get("queue_id") == qid), None)
            items = self.queue_items.get(qid, [])
            cur_idx = q.get("current_index") if q is not None else None
            if (
                keep_current
                and q is not None
                and str(q.get("state", "idle")).lower() == "playing"
                and isinstance(cur_idx, int)
                and 0 <= cur_idx < len(items)
            ):
                current_item = items[cur_idx]
                self.queue_items[qid] = [current_item]
                q["current_index"] = 0
                q["current_item"] = current_item
                q["next_item"] = None
                q["state"] = "playing"
                q["items"] = 1
                return None
            self.queue_items[qid] = []
            if q is not None:
                q["current_index"] = None
                q["current_item"] = None
                q["next_item"] = None
                q["state"] = "idle"
                q["items"] = 0
            return None
        if command == "player_queues/play_media":
            qid = kwargs["queue_id"]
            raw_media = kwargs["media"]
            media_list = list(raw_media) if isinstance(raw_media, (list, tuple)) else [raw_media]
            opt = str(kwargs.get("option", "add"))
            items = self.queue_items.setdefault(qid, [])
            new_items = []
            for offset, entry in enumerate(media_list):
                uri = str(entry)
                new_items.append(
                    {
                        "queue_item_id": f"gen_{len(items) + offset + 1}",
                        "uri": uri,
                        "name": f"Added {uri}",
                        "duration": 180,
                        "media_item": {
                            "uri": uri,
                            "name": f"Added {uri}",
                            "artists": [{"name": "Guest Artist"}],
                        },
                    }
                )
            if opt == "next":
                q = next((x for x in self.queues if x.get("queue_id") == qid), None)
                cur = q.get("current_index", 0) if isinstance(q, dict) else 0
                insert_at = min(len(items), (cur if isinstance(cur, int) else 0) + 1)
                for offset, new_item in enumerate(new_items):
                    items.insert(insert_at + offset, new_item)
            else:
                items.extend(new_items)
            return None
        if command == "config/core/get":
            return self.core_config
        if command == "config/core/save":
            vals = self.core_config.setdefault("values", {})
            vals.update(kwargs.get("values", {}))
            return self.core_config
        if command == "music/tracks/get":
            return {
                "uri": f"{kwargs['provider_instance_id_or_domain']}://track/{kwargs['item_id']}",
                "audio_metadata": {"bpm": 128.0, "camelot_key": "8A", "musical_key": "A minor"},
            }
        if command == "music/tracks/cue_preview":
            if self.cue_preview_error is not None:
                raise self.cue_preview_error
            dur = max(5, min(45, int(kwargs.get("duration", 30))))
            start = max(0, int(kwargs.get("start", 0)))
            return {
                "url": f"/preview?token=cue_{start}_{dur}",
                "start": start,
                "duration": dur,
                "track_duration": 245,
            }
        if command == "music/tracks/preview":
            return self.preview_url
        if command == "audio_analysis/wave_form":
            return self.waveform
        if command == "providers":
            return [
                {
                    "type": "music",
                    "domain": "spotify",
                    "name": "Spotify",
                    "instance_id": "spotify--1",
                    "supported_features": ["search", "browse"],
                    "available": True,
                    "is_streaming_provider": True,
                },
                {
                    "type": "music",
                    "domain": "radiobrowser",
                    "name": "RadioBrowser",
                    "instance_id": "radiobrowser--1",
                    "supported_features": ["search", "browse"],
                    "available": True,
                    "is_streaming_provider": True,
                },
            ]
        if command == "music/search":
            media_types = kwargs.get("media_types") or ["track", "radio"]
            res: dict[str, Any] = {}
            if "track" in media_types:
                res["tracks"] = [
                    {
                        "uri": "spotify--1://track/s1",
                        "name": "Club Anthem",
                        "artists": [{"name": "DJ Test"}],
                        "duration": 210,
                        "provider": "spotify--1",
                        "item_id": "s1",
                        "media_type": "track",
                    }
                ]
            if "radio" in media_types:
                res["radio"] = [
                    {
                        "uri": "radiobrowser--1://radio/r1",
                        "name": "House Radio Live",
                        "provider": "radiobrowser--1",
                        "item_id": "r1",
                        "media_type": "radio",
                        "metadata": {"genres": ["house", "dance"]},
                    }
                ]
            if "playlist" in media_types:
                res["playlists"] = [
                    {
                        "uri": "spotify--1://playlist/sp_pl1",
                        "name": "Spotify Club Hits",
                        "provider": "spotify--1",
                        "item_id": "sp_pl1",
                        "media_type": "playlist",
                        "owner": "Spotify",
                    }
                ]
            if "album" in media_types:
                res["albums"] = [
                    {
                        "uri": "spotify--1://album/sp_al1",
                        "name": "Peak Time EP",
                        "artists": [{"name": "DJ Album"}],
                        "provider": "spotify--1",
                        "item_id": "sp_al1",
                        "media_type": "album",
                    }
                ]
            return res
        if command == "music/radios/library_items":
            return [
                {
                    "uri": "radiobrowser--1://radio/lib_r1",
                    "name": "Saved FM",
                    "provider": "radiobrowser--1",
                    "item_id": "lib_r1",
                    "media_type": "radio",
                    "metadata": {"genres": ["electronic"]},
                }
            ]
        if command == "music/browse":
            path = str(kwargs.get("path") or "root")
            if path.endswith("://category/tag"):
                return [
                    {"name": "..", "path": "radiobrowser--1://category", "media_type": "folder"},
                    {
                        "name": "House",
                        "item_id": "house",
                        "path": "radiobrowser--1://category/tag/house",
                        "media_type": "folder",
                    },
                    {
                        "name": "Techno",
                        "item_id": "techno",
                        "path": "radiobrowser--1://category/tag/techno",
                        "media_type": "folder",
                    },
                ]
            if "://category/tag/" in path:
                tag = path.rsplit("/", 1)[-1]
                return [
                    {
                        "uri": f"radiobrowser--1://radio/tag_{tag}",
                        "name": f"{tag.title()} Station",
                        "provider": "radiobrowser--1",
                        "item_id": f"tag_{tag}",
                        "media_type": "radio",
                        "metadata": {"genres": [tag]},
                    }
                ]
            if path == "filesystem_local--1://":
                return [
                    {
                        "name": "Party 90s",
                        "path": "filesystem_local--1://Party/90s",
                        "uri": "filesystem_local--1://folder/Party/90s",
                        "provider": "filesystem_local--1",
                        "item_id": "Party/90s",
                        "media_type": "folder",
                        "is_playable": True,
                    }
                ]
            if path == "root":
                return [
                    {
                        "name": "Spotify",
                        "path": "spotify--1://",
                        "provider": "spotify--1",
                        "item_id": "spotify--1",
                        "media_type": "folder",
                        "is_playable": False,
                    }
                ]
            return [
                {
                    "name": "Genres & Moods",
                    "path": f"{path}categories",
                    "provider": "spotify--1",
                    "item_id": "categories",
                    "media_type": "folder",
                    "is_playable": False,
                },
                {
                    "uri": "spotify--1://track/b1",
                    "name": "Browsed Track",
                    "artists": [{"name": "Artist B"}],
                    "duration": 200,
                    "provider": "spotify--1",
                    "item_id": "b1",
                    "media_type": "track",
                },
            ]
        if command == "music/albums/album_tracks":
            return [
                {
                    "uri": "spotify--1://track/at1",
                    "name": "Album Track 1",
                    "artists": [{"name": "DJ Album"}],
                    "duration": 220,
                    "provider": "spotify--1",
                    "item_id": "at1",
                    "media_type": "track",
                }
            ]
        if command == "music/playlists/library_items":
            return [
                {
                    "uri": "library://playlist/p1",
                    "name": "Party Mix",
                    "provider": "library",
                    "item_id": "p1",
                }
            ]
        if command == "music/playlists/playlist_tracks":
            return [
                {
                    "uri": "spotify://track/pt1",
                    "name": "Drop Track",
                    "artists": [{"name": "Producer X"}],
                    "duration": 195,
                    "provider": "spotify",
                    "item_id": "pt1",
                }
            ]
        return None
