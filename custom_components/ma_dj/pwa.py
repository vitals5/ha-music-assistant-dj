"""Standalone PWA hosting, shared strict CORS helpers, and OAuth2 token proxy."""

from __future__ import annotations

import importlib
import mimetypes
from pathlib import Path
from typing import Any

try:
    from aiohttp import web
except ImportError:  # pragma: no cover - allows unit tests without aiohttp installed
    web = None  # type: ignore[assignment]

from homeassistant.components.http import HomeAssistantView
from homeassistant.core import HomeAssistant

from .const import (
    DATA_PWA_VIEWS_REGISTERED,
    FRONTEND_DIR,
    OFFICIAL_PWA_ORIGINS,
    PANEL_JS_FILENAME,
    PWA_DIR,
    PWA_OAUTH_TOKEN_PATH,
    PWA_URL_PATH,
)

_MIME_TYPES: dict[str, str] = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".webmanifest": "application/manifest+json; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".ico": "image/x-icon",
    ".woff2": "font/woff2",
}


def resolve_allowed_cors_origin(request: Any) -> str | None:
    """Return allowed CORS origin, '' if no Origin header is present, or None if denied."""
    raw = request.headers.get("Origin") if hasattr(request, "headers") else None
    if not raw:
        return ""
    origin = str(raw).strip().rstrip("/")
    if not origin:
        return ""
    if origin in OFFICIAL_PWA_ORIGINS:
        return origin
    scheme = getattr(request, "scheme", "")
    host = getattr(request, "host", "")
    if isinstance(host, str) and host and (
        origin == f"{scheme}://{host}" or origin == f"https://{host}"
    ):
        return origin
    return None


def apply_cors_headers(
    headers: dict[str, str] | Any,
    origin: str,
    *,
    allow_credentials: bool = False,
    allow_methods: str | None = None,
    allow_headers: str | None = None,
    expose_headers: str | None = None,
    max_age: str | None = None,
) -> None:
    """Attach strict CORS headers when an allowed Origin is present."""
    if not origin:
        return
    headers["Access-Control-Allow-Origin"] = origin
    existing_vary = headers.get("Vary", "")
    vary_parts = [part.strip() for part in existing_vary.split(",") if part.strip()]
    if "Origin" not in vary_parts:
        vary_parts.append("Origin")
        headers["Vary"] = ", ".join(vary_parts)
    if allow_credentials:
        headers["Access-Control-Allow-Credentials"] = "true"
    if allow_methods:
        headers["Access-Control-Allow-Methods"] = allow_methods
    if allow_headers:
        headers["Access-Control-Allow-Headers"] = allow_headers
    if expose_headers:
        headers["Access-Control-Expose-Headers"] = expose_headers
    if max_age:
        headers["Access-Control-Max-Age"] = max_age


def wrap_view_handler(hass: HomeAssistant, view: HomeAssistantView, handler: Any) -> Any:
    """Wrap a view method with HA's request_handler_factory across HA versions."""
    for mod_name in ("homeassistant.helpers.http", "homeassistant.components.http.view"):
        try:
            mod = importlib.import_module(mod_name)
        except (ImportError, ModuleNotFoundError):
            continue
        factory = getattr(mod, "request_handler_factory", None)
        if callable(factory):
            return factory(hass, view, handler)
    return handler


def resolve_pwa_asset(
    pwa_dir: Path, frontend_dir: Path, rel_path: str
) -> tuple[Path, str, str, dict[str, str]] | None:
    """Safely resolve a static asset path for the same-origin standalone PWA."""
    if not rel_path or rel_path.startswith("/") or rel_path.startswith("\\"):
        return None
    if "\x00" in rel_path:
        return None

    parts = rel_path.split("/")
    if any(part in ("", ".", "..") for part in parts):
        return None

    # Single-source serving of the main Host DJ Desk panel bundle from frontend_dir
    if rel_path == PANEL_JS_FILENAME:
        frontend_base = frontend_dir.resolve()
        try:
            candidate = (frontend_base / PANEL_JS_FILENAME).resolve()
        except (OSError, ValueError):
            return None
        if not candidate.is_relative_to(frontend_base) or not candidate.is_file():
            return None
        return (candidate, "application/javascript; charset=utf-8", "no-cache", {})

    base = pwa_dir.resolve()
    try:
        candidate = (base / rel_path).resolve()
    except (OSError, ValueError):
        return None

    if not candidate.is_relative_to(base) or not candidate.is_file():
        return None

    suffix = candidate.suffix.lower()
    content_type = _MIME_TYPES.get(suffix)
    if content_type is None:
        guessed, _ = mimetypes.guess_type(candidate.name)
        content_type = guessed or "application/octet-stream"

    name = candidate.name
    is_mutable = name in (
        "index.html",
        "sw.js",
        "manifest.webmanifest",
        "pwa-app.js",
        "ma-dj-guest.js",
        PANEL_JS_FILENAME,
    )
    cache_control = "no-cache" if is_mutable else "public, max-age=86400"

    extra_headers: dict[str, str] = {}
    if rel_path == "sw.js":
        extra_headers["Service-Worker-Allowed"] = f"{PWA_URL_PATH}/"

    return (candidate, content_type, cache_control, extra_headers)


