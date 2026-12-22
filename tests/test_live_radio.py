"""Tests for live internet radio preview proxy, single-stream conflict protection, and capabilities."""

from __future__ import annotations

import asyncio
import contextlib
from collections.abc import AsyncIterator
from typing import Any
from unittest.mock import patch

from aiohttp import web
from aiohttp.test_utils import make_mocked_request
from homeassistant.components import websocket_api

from custom_components.ma_dj.const import CONF_DJ_LIVE_TRANSITIONS, DOMAIN
from custom_components.ma_dj.coordinator import MaDjCoordinator
from custom_components.ma_dj.preview_proxy import MaDjPreviewProxyView
from custom_components.ma_dj.websocket_api import async_register_commands
from tests.conftest import FakeMaClient


class _BlockingLiveContent:
    def __init__(self, first: bytes) -> None:
        self._first = first
        self.started_blocking = asyncio.Event()

    async def iter_chunked(self, _size: int) -> AsyncIterator[bytes]:
        yield self._first
        self.started_blocking.set()
        await asyncio.Event().wait()


class _LiveUpstreamResponse:
    def __init__(self, content: _BlockingLiveContent) -> None:
        self.status = 200
        self.headers = {
            "Content-Type": "audio/aac",
            "X-Preview-Live": "1",
            "Cache-Control": "no-store",
        }
        self.content = content
        self.closed = False

    async def text(self) -> str:
        return ""

    def close(self) -> None:
        self.closed = True


async def _setup_live_coordinator(
    hass: Any,
    *,
    dj_mode: bool = True,
    live_transitions: bool = True,
    crossfade_enabled: bool = True,
    single_stream_provider: str | None = None,
) -> tuple[MaDjCoordinator, FakeMaClient]:
    provider_id = single_stream_provider or "spotify--solo"
    fake = FakeMaClient(
        queues=[
            {
                "queue_id": "living",
                "display_name": "Living",
                "available": True,
                "flow_mode": True,
                "crossfade_available": True,
                "crossfade_enabled": crossfade_enabled,
                "current_index": 0,
                "state": "playing",
            }
        ],
        queue_items={
            "living": [
                {
                    "queue_item_id": "a",
                    "name": "Radio A",
                    "duration": None if not single_stream_provider else 200,
                    "media_type": "radio",
                    "streamdetails": {
                        "media_type": "radio",
                        "is_realtime": True,
                        "stream_title": "Now Playing Song",
                        "provider": "radiobrowser--1" if not single_stream_provider else provider_id,
                    },
                    "media_item": {
                        "uri": "radiobrowser://radio/r1"
                        if not single_stream_provider
                        else f"{provider_id}://track/t1",
                        "media_type": "radio" if not single_stream_provider else "track",
                        "name": "Radio A",
                        "single_stream_only": bool(single_stream_provider),
                    },
                },
                {
                    "queue_item_id": "b",
                    "name": "Radio B",
                    "duration": None if not single_stream_provider else 180,
                    "media_type": "radio" if not single_stream_provider else "track",
                    "media_item": {
                        "uri": "radiobrowser://radio/r2"
                        if not single_stream_provider
                        else f"{provider_id}://track/t2",
                        "media_type": "radio" if not single_stream_provider else "track",
                        "name": "Radio B",
                        "single_stream_only": bool(single_stream_provider),
                    },
                },
            ]
        },
        core_config={
            "values": {
                "dj_mode_enabled": dj_mode,
                CONF_DJ_LIVE_TRANSITIONS: live_transitions,
            }
        },
    )
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    hass.data.setdefault(DOMAIN, {})["entry_live"] = coordinator
    return coordinator, fake


