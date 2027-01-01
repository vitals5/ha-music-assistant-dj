"""Tests for `ma_dj/*` Home Assistant WebSocket API commands."""

from __future__ import annotations

from typing import Any

from homeassistant.components import websocket_api

from custom_components.ma_dj.const import DOMAIN
from custom_components.ma_dj.coordinator import MaDjCoordinator
from custom_components.ma_dj.websocket_api import async_register_commands
from tests.conftest import FakeMaClient


async def _setup_ws(hass: Any) -> tuple[MaDjCoordinator, FakeMaClient, Any]:
    fake = FakeMaClient(
        queues=[
            {
                "queue_id": "living",
                "display_name": "Living",
                "available": True,
                "flow_mode": True,
                "crossfade_available": True,
                "current_index": 0,
                "state": "playing",
                "shuffle_enabled": False,
                "repeat_mode": "off",
                "is_dynamic": False,
            }
        ],
        queue_items={
            "living": [
                {"queue_item_id": "a", "name": "Track A", "duration": 180, "media_item": {"uri": "spotify://track/a", "name": "Track A"}},
                {"queue_item_id": "b", "name": "Track B", "duration": 200, "media_item": {"uri": "spotify://track/b", "name": "Track B"}},
                {"queue_item_id": "c", "name": "Track C", "duration": 210, "media_item": {"uri": "spotify://track/c", "name": "Track C"}},
            ]
        },
        core_config={"values": {"dj_mode_enabled": False}},
    )
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    hass.data.setdefault(DOMAIN, {})["entry_1"] = coordinator
    websocket_api._registered_commands.clear()
    async_register_commands(hass)
    conn = websocket_api.ActiveConnection()
    return coordinator, fake, conn


async def test_ws_subscribe_state_and_unsubscribe(hass: Any) -> None:
    coordinator, _fake, conn = await _setup_ws(hass)
    try:
        handler = websocket_api._registered_commands["ma_dj/subscribe_state"]
        handler(hass, conn, {"id": 1, "type": "ma_dj/subscribe_state"})
        assert len(conn.results) == 1
        assert conn.results[0] == (1, None)
        assert len(conn.messages) == 1
        assert conn.messages[0]["type"] == "event"
        assert conn.messages[0]["event"]["selected_queue_id"] == "living"

        coordinator._emit_state()
        assert len(conn.messages) == 2
        assert conn.messages[1]["type"] == "event"

        # Unsubscribe cleans up listener
        conn.subscriptions[1]()
        coordinator._emit_state()
        assert len(conn.messages) == 2
    finally:
        await coordinator.async_stop()


async def test_ws_signs_proxy_image_urls_without_mutating_state(hass: Any) -> None:
    import sys
    import types

    coordinator, _fake, conn = await _setup_ws(hass)
    conn.refresh_token_id = "rt-123"
    # Inject a MA-hosted cover image URL (proxy_id style) onto the active queue item
    raw_url = "/api/ma_dj/image?b64=aHR0cDovL21hLmxvY2FsOjgwOTUvaW1hZ2Vwcm94eT9wYXRoPTE"
    coordinator._queues["living"]["current_item"] = {
        "queue_item_id": "a",
        "name": "Track A",
        "duration": 180,
        "media_item": {"uri": "spotify://track/a", "name": "Track A"},
    }
    orig_build = coordinator.build_state_snapshot

    def _build_with_img() -> dict[str, Any]:
        snap = orig_build()
        snap["deck_a"]["image_url"] = raw_url
        snap["queue_items"][0]["image_url"] = raw_url
        return snap

    coordinator.build_state_snapshot = _build_with_img  # type: ignore[method-assign]

    signed_calls: list[tuple[str, Any]] = []
    auth_mod = types.ModuleType("homeassistant.components.http.auth")

    def _fake_sign_path(_hass: Any, path: str, expiration: Any, *, refresh_token_id: str | None = None) -> str:
        signed_calls.append((path, refresh_token_id))
        return f"{path}&authSig=SIGNED_{int(expiration.total_seconds())}"

    auth_mod.async_sign_path = _fake_sign_path
    prev_mod = sys.modules.get("homeassistant.components.http.auth")
    sys.modules["homeassistant.components.http.auth"] = auth_mod
    try:
        handler = websocket_api._registered_commands["ma_dj/subscribe_state"]
        handler(hass, conn, {"id": 99, "type": "ma_dj/subscribe_state"})

        event_payload = conn.messages[0]["event"]
        assert event_payload["deck_a"]["image_url"] == f"{raw_url}&authSig=SIGNED_3600"
        assert event_payload["queue_items"][0]["image_url"] == f"{raw_url}&authSig=SIGNED_3600"
        assert ("/api/ma_dj/image?b64=aHR0cDovL21hLmxvY2FsOjgwOTUvaW1hZ2Vwcm94eT9wYXRoPTE", "rt-123") in signed_calls
        # Coordinator snapshot must remain unmutated
        assert coordinator.build_state_snapshot()["deck_a"]["image_url"] == raw_url
    finally:
        if prev_mod is None:
            sys.modules.pop("homeassistant.components.http.auth", None)
        else:
            sys.modules["homeassistant.components.http.auth"] = prev_mod
        await coordinator.async_stop()


