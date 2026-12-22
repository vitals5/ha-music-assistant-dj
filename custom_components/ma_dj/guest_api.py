"""Isolated HTTP API views for DJ Desk Guest Mode (`/api/ma_dj/guest/*`)."""

from __future__ import annotations

import asyncio
import json
import logging
import uuid
from typing import TYPE_CHECKING, Any

from aiohttp import ClientConnectionResetError, ClientError, web
from homeassistant.components.http import HomeAssistantView
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import (
    DATA_GUEST_VIEWS_REGISTERED,
    DOMAIN,
    GUEST_COOKIE_NAME,
    GUEST_EVENTS_URL,
    GUEST_IMAGE_URL,
    GUEST_REQUEST_URL,
    GUEST_SEARCH_LIMIT,
    GUEST_SEARCH_URL,
    GUEST_SESSION_URL,
    GUEST_SKIP_URL,
    GUEST_STATE_URL,
    GUEST_VOTE_URL,
)
from .guest_manager import GuestError, GuestManager
from .preview_proxy import _decode_b64url, _is_same_origin
from .pwa import apply_cors_headers, resolve_allowed_cors_origin, wrap_view_handler

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant

    from .coordinator import MaDjCoordinator

_LOGGER = logging.getLogger(__name__)


def _get_coordinator(hass: HomeAssistant, entry_id: str | None = None) -> MaDjCoordinator | None:
    entries: dict[str, MaDjCoordinator] = hass.data.get(DOMAIN, {})
    if not entries:
        return None
    if entry_id and entry_id in entries:
        return entries[entry_id]
    return next(iter(entries.values()))


def _client_ip(request: Any) -> str:
    remote = getattr(request, "remote", None)
    return str(remote) if remote else "unknown"


def _is_https_request(request: Any) -> bool:
    proto = str(request.headers.get("X-Forwarded-Proto", "")).lower().split(",", 1)[0].strip()
    if proto == "https":
        return True
    return str(getattr(request, "scheme", "")).lower() == "https"


def _json_response(
    payload: dict[str, Any],
    *,
    status: int = 200,
    origin: str = "",
    extra_headers: dict[str, str] | None = None,
) -> web.Response:
    headers: dict[str, str] = {"Cache-Control": "no-store"}
    if extra_headers:
        headers.update(extra_headers)
    apply_cors_headers(
        headers,
        origin,
        allow_credentials=True,
        allow_methods="GET, POST, OPTIONS",
        allow_headers="Content-Type, X-Party-Token, X-Guest-Token",
    )
    return web.json_response(payload, status=status, headers=headers)


def _error_response(err: GuestError, origin: str = "") -> web.Response:
    body: dict[str, Any] = {"ok": False, "error": err.code, "message": err.message, **err.extra}
    extra_headers: dict[str, str] = {}
    if "retry_after" in err.extra:
        extra_headers["Retry-After"] = str(err.extra["retry_after"])
    return _json_response(body, status=err.status, origin=origin, extra_headers=extra_headers)


class _MaDjGuestBaseView(HomeAssistantView):
    """Base view enforcing strict CORS, active session check, and guest token auth."""

    requires_auth = False

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass

    def _cors_origin(self, request: web.Request) -> str:
        origin = resolve_allowed_cors_origin(request)
        if origin is None:
            raise web.HTTPForbidden(text="Origin not allowed")
        return origin

    async def options(self, request: web.Request) -> web.Response:
        origin = resolve_allowed_cors_origin(request)
        if origin is None:
            return web.Response(status=403, text="Origin not allowed")
        headers: dict[str, str] = {}
        apply_cors_headers(
            headers,
            origin,
            allow_credentials=True,
            allow_methods="GET, POST, OPTIONS",
            allow_headers="Content-Type, X-Party-Token, X-Guest-Token",
            max_age="86400",
        )
        return web.Response(status=204, headers=headers)

    def register(self, hass: HomeAssistant, app: Any, router: Any) -> list[Any]:
        """Register HTTP methods with custom CORS handling bypassing aiohttp_cors."""
        routes: list[Any] = []
        for method in ("get", "post", "options"):
            handler = getattr(self, method, None)
            if not handler:
                continue
            wrapped = wrap_view_handler(hass, self, handler)
            routes.append(router.add_route(method, self.url, wrapped))
        return routes

    def _require_guest_context(
        self,
        request: web.Request,
        *,
        allow_query_tokens: bool = False,
    ) -> tuple[MaDjCoordinator, GuestManager, str, str, str | None]:
        """Validate active guest session and signed guest identity.

        Returns `(coordinator, guest_manager, guest_id, guest_token, party_token_opt)`.
        """
        coordinator = _get_coordinator(self.hass)
        if coordinator is None:
            raise GuestError(503, "not_ready", "DJ Desk integration is not loaded")
        gm = coordinator.guest_manager
        if not gm.is_session_active():
            raise GuestError(
                403,
                "session_inactive",
                "The party session has ended or the QR code has expired.",
            )

        party_token = request.headers.get("X-Party-Token", "").strip() or None
        if not party_token and allow_query_tokens:
            party_token = request.query.get("token", "").strip() or None
        if party_token is not None and not gm.verify_party_token(party_token):
            raise GuestError(401, "invalid_token", "Invalid or expired party token.")

        guest_token = (
            request.cookies.get(GUEST_COOKIE_NAME, "").strip()
            or request.headers.get("X-Guest-Token", "").strip()
            or (request.query.get("guest_token", "").strip() if allow_query_tokens else "")
        )
        guest_id = gm.verify_guest_session(guest_token)
        if not guest_id:
            raise GuestError(401, "unauthorized", "Missing or expired guest session.")

        gm.mark_guest_active(guest_id)
        return coordinator, gm, guest_id, guest_token, party_token


