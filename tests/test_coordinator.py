"""Tests for MaDjCoordinator state sync, player filtering, and reconnect backoff."""

from __future__ import annotations

import asyncio
import time
from typing import Any
from unittest.mock import patch

from custom_components.ma_dj.coordinator import (
    MaDjCoordinator,
    _extract_provider_item_id,
    downsample_waveform,
)
from tests.conftest import FakeMaClient


def _sample_track_item(qid: str, idx: int, uri: str, title: str, bpm: float | None = 128.0, media_type: str = "track", duration: float | None = 200.0) -> dict[str, Any]:
    return {
        "queue_item_id": qid,
        "index": idx,
        "name": f"Artist - {title}",
        "duration": duration,
        "available": True,
        "media_item": {
            "uri": uri,
            "name": title,
            "media_type": media_type,
            "artists": [{"name": "Artist"}],
            "provider": "spotify",
            "item_id": uri.split("/")[-1],
            "audio_metadata": {"bpm": bpm} if bpm is not None else None,
        },
        "streamdetails": {"seek_position": 4.2, "is_realtime": media_type == "radio"},
    }


async def test_coordinator_filters_flow_players_and_updates_on_external_skip(hass: Any) -> None:
    item0 = _sample_track_item("qi0", 0, "spotify://track/t0", "Track Zero", 124.0)
    item1 = _sample_track_item("qi1", 1, "spotify://track/t1", "Track One", 128.0)
    item2 = _sample_track_item("qi2", 2, "spotify://track/t2", "Track Two", 130.0)
    fake = FakeMaClient(
        queues=[
            {
                "queue_id": "living",
                "display_name": "Living Room",
                "available": True,
                "active": True,
                "flow_mode": True,
                "crossfade_available": True,
                "crossfade_enabled": True,
                "state": "playing",
                "current_index": 0,
                "elapsed_time": 180.0,
                "elapsed_time_last_updated": time.time(),
                "current_item": item0,
                "next_item": item1,
            },
            {
                "queue_id": "kitchen",
                "display_name": "Kitchen Non-Flow",
                "available": True,
                "active": False,
                "flow_mode": False,
                "crossfade_available": False,
                "state": "idle",
            },
        ],
        players=[
            {"player_id": "living", "type": "player", "volume_level": 55, "volume_muted": False},
        ],
        queue_items={"living": [item0, item1, item2]},
        core_config={
            "values": {
                "dj_mode_enabled": True,
                "dj_intro_skip_mode": "drum_beat",
                "dj_transition_preset": "club_bass_swap",
                "crossfade_duration": 10,
            }
        },
    )

    coordinator = MaDjCoordinator(
        hass,
        ma_url="http://ma.local:8095",
        ma_token="tok",
        default_player="living",
        client_factory=lambda *_: fake,
    )
    snapshots: list[dict[str, Any]] = []
    coordinator.register_ws_listener(snapshots.append)

    await coordinator.async_start()
    try:
        snap = coordinator.build_state_snapshot()
        assert snap["connected"] is True
        assert [p["queue_id"] for p in snap["players"]] == ["living"]
        assert snap["deck_a"]["queue_item_id"] == "qi0"
        assert snap["deck_a"]["intro_skipped"] is True
        assert snap["deck_a"]["outro_armed"] is True
        assert snap["deck_a"]["flow_active"] is True
        assert snap["deck_b_default"]["queue_item_id"] == "qi1"

        # Simulate external skip event coming from the MA app
        fake.emit_event(
            "queue_updated",
            object_id="living",
            data={
                "queue_id": "living",
                "display_name": "Living Room",
                "available": True,
                "active": True,
                "flow_mode": True,
                "crossfade_available": True,
                "crossfade_enabled": True,
                "state": "playing",
                "current_index": 1,
                "elapsed_time": 0.0,
                "elapsed_time_last_updated": time.time(),
                "current_item": item1,
                "next_item": item2,
            },
        )
        await asyncio.sleep(0.05)

        latest = snapshots[-1]
        assert latest["deck_a"]["queue_item_id"] == "qi1"
        assert latest["deck_b_default"]["queue_item_id"] == "qi2"
    finally:
        await coordinator.async_stop()


async def test_coordinator_radio_item_not_seekable(hass: Any) -> None:
    radio = _sample_track_item("r0", 0, "radio://station/s1", "Live FM", bpm=None, media_type="radio", duration=None)
    fake = FakeMaClient(
        queues=[
            {
                "queue_id": "living",
                "display_name": "Living",
                "available": True,
                "flow_mode": False,
                "crossfade_available": True,
                "state": "playing",
                "current_index": 0,
                "current_item": radio,
            }
        ],
        queue_items={"living": [radio]},
    )
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    try:
        assert coordinator.build_state_snapshot()["deck_a"]["is_seekable"] is False
    finally:
        await coordinator.async_stop()


