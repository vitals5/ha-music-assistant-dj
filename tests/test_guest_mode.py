"""Comprehensive backend tests for Phase 3b Guest Mode (auth, permissions, voting, inbox, cooldowns)."""

from __future__ import annotations

import asyncio
import json
import time
from datetime import UTC, datetime, timedelta
from unittest.mock import AsyncMock, MagicMock

from custom_components.ma_dj.const import DOMAIN, GUEST_COOKIE_NAME
from custom_components.ma_dj.coordinator import MaDjCoordinator
from custom_components.ma_dj.guest_api import (
    MaDjGuestEventsView,
    MaDjGuestRequestView,
    MaDjGuestSessionView,
    MaDjGuestSkipView,
    MaDjGuestStateView,
    MaDjGuestVoteView,
    async_register_guest_views,
)
from custom_components.ma_dj.guest_manager import GuestManager, compute_vote_sorted_order
from custom_components.ma_dj.websocket_api import (
    ws_guest_inbox_action,
    ws_queue_pin_item,
    ws_set_deck_b,
)
from tests.conftest import FakeMaClient


def _make_item(qid: str, uri: str, title: str | None = None) -> dict:
    return {
        "queue_item_id": qid,
        "uri": uri,
        "name": title or qid,
        "duration": 200,
        "media_item": {
            "uri": uri,
            "name": title or qid,
            "artists": [{"name": "Artist"}],
        },
    }


async def _make_coordinator(hass, *, elapsed_time: float = 60.0) -> tuple[MaDjCoordinator, FakeMaClient]:
    queue_items = [
        _make_item("a", "spotify://track/a", "Deck A Track"),
        _make_item("b", "spotify://track/b", "Deck B Track"),
        _make_item("c", "spotify://track/c", "Track C"),
        _make_item("d", "spotify://track/d", "Track D"),
        _make_item("e", "spotify://track/e", "Track E"),
    ]
    client = FakeMaClient(
        players=[{"player_id": "club", "type": "player", "volume_level": 75, "volume_muted": False}],
        queues=[
            {
                "queue_id": "club",
                "display_name": "Club",
                "available": True,
                "active": True,
                "state": "playing",
                "flow_mode": True,
                "crossfade_available": True,
                "crossfade_enabled": True,
                "current_index": 0,
                "last_locked_index": 0,
                "elapsed_time": elapsed_time,
                "elapsed_time_last_updated": time.time(),
                "current_item": queue_items[0],
                "next_item": queue_items[1],
            }
        ],
        queue_items={"club": queue_items},
        core_config={"values": {"dj_mode_enabled": True, "crossfade_on_skip": True}},
    )
    coord = MaDjCoordinator(
        hass,
        ma_url="http://ma.local:8095",
        ma_token="super-secret-ma-token",
        default_player="club",
        client_factory=lambda u, t: client,
    )
    hass.data.setdefault(DOMAIN, {})["entry_1"] = coord
    await coord.async_start()
    return coord, client


def _fake_req(
    *,
    headers: dict[str, str] | None = None,
    query: dict[str, str] | None = None,
    cookies: dict[str, str] | None = None,
    json_body: dict | None = None,
    remote: str = "198.51.100.5",
    scheme: str = "https",
    host: str = "ha.example.com",
) -> MagicMock:
    req = MagicMock()
    req.headers = headers or {}
    req.query = query or {}
    req.cookies = cookies or {}
    req.remote = remote
    req.scheme = scheme
    req.host = host
    req.json = AsyncMock(return_value=json_body if json_body is not None else {})
    return req