async def test_ws_set_config_updates_ma(hass: Any) -> None:
    coordinator, fake, conn = await _setup_ws(hass)
    try:
        handler = websocket_api._registered_commands["ma_dj/set_config"]
        await handler(
            hass,
            conn,
            {
                "id": 2,
                "type": "ma_dj/set_config",
                "values": {
                    "dj_mode_enabled": True,
                    "dj_transition_preset": "club_bass_swap",
                    "crossfade_duration": 12,
                },
            },
        )
        assert conn.errors == []
        saved_cmds = [c for c in fake.commands if c[0] == "config/core/save"]
        assert len(saved_cmds) == 1
        assert saved_cmds[0][1] == {
            "domain": "player_queues",
            "values": {
                "dj_mode_enabled": True,
                "dj_transition_preset": "club_bass_swap",
                "crossfade_duration": 12,
            },
        }
    finally:
        await coordinator.async_stop()


async def test_ws_trigger_transition_with_and_without_cue(hass: Any) -> None:
    coordinator, fake, conn = await _setup_ws(hass)
    try:
        handler = websocket_api._registered_commands["ma_dj/trigger_transition"]

        # Without seek_position and with explicit source_item_id
        await handler(
            hass,
            conn,
            {
                "id": 3,
                "type": "ma_dj/trigger_transition",
                "queue_id": "living",
                "source_item_id": "a",
                "queue_item_id": "b",
            },
        )
        # With float seek_position (must round to int) and fallback source_item_id from current_item
        await handler(
            hass,
            conn,
            {
                "id": 4,
                "type": "ma_dj/trigger_transition",
                "queue_id": "living",
                "queue_item_id": "c",
                "seek_position": 48.6,
            },
        )
        flow_calls = [c[1] for c in fake.commands if c[0] == "player_queues/flow_transition"]
        assert flow_calls[0] == {
            "queue_id": "living",
            "source_item_id": "a",
            "queue_item_id": "b",
            "seek_position": 0,
        }
        assert flow_calls[1] == {
            "queue_id": "living",
            "source_item_id": "a",
            "queue_item_id": "c",
            "seek_position": 49,
        }
        assert [c for c in fake.commands if c[0] == "player_queues/play_index"] == []
        assert conn.results == [
            (3, {"status": "accepted", "ok": True}),
            (4, {"status": "accepted", "ok": True}),
        ]
    finally:
        await coordinator.async_stop()