class MaDjGuestSessionView(_MaDjGuestBaseView):
    """POST /api/ma_dj/guest/session — validate party token and issue guest cookie."""

    url = GUEST_SESSION_URL
    name = "api:ma_dj:guest_session"

    async def post(self, request: web.Request) -> web.Response:
        origin = self._cors_origin(request)
        coordinator = _get_coordinator(self.hass)
        if coordinator is None:
            return _error_response(
                GuestError(503, "not_ready", "DJ Desk integration is not loaded"), origin
            )
        gm = coordinator.guest_manager
        ip = _client_ip(request)
        try:
            gm.check_ip_bruteforce(ip)
        except GuestError as err:
            return _error_response(err, origin)

        if not gm.is_session_active():
            return _error_response(
                GuestError(
                    403,
                    "session_inactive",
                    "The party session has ended or the QR code has expired.",
                ),
                origin,
            )

        token = (
            request.query.get("token", "").strip()
            or request.headers.get("X-Party-Token", "").strip()
        )
        if not token:
            try:
                body = await request.json()
            except Exception:
                body = {}
            if isinstance(body, dict) and body.get("token"):
                token = str(body["token"]).strip()

        if not gm.verify_party_token(token):
            gm.record_ip_failure(ip)
            return _error_response(
                GuestError(401, "invalid_token", "Invalid or expired party token."), origin
            )

        gm.clear_ip_failures(ip)

        existing_signed = (
            request.cookies.get(GUEST_COOKIE_NAME, "").strip()
            or request.headers.get("X-Guest-Token", "").strip()
        )
        guest_id = gm.verify_guest_session(existing_signed) or str(uuid.uuid4())
        signed_cookie = gm.sign_guest_session(guest_id)
        gm.mark_guest_active(guest_id)

        state = gm.build_guest_state_snapshot(
            coordinator, guest_id, guest_token=signed_cookie, party_token=token
        )
        resp = _json_response(
            {
                "ok": True,
                "guest_token": signed_cookie,
                "party_name": state["party_name"],
                "permissions": state["permissions"],
                "cooldowns": state["cooldowns"],
                "state": state,
            },
            status=200,
            origin=origin,
        )
        is_cross_origin = bool(origin and origin != f"{request.scheme}://{request.host}")
        samesite = "None" if (is_cross_origin and _is_https_request(request)) else "Lax"
        resp.set_cookie(
            GUEST_COOKIE_NAME,
            signed_cookie,
            httponly=True,
            secure=_is_https_request(request),
            samesite=samesite,
            path="/",
            max_age=86400 * 3,
        )
        return resp


class MaDjGuestStateView(_MaDjGuestBaseView):
    """GET /api/ma_dj/guest/state — sanitized live state for guests."""

    url = GUEST_STATE_URL
    name = "api:ma_dj:guest_state"

    async def get(self, request: web.Request) -> web.Response:
        origin = self._cors_origin(request)
        try:
            coordinator, gm, guest_id, guest_token, party_token = self._require_guest_context(
                request
            )
        except GuestError as err:
            return _error_response(err, origin)
        state = gm.build_guest_state_snapshot(
            coordinator, guest_id, guest_token=guest_token, party_token=party_token
        )
        return _json_response(state, status=200, origin=origin)


