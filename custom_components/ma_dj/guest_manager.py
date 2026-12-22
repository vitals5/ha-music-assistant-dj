"""Party session manager, voting/auto-sort engine, inbox, and rate-limiter for Guest Mode."""

from __future__ import annotations

import asyncio
import base64
import contextlib
import hashlib
import hmac
import logging
import math
import secrets
import time
import uuid
from collections.abc import Callable
from datetime import UTC, datetime, timedelta
from typing import TYPE_CHECKING, Any
from urllib.parse import quote

from homeassistant.helpers.storage import Store

from .const import (
    DEFAULT_GUEST_COOLDOWNS,
    DEFAULT_GUEST_PERMISSIONS,
    GUEST_ACTIVE_WINDOW_SECONDS,
    GUEST_BRUTEFORCE_MAX_ATTEMPTS,
    GUEST_BRUTEFORCE_WINDOW_SECONDS,
    GUEST_DEFAULT_PARTY_NAME,
    GUEST_IMAGE_URL,
    GUEST_MAX_INBOX_ITEMS,
    GUEST_REQUEST_ACTIONS,
    GUEST_SEARCH_LIMIT,
    GUEST_SEARCH_MAX_PER_MIN,
    GUEST_STORAGE_KEY,
    GUEST_STORAGE_VERSION,
)

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant

    from .coordinator import MaDjCoordinator

_LOGGER = logging.getLogger(__name__)


class GuestError(Exception):
    """Structured HTTP-friendly error raised by GuestManager."""

    def __init__(
        self,
        status: int,
        code: str,
        message: str,
        extra: dict[str, Any] | None = None,
    ) -> None:
        super().__init__(message)
        self.status = status
        self.code = code
        self.message = message
        self.extra: dict[str, Any] = dict(extra or {})


def _parse_iso_utc(raw: str | None) -> datetime | None:
    if not raw or not isinstance(raw, str):
        return None
    text = raw.strip()
    if text.endswith("Z"):
        text = text[:-1] + "+00:00"
    try:
        dt = datetime.fromisoformat(text)
    except ValueError:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=UTC)
    return dt.astimezone(UTC)


def _format_iso_utc(dt: datetime | None) -> str | None:
    if dt is None:
        return None
    return dt.astimezone(UTC).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def compute_vote_sorted_order(
    item_ids: list[str],
    current_index: int | None,
    last_locked_index: int | None,
    votes: dict[str, list[str]],
    pinned_items: set[str],
) -> tuple[list[str], list[tuple[str, int]]]:
    """Compute desired queue order and minimal `move_item` shifts after votes.

    Strictly protects:
    - Deck A (`current_index`) and Deck B (`current_index + 1`)
    - Everything up to and including `last_locked_index`
    - All host-pinned items (`pinned_items`)

    Sorts remaining unpinned items strictly descending by vote count, keeping
    original FIFO order on ties. Never emits `pos_shift == 0`.
    """
    n = len(item_ids)
    if n == 0:
        return [], []

    if isinstance(current_index, int) and current_index >= 0:
        protected_end = max(
            current_index + 1,
            last_locked_index if isinstance(last_locked_index, int) else -1,
        )
    elif isinstance(last_locked_index, int) and last_locked_index >= 0:
        protected_end = last_locked_index
    else:
        protected_end = 0

    sort_start = protected_end + 1
    if sort_start >= n:
        return list(item_ids), []

    desired = list(item_ids)
    free_slots: list[int] = [
        idx for idx in range(sort_start, n) if item_ids[idx] not in pinned_items
    ]
    if len(free_slots) <= 1:
        return desired, []

    ranked = sorted(
        [(idx, item_ids[idx]) for idx in free_slots],
        key=lambda entry: (-len(votes.get(entry[1], ())), entry[0]),
    )
    for slot_idx, (_, iid) in zip(free_slots, ranked, strict=True):
        desired[slot_idx] = iid

    if desired == item_ids:
        return desired, []

    working = list(item_ids)
    moves: list[tuple[str, int]] = []
    for target_idx in range(sort_start, n):
        iid = desired[target_idx]
        cur_idx = working.index(iid)
        if cur_idx != target_idx:
            shift = target_idx - cur_idx
            moves.append((iid, shift))
            working.pop(cur_idx)
            working.insert(target_idx, iid)
    return desired, moves


def _rewrite_image_for_guest(
    raw_url: str | None,
    guest_token: str | None,
    party_token: str | None,
) -> str | None:
    """Convert a Host `/api/ma_dj/image` proxy URL into an isolated guest image URL."""
    if not raw_url or not isinstance(raw_url, str):
        return None
    if raw_url.startswith("/api/ma_dj/image?"):
        qs = raw_url.split("?", 1)[1]
        extra = ""
        if guest_token:
            extra += f"&guest_token={quote(guest_token, safe='')}"
        if party_token:
            extra += f"&token={quote(party_token, safe='')}"
        return f"{GUEST_IMAGE_URL}?{qs}{extra}"
    if raw_url.startswith("/api/ma_dj/"):
        return None
    return raw_url