async def test_ws_trigger_transition_declined_never_falls_back_to_play_index(hass: Any) -> None:
    coordinator, fake, conn = await _setup_ws(hass)
    try:
        handler = websocket_api._registered_commands["ma_dj/trigger_transition"]
        for msg_id, status in enumerate(("already_buffered", "source_changed", "invalid_cue", "not_mixable"), start=20):
            fake.flow_transition_status = status
            fake.commands.clear()
            await handler(
                hass,
                conn,
                {
                    "id": msg_id,
                    "type": "ma_dj/trigger_transition",
                    "queue_id": "living",
                    "source_item_id": "a",
                    "queue_item_id": "b",
                    "seek_position": 48,
                },
            )
            assert [c for c in fake.commands if c[0] == "player_queues/play_index"] == []
            assert (msg_id, {"status": status, "ok": False}) in conn.results
            if status == "source_changed":
                assert any(c[0] == "player_queues/all" for c in fake.commands)

        fake.flow_transition_error = RuntimeError("Unknown command")
        fake.commands.clear()
        await handler(
            hass,
            conn,
            {
                "id": 30,
                "type": "ma_dj/trigger_transition",
                "queue_id": "living",
                "source_item_id": "a",
                "queue_item_id": "b",
            },
        )
        assert [c for c in fake.commands if c[0] == "player_queues/play_index"] == []
        assert any(err[0] == 30 and err[1] == "command_failed" for err in conn.errors)
    finally:
        await coordinator.async_stop()


async def test_ws_queue_actions(hass: Any) -> None:
    coordinator, fake, conn = await _setup_ws(hass)
    try:
        handler = websocket_api._registered_commands["ma_dj/queue_action"]

        await handler(hass, conn, {"id": 5, "type": "ma_dj/queue_action", "action": "move", "queue_id": "living", "queue_item_id": "c", "pos_shift": -1})
        await handler(hass, conn, {"id": 6, "type": "ma_dj/queue_action", "action": "remove", "queue_id": "living", "queue_item_id": "c"})
        await handler(hass, conn, {"id": 7, "type": "ma_dj/queue_action", "action": "play_next", "queue_id": "living", "uri": "spotify://track/x"})
        await handler(hass, conn, {"id": 8, "type": "ma_dj/queue_action", "action": "add", "queue_id": "living", "uri": "spotify://track/y"})
        await handler(hass, conn, {"id": 9, "type": "ma_dj/queue_action", "action": "search", "query": "anthem"})
        await handler(hass, conn, {"id": 10, "type": "ma_dj/queue_action", "action": "playlists"})

        cmd_names = [c[0] for c in fake.commands]
        assert "player_queues/move_item" in cmd_names
        assert "player_queues/delete_item" in cmd_names
        assert "player_queues/play_media" in cmd_names
        assert "music/search" in cmd_names
        assert "music/playlists/library_items" in cmd_names
        assert conn.errors == []
    finally:
        await coordinator.async_stop()


async def test_ws_seek_command(hass: Any) -> None:
    coordinator, fake, conn = await _setup_ws(hass)
    try:
        handler = websocket_api._registered_commands["ma_dj/seek"]
        await handler(hass, conn, {"id": 11, "type": "ma_dj/seek", "queue_id": "living", "position": 45.4})
        seek_calls = [c[1] for c in fake.commands if c[0] == "player_queues/seek"]
        assert seek_calls == [{"queue_id": "living", "position": 45}]
        assert conn.errors == []
    finally:
        await coordinator.async_stop()