async def test_live_preview_proxy_streams_chunked_and_closes_on_disconnect(hass: Any) -> None:
    """Live radio previews stream without Content-Length/Accept-Ranges and abort cleanly."""
    coordinator, fake = await _setup_live_coordinator(hass)
    try:
        resolved_cmds: list[tuple[str, dict[str, Any]]] = []
        orig_send = fake.send_command

        async def _send(cmd: str, **kwargs: Any) -> Any:
            resolved_cmds.append((cmd, kwargs))
            if cmd == "music/radios/live_preview":
                return {"url": "/preview?token=live-tok", "is_live": True, "duration": 600}
            return await orig_send(cmd, **kwargs)

        fake.send_command = _send  # type: ignore[method-assign]
        view = MaDjPreviewProxyView(hass)
        content = _BlockingLiveContent(b"aac-live-chunk")
        upstream = _LiveUpstreamResponse(content)
        captured_headers: list[dict[str, str]] = []

        class _FakeSession:
            async def get(self, _url: str, headers: dict[str, str] | None = None) -> _LiveUpstreamResponse:
                captured_headers.append(dict(headers or {}))
                return upstream

        req = make_mocked_request(
            "GET",
            "/api/ma_dj/preview?uri=radiobrowser://radio/r2&live=1&entry_id=entry_live",
            headers={"Range": "bytes=0-100", "Origin": "https://ma-dj.vs-net.uk"},
        )
        written: list[bytes] = []

        async def _fake_prepare(self: Any, _req: Any) -> None:
            self._prepared = True

        async def _fake_write(self: Any, data: bytes) -> None:
            written.append(data)

        with (
            patch(
                "custom_components.ma_dj.preview_proxy.async_get_clientsession",
                return_value=_FakeSession(),
            ),
            patch.object(web.StreamResponse, "prepare", _fake_prepare),
            patch.object(web.StreamResponse, "write", _fake_write),
        ):
            task = asyncio.create_task(view.get(req))
            await asyncio.wait_for(content.started_blocking.wait(), timeout=2.0)
            task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await task

        assert written == [b"aac-live-chunk"]
        assert upstream.closed is True
        assert captured_headers and "Range" not in captured_headers[0]
        assert any(cmd == "music/radios/live_preview" for cmd, _ in resolved_cmds)
    finally:
        await coordinator.async_stop()


async def test_live_preview_proxy_single_stream_conflict_returns_409_with_cors(hass: Any) -> None:
    """Single-stream conflicts reject preview requests with 409 Conflict and CORS headers."""
    coordinator, _fake = await _setup_live_coordinator(hass, single_stream_provider="spotify--solo")
    try:
        view = MaDjPreviewProxyView(hass)
        req = make_mocked_request(
            "GET",
            "/api/ma_dj/preview?uri=spotify://track/t2&provider=spotify--solo&entry_id=entry_live",
            headers={"Origin": "https://ma-dj.vs-net.uk"},
        )
        resp = await view.get(req)
        assert resp.status == 409
        assert resp.headers.get("Access-Control-Allow-Origin") == "https://ma-dj.vs-net.uk"
        assert "X-Preview-Live" in (resp.headers.get("Access-Control-Expose-Headers") or "")
        assert "ein" in (resp.text or "").lower()
    finally:
        await coordinator.async_stop()


async def test_ws_capability_flags_and_live_transitions_setting(hass: Any) -> None:
    """WebSocket state exposes live capabilities and persists `dj_live_transitions`."""
    coordinator, _fake = await _setup_live_coordinator(
        hass, dj_mode=True, live_transitions=False, crossfade_enabled=True
    )
    try:
        websocket_api._registered_commands.clear()
        async_register_commands(hass)
        conn = websocket_api.ActiveConnection()
        sub = websocket_api._registered_commands["ma_dj/subscribe_state"]
        sub(hass, conn, {"id": 1, "type": "ma_dj/subscribe_state", "entry_id": "entry_live"})
        event = conn.messages[0]["event"]
        assert event["deck_a"]["is_live"] is True
        assert event["deck_a"]["stream_title"] == "Now Playing Song"
        assert event["deck_a"]["can_seek"] is False
        assert event["deck_b_default"]["is_live"] is True
        assert event["deck_b_default"]["can_preview"] is True
        assert event["deck_b_default"]["can_transition"] is False

        set_cfg = websocket_api._registered_commands["ma_dj/set_config"]
        await set_cfg(
            hass,
            conn,
            {
                "id": 2,
                "type": "ma_dj/set_config",
                "entry_id": "entry_live",
                "values": {CONF_DJ_LIVE_TRANSITIONS: True},
            },
        )
        updated_event = conn.messages[-1]["event"]
        assert updated_event["config"][CONF_DJ_LIVE_TRANSITIONS] is True
        assert updated_event["deck_b_default"]["can_transition"] is True
    finally:
        await coordinator.async_stop()


