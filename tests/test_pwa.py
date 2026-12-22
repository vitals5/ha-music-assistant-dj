"""Tests for standalone PWA asset serving, CORS helpers, and OAuth2 token proxy."""

from __future__ import annotations

import struct
import sys
import types
from pathlib import Path
from unittest.mock import AsyncMock, MagicMock

import pytest
from aiohttp import web

from custom_components.ma_dj.const import FRONTEND_DIR, PWA_DIR, PWA_OAUTH_TOKEN_PATH
from custom_components.ma_dj.pwa import (
    MaDjOAuthTokenView,
    async_register_pwa_views,
    resolve_allowed_cors_origin,
    resolve_pwa_asset,
)


def _fake_request(
    *,
    headers: dict[str, str] | None = None,
    scheme: str = "https",
    host: str = "ha.example.com",
    form: dict[str, str] | None = None,
    app: dict | None = None,
) -> MagicMock:
    req = MagicMock()
    req.headers = headers or {}
    req.scheme = scheme
    req.host = host
    req.post = AsyncMock(return_value=form or {})
    req.app = app if app is not None else types.SimpleNamespace()
    return req


def test_resolve_pwa_asset_single_source_and_traversal_blocked():
    pwa = Path(PWA_DIR)
    frontend = Path(FRONTEND_DIR)

    # Single-source serving of ma-dj-panel.js
    panel = resolve_pwa_asset(pwa, frontend, "ma-dj-panel.js")
    assert panel is not None
    assert panel[0] == (frontend / "ma-dj-panel.js").resolve()
    assert panel[2] == "no-cache"

    # Service worker carries Service-Worker-Allowed header
    sw = resolve_pwa_asset(pwa, frontend, "sw.js")
    assert sw is not None
    assert sw[3]["Service-Worker-Allowed"] == "/ma-dj-app/"

    # Path traversal and null bytes blocked
    assert resolve_pwa_asset(pwa, frontend, "../ma-dj-panel.js") is None
    assert resolve_pwa_asset(pwa, frontend, "/etc/passwd") is None
    assert resolve_pwa_asset(pwa, frontend, "foo\x00.js") is None
    assert resolve_pwa_asset(pwa, frontend, "../../const.py") is None


def test_resolve_allowed_cors_origin_strict():
    assert resolve_allowed_cors_origin(_fake_request()) == ""
    assert (
        resolve_allowed_cors_origin(
            _fake_request(headers={"Origin": "https://ma-dj.vs-net.uk"})
        )
        == "https://ma-dj.vs-net.uk"
    )
    assert (
        resolve_allowed_cors_origin(
            _fake_request(headers={"Origin": "https://vitals5.github.io"})
        )
        == "https://vitals5.github.io"
    )
    assert (
        resolve_allowed_cors_origin(
            _fake_request(headers={"Origin": "https://ha.example.com"})
        )
        == "https://ha.example.com"
    )
    assert (
        resolve_allowed_cors_origin(_fake_request(headers={"Origin": "https://evil.example"}))
        is None
    )


async def test_oauth_token_view_strict_cors_and_delegation():
    view = MaDjOAuthTokenView()

    # Denied origin preflight
    denied_opts = await view.options(_fake_request(headers={"Origin": "https://evil.example"}))
    assert denied_opts.status == 403

    # Allowed origin preflight
    ok_opts = await view.options(_fake_request(headers={"Origin": "https://ma-dj.vs-net.uk"}))
    assert ok_opts.status == 204
    assert ok_opts.headers["Access-Control-Allow-Origin"] == "https://ma-dj.vs-net.uk"

    # Mismatched client_id for hosted origin
    mismatch = await view.post(
        _fake_request(
            headers={"Origin": "https://ma-dj.vs-net.uk"},
            form={"grant_type": "authorization_code", "code": "c1", "client_id": "https://evil.example/"},
        )
    )
    assert mismatch.status == 403
    assert mismatch.headers["Access-Control-Allow-Origin"] == "https://ma-dj.vs-net.uk"

    # Delegates to native /auth/token handler and attaches CORS header
    fake_route = types.SimpleNamespace(
        method="POST",
        handler=AsyncMock(return_value=web.json_response({"access_token": "tok"})),
    )
    fake_router = types.SimpleNamespace(get=lambda name: [fake_route] if name == "api:auth:token" else None)
    ok_post = await view.post(
        _fake_request(
            headers={"Origin": "https://ma-dj.vs-net.uk"},
            form={
                "grant_type": "authorization_code",
                "code": "c1",
                "client_id": "https://ma-dj.vs-net.uk/",
            },
            app=types.SimpleNamespace(router=fake_router),
        )
    )
    assert ok_post.status == 200
    assert ok_post.headers["Access-Control-Allow-Origin"] == "https://ma-dj.vs-net.uk"

    # Preserves CORS header on HTTPException raised by /auth/token
    err_route = types.SimpleNamespace(
        method="POST",
        handler=AsyncMock(side_effect=web.HTTPBadRequest(text="bad grant")),
    )
    err_router = types.SimpleNamespace(get=lambda name: [err_route] if name == "api:auth:token" else None)
    with pytest.raises(web.HTTPBadRequest) as exc_info:
        await view.post(
            _fake_request(
                headers={"Origin": "https://ma-dj.vs-net.uk"},
                form={
                    "grant_type": "refresh_token",
                    "refresh_token": "r1",
                    "client_id": "https://ma-dj.vs-net.uk/",
                },
                app=types.SimpleNamespace(router=err_router),
            )
        )
    assert exc_info.value.headers["Access-Control-Allow-Origin"] == "https://ma-dj.vs-net.uk"