async def test_ws_multi_source_search_radio_genres_and_browse(hass: Any) -> None:
    """State exposes music providers and WS queue_action supports scoped search, radio genres, browse & albums."""
    coordinator, fake, conn = await _setup_ws(hass)
    try:
        snap = coordinator.build_state_snapshot()
        prov_ids = [p["instance_id"] for p in snap["providers"]]
        assert prov_ids == ["radiobrowser--1", "spotify--1"]

        handler = websocket_api._registered_commands["ma_dj/queue_action"]

        # 1. Provider-scoped search with radio genre merge
        await handler(
            hass,
            conn,
            {
                "id": 40,
                "type": "ma_dj/queue_action",
                "action": "search",
                "query": "house",
                "media_types": ["track", "radio"],
                "providers": ["spotify--1", "radiobrowser--1"],
            },
        )
        search_res = dict(conn.results)[40]
        uris = [t["uri"] for t in search_res["tracks"]]
        assert "spotify--1://track/s1" in uris
        assert "radiobrowser--1://radio/r1" in uris
        assert "radiobrowser--1://radio/tag_house" in uris
        search_cmd = next(c[1] for c in fake.commands if c[0] == "music/search")
        assert search_cmd["providers"] == ["spotify--1", "radiobrowser--1"]
        assert search_cmd["media_types"] == ["track", "radio"]

        # 2. Library radios
        await handler(hass, conn, {"id": 41, "type": "ma_dj/queue_action", "action": "radios"})
        radio_res = dict(conn.results)[41]
        assert radio_res["radio_provider_id"] == "radiobrowser--1"
        assert radio_res["tracks"][0]["media_type"] == "radio"
        assert radio_res["tracks"][0]["provider_name"] == "RadioBrowser"

        # 3. Radio genres
        await handler(hass, conn, {"id": 42, "type": "ma_dj/queue_action", "action": "radio_genres"})
        genre_res = dict(conn.results)[42]
        assert [g["tag"] for g in genre_res["genres"]] == ["house", "techno"]

        # 4. Browse provider root / folder
        await handler(
            hass,
            conn,
            {"id": 43, "type": "ma_dj/queue_action", "action": "browse", "path": "spotify--1://"},
        )
        browse_res = dict(conn.results)[43]
        assert len(browse_res["folders"]) == 1
        assert browse_res["folders"][0]["name"] == "Genres & Moods"
        assert browse_res["tracks"][0]["uri"] == "spotify--1://track/b1"

        # 5. Album tracks
        await handler(
            hass,
            conn,
            {
                "id": 44,
                "type": "ma_dj/queue_action",
                "action": "album_tracks",
                "provider": "spotify--1",
                "item_id": "sp_al1",
            },
        )
        album_res = dict(conn.results)[44]
        assert album_res["tracks"][0]["uri"] == "spotify--1://track/at1"
        assert conn.errors == []
    finally:
        await coordinator.async_stop()


async def test_ws_clear_queue_and_enqueue_folders_playlists(hass: Any) -> None:
    """Browse exposes folder URIs, add/play_next accept folder/playlist URIs & lists, and clear wipes state."""
    coordinator, fake, conn = await _setup_ws(hass)
    try:
        handler = websocket_api._registered_commands["ma_dj/queue_action"]

        # 1. Browse playable filesystem folder -> includes MA BrowseFolder uri
        await handler(
            hass,
            conn,
            {
                "id": 50,
                "type": "ma_dj/queue_action",
                "action": "browse",
                "path": "filesystem_local--1://",
            },
        )
        browse_res = dict(conn.results)[50]
        assert len(browse_res["folders"]) == 1
        assert browse_res["folders"][0]["uri"] == "filesystem_local--1://folder/Party/90s"
        assert browse_res["folders"][0]["is_playable"] is True

        # 2. Add whole folder via BrowseFolder URI
        await handler(
            hass,
            conn,
            {
                "id": 51,
                "type": "ma_dj/queue_action",
                "action": "add",
                "queue_id": "living",
                "uri": "filesystem_local--1://folder/Party/90s",
            },
        )
        # 3. Play next whole playlist URI
        await handler(
            hass,
            conn,
            {
                "id": 52,
                "type": "ma_dj/queue_action",
                "action": "play_next",
                "queue_id": "living",
                "uri": "library://playlist/p1",
            },
        )
        # 4. Add multiple track URIs at once
        await handler(
            hass,
            conn,
            {
                "id": 53,
                "type": "ma_dj/queue_action",
                "action": "add",
                "queue_id": "living",
                "uris": ["spotify--1://track/a", "spotify--1://track/b"],
            },
        )
        play_media_calls = [c[1] for c in fake.commands if c[0] == "player_queues/play_media"]
        assert play_media_calls == [
            {
                "queue_id": "living",
                "media": "filesystem_local--1://folder/Party/90s",
                "option": "add",
            },
            {
                "queue_id": "living",
                "media": "library://playlist/p1",
                "option": "next",
            },
            {
                "queue_id": "living",
                "media": ["spotify--1://track/a", "spotify--1://track/b"],
                "option": "add",
            },
        ]

        # 5. Seed Deck B selection & guest vote, then clear queue while playing (keeps Deck A)
        coordinator._selected_deck_b_item_id = "b"
        coordinator.guest_manager._votes["b"] = ["guest-1"]
        await handler(
            hass,
            conn,
            {"id": 54, "type": "ma_dj/queue_action", "action": "clear", "queue_id": "living"},
        )
        clear_calls = [c[1] for c in fake.commands if c[0] == "player_queues/clear"]
        assert clear_calls == [{"queue_id": "living", "keep_current_item": True}]
        assert dict(conn.results)[54]["kept_current"] is True
        snap = coordinator.build_state_snapshot()
        assert snap["queue_items"] == []
        assert snap["deck_a"] is not None
        assert snap["deck_a"]["state"] == "playing"
        assert snap["deck_b_default"] is None
        assert snap["selected_deck_b_id"] is None
        assert coordinator.guest_manager.get_vote_count("b") == 0

        # 6. Clearing while idle performs a full clear including Deck A
        fake.queues[0]["state"] = "idle"
        coordinator._queues["living"]["state"] = "idle"
        await handler(
            hass,
            conn,
            {"id": 55, "type": "ma_dj/queue_action", "action": "clear", "queue_id": "living"},
        )
        clear_calls = [c[1] for c in fake.commands if c[0] == "player_queues/clear"]
        assert clear_calls == [
            {"queue_id": "living", "keep_current_item": True},
            {"queue_id": "living"},
        ]
        assert dict(conn.results)[55]["kept_current"] is False
        snap_idle = coordinator.build_state_snapshot()
        assert snap_idle["queue_items"] == []
        assert snap_idle["deck_a"] is None
        assert snap_idle["deck_b_default"] is None
        assert conn.errors == []
    finally:
        await coordinator.async_stop()