async def test_radio_to_mp3_hard_cut_fallback_when_flow_inactive(hass: Any) -> None:
    """When Flow mode is inactive (e.g. Radio playing outside Flow), TRANSITION NOW hard-cuts via play_index."""
    fake = FakeMaClient(
        queues=[
            {
                "queue_id": "living",
                "display_name": "Living",
                "available": True,
                "flow_mode": False,
                "crossfade_available": True,
                "crossfade_enabled": True,
                "current_index": 0,
                "state": "playing",
            }
        ],
        queue_items={
            "living": [
                {
                    "queue_item_id": "r_live",
                    "name": "89.0 RTL",
                    "duration": None,
                    "media_type": "radio",
                    "streamdetails": {"media_type": "radio", "is_realtime": True},
                    "media_item": {"uri": "radiobrowser://radio/rtl", "media_type": "radio", "name": "89.0 RTL"},
                },
                {
                    "queue_item_id": "mp3_b",
                    "name": "Club Track.mp3",
                    "duration": 210,
                    "media_type": "track",
                    "media_item": {"uri": "filesystem://track/club.mp3", "media_type": "track", "name": "Club Track.mp3"},
                },
            ]
        },
        core_config={
            "values": {
                "dj_mode_enabled": True,
                CONF_DJ_LIVE_TRANSITIONS: True,
                "crossfade_on_skip": True,
            }
        },
    )
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    try:
        closed_preview = False

        class _FakePreview:
            async def async_close_active_previews(self) -> None:
                nonlocal closed_preview
                closed_preview = True

        hass.data["ma_dj_preview_view"] = _FakePreview()
        snap = coordinator.build_state_snapshot()
        assert snap["deck_b_default"]["transition_mode"] == "hard_cut"
        assert snap["deck_b_default"]["can_hard_cut"] is True

        res = await coordinator.async_trigger_transition(
            queue_id="living",
            queue_item_id="mp3_b",
            source_item_id="r_live",
            seek_position=42.4,
        )
        assert closed_preview is True
        assert res == {"status": "hard_cut", "ok": True, "mode": "hard_cut"}
        assert [c for c in fake.commands if c[0] == "player_queues/flow_transition"] == []
        play_calls = [c[1] for c in fake.commands if c[0] == "player_queues/play_index"]
        assert play_calls == [
            {
                "queue_id": "living",
                "index": "mp3_b",
                "fade_in": True,
                "seek_position": 42,
            }
        ]
    finally:
        hass.data.pop("ma_dj_preview_view", None)
        await coordinator.async_stop()


async def test_live_not_mixable_and_not_ready_fall_back_to_hard_cut(hass: Any) -> None:
    """When Flow returns not_ready or live not_mixable, fall back cleanly to play_index."""
    coordinator, fake = await _setup_live_coordinator(
        hass, dj_mode=True, live_transitions=True, crossfade_enabled=True
    )
    try:
        for reason in ("not_ready", "not_mixable"):
            fake.flow_transition_status = reason
            fake.commands.clear()
            res = await coordinator.async_trigger_transition(
                queue_id="living",
                queue_item_id="b",
                source_item_id="a",
            )
            assert res == {"status": "hard_cut", "ok": True, "mode": "hard_cut"}
            play_calls = [c[1] for c in fake.commands if c[0] == "player_queues/play_index"]
            assert play_calls == [
                {"queue_id": "living", "index": "b", "fade_in": False}
            ]
    finally:
        await coordinator.async_stop()


async def test_explicit_hard_cut_via_websocket(hass: Any) -> None:
    """WS trigger_transition with hard_cut=True bypasses flow_transition and calls play_index."""
    coordinator, fake, = await _setup_live_coordinator(
        hass, dj_mode=True, live_transitions=True, crossfade_enabled=True
    )
    try:
        websocket_api._registered_commands.clear()
        async_register_commands(hass)
        conn = websocket_api.ActiveConnection()
        handler = websocket_api._registered_commands["ma_dj/trigger_transition"]
        await handler(
            hass,
            conn,
            {
                "id": 77,
                "type": "ma_dj/trigger_transition",
                "queue_id": "living",
                "source_item_id": "a",
                "queue_item_id": "b",
                "hard_cut": True,
            },
        )
        assert conn.results == [(77, {"status": "hard_cut", "ok": True, "mode": "hard_cut"})]
        assert [c for c in fake.commands if c[0] == "player_queues/flow_transition"] == []
        assert any(c[0] == "player_queues/play_index" for c in fake.commands)
    finally:
        await coordinator.async_stop()
