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
        assert conn.results[0][1]["selected_queue_id"] == "living"

        coordinator._emit_state()
        assert len(conn.messages) == 1
        assert conn.messages[0]["type"] == "event"

        # Unsubscribe cleans up listener
        conn.subscriptions[1]()
        coordinator._emit_state()
        assert len(conn.messages) == 1
    finally:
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