async def test_ws_paginated_queue_over_250_items_and_nonzero_current_index(hass: Any) -> None:
    """Queue loading paginates from current_index without any 249-item cap."""
    all_items = [
        {
            "queue_item_id": f"id_{i}",
            "name": f"Track {i}",
            "duration": 180,
            "media_item": {"uri": f"spotify://track/{i}", "name": f"Track {i}"},
        }
        for i in range(620)
    ]
    fake = FakeMaClient(
        queues=[
            {
                "queue_id": "living",
                "display_name": "Living",
                "available": True,
                "flow_mode": True,
                "crossfade_available": True,
                "current_index": 10,
                "current_item": all_items[10],
                "state": "playing",
                "shuffle_enabled": False,
                "repeat_mode": "off",
                "is_dynamic": False,
            }
        ],
        queue_items={"living": all_items},
        core_config={"values": {"dj_mode_enabled": False}},
    )
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    hass.data.setdefault(DOMAIN, {})["entry_1"] = coordinator
    websocket_api._registered_commands.clear()
    async_register_commands(hass)
    conn = websocket_api.ActiveConnection()
    try:
        item_calls = [c[1] for c in fake.commands if c[0] == "player_queues/items"]
        assert [(c["offset"], c["limit"]) for c in item_calls] == [(10, 500), (510, 500)]
        snap = coordinator.build_state_snapshot()
        assert len(snap["queue_items"]) == 609
        assert snap["queue_items"][0]["index"] == 11
        assert snap["queue_items"][-1]["index"] == 619

        # Moving item at absolute index 15 down by 2 must still clamp/compute accurately
        handler = websocket_api._registered_commands["ma_dj/queue_action"]
        await handler(
            hass,
            conn,
            {
                "id": 60,
                "type": "ma_dj/queue_action",
                "action": "move",
                "queue_id": "living",
                "queue_item_id": "id_15",
                "pos_shift": 2,
            },
        )
        move_calls = [c[1] for c in fake.commands if c[0] == "player_queues/move_item"]
        assert move_calls == [{"queue_id": "living", "queue_item_id": "id_15", "pos_shift": 2}]
        assert conn.errors == []
    finally:
        await coordinator.async_stop()


