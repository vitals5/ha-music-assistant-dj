"""Authenticated HTTP proxy views for Deck B preview audio and MA cover art."""

from __future__ import annotations

import asyncio
import base64
import binascii
import contextlib
import json
import logging
import math
import time
from collections import OrderedDict
from typing import TYPE_CHECKING, Any
from urllib.parse import urlparse

from aiohttp import ClientConnectionResetError, ClientError, web
from homeassistant.components.http import HomeAssistantView
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import (
    DEFAULT_PREVIEW_DURATION,
    DOMAIN,
    IMAGE_PROXY_URL,
    LIVE_PREVIEW_MAX_SECONDS,
    MAX_PREVIEW_DURATION,
    MIN_PREVIEW_DURATION,
    PREVIEW_CHUNK_SIZE,
    PREVIEW_PROXY_URL,
)
from .pwa import apply_cors_headers, resolve_allowed_cors_origin, wrap_view_handler

_PREVIEW_EXPOSE_HEADERS = (
    "X-Preview-Start, X-Preview-Duration, X-Preview-Live, Content-Length, Content-Range, Accept-Ranges"
)


def _parse_bool_flag(raw: Any) -> bool:
    """Parse optional query/JSON boolean flags cleanly."""
    if isinstance(raw, bool):
        return raw
    if isinstance(raw, (int, float)):
        return raw != 0
    if isinstance(raw, str):
        return raw.strip().lower() in ("1", "true", "yes")
    return False

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant

    from .coordinator import MaDjCoordinator

_LOGGER = logging.getLogger(__name__)


def _decode_b64url(raw: str) -> str:
    """Decode an unpadded URL-safe base64 UTF-8 string."""
    padded = raw + "=" * (-len(raw) % 4)
    try:
        return base64.urlsafe_b64decode(padded.encode("ascii")).decode("utf-8")
    except (ValueError, UnicodeDecodeError, binascii.Error) as err:
        raise ValueError("Invalid base64url parameter") from err


def _get_coordinator(hass: HomeAssistant, entry_id: str | None = None) -> MaDjCoordinator | None:
    """Return the requested (or first active) MaDjCoordinator."""
    entries: dict[str, MaDjCoordinator] = hass.data.get(DOMAIN, {})
    if not entries:
        return None
    if entry_id and entry_id in entries:
        return entries[entry_id]
    return next(iter(entries.values()))


def _is_same_origin(target_url: str, base_url: str) -> bool:
    """Return True if target_url shares scheme, hostname and effective port with base_url."""
    target = urlparse(target_url)
    base = urlparse(base_url)
    if target.scheme not in ("http", "https") or base.scheme not in ("http", "https"):
        return False
    if target.scheme != base.scheme:
        return False
    if (target.hostname or "").lower() != (base.hostname or "").lower():
        return False

    def _effective_port(parsed: object) -> int:
        port = getattr(parsed, "port", None)
        if port is not None:
            return int(port)
        return 443 if getattr(parsed, "scheme", "") == "https" else 80

    return _effective_port(target) == _effective_port(base)


_PREVIEW_CACHE_MAX_ITEMS = 12
_PREVIEW_CACHE_MAX_BYTES = 4 * 1024 * 1024
_PREVIEW_CACHE_TTL_SECONDS = 120.0

_PreviewCacheKey = tuple[str, str | None, str | None, int, int]
_PreviewCacheEntry = tuple[bytes, str, int, int, float]


def _parse_byte_range(range_header: str, total_len: int) -> tuple[int, int]:
    """Parse a single HTTP `Range: bytes=start-end` header against `total_len`."""
    if not range_header.lower().startswith("bytes=") or total_len <= 0:
        raise ValueError("Invalid range header")
    spec = range_header[6:].split(",", 1)[0].strip()
    start_str, sep, end_str = spec.partition("-")
    if not sep:
        raise ValueError("Malformed range header")
    if start_str == "":
        suffix = int(end_str)
        if suffix <= 0:
            raise ValueError("Invalid suffix range")
        start = max(0, total_len - suffix)
        end = total_len - 1
    else:
        start = int(start_str)
        end = int(end_str) if end_str else total_len - 1
        end = min(end, total_len - 1)
    if start < 0 or start >= total_len or start > end:
        raise ValueError("Range not satisfiable")
    return start, end


