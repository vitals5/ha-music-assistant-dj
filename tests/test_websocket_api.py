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

        # Without seek_position
        await handler(
            hass,
            conn,
            {
                "id": 3,
                "type": "ma_dj/trigger_transition",
                "queue_id": "living",
                "queue_item_id": "b",
            },
        )
        # With float seek_position (must round to int and keep fade_in=False)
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
        play_calls = [c[1] for c in fake.commands if c[0] == "player_queues/play_index"]
        assert play_calls[0] == {
            "queue_id": "living",
            "index": "b",
            "seek_position": 0,
            "fade_in": False,
        }
        assert play_calls[1] == {
            "queue_id": "living",
            "index": "c",
            "seek_position": 49,
            "fade_in": False,
        }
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
