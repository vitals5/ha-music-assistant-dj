"""Tests for MaDjCoordinator state sync, player filtering, and reconnect backoff."""

from __future__ import annotations

import asyncio
import time
from typing import Any
from unittest.mock import patch

from custom_components.ma_dj.coordinator import MaDjCoordinator, downsample_waveform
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