class MaDjPreviewProxyView(HomeAssistantView):
    """Stream Deck B track previews through Home Assistant (Zero-CORS, Range-aware)."""

    url = PREVIEW_PROXY_URL
    name = "api:ma_dj:preview"
    requires_auth = True

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize the preview proxy view."""
        self.hass = hass
        self._clip_cache: OrderedDict[_PreviewCacheKey, _PreviewCacheEntry] = OrderedDict()
        self._active_tasks: set[asyncio.Task[Any]] = set()
        self._active_upstreams: set[Any] = set()

    async def async_close_active_previews(self) -> None:
        """Close all active upstream preview connections and cancel in-flight proxy tasks."""
        upstreams = list(self._active_upstreams)
        current = asyncio.current_task()
        tasks = [t for t in self._active_tasks if not t.done() and t is not current]
        for upstream in upstreams:
            self._active_upstreams.discard(upstream)
            with contextlib.suppress(Exception):
                upstream.close()
        for task in tasks:
            task.cancel()
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)
        if upstreams or tasks:
            await asyncio.sleep(0)

    def _get_cached_clip(
        self, cache_key: _PreviewCacheKey
    ) -> tuple[bytes, str, int, int] | None:
        """Return fresh cached clip bytes, content type, and window bounds, evicting stale entries."""
        entry = self._clip_cache.get(cache_key)
        if entry is None:
            return None
        data, content_type, preview_start, preview_duration, stored_at = entry
        if time.monotonic() - stored_at > _PREVIEW_CACHE_TTL_SECONDS:
            self._clip_cache.pop(cache_key, None)
            return None
        self._clip_cache.move_to_end(cache_key)
        return data, content_type, preview_start, preview_duration

    def _store_cached_clip(
        self,
        cache_key: _PreviewCacheKey,
        data: bytes,
        content_type: str,
        preview_start: int,
        preview_duration: int,
    ) -> None:
        """Store a bounded preview clip window in memory so subsequent Range seeks work cleanly."""
        if not data or len(data) > _PREVIEW_CACHE_MAX_BYTES:
            return
        self._clip_cache[cache_key] = (
            data,
            content_type,
            preview_start,
            preview_duration,
            time.monotonic(),
        )
        self._clip_cache.move_to_end(cache_key)
        while len(self._clip_cache) > _PREVIEW_CACHE_MAX_ITEMS:
            self._clip_cache.popitem(last=False)

    def _serve_from_cache(
        self,
        request: web.Request,
        data: bytes,
        content_type: str,
        preview_start: int,
        preview_duration: int,
        cors_origin: str = "",
    ) -> web.Response:
        """Serve full or byte-ranged response directly from cached preview bytes."""
        total_len = len(data)
        range_header = request.headers.get("Range")
        base_headers = {
            "Content-Type": content_type,
            "Accept-Ranges": "bytes",
            "X-Preview-Start": str(preview_start),
            "X-Preview-Duration": str(preview_duration),
            "Cache-Control": "no-store",
        }
        apply_cors_headers(
            base_headers,
            cors_origin,
            expose_headers=_PREVIEW_EXPOSE_HEADERS,
        )
        if range_header:
            try:
                start, end = _parse_byte_range(range_header, total_len)
            except ValueError as err:
                err_headers = {"Content-Range": f"bytes */{total_len}"}
                apply_cors_headers(err_headers, cors_origin, expose_headers=_PREVIEW_EXPOSE_HEADERS)
                raise web.HTTPRequestRangeNotSatisfiable(headers=err_headers) from err
            sliced = data[start : end + 1]
            return web.Response(
                body=sliced,
                status=206,
                headers={
                    **base_headers,
                    "Content-Range": f"bytes {start}-{end}/{total_len}",
                    "Content-Length": str(len(sliced)),
                },
            )
        return web.Response(
            body=data,
            status=200,
            headers={
                **base_headers,
                "Content-Length": str(total_len),
            },
        )

    async def options(self, request: web.Request) -> web.Response:
        """Handle CORS preflight for the hosted standalone Host PWA."""
        origin = resolve_allowed_cors_origin(request)
        if origin is None:
            return web.Response(status=403, text="Origin not allowed")
        headers: dict[str, str] = {}
        apply_cors_headers(
            headers,
            origin,
            allow_methods="GET, OPTIONS",
            allow_headers="Range, Authorization, Content-Type",
            expose_headers=_PREVIEW_EXPOSE_HEADERS,
            max_age="86400",
        )
        return web.Response(status=204, headers=headers)

    def register(self, hass: HomeAssistant, app: Any, router: Any) -> list[Any]:
        """Register GET and OPTIONS routes with custom strict CORS handling."""
        routes: list[Any] = []
        for method in ("get", "options"):
            handler = getattr(self, method, None)
            if not handler:
                continue
            wrapped = wrap_view_handler(hass, self, handler)
            routes.append(router.add_route(method, self.url, wrapped))
        return routes

    async def get(self, request: web.Request) -> web.StreamResponse:
        """Proxy preview audio stream from Music Assistant to the browser."""
        cors_origin = resolve_allowed_cors_origin(request)
        if cors_origin is None:
            raise web.HTTPForbidden(text="Origin not allowed")
        b64_payload = request.query.get("b64", "").strip()
        if b64_payload:
            try:
                decoded = json.loads(_decode_b64url(b64_payload))
            except (ValueError, json.JSONDecodeError) as err:
                raise web.HTTPBadRequest(text="Invalid query parameter: b64") from err
            if not isinstance(decoded, dict):
                raise web.HTTPBadRequest(text="Decoded 'b64' payload must be a JSON object")
            uri = str(decoded.get("uri") or "").strip()
            provider = str(decoded["provider"]).strip() if decoded.get("provider") else None
            item_id = str(decoded["item_id"]).strip() if decoded.get("item_id") else None
            start_raw = decoded.get("start")
            duration_raw = decoded.get("duration")
            live_param = _parse_bool_flag(decoded.get("live")) or _parse_bool_flag(
                request.query.get("live")
            )
            entry_id = request.query.get("entry_id") or (
                str(decoded["entry_id"]).strip() if decoded.get("entry_id") else None
            )
        else:
            uri = request.query.get("uri", "").strip()
            provider = request.query.get("provider") or None
            item_id = request.query.get("item_id") or None
            start_raw = request.query.get("start")
            duration_raw = request.query.get("duration")
            live_param = _parse_bool_flag(request.query.get("live"))
            entry_id = request.query.get("entry_id")

        if not uri:
            raise web.HTTPBadRequest(text="Missing required query parameter: uri")

        start_int = 0
        if start_raw is not None and start_raw != "":
            try:
                start_val = float(start_raw)
                if not math.isfinite(start_val) or start_val < 0:
                    raise ValueError("invalid")
                start_int = math.floor(start_val)
            except (TypeError, ValueError) as err:
                raise web.HTTPBadRequest(
                    text="Query parameter 'start' must be a non-negative number"
                ) from err

        duration_int = DEFAULT_PREVIEW_DURATION
        if duration_raw is not None and duration_raw != "":
            try:
                dur_val = float(duration_raw)
                if not math.isfinite(dur_val) or dur_val < 0:
                    raise ValueError("invalid")
                duration_int = max(MIN_PREVIEW_DURATION, min(MAX_PREVIEW_DURATION, round(dur_val)))
            except (TypeError, ValueError) as err:
                raise web.HTTPBadRequest(
                    text="Query parameter 'duration' must be a non-negative number"
                ) from err

        coordinator = _get_coordinator(self.hass, entry_id)
        if coordinator is None:
            raise web.HTTPServiceUnavailable(text="MA DJ Desk integration is not ready")

        # Reject single-stream conflicts BEFORE touching cache or upstream streams.
        conflict_msg = coordinator.check_preview_conflict(uri, provider)
        if conflict_msg:
            conflict_headers: dict[str, str] = {}
            apply_cors_headers(
                conflict_headers,
                cors_origin,
                expose_headers=_PREVIEW_EXPOSE_HEADERS,
            )
            return web.Response(status=409, text=conflict_msg, headers=conflict_headers)

        is_live = live_param or coordinator.is_live_preview_target(uri)
        cache_key: _PreviewCacheKey = (uri, provider, item_id, start_int, duration_int)
        if not is_live:
            cached = self._get_cached_clip(cache_key)
            if cached is not None:
                return self._serve_from_cache(
                    request, cached[0], cached[1], cached[2], cached[3], cors_origin=cors_origin
                )

        # Close any prior in-flight upstream preview so 1-slot providers are freed immediately.
        await self.async_close_active_previews()

        try:
            upstream_url, upstream_headers = await coordinator.async_resolve_preview_url(
                uri=uri,
                provider=provider,
                item_id=item_id,
                start=0 if is_live else start_int,
                duration=LIVE_PREVIEW_MAX_SECONDS if is_live else duration_int,
                live=is_live,
            )
        except LookupError as err:
            raise web.HTTPNotFound(text=str(err)) from err
        except Exception as err:
            _LOGGER.warning("Failed to resolve preview URL for %s: %s", uri, err)
            raise web.HTTPBadGateway(text=f"Failed to resolve preview stream: {err}") from err

        # Forward Range header only for finite seekable clips (never for live streams)
        range_header = None if is_live else request.headers.get("Range")
        req_headers = dict(upstream_headers)
        if range_header:
            req_headers["Range"] = range_header

        session = async_get_clientsession(self.hass)
        upstream_resp = None
        resp: web.StreamResponse | None = None
        current_task = asyncio.current_task()
        if current_task is not None:
            self._active_tasks.add(current_task)
        try:
            upstream_resp = await session.get(upstream_url, headers=req_headers)
            self._active_upstreams.add(upstream_resp)
            if upstream_resp.status >= 400:
                status = upstream_resp.status
                body = await upstream_resp.text()
                if status == 400:
                    raise web.HTTPBadRequest(text=body or "Preview offset not supported by source")
                if status == 404:
                    raise web.HTTPNotFound(text=body or "Preview not found")
                if status == 416:
                    raise web.HTTPRequestRangeNotSatisfiable(text=body or "Range not satisfiable")
                raise web.HTTPBadGateway(text=f"Upstream preview returned HTTP {status}")

            content_type = upstream_resp.headers.get("Content-Type", "audio/aac")
            upstream_live = upstream_resp.headers.get("X-Preview-Live") == "1"
            effective_live = is_live or upstream_live

            if effective_live:
                live_headers: dict[str, str] = {
                    "Content-Type": content_type,
                    "X-Preview-Live": "1",
                    "Cache-Control": "no-store",
                }
                apply_cors_headers(
                    live_headers,
                    cors_origin,
                    expose_headers=_PREVIEW_EXPOSE_HEADERS,
                )
                resp = web.StreamResponse(status=200, headers=live_headers)
                await resp.prepare(request)
                try:
                    async with asyncio.timeout(LIVE_PREVIEW_MAX_SECONDS):
                        async for chunk in upstream_resp.content.iter_chunked(PREVIEW_CHUNK_SIZE):
                            if not chunk:
                                continue
                            await resp.write(chunk)
                except TimeoutError:
                    _LOGGER.info("Live radio preview hit %ss hard timeout for %s", LIVE_PREVIEW_MAX_SECONDS, uri)
                await resp.write_eof()
                return resp

            hdr_start_raw = upstream_resp.headers.get("X-Preview-Start")
            hdr_dur_raw = upstream_resp.headers.get("X-Preview-Duration")
            try:
                preview_start = int(hdr_start_raw) if hdr_start_raw is not None else start_int
            except ValueError:
                preview_start = start_int
            try:
                preview_duration = int(hdr_dur_raw) if hdr_dur_raw is not None else duration_int
            except ValueError:
                preview_duration = duration_int

            out_headers: dict[str, str] = {
                "Content-Type": content_type,
                "Accept-Ranges": upstream_resp.headers.get("Accept-Ranges", "bytes"),
                "X-Preview-Start": str(preview_start),
                "X-Preview-Duration": str(preview_duration),
                "Cache-Control": "no-store",
            }
            for passthrough in ("Content-Length", "Content-Range"):
                val = upstream_resp.headers.get(passthrough)
                if val is not None:
                    out_headers[passthrough] = val
            apply_cors_headers(
                out_headers,
                cors_origin,
                expose_headers=_PREVIEW_EXPOSE_HEADERS,
            )

            should_cache = (
                upstream_resp.status == 200
                and upstream_resp.headers.get("Content-Length") is None
            )
            if should_cache:
                # Buffer small chunked MA preview clips (30s ADTS AAC, typically < 1 MB)
                # before responding so even the very first request carries Content-Length,
                # Accept-Ranges: bytes, and 206 support, while closing MA's stream immediately.
                buffered = bytearray()
                overflow_chunk: bytes | None = None
                async for chunk in upstream_resp.content.iter_chunked(PREVIEW_CHUNK_SIZE):
                    if not chunk:
                        continue
                    if len(buffered) + len(chunk) <= _PREVIEW_CACHE_MAX_BYTES:
                        buffered.extend(chunk)
                    else:
                        overflow_chunk = chunk
                        break

                if overflow_chunk is None:
                    data = bytes(buffered)
                    if data:
                        self._store_cached_clip(
                            cache_key, data, content_type, preview_start, preview_duration
                        )
                    self._active_upstreams.discard(upstream_resp)
                    upstream_resp.close()
                    upstream_resp = None
                    return self._serve_from_cache(
                        request,
                        data,
                        content_type,
                        preview_start,
                        preview_duration,
                        cors_origin=cors_origin,
                    )

                resp = web.StreamResponse(status=200, headers=out_headers)
                await resp.prepare(request)
                if buffered:
                    await resp.write(bytes(buffered))
                await resp.write(overflow_chunk)
                async for chunk in upstream_resp.content.iter_chunked(PREVIEW_CHUNK_SIZE):
                    if chunk:
                        await resp.write(chunk)
                await resp.write_eof()
                return resp

            status_code = 206 if upstream_resp.status == 206 else 200
            resp = web.StreamResponse(status=status_code, headers=out_headers)
            await resp.prepare(request)

            async for chunk in upstream_resp.content.iter_chunked(PREVIEW_CHUNK_SIZE):
                if not chunk:
                    continue
                await resp.write(chunk)

            await resp.write_eof()
            return resp
        except (ConnectionResetError, ClientConnectionResetError, BrokenPipeError):
            _LOGGER.debug("Preview client disconnected early for %s", uri)
            return resp or web.Response(status=499)
        except asyncio.CancelledError:
            _LOGGER.debug("Preview stream cancelled for %s", uri)
            raise
        except ClientError as err:
            _LOGGER.warning("Upstream error while streaming preview for %s: %s", uri, err)
            if resp is not None and resp.prepared:
                return resp
            raise web.HTTPBadGateway(text=f"Preview stream failed: {err}") from err
        finally:
            if upstream_resp is not None:
                self._active_upstreams.discard(upstream_resp)
                upstream_resp.close()
            if current_task is not None:
                self._active_tasks.discard(current_task)


class MaDjImageProxyView(HomeAssistantView):
    """Proxy Music Assistant album art through Home Assistant (Zero-CORS, SSRF-safe)."""

    url = IMAGE_PROXY_URL
    name = "api:ma_dj:image"
    requires_auth = True

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize the image proxy view."""
        self.hass = hass

    async def options(self, request: web.Request) -> web.Response:
        """Handle CORS preflight for cover art requests from hosted Host PWA."""
        origin = resolve_allowed_cors_origin(request)
        if origin is None:
            return web.Response(status=403, text="Origin not allowed")
        headers: dict[str, str] = {}
        apply_cors_headers(
            headers,
            origin,
            allow_methods="GET, OPTIONS",
            allow_headers="Authorization, Content-Type",
            max_age="86400",
        )
        return web.Response(status=204, headers=headers)

    def register(self, hass: HomeAssistant, app: Any, router: Any) -> list[Any]:
        """Register GET and OPTIONS routes with custom strict CORS handling."""
        routes: list[Any] = []
        for method in ("get", "options"):
            handler = getattr(self, method, None)
            if not handler:
                continue
            wrapped = wrap_view_handler(hass, self, handler)
            routes.append(router.add_route(method, self.url, wrapped))
        return routes

    async def get(self, request: web.Request) -> web.StreamResponse:
        """Fetch and return an image hosted by the configured Music Assistant server."""
        cors_origin = resolve_allowed_cors_origin(request)
        if cors_origin is None:
            raise web.HTTPForbidden(text="Origin not allowed")
        b64_url = request.query.get("b64", "").strip()
        if b64_url:
            try:
                raw_url = _decode_b64url(b64_url).strip()
            except ValueError as err:
                raise web.HTTPBadRequest(text="Invalid query parameter: b64") from err
        else:
            raw_url = request.query.get("url", "").strip()
        if not raw_url:
            raise web.HTTPBadRequest(text="Missing required query parameter: b64 or url")

        entry_id = request.query.get("entry_id")
        coordinator = _get_coordinator(self.hass, entry_id)
        if coordinator is None:
            raise web.HTTPServiceUnavailable(text="MA DJ Desk integration is not ready")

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
            content_type = upstream_resp.headers.get("Content-Type", "image/jpeg")
            out_headers = {
                "Content-Type": content_type,
                "Cache-Control": "public, max-age=3600",
            }
            apply_cors_headers(out_headers, cors_origin)
            return web.Response(
                body=data,
                status=200,
                headers=out_headers,
            )
        except web.HTTPException:
            raise
        except ClientError as err:
            _LOGGER.warning("Image proxy failed for %s: %s", target_url, err)
            raise web.HTTPBadGateway(text="Failed to fetch image") from err
        finally:
            if upstream_resp is not None:
                upstream_resp.close()