def _resolve_ha_external_url(hass: HomeAssistant) -> str:
    """Best-effort lookup of Home Assistant's configured external HTTPS URL."""
    try:
        from homeassistant.helpers.network import get_url

        candidate = get_url(hass, allow_internal=False, prefer_external=True)
        if isinstance(candidate, str) and candidate.startswith("https://"):
            return candidate.rstrip("/")
    except Exception:
        pass
    return ""


class GuestManager:
    """Manages party session token, permissions, votes, pins, inbox, and cooldowns."""

    def __init__(
        self,
        hass: HomeAssistant,
        on_change: Callable[[], None] | None = None,
        store: Store[dict[str, Any]] | None = None,
    ) -> None:
        """Initialize the guest manager."""
        self.hass = hass
        self._on_change = on_change
        self._store: Store[dict[str, Any]] = store or Store(
            hass, GUEST_STORAGE_VERSION, GUEST_STORAGE_KEY
        )

        # Persisted session state
        self._enabled: bool = False
        self._party_name: str = GUEST_DEFAULT_PARTY_NAME
        self._party_token: str = secrets.token_urlsafe(16)
        self._signing_secret: str = secrets.token_hex(32)
        self._expires_at: str | None = None
        self._auto_expire_hours: int = 0
        self._public_ha_url: str = ""
        self._permissions: dict[str, bool] = dict(DEFAULT_GUEST_PERMISSIONS)
        self._cooldowns: dict[str, int] = dict(DEFAULT_GUEST_COOLDOWNS)
        self._deck_b_locked: bool = False
        self._guest_deck_b_item_id: str | None = None
        self._guest_deck_b_notice: dict[str, Any] | None = None
        self._votes: dict[str, list[str]] = {}
        self._pinned_items: list[str] = []
        self._inbox: list[dict[str, Any]] = []

        # Volatile runtime tracking (rate limits, active guests, SSE listeners)
        self._active_guests: dict[str, float] = {}
        self._failed_ip_attempts: dict[str, list[float]] = {}
        self._guest_search_times: dict[str, list[float]] = {}
        self._guest_request_times: dict[str, float] = {}
        self._guest_skip_times: dict[str, float] = {}
        self._global_last_skip_at: float = 0.0
        self._sort_lock = asyncio.Lock()
        self._change_listeners: list[Callable[[], None]] = []

    def register_change_listener(self, callback: Callable[[], None]) -> Callable[[], None]:
        """Register a listener invoked whenever guest session state changes."""
        self._change_listeners.append(callback)

        def _unsub() -> None:
            if callback in self._change_listeners:
                self._change_listeners.remove(callback)

        return _unsub

    def _notify_change(self) -> None:
        if self._on_change is not None:
            with contextlib.suppress(Exception):
                self._on_change()
        for listener in list(self._change_listeners):
            with contextlib.suppress(Exception):
                listener()

    def _serialize_storage(self) -> dict[str, Any]:
        return {
            "enabled": self._enabled,
            "party_name": self._party_name,
            "party_token": self._party_token,
            "signing_secret": self._signing_secret,
            "expires_at": self._expires_at,
            "auto_expire_hours": self._auto_expire_hours,
            "public_ha_url": self._public_ha_url,
            "permissions": dict(self._permissions),
            "cooldowns": dict(self._cooldowns),
            "deck_b_locked": self._deck_b_locked,
            "guest_deck_b_item_id": self._guest_deck_b_item_id,
            "votes": {k: list(v) for k, v in self._votes.items()},
            "pinned_items": list(self._pinned_items),
            "inbox": [dict(item) for item in self._inbox],
        }

    async def async_load(self) -> None:
        """Load persisted guest session state from HA Store."""
        data = await self._store.async_load()
        if not isinstance(data, dict):
            return
        self._enabled = bool(data.get("enabled", False))
        party_name = str(data.get("party_name") or GUEST_DEFAULT_PARTY_NAME).strip()
        self._party_name = party_name[:60] if party_name else GUEST_DEFAULT_PARTY_NAME
        token = data.get("party_token")
        if isinstance(token, str) and len(token) >= 12:
            self._party_token = token
        secret = data.get("signing_secret")
        if isinstance(secret, str) and len(secret) >= 32:
            self._signing_secret = secret
        expires_raw = data.get("expires_at")
        self._expires_at = expires_raw if isinstance(expires_raw, str) and expires_raw else None
        auto_hours = data.get("auto_expire_hours")
        if isinstance(auto_hours, int) and 0 <= auto_hours <= 72:
            self._auto_expire_hours = auto_hours
        pub_url = data.get("public_ha_url")
        if isinstance(pub_url, str):
            self._public_ha_url = pub_url.strip().rstrip("/")
        perms = data.get("permissions")
        if isinstance(perms, dict):
            for key in DEFAULT_GUEST_PERMISSIONS:
                if key in perms:
                    self._permissions[key] = bool(perms[key])
        cooldowns = data.get("cooldowns")
        if isinstance(cooldowns, dict):
            for key, default_val in DEFAULT_GUEST_COOLDOWNS.items():
                raw = cooldowns.get(key, default_val)
                if isinstance(raw, (int, float)) and not isinstance(raw, bool):
                    self._cooldowns[key] = max(0, min(7200, int(raw)))
        self._deck_b_locked = bool(data.get("deck_b_locked", False))
        gdb = data.get("guest_deck_b_item_id")
        self._guest_deck_b_item_id = str(gdb) if gdb else None
        raw_votes = data.get("votes")
        if isinstance(raw_votes, dict):
            self._votes = {
                str(k): [str(gid) for gid in v if gid]
                for k, v in raw_votes.items()
                if isinstance(v, list) and v
            }
        raw_pins = data.get("pinned_items")
        if isinstance(raw_pins, list):
            self._pinned_items = [str(iid) for iid in raw_pins if iid]
        raw_inbox = data.get("inbox")
        if isinstance(raw_inbox, list):
            self._inbox = [dict(entry) for entry in raw_inbox if isinstance(entry, dict)]

        # Check expiration immediately on load
        self.is_session_active()

    async def _async_save_now(self) -> None:
        await self._store.async_save(self._serialize_storage())

    def _schedule_save(self) -> None:
        if hasattr(self._store, "async_delay_save"):
            self._store.async_delay_save(self._serialize_storage, 2.0)
        else:  # pragma: no cover
            asyncio.create_task(self._async_save_now())

    # --- Token & cookie crypto ---

    @property
    def party_token(self) -> str:
        return self._party_token

    @property
    def deck_b_locked(self) -> bool:
        return self._deck_b_locked

    @property
    def permissions(self) -> dict[str, bool]:
        return dict(self._permissions)

    def _clear_session_data(self) -> None:
        self._votes.clear()
        self._pinned_items.clear()
        self._inbox.clear()
        self._guest_deck_b_item_id = None
        self._guest_deck_b_notice = None
        self._active_guests.clear()
        self._guest_search_times.clear()
        self._guest_request_times.clear()
        self._guest_skip_times.clear()
        self._global_last_skip_at = 0.0

    def is_session_active(self) -> bool:
        """Return True when Guest Mode is enabled and has not expired."""
        if not self._enabled:
            return False
        exp = _parse_iso_utc(self._expires_at)
        if exp is not None and datetime.now(UTC) >= exp:
            self._enabled = False
            self._expires_at = None
            self._clear_session_data()
            self._schedule_save()
            self._notify_change()
            return False
        return True

    def verify_party_token(self, candidate: str | None) -> bool:
        """Constant-time check against the active party token."""
        if not candidate or not isinstance(candidate, str):
            return False
        return hmac.compare_digest(candidate.strip(), self._party_token)

    def _compute_hmac(self, guest_id: str) -> str:
        msg = f"{self._party_token}:{guest_id}".encode()
        digest = hmac.new(self._signing_secret.encode("utf-8"), msg, hashlib.sha256).digest()
        return base64.urlsafe_b64encode(digest).decode("ascii").rstrip("=")

    def sign_guest_session(self, guest_id: str) -> str:
        """Sign a guest UUID bound to the current party token."""
        return f"{guest_id}.{self._compute_hmac(guest_id)}"

    def verify_guest_session(self, signed_value: str | None) -> str | None:
        """Verify a signed guest session token; returns `guest_id` or None."""
        if not signed_value or not isinstance(signed_value, str) or "." not in signed_value:
            return None
        guest_id, provided_sig = signed_value.rsplit(".", 1)
        if not guest_id or not provided_sig:
            return None
        expected_sig = self._compute_hmac(guest_id)
        if hmac.compare_digest(provided_sig, expected_sig):
            return guest_id
        return None

    # --- Rate limiting & presence ---

    def _prune_active_guests(self, now: float | None = None) -> int:
        ts = now if now is not None else time.monotonic()
        cutoff = ts - GUEST_ACTIVE_WINDOW_SECONDS
        stale = [gid for gid, last in self._active_guests.items() if last < cutoff]
        for gid in stale:
            self._active_guests.pop(gid, None)
        return len(self._active_guests)

    def mark_guest_active(self, guest_id: str) -> None:
        now = time.monotonic()
        prev_count = self._prune_active_guests(now)
        is_new = guest_id not in self._active_guests
        self._active_guests[guest_id] = now
        if is_new and len(self._active_guests) != prev_count:
            self._notify_change()

    def check_ip_bruteforce(self, ip: str) -> None:
        """Raise GuestError(429) if IP exceeded failed session attempts in the last minute."""
        now = time.monotonic()
        cutoff = now - GUEST_BRUTEFORCE_WINDOW_SECONDS
        recent = [t for t in self._failed_ip_attempts.get(ip, []) if t >= cutoff]
        if recent:
            self._failed_ip_attempts[ip] = recent
        else:
            self._failed_ip_attempts.pop(ip, None)
        if len(recent) >= GUEST_BRUTEFORCE_MAX_ATTEMPTS:
            retry_after = max(1, math.ceil(GUEST_BRUTEFORCE_WINDOW_SECONDS - (now - recent[0])))
            raise GuestError(
                429,
                "too_many_attempts",
                "Too many invalid party token attempts. Please wait before trying again.",
                {"retry_after": retry_after},
            )

    def record_ip_failure(self, ip: str) -> None:
        now = time.monotonic()
        cutoff = now - GUEST_BRUTEFORCE_WINDOW_SECONDS
        recent = [t for t in self._failed_ip_attempts.get(ip, []) if t >= cutoff]
        recent.append(now)
        self._failed_ip_attempts[ip] = recent

    def clear_ip_failures(self, ip: str) -> None:
        self._failed_ip_attempts.pop(ip, None)

    def check_search_rate_limit(self, guest_id: str) -> None:
        now = time.monotonic()
        cutoff = now - 60.0
        recent = [t for t in self._guest_search_times.get(guest_id, []) if t >= cutoff]
        if len(recent) >= GUEST_SEARCH_MAX_PER_MIN:
            retry_after = max(1, math.ceil(60.0 - (now - recent[0])))
            raise GuestError(
                429,
                "search_rate_limited",
                "Search rate limit reached. Please wait a few seconds.",
                {"retry_after": retry_after},
            )
        recent.append(now)
        self._guest_search_times[guest_id] = recent

    def _compute_guest_cooldowns(
        self, guest_id: str, deck_a_elapsed: float | None
    ) -> dict[str, int]:
        now = time.monotonic()
        req_cd = self._cooldowns["request_cooldown_seconds"]
        last_req = self._guest_request_times.get(guest_id, 0.0)
        req_rem = max(0, math.ceil(req_cd - (now - last_req))) if last_req > 0 else 0

        min_elapsed = self._cooldowns["skip_track_min_elapsed_seconds"]
        track_rem = (
            max(0, math.ceil(min_elapsed - deck_a_elapsed))
            if deck_a_elapsed is not None and deck_a_elapsed < min_elapsed
            else 0
        )

        glob_cd = self._cooldowns["skip_global_cooldown_seconds"]
        glob_rem = (
            max(0, math.ceil(glob_cd - (now - self._global_last_skip_at)))
            if self._global_last_skip_at > 0
            else 0
        )

        guest_cd = self._cooldowns["skip_guest_cooldown_seconds"]
        last_skip = self._guest_skip_times.get(guest_id, 0.0)
        guest_rem = max(0, math.ceil(guest_cd - (now - last_skip))) if last_skip > 0 else 0

        return {
            "request_retry_after": req_rem,
            "skip_retry_after": max(track_rem, glob_rem, guest_rem),
            "skip_track_wait": track_rem,
            "skip_global_wait": glob_rem,
            "skip_guest_wait": guest_rem,
        }

    # --- Host configuration & lifecycle ---

    def build_admin_snapshot(self) -> dict[str, Any]:
        """Return full host-side Guest Mode configuration & status."""
        active = self.is_session_active()
        active_count = self._prune_active_guests() if active else 0
        resolved_ha = self._public_ha_url or _resolve_ha_external_url(self.hass)
        return {
            "enabled": active,
            "party_name": self._party_name,
            "party_token": self._party_token,
            "expires_at": self._expires_at,
            "auto_expire_hours": self._auto_expire_hours,
            "public_ha_url": self._public_ha_url,
            "resolved_public_ha_url": resolved_ha,
            "active_guest_count": active_count,
            "permissions": dict(self._permissions),
            "cooldowns": dict(self._cooldowns),
            "deck_b_locked": self._deck_b_locked,
            "guest_deck_b_item_id": self._guest_deck_b_item_id,
            "guest_deck_b_notice": dict(self._guest_deck_b_notice)
            if self._guest_deck_b_notice
            else None,
            "inbox": [dict(item) for item in self._inbox],
            "pinned_items": list(self._pinned_items),
            "vote_counts": {k: len(v) for k, v in self._votes.items() if v},
        }

    async def async_update_config(self, updates: dict[str, Any]) -> dict[str, Any]:
        """Apply host configuration updates and persist immediately."""
        if "party_name" in updates and isinstance(updates["party_name"], str):
            name = updates["party_name"].strip()
            self._party_name = name[:60] if name else GUEST_DEFAULT_PARTY_NAME

        if "public_ha_url" in updates and isinstance(updates["public_ha_url"], str):
            raw = updates["public_ha_url"].strip().rstrip("/")
            if raw and not raw.startswith(("https://", "http://localhost", "http://127.0.0.1")):
                raise ValueError("public_ha_url must start with https://")
            self._public_ha_url = raw

        if "auto_expire_hours" in updates:
            hours = int(updates["auto_expire_hours"])
            if not (0 <= hours <= 72):
                raise ValueError("auto_expire_hours must be between 0 and 72")
            self._auto_expire_hours = hours
            if self._enabled:
                self._expires_at = (
                    _format_iso_utc(datetime.now(UTC) + timedelta(hours=hours))
                    if hours > 0
                    else None
                )

        if "deck_b_locked" in updates:
            self._deck_b_locked = bool(updates["deck_b_locked"])

        if "dismiss_deck_b_notice" in updates and updates["dismiss_deck_b_notice"]:
            self._guest_deck_b_notice = None

        perms_update = updates.get("permissions")
        if isinstance(perms_update, dict):
            for key in DEFAULT_GUEST_PERMISSIONS:
                if key in perms_update:
                    self._permissions[key] = bool(perms_update[key])

        for key in DEFAULT_GUEST_PERMISSIONS:
            if key in updates:
                self._permissions[key] = bool(updates[key])

        cd_update = updates.get("cooldowns")
        if isinstance(cd_update, dict):
            for key in DEFAULT_GUEST_COOLDOWNS:
                if key in cd_update:
                    val = int(cd_update[key])
                    if not (0 <= val <= 7200):
                        raise ValueError(f"{key} must be between 0 and 7200 seconds")
                    self._cooldowns[key] = val

        if "enabled" in updates:
            new_enabled = bool(updates["enabled"])
            if new_enabled and not self._enabled:
                self._enabled = True
                if not self._party_token:
                    self._party_token = secrets.token_urlsafe(16)
                self._expires_at = (
                    _format_iso_utc(datetime.now(UTC) + timedelta(hours=self._auto_expire_hours))
                    if self._auto_expire_hours > 0
                    else None
                )
            elif not new_enabled and self._enabled:
                self._enabled = False
                self._expires_at = None
                self._clear_session_data()

        await self._async_save_now()
        self._notify_change()
        return self.build_admin_snapshot()

    async def async_rotate_token(self) -> dict[str, Any]:
        """Generate a new party token, disconnect all guests, and clear votes/pins/inbox."""
        self._party_token = secrets.token_urlsafe(16)
        self._signing_secret = secrets.token_hex(32)
        self._clear_session_data()
        if self._enabled and self._auto_expire_hours > 0:
            self._expires_at = _format_iso_utc(
                datetime.now(UTC) + timedelta(hours=self._auto_expire_hours)
            )
        await self._async_save_now()
        self._notify_change()
        return self.build_admin_snapshot()

    async def async_set_pin(self, queue_item_id: str, pinned: bool) -> dict[str, Any]:
        """Pin or unpin a queue item so vote auto-sorting leaves its position untouched."""
        qid = str(queue_item_id).strip()
        if not qid:
            raise ValueError("queue_item_id is required")
        if pinned:
            if qid not in self._pinned_items:
                self._pinned_items.append(qid)
        else:
            self._pinned_items = [x for x in self._pinned_items if x != qid]
        self._schedule_save()
        self._notify_change()
        return self.build_admin_snapshot()

    def get_vote_count(self, queue_item_id: str) -> int:
        return len(self._votes.get(queue_item_id, ()))

    def is_pinned(self, queue_item_id: str) -> bool:
        return queue_item_id in self._pinned_items

    # --- Queue cleanup & sorting ---

    def cleanup_removed_items(
        self,
        upcoming_ids: set[str],
        current_item_id: str | None,
    ) -> bool:
        """Remove played or deleted queue_item_ids from votes, pins, and Deck B marker."""
        changed = False
        stale_votes = [qid for qid in self._votes if qid not in upcoming_ids]
        for qid in stale_votes:
            self._votes.pop(qid, None)
            changed = True

        new_pins = [qid for qid in self._pinned_items if qid in upcoming_ids]
        if len(new_pins) != len(self._pinned_items):
            self._pinned_items = new_pins
            changed = True

        if self._guest_deck_b_item_id and (
            self._guest_deck_b_item_id not in upcoming_ids
            or self._guest_deck_b_item_id == current_item_id
        ):
            self._guest_deck_b_item_id = None
            changed = True

        if changed:
            self._schedule_save()
        return changed

    async def async_apply_vote_sorting(self, coordinator: MaDjCoordinator) -> list[tuple[str, int]]:
        """Sort unpinned queue items strictly after Deck B by descending vote count."""
        async with self._sort_lock:
            queue_id, raw_ids, current_index, last_locked_index = (
                coordinator.get_queue_sort_context()
            )
            if not queue_id or not raw_ids:
                return []
            protected_pins = set(self._pinned_items)
            selected_b = getattr(coordinator, "selected_deck_b_id", None)
            if selected_b:
                protected_pins.add(str(selected_b))
            _, moves = compute_vote_sorted_order(
                raw_ids,
                current_index,
                last_locked_index,
                self._votes,
                protected_pins,
            )
            if moves:
                await coordinator.async_move_items_sequence(queue_id, moves)
            return moves

    # --- Guest actions ---

    async def async_toggle_vote(
        self,
        coordinator: MaDjCoordinator,
        queue_item_id: str,
        guest_id: str,
    ) -> dict[str, Any]:
        """Toggle an upvote for `guest_id` on `queue_item_id` and re-sort after Deck B."""
        qid = str(queue_item_id).strip()
        if not qid:
            raise GuestError(400, "invalid_item", "queue_item_id is required")

        snapshot = coordinator.build_state_snapshot()
        deck_a = snapshot.get("deck_a")
        if deck_a and deck_a.get("queue_item_id") == qid:
            raise GuestError(400, "cannot_vote_deck_a", "Cannot vote for the currently playing track")

        upcoming = snapshot.get("queue_items") or []
        match = next((it for it in upcoming if it.get("queue_item_id") == qid), None)
        if match is None:
            raise GuestError(404, "item_not_found", "Track is not in the upcoming queue")

        voters = list(self._votes.get(qid, []))
        if guest_id in voters:
            voters.remove(guest_id)
            user_voted = False
        else:
            voters.append(guest_id)
            user_voted = True

        if voters:
            self._votes[qid] = voters
        else:
            self._votes.pop(qid, None)

        self._schedule_save()

        # Only trigger sorting when the voted item sits strictly past Deck B
        deck_b = snapshot.get("deck_b_default")
        is_deck_b = bool(deck_b and deck_b.get("queue_item_id") == qid)
        if not is_deck_b:
            await self.async_apply_vote_sorting(coordinator)

        self._notify_change()
        return {
            "ok": True,
            "queue_item_id": qid,
            "vote_count": len(voters),
            "user_voted": user_voted,
        }

    def _add_upvote_if_missing(self, queue_item_id: str, guest_id: str) -> tuple[int, bool]:
        voters = list(self._votes.get(queue_item_id, []))
        added = False
        if guest_id not in voters:
            voters.append(guest_id)
            self._votes[queue_item_id] = voters
            added = True
        return len(voters), added

    async def async_handle_guest_request(
        self,
        coordinator: MaDjCoordinator,
        guest_id: str,
        uri: str,
        action: str,
        track_meta: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        """Validate permissions, duplicates, cooldowns, and inbox mode for a guest request."""
        clean_uri = str(uri or "").strip()
        if not clean_uri:
            raise GuestError(400, "invalid_uri", "Track URI is required")
        if action not in GUEST_REQUEST_ACTIONS:
            raise GuestError(400, "invalid_action", f"Unsupported request action: {action}")

        # 1. Permission check
        perm_key = {
            "add": "guest_allow_queue_add",
            "play_next": "guest_allow_play_next",
            "load_deck_b": "guest_allow_load_deck_b",
        }[action]
        if not self._permissions.get(perm_key, False):
            raise GuestError(403, "forbidden", f"Action '{action}' is not enabled by the host")

        # 2. Deck B lock check
        if action == "load_deck_b" and self._deck_b_locked:
            raise GuestError(
                409,
                "deck_b_locked",
                "Host has locked Deck B while cueing. Please try again shortly.",
            )

        # 3. Duplicate check (auto-upvote existing upcoming track without consuming cooldown!)
        snapshot = coordinator.build_state_snapshot()
        upcoming = snapshot.get("queue_items") or []
        existing = next((it for it in upcoming if it.get("uri") == clean_uri), None)
        if existing is not None:
            existing_id = str(existing["queue_item_id"])
            count, _ = self._add_upvote_if_missing(existing_id, guest_id)
            self._schedule_save()
            deck_b = snapshot.get("deck_b_default")
            if not (deck_b and deck_b.get("queue_item_id") == existing_id):
                await self.async_apply_vote_sorting(coordinator)
            self._notify_change()
            return {
                "ok": True,
                "status": "upvoted_existing",
                "queue_item_id": existing_id,
                "vote_count": count,
            }

        # Duplicate in inbox (also does not consume cooldown)
        inbox_match = next((it for it in self._inbox if it.get("uri") == clean_uri), None)
        if inbox_match is not None:
            return {
                "ok": True,
                "status": "already_in_inbox",
                "inbox_id": inbox_match.get("inbox_id"),
            }

        # 4. Per-guest request cooldown
        cd = self._cooldowns["request_cooldown_seconds"]
        now = time.monotonic()
        last_req = self._guest_request_times.get(guest_id, 0.0)
        if cd > 0 and last_req > 0 and (now - last_req) < cd:
            retry_after = max(1, math.ceil(cd - (now - last_req)))
            raise GuestError(
                429,
                "request_cooldown",
                f"Please wait {retry_after}s before requesting another track.",
                {"retry_after": retry_after},
            )

        queue_id = snapshot.get("selected_queue_id")
        if not queue_id:
            raise GuestError(503, "no_active_player", "No active DJ player is selected right now")

        meta = track_meta or {}
        title = str(meta.get("title") or clean_uri).strip()
        artist = str(meta.get("artist") or "").strip()
        image_url = meta.get("image_url") if isinstance(meta.get("image_url"), str) else None
        duration = meta.get("duration") if isinstance(meta.get("duration"), (int, float)) else None

        # 5. Inbox approval mode
        if self._permissions.get("guest_require_approval", False):
            inbox_item = {
                "inbox_id": uuid.uuid4().hex[:12],
                "uri": clean_uri,
                "title": title,
                "artist": artist,
                "image_url": image_url,
                "duration": duration,
                "requested_action": action,
                "guest_id": guest_id,
                "requested_at": _format_iso_utc(datetime.now(UTC)),
            }
            self._inbox.append(inbox_item)
            if len(self._inbox) > GUEST_MAX_INBOX_ITEMS:
                self._inbox = self._inbox[-GUEST_MAX_INBOX_ITEMS:]
            self._guest_request_times[guest_id] = now
            await self._async_save_now()
            self._notify_change()
            return {
                "ok": True,
                "status": "pending_approval",
                "inbox_id": inbox_item["inbox_id"],
            }

        # 6. Execute directly against Music Assistant queue
        result = await self._execute_queue_request(
            coordinator, queue_id, clean_uri, action, title, artist, guest_id
        )
        self._guest_request_times[guest_id] = now
        await self._async_save_now()
        self._notify_change()
        return result

    async def _execute_queue_request(
        self,
        coordinator: MaDjCoordinator,
        queue_id: str,
        uri: str,
        action: str,
        title: str,
        artist: str,
        guest_id: str,
    ) -> dict[str, Any]:
        if action == "add":
            await coordinator.async_queue_action("add", queue_id=queue_id, uri=uri)
            return {"ok": True, "status": "added"}

        res = await coordinator.async_queue_action("play_next", queue_id=queue_id, uri=uri)
        inserted_id = res.get("queue_item_id")
        if action == "load_deck_b":
            self._guest_deck_b_item_id = str(inserted_id) if inserted_id else None
            if hasattr(coordinator, "set_selected_deck_b"):
                coordinator.set_selected_deck_b(self._guest_deck_b_item_id, emit=False)
            self._guest_deck_b_notice = {
                "id": uuid.uuid4().hex[:10],
                "queue_item_id": self._guest_deck_b_item_id,
                "title": title,
                "artist": artist,
                "guest_id": guest_id,
                "created_at": time.time(),
            }
            return {
                "ok": True,
                "status": "loaded_deck_b",
                "queue_item_id": self._guest_deck_b_item_id,
            }
        return {"ok": True, "status": "play_next", "queue_item_id": inserted_id}

    async def async_inbox_action(
        self,
        coordinator: MaDjCoordinator,
        inbox_id: str,
        decision: str,
        action: str | None = None,
    ) -> dict[str, Any]:
        """Host approves or rejects a pending guest song request."""
        idx = next((i for i, it in enumerate(self._inbox) if it.get("inbox_id") == inbox_id), None)
        if idx is None:
            raise ValueError(f"Inbox item '{inbox_id}' not found")
        item = self._inbox[idx]
        if decision == "reject":
            self._inbox.pop(idx)
            await self._async_save_now()
            self._notify_change()
            return {"ok": True, "status": "rejected"}
        if decision != "approve":
            raise ValueError(f"Unsupported inbox decision: {decision}")

        target_action = action or str(item.get("requested_action") or "add")
        if target_action not in GUEST_REQUEST_ACTIONS:
            raise ValueError(f"Unsupported request action: {target_action}")

        snapshot = coordinator.build_state_snapshot()
        queue_id = snapshot.get("selected_queue_id")
        if not queue_id:
            raise RuntimeError("No active DJ player selected")

        res = await self._execute_queue_request(
            coordinator,
            queue_id,
            str(item["uri"]),
            target_action,
            str(item.get("title") or item["uri"]),
            str(item.get("artist") or ""),
            str(item.get("guest_id") or ""),
        )
        self._inbox.pop(idx)
        await self._async_save_now()
        self._notify_change()
        return res

    async def async_handle_guest_skip(
        self,
        coordinator: MaDjCoordinator,
        guest_id: str,
    ) -> dict[str, Any]:
        """Validate skip permission & cooldowns and trigger a Flow transition onto Deck B."""
        if not self._permissions.get("guest_allow_skip", False):
            raise GuestError(403, "forbidden", "Guest skip is disabled by the host")

        deck_a_elapsed = coordinator.get_deck_a_live_elapsed()
        cds = self._compute_guest_cooldowns(guest_id, deck_a_elapsed)

        if cds["skip_track_wait"] > 0:
            raise GuestError(
                429,
                "track_too_early",
                f"Skip available in {cds['skip_track_wait']}s (new track protection).",
                {"retry_after": cds["skip_track_wait"], "reason": "track_too_early"},
            )
        if cds["skip_global_wait"] > 0:
            raise GuestError(
                429,
                "global_skip_cooldown",
                f"Global skip cooldown active ({cds['skip_global_wait']}s remaining).",
                {"retry_after": cds["skip_global_wait"], "reason": "global_skip_cooldown"},
            )
        if cds["skip_guest_wait"] > 0:
            raise GuestError(
                429,
                "guest_skip_cooldown",
                f"Your skip cooldown is active ({cds['skip_guest_wait']}s remaining).",
                {"retry_after": cds["skip_guest_wait"], "reason": "guest_skip_cooldown"},
            )

        snapshot = coordinator.build_state_snapshot()
        queue_id = snapshot.get("selected_queue_id")
        deck_a = snapshot.get("deck_a")
        deck_b = snapshot.get("deck_b_default")
        if not queue_id or not deck_a or not deck_b:
            raise GuestError(409, "not_ready", "No upcoming track is ready for transition")

        result = await coordinator.async_trigger_transition(
            queue_id=queue_id,
            queue_item_id=str(deck_b["queue_item_id"]),
            source_item_id=str(deck_a["queue_item_id"]),
        )
        status = str(result.get("status") or "not_ready")
        ok = status in ("accepted", "hard_cut")
        if ok:
            now = time.monotonic()
            self._global_last_skip_at = now
            self._guest_skip_times[guest_id] = now
            self._notify_change()
        return {"ok": ok, "status": status}

    # --- Sanitized guest views ---

    def sanitize_search_results(
        self,
        tracks: list[dict[str, Any]],
        guest_token: str | None = None,
        party_token: str | None = None,
    ) -> list[dict[str, Any]]:
        """Strip internal MA fields and rewrite cover art URLs for guest search."""
        out: list[dict[str, Any]] = []
        for track in tracks[:GUEST_SEARCH_LIMIT]:
            out.append(
                {
                    "uri": str(track.get("uri") or ""),
                    "title": str(track.get("title") or ""),
                    "artist": str(track.get("artist") or ""),
                    "album": track.get("album"),
                    "duration": track.get("duration"),
                    "image_url": _rewrite_image_for_guest(
                        track.get("image_url"), guest_token, party_token
                    ),
                }
            )
        return out

    def build_guest_state_snapshot(
        self,
        coordinator: MaDjCoordinator,
        guest_id: str,
        guest_token: str | None = None,
        party_token: str | None = None,
    ) -> dict[str, Any]:
        """Build a strictly sanitized guest-safe live snapshot.

        Never exposes MA URL, MA tokens, HA config, volume/mute, player list,
        DJ settings, cue points, or audio preview proxy URLs.
        """
        snapshot = coordinator.build_state_snapshot()
        raw_deck_a = snapshot.get("deck_a")
        raw_queue = snapshot.get("queue_items") or []
        selected_b_id = snapshot.get("selected_deck_b_id")
        raw_deck_b = (
            next(
                (it for it in raw_queue if it.get("queue_item_id") == selected_b_id),
                None,
            )
            if selected_b_id
            else None
        ) or snapshot.get("deck_b_default")

        deck_a: dict[str, Any] | None = None
        if isinstance(raw_deck_a, dict):
            deck_a = {
                "queue_item_id": raw_deck_a.get("queue_item_id"),
                "title": raw_deck_a.get("title"),
                "artist": raw_deck_a.get("artist"),
                "image_url": _rewrite_image_for_guest(
                    raw_deck_a.get("image_url"), guest_token, party_token
                ),
                "duration": raw_deck_a.get("duration"),
                "state": raw_deck_a.get("state", "idle"),
                "elapsed_time": raw_deck_a.get("elapsed_time", 0.0),
                "elapsed_time_last_updated": raw_deck_a.get("elapsed_time_last_updated"),
                "playback_speed": raw_deck_a.get("playback_speed", 1.0),
            }

        deck_b_id = raw_deck_b.get("queue_item_id") if isinstance(raw_deck_b, dict) else None
        deck_b: dict[str, Any] | None = None
        if isinstance(raw_deck_b, dict):
            deck_b = {
                "queue_item_id": deck_b_id,
                "title": raw_deck_b.get("title"),
                "artist": raw_deck_b.get("artist"),
                "image_url": _rewrite_image_for_guest(
                    raw_deck_b.get("image_url"), guest_token, party_token
                ),
                "duration": raw_deck_b.get("duration"),
            }

        queue_items: list[dict[str, Any]] = []
        for idx, item in enumerate(raw_queue[:100]):
            qid = str(item.get("queue_item_id") or "")
            voters = self._votes.get(qid, [])
            is_deck_b = bool(deck_b_id and qid == deck_b_id)
            queue_items.append(
                {
                    "queue_item_id": qid,
                    "position": idx + 1,
                    "uri": item.get("uri"),
                    "title": item.get("title"),
                    "artist": item.get("artist"),
                    "image_url": _rewrite_image_for_guest(
                        item.get("image_url"), guest_token, party_token
                    ),
                    "duration": item.get("duration"),
                    "vote_count": len(voters),
                    "user_voted": guest_id in voters,
                    "pinned": qid in self._pinned_items,
                    "is_deck_b": is_deck_b,
                    "can_vote": not is_deck_b,
                }
            )

        deck_a_elapsed = coordinator.get_deck_a_live_elapsed()
        return {
            "active": self.is_session_active(),
            "connected": bool(snapshot.get("connected", False)),
            "party_name": self._party_name,
            "deck_b_locked": self._deck_b_locked,
            "permissions": dict(self._permissions),
            "cooldowns": self._compute_guest_cooldowns(guest_id, deck_a_elapsed),
            "deck_a": deck_a,
            "deck_b": deck_b,
            "queue_items": queue_items,
        }