class MaDjGuestEventsView(_MaDjGuestBaseView):
    """GET /api/ma_dj/guest/events — SSE stream of sanitized guest state updates."""

    url = GUEST_EVENTS_URL
    name = "api:ma_dj:guest_events"

    async def get(self, request: web.Request) -> web.StreamResponse:
        origin = self._cors_origin(request)
        try:
            coordinator, gm, guest_id, guest_token, party_token = self._require_guest_context(
                request, allow_query_tokens=True
            )
        except GuestError as err:
            return _error_response(err, origin)

        headers: dict[str, str] = {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        }
        apply_cors_headers(headers, origin, allow_credentials=True)
        resp = web.StreamResponse(status=200, headers=headers)
        await resp.prepare(request)

        notify = asyncio.Event()

        def _on_update() -> None:
            notify.set()

        unsub = gm.register_change_listener(_on_update)
        try:
            # Clear before reading initial state so any concurrent update stays latched.
            notify.clear()
            initial = gm.build_guest_state_snapshot(
                coordinator, guest_id, guest_token=guest_token, party_token=party_token
            )
            await resp.write(f"event: state\ndata: {json.dumps(initial)}\n\n".encode())

            while True:
                if not notify.is_set():
                    try:
                        await asyncio.wait_for(notify.wait(), timeout=15.0)
                    except TimeoutError:
                        if not gm.is_session_active() or not gm.verify_guest_session(guest_token):
                            await resp.write(b'event: session_ended\ndata: {"reason":"ended"}\n\n')
                            break
                        await resp.write(
                            f'event: ping\ndata: {{"ts":{int(asyncio.get_running_loop().time())}}}\n\n'.encode()
                        )
                        continue

                notify.clear()
                if not gm.is_session_active() or not gm.verify_guest_session(guest_token):
                    await resp.write(b'event: session_ended\ndata: {"reason":"ended"}\n\n')
                    break

                payload = gm.build_guest_state_snapshot(
                    coordinator, guest_id, guest_token=guest_token, party_token=party_token
                )
                await resp.write(f"event: state\ndata: {json.dumps(payload)}\n\n".encode())
        except (ConnectionResetError, ClientConnectionResetError, BrokenPipeError, asyncio.CancelledError):
            pass
        finally:
            unsub()
        return resp


class MaDjGuestSearchView(_MaDjGuestBaseView):
    """GET /api/ma_dj/guest/search?q=... — rate-limited track search (max 20 results)."""

    url = GUEST_SEARCH_URL
    name = "api:ma_dj:guest_search"

    async def get(self, request: web.Request) -> web.Response:
        origin = self._cors_origin(request)
        try:
            coordinator, gm, guest_id, guest_token, party_token = self._require_guest_context(
                request
            )
            gm.check_search_rate_limit(guest_id)
        except GuestError as err:
            return _error_response(err, origin)

        query = request.query.get("q", "").strip()
        if not query:
            return _json_response({"ok": True, "tracks": []}, status=200, origin=origin)
        try:
            res = await coordinator.async_queue_action(
                "search", query=query[:120], limit=GUEST_SEARCH_LIMIT
            )
        except Exception as err:
            _LOGGER.debug("Guest search failed: %s", err)
            return _error_response(
                GuestError(502, "search_failed", "Search is temporarily unavailable."), origin
            )
        tracks = gm.sanitize_search_results(
            res.get("tracks", []), guest_token=guest_token, party_token=party_token
        )
        return _json_response({"ok": True, "tracks": tracks}, status=200, origin=origin)


class MaDjGuestRequestView(_MaDjGuestBaseView):
    """POST /api/ma_dj/guest/request — request a track (`add` | `play_next` | `load_deck_b`)."""

    url = GUEST_REQUEST_URL
    name = "api:ma_dj:guest_request"

    async def post(self, request: web.Request) -> web.Response:
        origin = self._cors_origin(request)
        try:
            coordinator, gm, guest_id, _, _ = self._require_guest_context(request)
            body = await request.json()
        except GuestError as err:
            return _error_response(err, origin)
        except Exception:
            return _error_response(
                GuestError(400, "invalid_json", "Request body must be valid JSON."), origin
            )

        if not isinstance(body, dict):
            return _error_response(
                GuestError(400, "invalid_json", "Request body must be a JSON object."), origin
            )
        uri = str(body.get("uri") or "").strip()
        action = str(body.get("action") or "add").strip()
        meta = {
            "title": body.get("title"),
            "artist": body.get("artist"),
            "image_url": body.get("image_url"),
            "duration": body.get("duration"),
        }
        try:
            result = await gm.async_handle_guest_request(
                coordinator, guest_id, uri, action, track_meta=meta
            )
        except GuestError as err:
            return _error_response(err, origin)
        except Exception as err:
            _LOGGER.warning("Guest request failed: %s", err)
            return _error_response(
                GuestError(502, "request_failed", "Could not process track request."), origin
            )
        return _json_response(result, status=200, origin=origin)