def test_compute_vote_sorted_order_protects_decks_pins_and_fifo():
    ids = ["a", "b", "c", "d", "e", "f"]
    votes = {"e": ["g1", "g2"], "f": ["g1"], "d": ["g1", "g2"]}
    # Pin "c" at index 2; Deck A (0) and Deck B (1) always protected
    desired, moves = compute_vote_sorted_order(
        ids,
        current_index=0,
        last_locked_index=0,
        votes=votes,
        pinned_items={"c"},
    )
    # "a", "b" untouched; "c" pinned at index 2; "d" & "e" tied at 2 votes (FIFO: d before e), "f" at 1
    assert desired == ["a", "b", "c", "d", "e", "f"]
    assert moves == []

    # Now give "f" 3 votes -> must jump ahead of "d" and "e", but stay behind pinned "c" and Deck B "b"
    votes["f"] = ["g1", "g2", "g3"]
    desired2, moves2 = compute_vote_sorted_order(
        ids,
        current_index=0,
        last_locked_index=0,
        votes=votes,
        pinned_items={"c"},
    )
    assert desired2 == ["a", "b", "c", "f", "d", "e"]
    assert all(shift != 0 for _, shift in moves2)
    # Simulate applying moves2 left-to-right
    sim = list(ids)
    for item_id, shift in moves2:
        idx = sim.index(item_id)
        sim.pop(idx)
        sim.insert(idx + shift, item_id)
    assert sim == desired2


async def test_guest_auth_isolation_and_bruteforce(hass):
    coord, _ = await _make_coordinator(hass)
    gm = coord.guest_manager
    session_view = MaDjGuestSessionView(hass)
    state_view = MaDjGuestStateView(hass)

    # Disabled by default -> 403
    resp = await session_view.post(_fake_req(json_body={"token": gm.party_token}))
    assert resp.status == 403

    await gm.async_update_config({"enabled": True, "party_name": "Rooftop Party"})

    # Invalid token -> 401
    bad = await session_view.post(_fake_req(json_body={"token": "wrong"}, remote="203.0.113.10"))
    assert bad.status == 401

    # Valid token -> issues signed cookie and guest_token; state contains NO secrets/volume/preview
    ok = await session_view.post(
        _fake_req(
            headers={"Origin": "https://ma-dj.vs-net.uk"},
            json_body={"token": gm.party_token},
            remote="203.0.113.11",
        )
    )
    assert ok.status == 200
    assert ok.headers["Access-Control-Allow-Origin"] == "https://ma-dj.vs-net.uk"
    assert GUEST_COOKIE_NAME in ok.cookies
    data = json.loads(ok.body.decode())
    guest_token = data["guest_token"]
    assert "super-secret-ma-token" not in ok.body.decode()
    assert "ma.local" not in ok.body.decode()
    assert "volume_level" not in data["state"]
    assert "preview" not in ok.body.decode()

    # Header auth works without cookies (iOS Safari fallback)
    st = await state_view.get(
        _fake_req(
            headers={"X-Party-Token": gm.party_token, "X-Guest-Token": guest_token},
        )
    )
    assert st.status == 200

    # Cookie-only auth works
    st_cookie = await state_view.get(_fake_req(cookies={GUEST_COOKIE_NAME: guest_token}))
    assert st_cookie.status == 200

    # Expired session -> 403
    gm._expires_at = (datetime.now(UTC) - timedelta(minutes=5)).isoformat().replace("+00:00", "Z")
    expired = await state_view.get(_fake_req(cookies={GUEST_COOKIE_NAME: guest_token}))
    assert expired.status == 403

    # Re-enable and verify IP brute-force -> 429 after 10 failures
    await gm.async_update_config({"enabled": True})
    for _ in range(10):
        r = await session_view.post(_fake_req(json_body={"token": "bad"}, remote="192.0.2.99"))
        assert r.status == 401
    blocked = await session_view.post(_fake_req(json_body={"token": "bad"}, remote="192.0.2.99"))
    assert blocked.status == 429
    assert "Retry-After" in blocked.headers
    await coord.async_stop()