async def test_ws_shuffle_and_repeat_actions(hass: Any) -> None:
    """WS queue_action supports shuffle toggle and repeat modes (off/one/all)."""
    coordinator, fake, conn = await _setup_ws(hass)
    try:
        handler = websocket_api._registered_commands["ma_dj/queue_action"]
        await handler(
            hass,
            conn,
            {
                "id": 70,
                "type": "ma_dj/queue_action",
                "action": "shuffle",
                "queue_id": "living",
                "shuffle_enabled": True,
            },
        )
        assert coordinator.build_state_snapshot()["shuffle_enabled"] is True

        await handler(
            hass,
            conn,
            {
                "id": 71,
                "type": "ma_dj/queue_action",
                "action": "shuffle",
                "queue_id": "living",
                "shuffle_enabled": False,
            },
        )
        assert coordinator.build_state_snapshot()["shuffle_enabled"] is False

        for idx, mode in enumerate(("one", "all", "off"), start=72):
            await handler(
                hass,
                conn,
                {
                    "id": idx,
                    "type": "ma_dj/queue_action",
                    "action": "repeat",
                    "queue_id": "living",
                    "repeat_mode": mode,
                },
            )
            assert coordinator.build_state_snapshot()["repeat_mode"] == mode

        shuffle_calls = [c[1] for c in fake.commands if c[0] == "player_queues/shuffle"]
        assert shuffle_calls == [
            {"queue_id": "living", "shuffle_enabled": True},
            {"queue_id": "living", "shuffle_enabled": False},
        ]
        repeat_calls = [c[1] for c in fake.commands if c[0] == "player_queues/repeat"]
        assert repeat_calls == [
            {"queue_id": "living", "repeat_mode": "one"},
            {"queue_id": "living", "repeat_mode": "all"},
            {"queue_id": "living", "repeat_mode": "off"},
        ]
        assert conn.errors == []
    finally:
        await coordinator.async_stop()


async def test_ws_load_deck_b_stage_next_and_clear_set(hass: Any) -> None:
    """WebSocket queue_action exposes load_deck_b, stage_next, and clear_set."""
    items = [
        {
            "queue_item_id": tid,
            "name": f"Track {tid}",
            "duration": 180,
            "media_item": {"uri": f"spotify://track/{tid}", "name": f"Track {tid}"},
        }
        for tid in ("a", "b", "c", "d")
    ]
    fake = FakeMaClient(
        queues=[
            {
                "queue_id": "living",
                "display_name": "Living",
                "available": True,
                "flow_mode": True,
                "crossfade_available": True,
                "current_index": 0,
                "current_item": items[0],
                "state": "playing",
            }
        ],
        queue_items={"living": items},
        core_config={"values": {"dj_mode_enabled": True}},
    )
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    hass.data.setdefault(DOMAIN, {})["entry_1"] = coordinator
    websocket_api._registered_commands.clear()
    async_register_commands(hass)
    conn = websocket_api.ActiveConnection()
    handler = websocket_api._registered_commands["ma_dj/queue_action"]
    try:
        await handler(
            hass,
            conn,
            {
                "id": 90,
                "type": "ma_dj/queue_action",
                "action": "load_deck_b",
                "queue_id": "living",
                "queue_item_id": "c",
            },
        )
        assert conn.results[-1] == (90, {"ok": True, "queue_item_id": "c"})
        await handler(
            hass,
            conn,
            {
                "id": 91,
                "type": "ma_dj/queue_action",
                "action": "stage_next",
                "queue_id": "living",
                "queue_item_id": "d",
            },
        )
        assert conn.results[-1][0] == 91
        assert conn.results[-1][1]["ok"] is True
        assert conn.results[-1][1]["set_position"] == 1
        assert coordinator.build_state_snapshot()["staged_count"] == 1
        await handler(
            hass,
            conn,
            {
                "id": 92,
                "type": "ma_dj/queue_action",
                "action": "clear_set",
                "queue_id": "living",
            },
        )
        assert conn.results[-1] == (92, {"ok": True})
        assert coordinator.build_state_snapshot()["staged_count"] == 0
        assert conn.errors == []
    finally:
        await coordinator.async_stop()