async def _serve_pwa_file(
    hass: HomeAssistant, pwa_dir: Path, frontend_dir: Path, rel_path: str
) -> web.Response:
    """Serve a resolved PWA asset without blocking the HA event loop."""
    resolved = resolve_pwa_asset(pwa_dir, frontend_dir, rel_path)
    if resolved is None:
        return web.Response(status=404, text="Not found")
    file_path, content_type, cache_control, extra_headers = resolved
    body = await hass.async_add_executor_job(file_path.read_bytes)
    headers = {
        "Content-Type": content_type,
        "Cache-Control": cache_control,
        **extra_headers,
    }
    return web.Response(body=body, headers=headers)


class MaDjPwaRedirectView(HomeAssistantView):
    """Redirect `/ma-dj-app` to `/ma-dj-app/` preserving query params."""

    url = PWA_URL_PATH
    name = "ma_dj:pwa_redirect"
    requires_auth = False

    async def get(self, request: web.Request) -> web.StreamResponse:
        qs = f"?{request.query_string}" if request.query_string else ""
        raise web.HTTPFound(location=f"{PWA_URL_PATH}/{qs}")


class MaDjPwaIndexView(HomeAssistantView):
    """Serve the standalone PWA `index.html` at `/ma-dj-app/`."""

    url = f"{PWA_URL_PATH}/"
    name = "ma_dj:pwa_index"
    requires_auth = False

    def __init__(self, pwa_dir: Path, frontend_dir: Path) -> None:
        self._pwa_dir = pwa_dir
        self._frontend_dir = frontend_dir

    async def get(self, request: web.Request) -> web.Response:
        hass: HomeAssistant = request.app["hass"]
        return await _serve_pwa_file(hass, self._pwa_dir, self._frontend_dir, "index.html")


class MaDjPwaGuestRedirectView(HomeAssistantView):
    """Redirect `/ma-dj-app/guest/` to `/ma-dj-app/guest` so relative `./` assets resolve."""

    url = f"{PWA_URL_PATH}/guest/"
    name = "ma_dj:pwa_guest_redirect"
    requires_auth = False

    async def get(self, request: web.Request) -> web.StreamResponse:
        qs = f"?{request.query_string}" if request.query_string else ""
        raise web.HTTPFound(location=f"{PWA_URL_PATH}/guest{qs}")


class MaDjPwaGuestIndexView(HomeAssistantView):
    """Serve the standalone PWA `index.html` at `/ma-dj-app/guest`."""

    url = f"{PWA_URL_PATH}/guest"
    name = "ma_dj:pwa_guest_index"
    requires_auth = False

    def __init__(self, pwa_dir: Path, frontend_dir: Path) -> None:
        self._pwa_dir = pwa_dir
        self._frontend_dir = frontend_dir

    async def get(self, request: web.Request) -> web.Response:
        hass: HomeAssistant = request.app["hass"]
        return await _serve_pwa_file(hass, self._pwa_dir, self._frontend_dir, "index.html")


class MaDjPwaAssetView(HomeAssistantView):
    """Serve standalone PWA manifest, service worker, icons, and scripts."""

    url = f"{PWA_URL_PATH}/{{filename:.*}}"
    name = "ma_dj:pwa_asset"
    requires_auth = False

    def __init__(self, pwa_dir: Path, frontend_dir: Path) -> None:
        self._pwa_dir = pwa_dir
        self._frontend_dir = frontend_dir

    async def get(self, request: web.Request, filename: str) -> web.Response:
        hass: HomeAssistant = request.app["hass"]
        target = filename if filename else "index.html"
        return await _serve_pwa_file(hass, self._pwa_dir, self._frontend_dir, target)


