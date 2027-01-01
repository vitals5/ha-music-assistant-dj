"""Tests for MaDjCoordinator state sync, player filtering, and reconnect backoff."""

from __future__ import annotations

import asyncio
import time
from typing import Any
from unittest.mock import patch

from custom_components.ma_dj.coordinator import (
    MaDjCoordinator,
    _extract_provider_item_id,
    _split_title_artist,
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


class _RealMoveMaClient(FakeMaClient):
    """Fake MA client matching real `player_queues/move_item` lowest-index semantics."""

    async def send_command(self, command: str, **kwargs: Any) -> Any:
        if command == "player_queues/move_item":
            self.commands.append((command, dict(kwargs)))
            qid = kwargs["queue_id"]
            target_id = str(kwargs["queue_item_id"])
            shift = int(kwargs["pos_shift"])
            items = self.queue_items.get(qid, [])
            q = next((x for x in self.queues if x.get("queue_id") == qid), {})
            boundary = q.get("last_locked_index")
            if not isinstance(boundary, int):
                cur = q.get("current_index")
                boundary = cur if isinstance(cur, int) else -1
            lowest = boundary + 1
            cur_idx = next(
                (i for i, it in enumerate(items) if str(it.get("queue_item_id")) == target_id),
                None,
            )
            if cur_idx is not None and cur_idx >= lowest:
                dest = lowest if shift == 0 else cur_idx + shift
                if lowest <= dest <= len(items):
                    item = items.pop(cur_idx)
                    items.insert(dest, item)
            return None
        return await super().send_command(command, **kwargs)


def _make_set_items() -> list[dict[str, Any]]:
    return [
        {
            "queue_item_id": tid,
            "name": f"Track {tid}",
            "duration": 180,
            "media_item": {"uri": f"spotify://track/{tid}", "name": f"Track {tid}"},
        }
        for tid in ("a", "b", "c", "d", "e")
    ]


async def test_load_deck_b_unifies_with_queue_pos_1(hass: Any) -> None:
    """`load_deck_b` moves existing items to #1, skips move at #1, and inserts URIs at #1."""
    items = _make_set_items()
    fake = _RealMoveMaClient(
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
    try:
        fake.commands.clear()
        res = await coordinator.async_queue_action(
            "load_deck_b", queue_id="living", queue_item_id="d"
        )
        assert res == {"ok": True, "queue_item_id": "d"}
        assert [it["queue_item_id"] for it in fake.queue_items["living"]] == [
            "a",
            "d",
            "b",
            "c",
            "e",
        ]
        snap = coordinator.build_state_snapshot()
        assert snap["selected_deck_b_id"] == "d"
        assert snap["deck_b_default"]["queue_item_id"] == "d"
        move_calls = [c[1] for c in fake.commands if c[0] == "player_queues/move_item"]
        assert move_calls == [{"queue_id": "living", "queue_item_id": "d", "pos_shift": 0}]

        # Already at lowest_index -> no redundant move_item
        fake.commands.clear()
        await coordinator.async_queue_action("load_deck_b", queue_id="living", queue_item_id="d")
        assert [c for c in fake.commands if c[0] == "player_queues/move_item"] == []

        # URI insert via play_media(option="next") sets Deck B to the inserted ID
        fake.commands.clear()
        res_uri = await coordinator.async_queue_action(
            "load_deck_b", queue_id="living", uri="spotify://track/new_b"
        )
        assert res_uri["ok"] is True
        new_id = res_uri["queue_item_id"]
        assert new_id is not None
        assert fake.queue_items["living"][1]["queue_item_id"] == new_id
        snap2 = coordinator.build_state_snapshot()
        assert snap2["selected_deck_b_id"] == new_id
        assert snap2["deck_b_default"]["queue_item_id"] == new_id
    finally:
        await coordinator.async_stop()


async def test_stage_next_progressive_set_builder_and_resets(hass: Any) -> None:
    """`stage_next` queues after Deck B / last staged track without ever calling pos_shift=0."""
    items = _make_set_items()
    fake = _RealMoveMaClient(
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
    try:
        # 1. Stage e (UP): Deck B is b (idx 1) -> e lands at idx 2 (SET #1)
        r1 = await coordinator.async_queue_action(
            "stage_next", queue_id="living", queue_item_id="e"
        )
        assert r1 == {"ok": True, "queue_item_id": "e", "set_position": 1}
        assert [it["queue_item_id"] for it in fake.queue_items["living"]] == [
            "a",
            "b",
            "e",
            "c",
            "d",
        ]

        # 2. Stage d (UP): anchor is e (idx 2) -> d lands at idx 3 (SET #2)
        r2 = await coordinator.async_queue_action(
            "stage_next", queue_id="living", queue_item_id="d"
        )
        assert r2 == {"ok": True, "queue_item_id": "d", "set_position": 2}
        assert [it["queue_item_id"] for it in fake.queue_items["living"]] == [
            "a",
            "b",
            "e",
            "d",
            "c",
        ]

        # 3. Stage c (already directly after d): shift == 0 -> NO move_item(pos_shift=0)!
        fake.commands.clear()
        r3 = await coordinator.async_queue_action(
            "stage_next", queue_id="living", queue_item_id="c"
        )
        assert r3 == {"ok": True, "queue_item_id": "c", "set_position": 3}
        assert [c for c in fake.commands if c[0] == "player_queues/move_item"] == []

        # 4. Stage e again (moving DOWN past d and c)
        fake.commands.clear()
        r4 = await coordinator.async_queue_action(
            "stage_next", queue_id="living", queue_item_id="e"
        )
        assert r4 == {"ok": True, "queue_item_id": "e", "set_position": 3}
        assert [it["queue_item_id"] for it in fake.queue_items["living"]] == [
            "a",
            "b",
            "d",
            "c",
            "e",
        ]
        down_moves = [c[1] for c in fake.commands if c[0] == "player_queues/move_item"]
        assert down_moves == [{"queue_id": "living", "queue_item_id": "e", "pos_shift": 2}]

        # 5. Stage from Search URI -> lands after e (SET #4)
        r5 = await coordinator.async_queue_action(
            "stage_next", queue_id="living", uri="spotify://track/s1"
        )
        s1_id = r5["queue_item_id"]
        assert s1_id is not None
        assert r5["set_position"] == 4
        assert [it["queue_item_id"] for it in fake.queue_items["living"]] == [
            "a",
            "b",
            "d",
            "c",
            "e",
            s1_id,
        ]
        snap = coordinator.build_state_snapshot()
        assert snap["staged_count"] == 4
        pos_map = {it["queue_item_id"]: it["set_position"] for it in snap["queue_items"]}
        assert pos_map == {"b": None, "d": 1, "c": 2, "e": 3, s1_id: 4}

        # Confirm NO stage_next call ever issued pos_shift=0
        all_moves = [c[1] for c in fake.commands if c[0] == "player_queues/move_item"]
        assert all(m["pos_shift"] != 0 for m in all_moves)

        # 6. Drag & drop c to Pos #1 clears manual Deck B & removes c from staged
        coordinator._selected_deck_b_item_id = "b"
        await coordinator.async_queue_action(
            "move", queue_id="living", queue_item_id="c", target_index=1
        )
        snap_after_move = coordinator.build_state_snapshot()
        assert snap_after_move["selected_deck_b_id"] is None
        assert snap_after_move["deck_b_default"]["queue_item_id"] == "c"
        assert snap_after_move["staged_count"] == 3

        # 7. clear_set resets cursor without deleting items
        await coordinator.async_queue_action("clear_set", queue_id="living")
        snap_cleared = coordinator.build_state_snapshot()
        assert snap_cleared["staged_count"] == 0
        assert len(snap_cleared["queue_items"]) == 5

        # 8. shuffle and clear also reset staged IDs
        await coordinator.async_queue_action("stage_next", queue_id="living", queue_item_id="d")
        assert coordinator.build_state_snapshot()["staged_count"] == 1
        await coordinator.async_queue_action("shuffle", queue_id="living", shuffle_enabled=True)
        assert coordinator.build_state_snapshot()["staged_count"] == 0

        await coordinator.async_queue_action("stage_next", queue_id="living", queue_item_id="d")
        assert coordinator.build_state_snapshot()["staged_count"] == 1
        await coordinator.async_queue_action("clear", queue_id="living")
        assert coordinator.build_state_snapshot()["staged_count"] == 0
    finally:
        await coordinator.async_stop()


async def test_active_transition_pins_deck_b_until_target_genuinely_plays(hass: Any) -> None:
    """Deck B stays pinned to Song B across optimistic T=0 jump and Song A bounce."""
    item_a = _sample_track_item("qa", 0, "spotify://track/a", "Song A", 124.0)
    item_b = _sample_track_item("qb", 1, "spotify://track/b", "Song B", 126.0)
    item_c = _sample_track_item("qc", 2, "spotify://track/c", "Song C", 128.0)
    item_d = _sample_track_item("qd", 3, "spotify://track/d", "Song D", 130.0)

    def _queue(idx: int, cur: dict[str, Any], nxt: dict[str, Any] | None, state: str = "playing") -> dict[str, Any]:
        return {
            "queue_id": "living",
            "display_name": "Living Room",
            "available": True,
            "active": True,
            "flow_mode": True,
            "crossfade_available": True,
            "crossfade_enabled": True,
            "state": state,
            "current_index": idx,
            "elapsed_time": 10.0,
            "elapsed_time_last_updated": time.time(),
            "current_item": cur,
            "next_item": nxt,
        }

    fake = _RealMoveMaClient(
        queues=[_queue(0, item_a, item_b)],
        players=[{"player_id": "living", "type": "player", "volume_level": 50, "volume_muted": False}],
        queue_items={"living": [item_a, item_b, item_c, item_d]},
        core_config={
            "values": {
                "dj_mode_enabled": True,
                "crossfade_on_skip": True,
                "crossfade_duration": 8,
                "dj_transition_preset": "standard",
                "dj_adaptive_transitions": False,
            }
        },
    )
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", default_player="living", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    try:
        res = await coordinator.async_trigger_transition(
            queue_id="living", queue_item_id="qb", source_item_id="qa"
        )
        assert res == {"status": "accepted", "ok": True}

        # 1. Immediate optimistic jump from MA (_record_flow_skip sets current=B, next=C)
        fake.emit_event("queue_updated", object_id="living", data=_queue(1, item_b, item_c))
        await asyncio.sleep(0.05)
        snap1 = coordinator.build_state_snapshot()
        assert snap1["active_transition"] is not None
        assert snap1["active_transition"]["target_item_id"] == "qb"
        assert snap1["deck_b_default"]["queue_item_id"] == "qb"

        # 2. MA bounces back to Song A while speaker drains buffered audio — even past duration!
        fake.emit_event("queue_updated", object_id="living", data=_queue(0, item_a, item_b))
        await asyncio.sleep(0.05)
        assert coordinator._active_transition is not None
        coordinator._active_transition["started_at"] = time.time() - 12.0
        snap2 = coordinator.build_state_snapshot()
        assert snap2["active_transition"] is not None
        assert snap2["deck_b_default"]["queue_item_id"] == "qb"

        # 3. Speaker genuinely crosses into Song B after bounce -> unlock & advance to Song C
        fake.emit_event("queue_updated", object_id="living", data=_queue(1, item_b, item_c))
        await asyncio.sleep(0.05)
        snap3 = coordinator.build_state_snapshot()
        assert snap3["active_transition"] is None
        assert snap3["deck_b_default"]["queue_item_id"] == "qc"

        # 4. Non-bouncing player clears once wall_elapsed >= duration
        res2 = await coordinator.async_trigger_transition(
            queue_id="living", queue_item_id="qc", source_item_id="qb"
        )
        assert res2["status"] == "accepted"
        fake.emit_event("queue_updated", object_id="living", data=_queue(2, item_c, item_d))
        await asyncio.sleep(0.05)
        assert coordinator.build_state_snapshot()["deck_b_default"]["queue_item_id"] == "qc"
        assert coordinator._active_transition is not None
        coordinator._active_transition["started_at"] = time.time() - 9.0
        snap4 = coordinator.build_state_snapshot()
        assert snap4["active_transition"] is None
        assert snap4["deck_b_default"]["queue_item_id"] == "qd"

        # 5. External skip to a 3rd track, idle/stop, hard cut, and load_deck_b all clear pin
        await coordinator.async_trigger_transition(
            queue_id="living", queue_item_id="qd", source_item_id="qc"
        )
        assert coordinator._active_transition is not None
        fake.emit_event("queue_updated", object_id="living", data=_queue(0, item_a, item_b))
        await asyncio.sleep(0.05)
        assert coordinator.build_state_snapshot()["active_transition"] is None

        await coordinator.async_trigger_transition(
            queue_id="living", queue_item_id="qb", source_item_id="qa"
        )
        assert coordinator._active_transition is not None
        fake.emit_event("queue_updated", object_id="living", data=_queue(0, item_a, item_b, state="idle"))
        await asyncio.sleep(0.05)
        assert coordinator.build_state_snapshot()["active_transition"] is None

        fake.emit_event("queue_updated", object_id="living", data=_queue(0, item_a, item_b, state="playing"))
        await asyncio.sleep(0.05)
        await coordinator.async_trigger_transition(
            queue_id="living", queue_item_id="qb", source_item_id="qa"
        )
        assert coordinator._active_transition is not None
        await coordinator.async_queue_action("load_deck_b", queue_id="living", queue_item_id="qc")
        assert coordinator.build_state_snapshot()["active_transition"] is None

        await coordinator.async_trigger_transition(
            queue_id="living", queue_item_id="qb", source_item_id="qa"
        )
        assert coordinator._active_transition is not None
        hc = await coordinator.async_trigger_transition(
            queue_id="living", queue_item_id="qb", source_item_id="qa", hard_cut=True
        )
        assert hc["status"] == "hard_cut"
        assert coordinator.build_state_snapshot()["active_transition"] is None
    finally:
        await coordinator.async_stop()


async def test_active_transition_countdown_survives_stale_source_and_early_target(hass: Any) -> None:
    """Accepting transition while cached current_item is still Song A must not clear at 1.5s."""
    item_a = _sample_track_item("qa", 0, "spotify://track/a", "Song A", 124.0)
    item_b = _sample_track_item("qb", 1, "spotify://track/b", "Song B", 126.0)
    item_c = _sample_track_item("qc", 2, "spotify://track/c", "Song C", 128.0)

    def _queue(idx: int, cur: dict[str, Any], nxt: dict[str, Any] | None) -> dict[str, Any]:
        return {
            "queue_id": "living",
            "display_name": "Living Room",
            "available": True,
            "active": True,
            "flow_mode": True,
            "crossfade_available": True,
            "crossfade_enabled": True,
            "state": "playing",
            "current_index": idx,
            "elapsed_time": 10.0,
            "elapsed_time_last_updated": time.time(),
            "current_item": cur,
            "next_item": nxt,
        }

    fake = _RealMoveMaClient(
        queues=[_queue(0, item_a, item_b)],
        players=[{"player_id": "living", "type": "player", "volume_level": 50, "volume_muted": False}],
        queue_items={"living": [item_a, item_b, item_c]},
        core_config={
            "values": {
                "dj_mode_enabled": True,
                "crossfade_on_skip": True,
                "crossfade_duration": 8,
            }
        },
    )
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", default_player="living", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    try:
        res = await coordinator.async_trigger_transition(
            queue_id="living", queue_item_id="qb", source_item_id="qa"
        )
        assert res == {"status": "accepted", "ok": True}
        # MA sends optimistic jump to qb; at 2.0s (well under 8s duration), countdown must stay active!
        fake.emit_event("queue_updated", object_id="living", data=_queue(1, item_b, item_c))
        await asyncio.sleep(0.05)
        assert coordinator._active_transition is not None
        coordinator._active_transition["started_at"] = time.time() - 2.0
        snap = coordinator.build_state_snapshot()
        assert snap["active_transition"] is not None
        assert snap["active_transition"]["elapsed"] >= 1.9
        # Only once elapsed >= duration does it clear.
        coordinator._active_transition["started_at"] = time.time() - 8.5
        assert coordinator.build_state_snapshot()["active_transition"] is None
    finally:
        await coordinator.async_stop()


async def test_queue_cover_hydration_and_valid_proxy_size(hass: Any) -> None:
    """Covers use allowed size=160, prefer proxy_id/thumb, and hydrate even with inline metadata."""
    from urllib.parse import parse_qs, urlparse

    from custom_components.ma_dj.coordinator import _build_proxy_image_url

    track_with_album_meta = {
        "queue_item_id": "t1",
        "name": "Local MP3",
        "duration": None,
        "media_type": "track",
        "media_item": {
            "uri": "filesystem_local://track/1",
            "name": "Local MP3",
            "media_type": "track",
            "provider": "filesystem_local--1",
            "item_id": "1",
            "audio_metadata": {"bpm": 122.0},
            "album": {
                "metadata": {
                    "images": [
                        {"type": "fanart", "path": "/bg.jpg"},
                        {"type": "thumb", "proxy_id": "abc123def456"},
                    ]
                }
            },
        },
    }
    url = _build_proxy_image_url(track_with_album_meta, "http://ma.local:8095", size=160)
    assert url is not None
    b64 = parse_qs(urlparse(url).query)["b64"][0]
    import base64

    decoded = base64.urlsafe_b64decode(b64 + "=" * (-len(b64) % 4)).decode("utf-8")
    assert decoded == "http://ma.local:8095/imageproxy/abc123def456?size=160"

    # Unloaded local track without duration is NOT classified as live, yet not seekable.
    from custom_components.ma_dj.coordinator import _is_item_live, _is_item_seekable

    assert _is_item_live(track_with_album_meta) is False
    assert _is_item_seekable(track_with_album_meta) is False

    # Browse/playlists/search must request size=160, never invalid size=128.
    fake = FakeMaClient(
        queues=[
            {
                "queue_id": "living",
                "display_name": "Living Room",
                "available": True,
                "flow_mode": True,
                "crossfade_available": True,
                "crossfade_enabled": True,
                "state": "playing",
                "current_index": 0,
            }
        ],
        queue_items={
            "living": [
                {
                    "queue_item_id": "t_no_img",
                    "name": "No Inline Cover",
                    "duration": None,
                    "media_type": "track",
                    "media_item": {
                        "uri": "filesystem_local://track/noimg",
                        "name": "No Inline Cover",
                        "media_type": "track",
                        "provider": "filesystem_local--1",
                        "item_id": "noimg",
                        "audio_metadata": {"bpm": 124.0},
                    },
                }
            ]
        },
    )
    orig_send = fake.send_command

    async def _send(cmd: str, **kwargs: Any) -> Any:
        if cmd == "music/tracks/get" and kwargs.get("item_id") == "noimg":
            return {
                "uri": "filesystem_local://track/noimg",
                "image": {"proxy_id": "hydrated999"},
                "audio_metadata": {"bpm": 124.0},
            }
        if cmd == "music/playlists/library_items":
            return [
                {
                    "uri": "library://playlist/1",
                    "name": "Mixes",
                    "provider": "library",
                    "item_id": "1",
                    "image": {"proxy_id": "plproxy1"},
                }
            ]
        return await orig_send(cmd, **kwargs)

    fake.send_command = _send  # type: ignore[method-assign]
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", default_player="living", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    try:
        await asyncio.sleep(0.05)
        snap = coordinator.build_state_snapshot()
        assert snap["deck_a"]["image_url"] is not None
        pl_res = await coordinator.async_queue_action("playlists")
        pl_url = pl_res["playlists"][0]["image_url"]
        pl_b64 = parse_qs(urlparse(pl_url).query)["b64"][0]
        pl_decoded = base64.urlsafe_b64decode(pl_b64 + "=" * (-len(pl_b64) % 4)).decode("utf-8")
        assert "size=160" in pl_decoded
    finally:
        await coordinator.async_stop()


async def test_volume_preserves_last_known_ignores_bool_and_optimistically_updates(hass: Any) -> None:
    """Transient None/bool volume never shows 0; async_set_volume updates immediately and reconciles."""
    fake = FakeMaClient(
        queues=[
            {
                "queue_id": "living",
                "display_name": "Living Room",
                "available": True,
                "flow_mode": True,
                "crossfade_available": True,
                "crossfade_enabled": True,
                "state": "playing",
                "current_index": 0,
            }
        ],
        players=[{"player_id": "living", "type": "player", "volume_level": 42, "volume_muted": False}],
        queue_items={"living": []},
    )
    orig_send = fake.send_command

    async def _send(cmd: str, **kwargs: Any) -> Any:
        if cmd == "players/get":
            return {"player_id": "living", "type": "player", "volume_level": 60, "volume_muted": False}
        return await orig_send(cmd, **kwargs)

    fake.send_command = _send  # type: ignore[method-assign]
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", default_player="living", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    try:
        assert coordinator.get_eligible_players()[0]["volume_level"] == 42
        # Transient None on available player preserves 42.
        fake.emit_event(
            "player_updated",
            object_id="living",
            data={"player_id": "living", "type": "player", "volume_level": None, "volume_muted": False},
        )
        assert coordinator.get_eligible_players()[0]["volume_level"] == 42
        # Bool must be ignored rather than coerced to 1.
        fake.emit_event(
            "player_updated",
            object_id="living",
            data={"player_id": "living", "type": "player", "volume_level": True, "volume_muted": False},
        )
        assert coordinator.get_eligible_players()[0]["volume_level"] == 42

        await coordinator.async_set_volume("living", volume_level=60)
        assert coordinator.get_eligible_players()[0]["volume_level"] == 60
    finally:
        await coordinator.async_stop()


async def test_playlist_search_preserves_title_reads_direct_artists_and_enqueues(hass: Any) -> None:
    """Playlist search filters by provider, keeps full ' - ' titles, and enqueues whole playlists."""
    fake = FakeMaClient(
        queues=[
            {
                "queue_id": "living",
                "display_name": "Living Room",
                "available": True,
                "flow_mode": True,
                "crossfade_available": True,
                "crossfade_enabled": True,
                "state": "playing",
                "current_index": 0,
            }
        ],
        players=[{"player_id": "living", "type": "player", "volume_level": 50, "volume_muted": False}],
        queue_items={"living": []},
    )
    orig_send = fake.send_command
    sent_commands: list[tuple[str, dict[str, Any]]] = []

    async def _send(cmd: str, **kwargs: Any) -> Any:
        sent_commands.append((cmd, kwargs))
        if cmd == "providers":
            return [
                {
                    "instance_id": "ytmusic_free--1",
                    "domain": "ytmusic_free",
                    "name": "YouTube Music (Free)",
                    "type": "music",
                    "supported_features": ["search", "browse"],
                    "available": True,
                    "is_streaming_provider": True,
                }
            ]
        if cmd == "music/search":
            return {
                "playlists": [
                    {
                        "uri": "ytmusic_free--1://playlist/VLPL123",
                        "name": "90s Party - Top Hits",
                        "provider": "ytmusic_free--1",
                        "item_id": "VLPL123",
                        "media_type": "playlist",
                        "owner": "YouTube Music",
                    }
                ]
            }
        if cmd == "player_queues/play_media":
            return None
        return await orig_send(cmd, **kwargs)

    fake.send_command = _send  # type: ignore[method-assign]
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", default_player="living", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    try:
        title, artist, album = _split_title_artist(
            {
                "name": "Rhythm Is A Dancer",
                "media_type": "track",
                "artists": [{"name": "Snap!"}],
                "album": {"name": "The Madman's Return"},
            }
        )
        assert (title, artist, album) == ("Rhythm Is A Dancer", "Snap!", "The Madman's Return")

        res = await coordinator.async_queue_action(
            "search",
            query="90s party",
            media_types=["playlist"],
            providers=["ytmusic_free--1"],
        )
        assert len(res["tracks"]) == 1
        pl = res["tracks"][0]
        assert pl["title"] == "90s Party - Top Hits"
        assert pl["artist"] == "YouTube Music"
        assert pl["media_type"] == "playlist"
        assert pl["is_container"] is True
        assert pl["provider_name"] == "YouTube Music (Free)"

        search_calls = [kw for cmd, kw in sent_commands if cmd == "music/search"]
        assert search_calls == [
            {
                "search_query": "90s party",
                "media_types": ["playlist"],
                "limit": 25,
                "providers": ["ytmusic_free--1"],
            }
        ]

        await coordinator.async_queue_action(
            "add",
            queue_id="living",
            uri="ytmusic_free--1://playlist/VLPL123",
        )
        play_calls = [kw for cmd, kw in sent_commands if cmd == "player_queues/play_media"]
        assert play_calls == [
            {
                "queue_id": "living",
                "media": "ytmusic_free--1://playlist/VLPL123",
                "option": "add",
            }
        ]
    finally:
        await coordinator.async_stop()


async def test_clear_fallback_deletes_upcoming_and_hides_deck_a_as_deck_b(hass: Any) -> None:
    """Older MA servers fall back to reverse delete_item, and Deck A is never echoed in Deck B."""
    item_a = _sample_track_item("qa", 0, "spotify://track/a", "Deck A Song")
    item_b = _sample_track_item("qb", 1, "spotify://track/b", "Deck B Song")
    item_c = _sample_track_item("qc", 2, "spotify://track/c", "Song C")
    fake = FakeMaClient(
        queues=[
            {
                "queue_id": "living",
                "display_name": "Living Room",
                "available": True,
                "flow_mode": True,
                "crossfade_available": True,
                "crossfade_enabled": True,
                "state": "playing",
                "current_index": 0,
                "last_locked_index": 0,
                "current_item": item_a,
                "next_item": item_a,
            }
        ],
        players=[{"player_id": "living", "type": "player", "volume_level": 50, "volume_muted": False}],
        queue_items={"living": [item_a, item_b, item_c]},
    )
    orig_send = fake.send_command
    deleted_ids: list[str] = []

    async def _send(cmd: str, **kwargs: Any) -> Any:
        if cmd == "player_queues/clear" and kwargs.get("keep_current_item"):
            raise TypeError("unexpected keyword argument 'keep_current_item'")
        if cmd == "player_queues/delete_item":
            qid = str(kwargs["item_id_or_index"])
            deleted_ids.append(qid)
            fake.queue_items["living"] = [
                it for it in fake.queue_items["living"] if it["queue_item_id"] != qid
            ]
            return None
        return await orig_send(cmd, **kwargs)

    fake.send_command = _send  # type: ignore[method-assign]
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", default_player="living", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    try:
        res = await coordinator.async_queue_action("clear", queue_id="living")
        assert res == {"ok": True, "kept_current": True}
        assert deleted_ids == ["qc", "qb"]
        snap = coordinator.build_state_snapshot()
        assert snap["deck_a"] is not None
        assert snap["deck_a"]["queue_item_id"] == "qa"
        assert snap["queue_items"] == []
        # Even though fake queue.next_item still points to item_a, Deck B stays empty.
        assert snap["deck_b_default"] is None
    finally:
        await coordinator.async_stop()


async def test_music_genres_filters_sorts_and_falls_back(hass: Any) -> None:
    """music_genres excludes podcast/audiobook, sorts alphabetically, and falls back on older MA."""
    fake = FakeMaClient(queues=[], players=[], queue_items={})
    orig_send = fake.send_command
    calls: list[dict[str, Any]] = []
    fail_with_content_type = True

    async def _send(cmd: str, **kwargs: Any) -> Any:
        if cmd == "music/genres/library_items":
            calls.append(kwargs)
            if fail_with_content_type and "content_type" in kwargs:
                raise TypeError("unexpected keyword argument 'content_type'")
            return [
                {"item_id": "2", "name": "Techno", "content_type": None, "genre_aliases": ["Dub Techno"]},
                {"item_id": 1, "name": "House", "genre_aliases": ["Deep House"]},
                {"item_id": "3", "name": "True Crime", "content_type": "podcast"},
                {"item_id": "4", "name": "Sci-Fi", "content_type": "audiobook"},
            ]
        return await orig_send(cmd, **kwargs)

    fake.send_command = _send  # type: ignore[method-assign]
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    try:
        res = await coordinator.async_queue_action("music_genres")
        assert res["genres"] == [
            {"id": 1, "name": "House", "aliases": ["Deep House"]},
            {"id": 2, "name": "Techno", "aliases": ["Dub Techno"]},
        ]
        assert len(calls) == 2
        assert calls[0]["content_type"] == "music"
        assert "content_type" not in calls[1]
    finally:
        await coordinator.async_stop()


async def test_search_by_genre_and_year_library_radio_and_streaming(hass: Any) -> None:
    """Filtered search supports library genres, paginated year ranges, radio tags, and streaming."""
    from datetime import datetime

    fake = FakeMaClient(queues=[], players=[], queue_items={})
    orig_send = fake.send_command
    sent: list[tuple[str, dict[str, Any]]] = []

    page_0_tracks = [
        {
            "uri": f"library://track/old_{i}",
            "name": f"Old Track {i}",
            "provider": "library",
            "item_id": f"old_{i}",
            "media_type": "track",
            "artists": [{"name": "Artist"}],
            "album": {"name": "Album 1975", "year": 1975},
            "metadata": {"genres": ["House", "Disco"]},
        }
        for i in range(500)
    ]
    page_1_tracks = [
        {
            "uri": "library://track/hit_album_year",
            "name": "90s Anthem",
            "provider": "library",
            "item_id": "hit_album_year",
            "media_type": "track",
            "artists": [{"name": "DJ A"}],
            "album": {"name": "Classic 90s", "year": 1994},
            "metadata": {"genres": ["House", "Eurodance"]},
        },
        {
            "uri": "library://track/hit_release_date",
            "name": "Millennium Cut",
            "provider": "library",
            "item_id": "hit_release_date",
            "media_type": "track",
            "artists": [{"name": "DJ B"}],
            "metadata": {
                "release_date": datetime(1998, 6, 1),
                "genres": ["House"],
            },
        },
    ]

    async def _send(cmd: str, **kwargs: Any) -> Any:
        sent.append((cmd, kwargs))
        if cmd == "providers":
            return [
                {
                    "instance_id": "radiobrowser--1",
                    "domain": "radiobrowser",
                    "name": "RadioBrowser",
                    "type": "music",
                    "supported_features": ["search", "browse"],
                    "available": True,
                    "is_streaming_provider": False,
                },
                {
                    "instance_id": "ytmusic_free--1",
                    "domain": "ytmusic_free",
                    "name": "YouTube Music",
                    "type": "music",
                    "supported_features": ["search", "browse"],
                    "available": True,
                    "is_streaming_provider": True,
                },
            ]
        if cmd == "music/genres/library_items":
            return [
                {"item_id": 7, "name": "House", "genre_aliases": ["Deep House"]},
            ]
        if cmd == "music/tracks/library_items":
            offset = int(kwargs.get("offset", 0))
            if kwargs.get("limit") == 500:
                return page_0_tracks if offset == 0 else page_1_tracks
            return page_1_tracks
        if cmd == "music/albums/library_items":
            return [
                {
                    "uri": "library://album/al95",
                    "name": "Club 95",
                    "provider": "library",
                    "item_id": "al95",
                    "media_type": "album",
                    "year": 1995,
                    "artists": [{"name": "VA"}],
                }
            ]
        if cmd == "music/browse" and kwargs.get("path") == "radiobrowser--1://category/tag/house":
            return [
                {
                    "uri": "radiobrowser--1://radio/tag_house",
                    "name": "House FM",
                    "provider": "radiobrowser--1",
                    "item_id": "tag_house",
                    "media_type": "radio",
                    "metadata": {"genres": ["house"]},
                }
            ]
        if cmd == "music/search":
            return {
                "tracks": [
                    {
                        "uri": "ytmusic_free--1://track/good",
                        "name": "Stream 1996",
                        "provider": "ytmusic_free--1",
                        "item_id": "good",
                        "media_type": "track",
                        "album": {"name": "Best 96", "year": 1996},
                    },
                    {
                        "uri": "ytmusic_free--1://track/wrong_year",
                        "name": "Stream 2022",
                        "provider": "ytmusic_free--1",
                        "item_id": "wrong_year",
                        "media_type": "track",
                        "album": {"name": "Modern", "year": 2022},
                    },
                ],
                "playlists": [
                    {
                        "uri": "ytmusic_free--1://playlist/pl90s",
                        "name": "90s House Mix",
                        "provider": "ytmusic_free--1",
                        "item_id": "pl90s",
                        "media_type": "playlist",
                        "owner": "YouTube Music",
                    }
                ],
            }
        return await orig_send(cmd, **kwargs)

    fake.send_command = _send  # type: ignore[method-assign]
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    try:
        # 1. Genre-only search by ID (empty query) -> library tracks + radio tag hits
        res_genre = await coordinator.async_queue_action(
            "search",
            query="",
            genre_id=7,
            media_types=["track", "radio"],
            limit=20,
        )
        uris_genre = [t["uri"] for t in res_genre["tracks"]]
        assert "library://track/hit_album_year" in uris_genre
        assert "radiobrowser--1://radio/tag_house" in uris_genre
        hit = next(t for t in res_genre["tracks"] if t["uri"] == "library://track/hit_album_year")
        assert hit["year"] == 1994
        assert hit["genres"] == ["House", "Eurodance"]

        # 2. Decade range + genre alias (paginates past 500 items, excludes radio & 2022 track)
        sent.clear()
        res_decade = await coordinator.async_queue_action(
            "search",
            query="",
            genre="deep house",
            year_from=1999,
            year_to=1990,  # reversed bounds normalized to 1990..1999
            media_types=["track", "album", "radio", "playlist"],
            limit=20,
        )
        uris_decade = [t["uri"] for t in res_decade["tracks"]]
        assert "library://track/hit_album_year" in uris_decade
        assert "library://track/hit_release_date" in uris_decade
        assert "library://album/al95" in uris_decade
        assert "ytmusic_free--1://track/good" in uris_decade
        assert "ytmusic_free--1://playlist/pl90s" in uris_decade
        assert "ytmusic_free--1://track/wrong_year" not in uris_decade
        assert "radiobrowser--1://radio/tag_house" not in uris_decade
        offsets = [kw.get("offset") for cmd, kw in sent if cmd == "music/tracks/library_items"]
        assert offsets == [0, 500]
        ext_call = next(kw for cmd, kw in sent if cmd == "music/search")
        assert ext_call["search_query"] == "deep house 90s"
        assert "radio" not in ext_call["media_types"]
        assert ext_call["providers"] == ["ytmusic_free--1"]

        # 3. Strict library-only filter never calls external music/search
        sent.clear()
        res_lib = await coordinator.async_queue_action(
            "search",
            query="",
            year_from=1994,
            year_to=1994,
            media_types=["track"],
            providers=["library"],
            limit=10,
        )
        assert [t["uri"] for t in res_lib["tracks"]] == ["library://track/hit_album_year"]
        assert not any(cmd == "music/search" for cmd, _ in sent)
    finally:
        await coordinator.async_stop()


async def test_player_stays_visible_when_queue_available_is_stale_false_but_player_is_available(
    hass: Any,
) -> None:
    """Stale queue.available=False does not hide a player whose player.available is True."""
    fake = FakeMaClient(
        queues=[
            {
                "queue_id": "bose_1",
                "display_name": "",
                "available": False,
                "active": False,
                "flow_mode": True,
                "crossfade_available": True,
                "state": "idle",
            }
        ],
        players=[
            {
                "player_id": "bose_1",
                "name": "Bose SoundTouch",
                "available": False,
                "enabled": True,
                "hide_in_ui": False,
                "type": "player",
            }
        ],
    )
    coordinator = MaDjCoordinator(
        hass,
        "http://ma.local:8095",
        "tok",
        default_player="bose_1",
        client_factory=lambda *_: fake,
    )
    await coordinator.async_start()
    try:
        assert coordinator.get_eligible_players() == []
        assert coordinator.build_state_snapshot()["selected_queue_id"] is None

        # Simulate MA emitting PLAYER_UPDATED without a matching QUEUE_UPDATED
        fake.emit_event(
            "player_updated",
            object_id="bose_1",
            data={
                "player_id": "bose_1",
                "name": "Bose SoundTouch",
                "available": True,
                "enabled": True,
                "hide_in_ui": False,
                "type": "player",
            },
        )
        await asyncio.sleep(0.02)
        eligible = coordinator.get_eligible_players()
        assert [p["queue_id"] for p in eligible] == ["bose_1"]
        assert eligible[0]["display_name"] == "Bose SoundTouch"
        assert coordinator.build_state_snapshot()["selected_queue_id"] == "bose_1"

        # Disabled or hidden players remain filtered out even if queue.available is True
        fake.emit_event(
            "player_updated",
            object_id="bose_1",
            data={
                "player_id": "bose_1",
                "name": "Bose SoundTouch",
                "available": True,
                "enabled": True,
                "hide_in_ui": True,
                "type": "player",
            },
        )
        await asyncio.sleep(0.02)
        assert coordinator.get_eligible_players() == []
    finally:
        await coordinator.async_stop()


async def test_player_added_without_queue_triggers_refresh_and_player_removed_cleans_queue(
    hass: Any,
) -> None:
    """player_added for a missing queue refreshes queues; player_removed drops ghost queue."""
    fake = FakeMaClient(queues=[], players=[])
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    try:
        assert coordinator.get_eligible_players() == []
        new_player = {
            "player_id": "late_spk",
            "name": "Late Speaker",
            "available": True,
            "enabled": True,
            "hide_in_ui": False,
            "type": "player",
        }
        new_queue = {
            "queue_id": "late_spk",
            "display_name": "Late Speaker",
            "available": True,
            "flow_mode": True,
            "crossfade_available": True,
            "state": "idle",
        }
        fake.players.append(new_player)
        fake.queues.append(new_queue)
        fake.emit_event("player_added", object_id="late_spk", data=new_player)
        for _ in range(20):
            if coordinator.get_eligible_players():
                break
            await asyncio.sleep(0.01)

        assert [p["queue_id"] for p in coordinator.get_eligible_players()] == ["late_spk"]
        assert coordinator.build_state_snapshot()["selected_queue_id"] == "late_spk"

        fake.emit_event("player_removed", object_id="late_spk")
        await asyncio.sleep(0.02)
        assert "late_spk" not in coordinator._players
        assert "late_spk" not in coordinator._queues
        assert coordinator.get_eligible_players() == []
    finally:
        await coordinator.async_stop()


async def test_connect_starts_listening_before_refresh_and_ignores_unknown_event_type(
    hass: Any,
) -> None:
    """Real clients start listening before initial commands and survive unknown EventType."""

    class _ListeningFakeClient(FakeMaClient):
        def __init__(self) -> None:
            super().__init__(
                queues=[
                    {
                        "queue_id": "living",
                        "display_name": "Living",
                        "available": True,
                        "flow_mode": True,
                        "crossfade_available": True,
                        "state": "idle",
                    }
                ],
                players=[
                    {
                        "player_id": "living",
                        "name": "Living",
                        "available": True,
                        "type": "player",
                    }
                ],
            )
            self._listening = False
            self.listening_when_queried: list[bool] = []
            self.handled_non_event_error = False

        async def start_listening(self) -> None:
            self._listening = True
            try:
                await super().start_listening()
            finally:
                self._listening = False

        async def send_command(self, command: str, **kwargs: Any) -> Any:
            if command in ("players/all", "player_queues/all"):
                self.listening_when_queried.append(self._listening)
            return await super().send_command(command, **kwargs)

        def _handle_incoming_message(self, raw: dict[str, Any]) -> None:
            if isinstance(raw, dict) and raw.get("event") == "future_unknown_event":
                raise ValueError("'future_unknown_event' is not a valid EventType")
            raise ValueError("non-event parse error")

    fake = _ListeningFakeClient()
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    try:
        assert fake.listening_when_queried == [True, True]
        # Unknown EventType is swallowed without crashing the listener loop
        fake._handle_incoming_message({"event": "future_unknown_event", "data": {}})
        # Non-event ValueError still propagates
        try:
            fake._handle_incoming_message({"result": "bad"})
        except ValueError as err:
            assert "non-event parse error" in str(err)
        else:
            raise AssertionError("Expected non-event ValueError to propagate")
    finally:
        await coordinator.async_stop()


async def test_selected_player_kept_when_crossfade_available_flips_false_and_missing_defaults_true(
    hass: Any,
) -> None:
    """Missing crossfade_available defaults to True and selected player stays visible on flip."""
    fake = FakeMaClient(
        queues=[
            {
                "queue_id": "living",
                "display_name": "Living",
                "available": True,
                "flow_mode": False,
                # crossfade_available intentionally omitted -> defaults to True
                "state": "idle",
            }
        ],
        players=[
            {
                "player_id": "living",
                "name": "Living",
                "available": True,
                "type": "player",
            }
        ],
    )
    coordinator = MaDjCoordinator(
        hass,
        "http://ma.local:8095",
        "tok",
        default_player="living",
        client_factory=lambda *_: fake,
    )
    await coordinator.async_start()
    try:
        assert [p["queue_id"] for p in coordinator.get_eligible_players()] == ["living"]
        assert coordinator.get_eligible_players()[0]["crossfade_available"] is True

        # Flip crossfade_available to False while selected -> stays visible
        fake.emit_event(
            "queue_updated",
            object_id="living",
            data={
                "queue_id": "living",
                "display_name": "Living",
                "available": True,
                "flow_mode": False,
                "crossfade_available": False,
                "state": "idle",
            },
        )
        await asyncio.sleep(0.02)
        assert [p["queue_id"] for p in coordinator.get_eligible_players()] == ["living"]

        # Switching to another player allows dropping the old non-crossfade one
        fake.emit_event(
            "queue_updated",
            object_id="other",
            data={
                "queue_id": "other",
                "display_name": "Other",
                "available": True,
                "flow_mode": True,
                "crossfade_available": True,
                "state": "idle",
            },
        )
        await coordinator.async_select_queue("other")
        assert [p["queue_id"] for p in coordinator.get_eligible_players()] == ["other"]
    finally:
        await coordinator.async_stop()