async def test_ws_search_music_genres_and_year_filters(hass: Any) -> None:
    """WS queue_action supports music_genres and validated genre/year search filters."""
    import pytest
    import voluptuous as vol

    coordinator, fake, conn = await _setup_ws(hass)
    orig_send = fake.send_command

    async def _send(cmd: str, **kwargs: Any) -> Any:
        fake.commands.append((cmd, kwargs))
        if cmd == "music/genres/library_items":
            return [{"item_id": 3, "name": "House", "genre_aliases": []}]
        if cmd == "music/tracks/library_items":
            return [
                {
                    "uri": "library://track/y1995",
                    "name": "Classic 95",
                    "provider": "library",
                    "item_id": "y1995",
                    "media_type": "track",
                    "album": {"name": "Club", "year": 1995},
                    "metadata": {"genres": ["House"]},
                }
            ]
        return await orig_send(cmd, **kwargs)

    fake.send_command = _send  # type: ignore[method-assign]
    try:
        handler = websocket_api._registered_commands["ma_dj/queue_action"]
        schema = handler._ws_schema

        # Valid payloads pass schema validation.
        validated = schema(
            {
                "type": "ma_dj/queue_action",
                "action": "search",
                "query": "",
                "genre_id": 3,
                "genre": "House",
                "year_from": 1990,
                "year_to": 1999,
            }
        )
        assert validated["genre_id"] == 3
        assert validated["year_from"] == 1990

        # Out-of-range year is rejected by the WS schema.
        with pytest.raises(vol.Invalid):
            schema(
                {
                    "type": "ma_dj/queue_action",
                    "action": "search",
                    "year_from": 1800,
                }
            )

        await handler(
            hass, conn, {"id": 102, "type": "ma_dj/queue_action", "action": "music_genres"}
        )
        assert dict(conn.results)[102]["genres"] == [{"id": 3, "name": "House", "aliases": []}]

        await handler(
            hass,
            conn,
            {
                "id": 103,
                "type": "ma_dj/queue_action",
                "action": "search",
                "query": "",
                "genre_id": 3,
                "year_from": 1995,
                "year_to": 1995,
                "media_types": ["track"],
                "providers": ["library"],
            },
        )
        res = dict(conn.results)[103]
        assert len(res["tracks"]) == 1
        assert res["tracks"][0]["uri"] == "library://track/y1995"
        assert res["tracks"][0]["year"] == 1995
        assert res["tracks"][0]["genres"] == ["House"]
        assert conn.errors == []
    finally:
        await coordinator.async_stop()


async def test_ws_refresh_players_and_subscribe_reconciles_empty_players(hass: Any) -> None:
    """ma_dj/subscribe_state and ma_dj/refresh_players reconcile empty/stale player lists."""
    import asyncio

    coordinator, fake, conn = await _setup_ws(hass)
    try:
        # Simulate initially empty queues/players on the coordinator cache
        coordinator._players = {}
        coordinator._queues = {}
        coordinator._selected_queue_id = None
        assert coordinator.get_eligible_players() == []

        sub_handler = websocket_api._registered_commands["ma_dj/subscribe_state"]
        sub_handler(hass, conn, {"id": 201, "type": "ma_dj/subscribe_state"})
        for _ in range(20):
            if coordinator.get_eligible_players():
                break
            await asyncio.sleep(0.01)
        assert [p["queue_id"] for p in coordinator.get_eligible_players()] == ["living"]
        assert 201 in conn.subscriptions
        conn.subscriptions[201]()

        # Explicit ma_dj/refresh_players forces live fetch and returns current players
        fake.commands.clear()
        refresh_handler = websocket_api._registered_commands["ma_dj/refresh_players"]
        await refresh_handler(hass, conn, {"id": 202, "type": "ma_dj/refresh_players"})
        res = dict(conn.results)[202]
        assert res["ok"] is True
        assert [p["queue_id"] for p in res["players"]] == ["living"]
        cmd_names = [c[0] for c in fake.commands]
        assert "players/all" in cmd_names
        assert "player_queues/all" in cmd_names
        assert conn.errors == []
    finally:
        await coordinator.async_stop()