def _find_ha_token_handler(app: Any) -> Any:
    """Locate Home Assistant's native POST /auth/token route handler."""
    router = getattr(app, "router", None)
    if router is None:
        return None
    named = router.get("api:auth:token") if hasattr(router, "get") else None
    if named is not None:
        for route in named:
            if getattr(route, "method", "").upper() == "POST":
                return route.handler
    if hasattr(router, "resources"):
        for resource in router.resources():
            if getattr(resource, "canonical", None) == "/auth/token":
                for route in resource:
                    if getattr(route, "method", "").upper() == "POST":
                        return route.handler
    return None


class MaDjOAuthTokenView(HomeAssistantView):
    """Zero-config CORS proxy delegating OAuth2 token requests to HA's /auth/token."""

    url = PWA_OAUTH_TOKEN_PATH
    name = "ma_dj:pwa_oauth_token"
    requires_auth = False

    async def options(self, request: web.Request) -> web.Response:
        origin = resolve_allowed_cors_origin(request)
        if origin is None:
            return web.Response(status=403, text="Origin not allowed")
        headers: dict[str, str] = {}
        apply_cors_headers(
            headers,
            origin,
            allow_methods="POST, OPTIONS",
            allow_headers="Content-Type",
            max_age="86400",
        )
        return web.Response(status=204, headers=headers)

    async def post(self, request: web.Request) -> web.StreamResponse:
        origin = resolve_allowed_cors_origin(request)
        if origin is None:
            return web.Response(status=403, text="Origin not allowed")

        form = await request.post()
        grant_type = str(form.get("grant_type") or "").strip()
        action = str(form.get("action") or "").strip()
        if grant_type not in ("authorization_code", "refresh_token") and action != "revoke":
            resp = web.Response(status=400, text="Unsupported OAuth request")
            apply_cors_headers(resp.headers, origin)
            return resp

        if (
            grant_type in ("authorization_code", "refresh_token")
            and origin in OFFICIAL_PWA_ORIGINS
        ):
            client_id = str(form.get("client_id") or "").strip().rstrip("/")
            if client_id != origin:
                resp = web.Response(status=403, text="Invalid client_id for origin")
                apply_cors_headers(resp.headers, origin)
                return resp

        handler = _find_ha_token_handler(request.app)
        if handler is None:
            resp = web.Response(status=503, text="Home Assistant token endpoint unavailable")
            apply_cors_headers(resp.headers, origin)
            return resp

        try:
            resp = await handler(request)
        except web.HTTPException as exc:
            apply_cors_headers(exc.headers, origin)
            raise
        apply_cors_headers(resp.headers, origin)
        return resp

    def register(self, hass: HomeAssistant, app: Any, router: Any) -> list[Any]:
        """Register POST and OPTIONS routes with custom strict CORS handling."""
        routes: list[Any] = []
        for method in ("post", "options"):
            handler = getattr(self, method, None)
            if not handler:
                continue
            wrapped = wrap_view_handler(hass, self, handler)
            routes.append(router.add_route(method, self.url, wrapped))
        return routes


def async_register_pwa_views(hass: HomeAssistant) -> None:
    """Register standalone PWA HTTP views and OAuth2 token CORS proxy (idempotent)."""
    if hass.data.get(DATA_PWA_VIEWS_REGISTERED):
        return
    if not (hasattr(hass, "http") and hasattr(hass.http, "register_view")):
        return

    pwa_dir = Path(PWA_DIR)
    frontend_dir = Path(FRONTEND_DIR)

    # Register specific routes before wildcard asset catch-all
    hass.http.register_view(MaDjOAuthTokenView())
    hass.http.register_view(MaDjPwaRedirectView())
    hass.http.register_view(MaDjPwaIndexView(pwa_dir, frontend_dir))
    hass.http.register_view(MaDjPwaGuestRedirectView())
    hass.http.register_view(MaDjPwaGuestIndexView(pwa_dir, frontend_dir))
    hass.http.register_view(MaDjPwaAssetView(pwa_dir, frontend_dir))
    hass.data[DATA_PWA_VIEWS_REGISTERED] = True