def test_oauth_token_view_register_bypasses_aiohttp_cors():
    view = MaDjOAuthTokenView()
    hass = MagicMock()
    added: list[tuple[str, str, object]] = []

    def _fake_factory(h, v, fn):
        return ("wrapped", fn)

    def _trap_cors(_route):
        raise AssertionError("aiohttp_cors must not wrap MaDjOAuthTokenView")

    class _FakeRouter:
        def add_route(self, method, url, handler):
            added.append((method, url, handler))
            return types.SimpleNamespace(method=method, url=url, handler=handler)

    fake_helpers = types.ModuleType("homeassistant.helpers")
    fake_helpers.__path__ = []
    fake_helpers_http = types.ModuleType("homeassistant.helpers.http")
    fake_helpers_http.request_handler_factory = _fake_factory

    saved = {
        name: sys.modules.get(name)
        for name in ("homeassistant.helpers.http",)
    }
    try:
        sys.modules["homeassistant.helpers.http"] = fake_helpers_http
        routes = view.register(
            hass,
            {"allow_all_cors": _trap_cors, "allow_configured_cors": _trap_cors},
            _FakeRouter(),
        )
    finally:
        for name, prev in saved.items():
            if prev is None:
                sys.modules.pop(name, None)
            else:
                sys.modules[name] = prev

    assert len(routes) == 2
    assert [(m, u) for m, u, _ in added] == [
        ("post", PWA_OAUTH_TOKEN_PATH),
        ("options", PWA_OAUTH_TOKEN_PATH),
    ]


def test_async_register_pwa_views_ordering_and_idempotency(hass):
    registered: list[str] = []
    hass.http.register_view = MagicMock(side_effect=lambda v: registered.append(v.url))

    async_register_pwa_views(hass)
    assert registered == [
        "/ma-dj-app/oauth/token",
        "/ma-dj-app",
        "/ma-dj-app/",
        "/ma-dj-app/guest/",
        "/ma-dj-app/guest",
        "/ma-dj-app/{filename:.*}",
    ]
    async_register_pwa_views(hass)
    assert len(registered) == 6


def test_bundled_pwa_assets_integrity():
    pwa_dir = Path(PWA_DIR)
    for fname in (
        "index.html",
        "manifest.webmanifest",
        "sw.js",
        "pwa-app.js",
        "favicon.svg",
        "apple-touch-icon.png",
        "pwa-192x192.png",
        "pwa-512x512.png",
        "pwa-maskable-512x512.png",
    ):
        assert (pwa_dir / fname).is_file(), f"Missing {fname}"

    expected_sizes = {
        "apple-touch-icon.png": (180, 180),
        "pwa-192x192.png": (192, 192),
        "pwa-512x512.png": (512, 512),
        "pwa-maskable-512x512.png": (512, 512),
    }
    for fname, exp in expected_sizes.items():
        raw = (pwa_dir / fname).read_bytes()
        assert raw[:8] == b"\x89PNG\r\n\x1a\n"
        w, h = struct.unpack(">II", raw[16:24])
        assert (w, h) == exp