async def test_coordinator_reconnects_with_backoff(hass: Any) -> None:
    fake = FakeMaClient(
        queues=[
            {
                "queue_id": "living",
                "display_name": "Living",
                "available": True,
                "flow_mode": True,
                "crossfade_available": True,
                "state": "idle",
            }
        ]
    )
    fake.listen_error = ConnectionError("WS dropped")
    sleeps: list[float] = []
    real_sleep = asyncio.sleep

    async def _fake_sleep(secs: float) -> None:
        sleeps.append(secs)
        await real_sleep(0)

    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", client_factory=lambda *_: fake
    )
    with patch("custom_components.ma_dj.coordinator.asyncio.sleep", side_effect=_fake_sleep):
        await coordinator.async_start()
        for _ in range(10):
            await real_sleep(0)
        await coordinator.async_stop()

    assert sleeps == [1.0]
    assert coordinator.build_state_snapshot()["connected"] is True


def test_downsample_waveform() -> None:
    samples = [0.0, 0.2, 0.9, 0.1, 0.4, 0.6]
    assert downsample_waveform(samples, bins=3) == [0.2, 0.9, 0.6]
    assert downsample_waveform([], bins=10) is None


def test_extract_provider_prefers_concrete_over_library() -> None:
    item = {
        "queue_item_id": "q1",
        "media_item": {
            "uri": "library://track/42",
            "provider": "library",
            "item_id": "42",
            "provider_mappings": [
                {"provider_instance": "spotify--abc", "item_id": "sp123", "available": True},
                {"provider_instance": "qobuz--xyz", "item_id": "qb999", "available": False},
            ],
        },
    }
    assert _extract_provider_item_id(item) == ("spotify--abc", "sp123")


async def test_library_track_resolves_concrete_provider_for_preview_and_waveform(hass: Any) -> None:
    fake = FakeMaClient()
    orig_send = fake.send_command

    async def _custom_send(command: str, **kwargs: Any) -> Any:
        if command == "music/tracks/get" and kwargs.get("provider_instance_id_or_domain") == "library":
            fake.commands.append((command, kwargs))
            return {
                "uri": "library://track/42",
                "provider": "library",
                "item_id": "42",
                "provider_mappings": [
                    {"provider_instance": "spotify--abc", "item_id": "sp123", "available": True}
                ],
                "audio_metadata": {"bpm": 128.0},
            }
        return await orig_send(command, **kwargs)

    fake.send_command = _custom_send  # type: ignore[method-assign]
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    try:
        url, _headers = await coordinator.async_resolve_preview_url(
            uri="library://track/42", provider="library", item_id="42"
        )
        assert url == "http://ma.local:8095/preview?token=cue_0_30"
        preview_calls = [c[1] for c in fake.commands if c[0] == "music/tracks/cue_preview"]
        assert preview_calls == [
            {
                "provider_instance_id_or_domain": "spotify--abc",
                "item_id": "sp123",
                "start": 0,
                "duration": 30,
            }
        ]

        wf = await coordinator.async_get_waveform(
            uri="library://track/42", provider="library", item_id="42"
        )
        assert wf == [0.2, 0.8, 0.4, 0.9]
        wf_calls = [c[1] for c in fake.commands if c[0] == "audio_analysis/wave_form"]
        assert wf_calls == [{"provider_instance_id_or_domain": "spotify--abc", "item_id": "sp123"}]
    finally:
        await coordinator.async_stop()


async def test_refresh_queue_items_fetches_metadata_around_current_index(hass: Any) -> None:
    items = [
        _sample_track_item(f"q{i}", i, f"spotify://track/t{i}", f"Track {i}", bpm=None)
        for i in range(25)
    ]
    fake = FakeMaClient(
        queues=[
            {
                "queue_id": "living",
                "display_name": "Living",
                "available": True,
                "flow_mode": True,
                "crossfade_available": True,
                "state": "playing",
                "current_index": 18,
                "current_item": items[18],
                "next_item": items[19],
            }
        ],
        queue_items={"living": items},
    )
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    try:
        await asyncio.sleep(0.05)
        fetched_ids = {c[1]["item_id"] for c in fake.commands if c[0] == "music/tracks/get"}
        assert "t18" in fetched_ids
        assert "t19" in fetched_ids
        assert "t0" not in fetched_ids
    finally:
        await coordinator.async_stop()