async def test_guest_permissions_deck_b_lock_and_skip_cooldowns(hass):
    coord, client = await _make_coordinator(hass, elapsed_time=10.0)
    gm = coord.guest_manager
    await gm.async_update_config({"enabled": True})
    guest_tok = gm.sign_guest_session("g1")

    req_view = MaDjGuestRequestView(hass)
    skip_view = MaDjGuestSkipView(hass)
    headers = {"X-Guest-Token": guest_tok}

    # Opt-in flags default False -> 403
    for action in ("play_next", "load_deck_b"):
        r = await req_view.post(
            _fake_req(headers=headers, json_body={"uri": "spotify://track/x", "action": action})
        )
        assert r.status == 403
    r_skip = await skip_view.post(_fake_req(headers=headers))
    assert r_skip.status == 403

    # Enable load_deck_b, lock Deck B -> 409
    await gm.async_update_config({"guest_allow_load_deck_b": True, "deck_b_locked": True})
    locked = await req_view.post(
        _fake_req(
            headers=headers,
            json_body={"uri": "spotify://track/newb", "action": "load_deck_b", "title": "New B"},
        )
    )
    assert locked.status == 409

    # Unlock Deck B -> succeeds and creates host notice
    await gm.async_update_config({"deck_b_locked": False})
    loaded = await req_view.post(
        _fake_req(
            headers=headers,
            json_body={"uri": "spotify://track/newb", "action": "load_deck_b", "title": "New B"},
        )
    )
    assert loaded.status == 200
    assert gm.build_admin_snapshot()["guest_deck_b_notice"]["title"] == "New B"
    assert any(cmd == "player_queues/play_media" and kw.get("option") == "next" for cmd, kw in client.commands)

    # Request cooldown blocks second new track -> 429
    cd_hit = await req_view.post(
        _fake_req(
            headers=headers,
            json_body={"uri": "spotify://track/second", "action": "add", "title": "Second"},
        )
    )
    assert cd_hit.status == 429
    assert json.loads(cd_hit.body.decode())["retry_after"] > 0

    # Enable skip, but Deck A elapsed is only 10s (<30s min) -> 429 track_too_early
    await gm.async_update_config({"guest_allow_skip": True})
    too_early = await skip_view.post(_fake_req(headers=headers))
    assert too_early.status == 429
    assert json.loads(too_early.body.decode())["reason"] == "track_too_early"

    # Advance Deck A elapsed to 45s -> skip succeeds via flow_transition (never play_index)
    client.queues[0]["elapsed_time"] = 45.0
    client.queues[0]["elapsed_time_last_updated"] = time.time()
    skip_ok = await skip_view.post(_fake_req(headers=headers))
    assert skip_ok.status == 200
    assert any(cmd == "player_queues/flow_transition" for cmd, _ in client.commands)
    assert not any(cmd == "player_queues/play_index" for cmd, _ in client.commands)

    # Different guest hits global skip cooldown (60s) -> 429
    guest2_tok = gm.sign_guest_session("g2")
    glob_hit = await skip_view.post(_fake_req(headers={"X-Guest-Token": guest2_tok}))
    assert glob_hit.status == 429
    assert json.loads(glob_hit.body.decode())["reason"] == "global_skip_cooldown"

    # After clearing global cooldown, g1 still hits personal 15min skip cooldown -> 429
    gm._global_last_skip_at = time.monotonic() - 120.0
    guest_hit = await skip_view.post(_fake_req(headers=headers))
    assert guest_hit.status == 429
    assert json.loads(guest_hit.body.decode())["reason"] == "guest_skip_cooldown"
    await coord.async_stop()