class MaDjGuestVoteView(_MaDjGuestBaseView):
    """POST /api/ma_dj/guest/vote — toggle upvote and trigger protected queue sorting."""

    url = GUEST_VOTE_URL
    name = "api:ma_dj:guest_vote"

    async def post(self, request: web.Request) -> web.Response:
        origin = self._cors_origin(request)
        try:
            coordinator, gm, guest_id, _, _ = self._require_guest_context(request)
            body = await request.json()
        except GuestError as err:
            return _error_response(err, origin)
        except Exception:
            return _error_response(
                GuestError(400, "invalid_json", "Request body must be valid JSON."), origin
            )

        queue_item_id = str(body.get("queue_item_id") or "").strip() if isinstance(body, dict) else ""
        try:
            result = await gm.async_toggle_vote(coordinator, queue_item_id, guest_id)
        except GuestError as err:
            return _error_response(err, origin)
        except Exception as err:
            _LOGGER.warning("Guest vote failed: %s", err)
            return _error_response(
                GuestError(502, "vote_failed", "Could not save vote."), origin
            )
        return _json_response(result, status=200, origin=origin)


class MaDjGuestSkipView(_MaDjGuestBaseView):
    """POST /api/ma_dj/guest/skip — trigger flow transition if permitted & off cooldown."""

    url = GUEST_SKIP_URL
    name = "api:ma_dj:guest_skip"

    async def post(self, request: web.Request) -> web.Response:
        origin = self._cors_origin(request)
        try:
            coordinator, gm, guest_id, _, _ = self._require_guest_context(request)
            result = await gm.async_handle_guest_skip(coordinator, guest_id)
        except GuestError as err:
            return _error_response(err, origin)
        except Exception as err:
            _LOGGER.warning("Guest skip failed: %s", err)
            return _error_response(
                GuestError(502, "skip_failed", "Could not trigger skip transition."), origin
            )
        return _json_response(result, status=200, origin=origin)


class MaDjGuestImageView(_MaDjGuestBaseView):
    """GET /api/ma_dj/guest/image?b64=... — guest-authenticated SSRF-safe album art proxy."""

    url = GUEST_IMAGE_URL
    name = "api:ma_dj:guest_image"

    async def get(self, request: web.Request) -> web.Response:
        origin = self._cors_origin(request)
        try:
            coordinator, _, _, _, _ = self._require_guest_context(
                request, allow_query_tokens=True
            )
        except GuestError as err:
            return _error_response(err, origin)

        b64_url = request.query.get("b64", "").strip()
        if not b64_url:
            raise web.HTTPBadRequest(text="Missing required query parameter: b64")
        try:
            raw_url = _decode_b64url(b64_url).strip()
        except ValueError as err:
            raise web.HTTPBadRequest(text="Invalid query parameter: b64") from err

        ma_url = coordinator.ma_url
        target_url = f"{ma_url}{raw_url}" if raw_url.startswith("/") else raw_url
        if not _is_same_origin(target_url, ma_url):
            raise web.HTTPForbidden(text="Image proxy only permits Music Assistant server URLs")

        headers: dict[str, str] = {}
        if coordinator.ma_token:
            headers["Authorization"] = f"Bearer {coordinator.ma_token}"

        session = async_get_clientsession(self.hass)
        upstream_resp = None
        try:
            upstream_resp = await session.get(target_url, headers=headers)
            if upstream_resp.status == 404:
                raise web.HTTPNotFound(text="Image not found")
            if upstream_resp.status >= 400:
                raise web.HTTPBadGateway(text=f"Upstream image error {upstream_resp.status}")
            data = await upstream_resp.read()
            out_headers = {
                "Content-Type": upstream_resp.headers.get("Content-Type", "image/jpeg"),
                "Cache-Control": "private, max-age=3600",
            }
            apply_cors_headers(out_headers, origin, allow_credentials=True)
            return web.Response(body=data, status=200, headers=out_headers)
        except web.HTTPException:
            raise
        except ClientError as err:
            _LOGGER.warning("Guest image proxy failed for %s: %s", target_url, err)
            raise web.HTTPBadGateway(text="Failed to fetch image") from err
        finally:
            if upstream_resp is not None:
                upstream_resp.close()


def async_register_guest_views(hass: HomeAssistant) -> None:
    """Register all isolated Guest Mode HTTP views (idempotent)."""
    if hass.data.get(DATA_GUEST_VIEWS_REGISTERED):
        return
    if not (hasattr(hass, "http") and hasattr(hass.http, "register_view")):
        return

    for view_cls in (
        MaDjGuestSessionView,
        MaDjGuestStateView,
        MaDjGuestEventsView,
        MaDjGuestSearchView,
        MaDjGuestRequestView,
        MaDjGuestVoteView,
        MaDjGuestSkipView,
        MaDjGuestImageView,
    ):
        hass.http.register_view(view_cls(hass))
    hass.data[DATA_GUEST_VIEWS_REGISTERED] = True