async def test_play_next_sends_pos_shift_zero_and_seek_calls_ma(hass: Any) -> None:
    items = [_sample_track_item(f"q{i}", i, f"spotify://track/t{i}", f"Track {i}") for i in range(5)]
    fake = FakeMaClient(
        queues=[
            {
                "queue_id": "living",
                "display_name": "Living",
                "available": True,
                "flow_mode": True,
                "crossfade_available": True,
                "state": "playing",
                "current_index": 0,
                "last_locked_index": 1,
            }
        ],
        queue_items={"living": items},
    )
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    try:
        await coordinator.async_queue_action("play_next", queue_id="living", queue_item_id="q4")
        move_calls = [c[1] for c in fake.commands if c[0] == "player_queues/move_item"]
        assert move_calls[-1] == {"queue_id": "living", "queue_item_id": "q4", "pos_shift": 0}

        await coordinator.async_seek("living", 62.7)
        seek_calls = [c[1] for c in fake.commands if c[0] == "player_queues/seek"]
        assert seek_calls[-1] == {"queue_id": "living", "position": 63}
    finally:
        await coordinator.async_stop()


async def test_snapshot_exposes_buffer_indices_and_closes_previews_before_flow_transition(hass: Any) -> None:
    from custom_components.ma_dj.const import DATA_PREVIEW_VIEW

    items = [
        _sample_track_item("q0", 0, "spotify://track/t0", "Track 0", duration=200.0),
        _sample_track_item("q1", 1, "spotify://track/t1", "Track 1", duration=180.0),
    ]
    fake = FakeMaClient(
        queues=[
            {
                "queue_id": "living",
                "display_name": "Living",
                "available": True,
                "flow_mode": True,
                "crossfade_available": True,
                "state": "playing",
                "current_index": 0,
                "index_in_buffer": 1,
                "last_locked_index": 0,
                "current_item": items[0],
                "next_item": items[1],
            }
        ],
        queue_items={"living": items},
    )
    order: list[str] = []
    orig_send = fake.send_command

    async def _recording_send(command: str, **kwargs: Any) -> Any:
        if command == "player_queues/flow_transition":
            order.append("flow_transition")
        return await orig_send(command, **kwargs)

    fake.send_command = _recording_send  # type: ignore[method-assign]

    class _SpyPreviewView:
        async def async_close_active_previews(self) -> None:
            order.append("close_previews")

    hass.data[DATA_PREVIEW_VIEW] = _SpyPreviewView()
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    try:
        snap = coordinator.build_state_snapshot()
        assert snap["current_index"] == 0
        assert snap["index_in_buffer"] == 1
        assert snap["last_locked_index"] == 0

        res = await coordinator.async_trigger_transition(
            queue_id="living",
            source_item_id="q0",
            queue_item_id="q1",
            seek_position=48.2,
        )
        assert res == {"status": "accepted", "ok": True}
        assert order == ["close_previews", "flow_transition"]
        flow_calls = [c[1] for c in fake.commands if c[0] == "player_queues/flow_transition"]
        assert flow_calls == [
            {
                "queue_id": "living",
                "source_item_id": "q0",
                "queue_item_id": "q1",
                "seek_position": 48,
            }
        ]
        assert [c for c in fake.commands if c[0] == "player_queues/play_index"] == []
    finally:
        await coordinator.async_stop()


async def test_resolve_preview_url_passes_start_and_duration_and_no_silent_zero_fallback(
    hass: Any,
) -> None:
    import pytest

    fake = FakeMaClient()
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    try:
        url, _headers = await coordinator.async_resolve_preview_url(
            uri="spotify://track/t99",
            provider="spotify",
            item_id="t99",
            start=78.7,
            duration=30,
        )
        assert url == "http://ma.local:8095/preview?token=cue_78_30"
        cue_calls = [c[1] for c in fake.commands if c[0] == "music/tracks/cue_preview"]
        assert cue_calls[-1] == {
            "provider_instance_id_or_domain": "spotify",
            "item_id": "t99",
            "start": 78,
            "duration": 30,
        }

        # Older server fallback allowed ONLY at start == 0
        fake.cue_preview_error = RuntimeError("Unsupported command")
        fake.commands.clear()
        url0, _ = await coordinator.async_resolve_preview_url(
            uri="spotify://track/t99",
            provider="spotify",
            item_id="t99",
            start=0,
        )
        assert url0 == "http://ma.local:8095/preview?token=tok123"
        assert any(c[0] == "music/tracks/preview" for c in fake.commands)

        # When start > 0, never silently fall back to 0:00
        fake.commands.clear()
        with pytest.raises(LookupError):
            await coordinator.async_resolve_preview_url(
                uri="spotify://track/t99",
                provider="spotify",
                item_id="t99",
                start=78,
            )
        assert not any(c[0] == "music/tracks/preview" for c in fake.commands)
    finally:
        await coordinator.async_stop()