async def test_voting_duplicates_inbox_cleanup_rotation_and_persistence(hass):
    coord, client = await _make_coordinator(hass)
    gm = coord.guest_manager
    await gm.async_update_config({"enabled": True, "guest_require_approval": False})
    g1_tok = gm.sign_guest_session("g1")
    g2_tok = gm.sign_guest_session("g2")

    vote_view = MaDjGuestVoteView(hass)
    req_view = MaDjGuestRequestView(hass)

    # Duplicate request auto-upvotes existing track "e" without consuming request cooldown
    dup = await req_view.post(
        _fake_req(
            headers={"X-Guest-Token": g1_tok},
            json_body={"uri": "spotify://track/e", "action": "add", "title": "Track E"},
        )
    )
    assert dup.status == 200
    assert json.loads(dup.body.decode())["status"] == "upvoted_existing"
    assert gm._guest_request_times == {}

    # Second vote from g2 on "e" puts "e" ahead of "c" and "d", while Deck A/B stay untouched
    await vote_view.post(
        _fake_req(headers={"X-Guest-Token": g2_tok}, json_body={"queue_item_id": "e"})
    )
    order = [it["queue_item_id"] for it in client.queue_items["club"]]
    assert order[:3] == ["a", "b", "e"]

    # Double vote toggles off cleanly
    toggled = await vote_view.post(
        _fake_req(headers={"X-Guest-Token": g1_tok}, json_body={"queue_item_id": "e"})
    )
    toggled_data = json.loads(toggled.body.decode())
    assert toggled_data["user_voted"] is False
    assert toggled_data["vote_count"] == 1

    # Pin item via host WS command
    conn = MagicMock()
    await ws_queue_pin_item(
        hass, conn, {"id": 1, "type": "ma_dj/queue_pin_item", "queue_item_id": "c", "pinned": True}
    )
    assert gm.is_pinned("c")

    # Inbox mode queues request instead of calling MA until host approves
    await gm.async_update_config({"guest_require_approval": True})
    gm._guest_request_times.clear()
    pending = await req_view.post(
        _fake_req(
            headers={"X-Guest-Token": g1_tok},
            json_body={"uri": "spotify://track/inbox1", "action": "add", "title": "Inbox Song"},
        )
    )
    pending_data = json.loads(pending.body.decode())
    assert pending_data["status"] == "pending_approval"
    assert not any(
        cmd == "player_queues/play_media" and kw.get("media") == "spotify://track/inbox1"
        for cmd, kw in client.commands
    )

    # Approve via host WS handler
    await ws_guest_inbox_action(
        hass,
        conn,
        {
            "id": 2,
            "type": "ma_dj/guest_inbox_action",
            "inbox_id": pending_data["inbox_id"],
            "decision": "approve",
            "action": "add",
        },
    )
    assert any(
        cmd == "player_queues/play_media" and kw.get("media") == "spotify://track/inbox1"
        for cmd, kw in client.commands
    )
    assert gm.build_admin_snapshot()["inbox"] == []

    # Queue cleanup removes stale IDs from votes & pins
    gm.cleanup_removed_items({"b", "c"}, "a")
    assert gm.get_vote_count("e") == 0
    assert gm.is_pinned("c")

    # Persistence: fresh GuestManager reloads persisted state from HA Store
    await gm.async_update_config({"party_name": "Persisted Bash"})
    reloaded = GuestManager(hass)
    await reloaded.async_load()
    assert reloaded.party_token == gm.party_token
    assert reloaded.is_session_active() is True
    assert reloaded.is_pinned("c")
    assert reloaded.build_admin_snapshot()["party_name"] == "Persisted Bash"

    # Token rotation invalidates old cookies and clears votes/pins/inbox
    old_token = gm.party_token
    await gm.async_rotate_token()
    assert gm.party_token != old_token
    assert gm.verify_guest_session(g1_tok) is None
    assert gm.build_admin_snapshot()["pinned_items"] == []
    assert gm.build_admin_snapshot()["vote_counts"] == {}
    assert gm.build_admin_snapshot()["inbox"] == []
    await coord.async_stop()


def test_register_guest_views_idempotent(hass):
    registered: list[str] = []
    hass.http.register_view = MagicMock(side_effect=lambda v: registered.append(v.url))
    async_register_guest_views(hass)
    assert len(registered) == 8
    async_register_guest_views(hass)
    assert len(registered) == 8


