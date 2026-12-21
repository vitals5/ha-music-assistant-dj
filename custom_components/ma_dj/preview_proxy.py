"""Authenticated HTTP proxy views for Deck B preview audio and MA cover art."""

from __future__ import annotations

import asyncio
import base64
import binascii
import json
import logging
from typing import TYPE_CHECKING
from urllib.parse import urlparse

from aiohttp import ClientConnectionResetError, ClientError, web
from homeassistant.components.http import HomeAssistantView
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import DOMAIN, IMAGE_PROXY_URL, PREVIEW_CHUNK_SIZE, PREVIEW_PROXY_URL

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


class MaDjPreviewProxyView(HomeAssistantView):
    """Stream Deck B track previews through Home Assistant (Zero-CORS, Range-aware)."""

    url = PREVIEW_PROXY_URL
    name = "api:ma_dj:preview"
    requires_auth = True

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize the preview proxy view."""
        self.hass = hass

    async def get(self, request: web.Request) -> web.StreamResponse:
        """Proxy preview audio stream from Music Assistant to the browser."""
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
            entry_id = request.query.get("entry_id") or (
                str(decoded["entry_id"]).strip() if decoded.get("entry_id") else None
            )
        else:
            uri = request.query.get("uri", "").strip()
            provider = request.query.get("provider") or None
            item_id = request.query.get("item_id") or None
            start_raw = request.query.get("start")
            entry_id = request.query.get("entry_id")

        if not uri:
            raise web.HTTPBadRequest(text="Missing required query parameter: uri")

        start_seconds: float | None = None
        if start_raw is not None and start_raw != "":
            try:
                start_seconds = float(start_raw)
                if start_seconds < 0:
                    raise ValueError("negative")
            except (TypeError, ValueError) as err:
                raise web.HTTPBadRequest(
                    text="Query parameter 'start' must be a non-negative number"
                ) from err

        coordinator = _get_coordinator(self.hass, entry_id)
        if coordinator is None:
            raise web.HTTPServiceUnavailable(text="MA DJ Desk integration is not ready")

        try:
            upstream_url, upstream_headers = await coordinator.async_resolve_preview_url(
                uri=uri,
                provider=provider,
                item_id=item_id,
                start=start_seconds,
            )
        except LookupError as err:
            raise web.HTTPNotFound(text=str(err)) from err
        except Exception as err:
            _LOGGER.warning("Failed to resolve preview URL for %s: %s", uri, err)
            raise web.HTTPBadGateway(text=f"Failed to resolve preview stream: {err}") from err

        # Forward Range header so browser <audio> can scrub immediately
        range_header = request.headers.get("Range")
        req_headers = dict(upstream_headers)
        if range_header:
            req_headers["Range"] = range_header

        session = async_get_clientsession(self.hass)
        upstream_resp = None
        resp: web.StreamResponse | None = None
        try:
            upstream_resp = await session.get(upstream_url, headers=req_headers)
            if upstream_resp.status >= 400:
                status = upstream_resp.status
                body = await upstream_resp.text()
                if status == 416:
                    raise web.HTTPRequestRangeNotSatisfiable(text=body or "Range not satisfiable")
                raise web.HTTPBadGateway(text=f"Upstream preview returned HTTP {status}")

            out_headers: dict[str, str] = {
                "Content-Type": upstream_resp.headers.get("Content-Type", "audio/aac"),
                "Accept-Ranges": upstream_resp.headers.get("Accept-Ranges", "bytes"),
                "Cache-Control": "no-store",
            }
            for passthrough in ("Content-Length", "Content-Range"):
                val = upstream_resp.headers.get(passthrough)
                if val is not None:
                    out_headers[passthrough] = val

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
                upstream_resp.close()


class MaDjImageProxyView(HomeAssistantView):
    """Proxy Music Assistant album art through Home Assistant (Zero-CORS, SSRF-safe)."""

    url = IMAGE_PROXY_URL
    name = "api:ma_dj:image"
    requires_auth = True

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize the image proxy view."""
        self.hass = hass

    async def get(self, request: web.Request) -> web.StreamResponse:
        """Fetch and return an image hosted by the configured Music Assistant server."""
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
            return web.Response(
                body=data,
                status=200,
                headers={
                    "Content-Type": content_type,
                    "Cache-Control": "public, max-age=3600",
                },
            )
        except web.HTTPException:
            raise
        except ClientError as err:
            _LOGGER.warning("Image proxy failed for %s: %s", target_url, err)
            raise web.HTTPBadGateway(text="Failed to fetch image") from err
        finally:
            if upstream_resp is not None:
                upstream_resp.close()