async def test_queue_updated_refreshes_deck_b_and_set_deck_b_syncs_to_guest(hass):
    coord, client = await _make_coordinator(hass)
    gm = coord.guest_manager
    await gm.async_update_config({"enabled": True})
    guest_tok = gm.sign_guest_session("g1")

    # Swap queue order in MA and emit queue_updated with SAME current_index=0 but new next_item
    client.queue_items["club"] = [
        _make_item("a", "spotify://track/a", "Deck A Track"),
        _make_item("z", "spotify://track/z", "New Up Next"),
        _make_item("c", "spotify://track/c", "Track C"),
        _make_item("d", "spotify://track/d", "Track D"),
    ]
    updated_queue = dict(client.queues[0])
    updated_queue["items"] = 4
    updated_queue["next_item"] = client.queue_items["club"][1]
    client.emit_event("queue_updated", "club", updated_queue)
    await asyncio.sleep(0.05)

    host_snap = coord.build_state_snapshot()
    assert host_snap["deck_b_default"]["queue_item_id"] == "z"
    guest_snap = gm.build_guest_state_snapshot(coord, "g1", guest_token=guest_tok)
    assert guest_snap["deck_b"]["queue_item_id"] == "z"

    # DJ selects Track "d" onto Deck B via ma_dj/set_deck_b -> syncs immediately to Guest
    conn = MagicMock()
    ws_set_deck_b(
        hass, conn, {"id": 10, "type": "ma_dj/set_deck_b", "queue_item_id": "d"}
    )
    assert coord.selected_deck_b_id == "d"
    guest_snap2 = gm.build_guest_state_snapshot(coord, "g1", guest_token=guest_tok)
    assert guest_snap2["deck_b"]["queue_item_id"] == "d"
    d_row = next(it for it in guest_snap2["queue_items"] if it["queue_item_id"] == "d")
    assert d_row["is_deck_b"] is True
    assert d_row["can_vote"] is False

    # Voting on "c" must never reorder selected Deck B ("d")
    await gm.async_toggle_vote(coord, "c", "g1")
    await gm.async_toggle_vote(coord, "c", "g2")
    assert [it["queue_item_id"] for it in client.queue_items["club"]][3] == "d"

    # Once "d" becomes Deck A, selected_deck_b_id clears automatically
    advanced_queue = dict(updated_queue)
    advanced_queue["current_index"] = 3
    advanced_queue["current_item"] = client.queue_items["club"][3]
    client.emit_event("queue_updated", "club", advanced_queue)
    await asyncio.sleep(0.05)
    assert coord.selected_deck_b_id is None
    await coord.async_stop()


async def test_guest_events_sse_pushes_updates_without_lost_event_and_ends(hass, monkeypatch):
    from aiohttp import web

    coord, _ = await _make_coordinator(hass)
    gm = coord.guest_manager
    await gm.async_update_config({"enabled": True})
    guest_tok = gm.sign_guest_session("g1")

    chunks: list[bytes] = []
    second_chunk_seen = asyncio.Event()

    class _FakeStreamResponse:
        def __init__(self, status=200, headers=None):
            self.status = status
            self.headers = headers or {}

        async def prepare(self, request):
            return None

        async def write(self, data: bytes):
            chunks.append(data)
            if len(chunks) == 1:
                # Trigger an update right inside initial write to verify no lost-event race
                gm._party_name = "Live Updated Party"
                gm._notify_change()
            elif len(chunks) == 2:
                second_chunk_seen.set()
                # Disable guest mode to cleanly terminate SSE on next push
                gm._enabled = False
                gm._notify_change()

    monkeypatch.setattr(web, "StreamResponse", _FakeStreamResponse)
    events_view = MaDjGuestEventsView(hass)
    await events_view.get(_fake_req(cookies={GUEST_COOKIE_NAME: guest_tok}))

    assert second_chunk_seen.is_set()
    decoded = b"".join(chunks).decode("utf-8")
    assert "event: state" in decoded
    assert "Live Updated Party" in decoded
    assert "event: session_ended" in decoded
    await coord.async_stop()
