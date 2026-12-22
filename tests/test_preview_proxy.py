"""Tests for the authenticated HTTP preview & image proxy views."""

from __future__ import annotations

from collections.abc import AsyncIterator
from typing import Any
from unittest.mock import MagicMock, patch

import pytest
from aiohttp import web
from aiohttp.test_utils import make_mocked_request

from custom_components.ma_dj.const import DOMAIN
from custom_components.ma_dj.preview_proxy import MaDjImageProxyView, MaDjPreviewProxyView


class _FakeContent:
    def __init__(self, chunks: list[bytes], raise_after_first: Exception | None = None) -> None:
        self._chunks = chunks
        self._raise_after_first = raise_after_first

    async def iter_chunked(self, _size: int) -> AsyncIterator[bytes]:
        for idx, chunk in enumerate(self._chunks):
            yield chunk
            if idx == 0 and self._raise_after_first is not None:
                raise self._raise_after_first


class _FakeUpstreamResponse:
    def __init__(
        self,
        chunks: list[bytes],
        status: int = 200,
        headers: dict[str, str] | None = None,
        raise_after_first: Exception | None = None,
    ) -> None:
        self.status = status
        self.headers = headers or {
            "Content-Type": "audio/aac",
            "Accept-Ranges": "bytes",
            "Content-Length": str(sum(len(c) for c in chunks)),
        }
        self.content = _FakeContent(chunks, raise_after_first)
        self.closed = False

    async def text(self) -> str:
        return ""

    async def read(self) -> bytes:
        return b"".join(self.content._chunks)

    def close(self) -> None:
        self.closed = True


def _fake_coordinator() -> Any:
    coord = MagicMock()
    coord.ma_url = "http://ma.local:8095"
    coord.ma_token = "tok123"
    coord.check_preview_conflict.return_value = None
    coord.is_live_preview_target.return_value = False

    async def _resolve(
        uri: str,
        provider: str | None = None,
        item_id: str | None = None,
        start: float | None = None,
        duration: int = 30,
        *,
        live: bool = False,
    ) -> tuple[str, dict[str, str]]:
        return "http://ma.local:8095/preview?token=abc", {"Authorization": "Bearer tok123"}

    coord.async_resolve_preview_url = _resolve
    return coord


def test_proxy_views_require_auth(hass: Any) -> None:
    assert MaDjPreviewProxyView(hass).requires_auth is True
    assert MaDjImageProxyView(hass).requires_auth is True


async def test_preview_proxy_missing_uri_returns_400(hass: Any) -> None:
    hass.data[DOMAIN] = {"e1": _fake_coordinator()}
    view = MaDjPreviewProxyView(hass)
    req = make_mocked_request("GET", "/api/ma_dj/preview")
    with pytest.raises(web.HTTPBadRequest):
        await view.get(req)


async def test_preview_proxy_streams_chunks_and_forwards_range(hass: Any) -> None:
    hass.data[DOMAIN] = {"e1": _fake_coordinator()}
    view = MaDjPreviewProxyView(hass)

    upstream = _FakeUpstreamResponse(
        chunks=[b"chunk1-", b"chunk2"],
        status=206,
        headers={
            "Content-Type": "audio/aac",
            "Accept-Ranges": "bytes",
            "Content-Range": "bytes 0-12/100",
            "Content-Length": "13",
        },
    )
    captured_calls: list[tuple[str, dict[str, str]]] = []

    class _FakeSession:
        async def get(self, url: str, headers: dict[str, str] | None = None) -> _FakeUpstreamResponse:
            captured_calls.append((url, dict(headers or {})))
            return upstream

    req = make_mocked_request(
        "GET",
        "/api/ma_dj/preview?uri=spotify://track/t1&start=12.5",
        headers={"Range": "bytes=0-12"},
    )
    written: list[bytes] = []

    async def _fake_prepare(self: Any, _req: Any) -> None:
        self._prepared = True

    async def _fake_write(self: Any, data: bytes) -> None:
        written.append(data)

    async def _fake_eof(self: Any) -> None:
        pass

    with (
        patch("custom_components.ma_dj.preview_proxy.async_get_clientsession", return_value=_FakeSession()),
        patch.object(web.StreamResponse, "prepare", _fake_prepare),
        patch.object(web.StreamResponse, "write", _fake_write),
        patch.object(web.StreamResponse, "write_eof", _fake_eof),
    ):
        resp = await view.get(req)

    assert resp.status == 206
    assert resp.headers["Content-Type"] == "audio/aac"
    assert resp.headers["Accept-Ranges"] == "bytes"
    assert resp.headers["Content-Range"] == "bytes 0-12/100"
    assert captured_calls[0][0] == "http://ma.local:8095/preview?token=abc"
    assert captured_calls[0][1]["Range"] == "bytes=0-12"
    assert b"".join(written) == b"chunk1-chunk2"
    assert upstream.closed is True


async def test_preview_proxy_closes_upstream_on_client_abort(hass: Any) -> None:
    hass.data[DOMAIN] = {"e1": _fake_coordinator()}
    view = MaDjPreviewProxyView(hass)
    upstream = _FakeUpstreamResponse(chunks=[b"a", b"b"])

    class _FakeSession:
        async def get(self, url: str, headers: dict[str, str] | None = None) -> _FakeUpstreamResponse:
            return upstream

    req = make_mocked_request("GET", "/api/ma_dj/preview?uri=spotify://track/t1")

    async def _fake_prepare(self: Any, _req: Any) -> None:
        self._prepared = True

    async def _abort_write(self: Any, _data: bytes) -> None:
        raise ConnectionResetError("client closed socket")

    with (
        patch("custom_components.ma_dj.preview_proxy.async_get_clientsession", return_value=_FakeSession()),
        patch.object(web.StreamResponse, "prepare", _fake_prepare),
        patch.object(web.StreamResponse, "write", _abort_write),
    ):
        resp = await view.get(req)

    assert resp is not None
    assert upstream.closed is True


async def test_image_proxy_blocks_external_hosts(hass: Any) -> None:
    hass.data[DOMAIN] = {"e1": _fake_coordinator()}
    view = MaDjImageProxyView(hass)
    req = make_mocked_request("GET", "/api/ma_dj/image?url=http://169.254.169.254/latest/meta-data/")
    with pytest.raises(web.HTTPForbidden):
        await view.get(req)


async def test_image_proxy_b64_roundtrip_with_yarl_signing(hass: Any) -> None:
    import base64

    from yarl import URL

    hass.data[DOMAIN] = {"e1": _fake_coordinator()}
    view = MaDjImageProxyView(hass)

    raw_ma = "http://ma.local:8095/imageproxy?path=https%253A%252F%252Fi.scdn.co%252Fimage%252Fab676&provider=spotify&size=256"
    b64 = base64.urlsafe_b64encode(raw_ma.encode("utf-8")).decode("ascii").rstrip("=")
    path = f"/api/ma_dj/image?b64={b64}"

    # Verify exact HA Core async_sign_path / async_validate_signed_request yarl round-trip
    u1 = URL(path)
    p1 = [list(itm) for itm in u1.query.items()]
    signed_url = u1.with_query(list(u1.query.items()) + [("authSig", "SIG")])
    signed_str = f"{signed_url.path}?{signed_url.query_string}"
    u2 = URL(signed_str)
    p2 = [list(itm) for itm in u2.query.items() if itm[0] != "authSig"]
    assert p1 == p2

    upstream = _FakeUpstreamResponse(chunks=[b"JPEGDATA"], headers={"Content-Type": "image/jpeg"})
    captured_urls: list[str] = []

    class _FakeSession:
        async def get(self, url: str, headers: dict[str, str] | None = None) -> _FakeUpstreamResponse:
            captured_urls.append(url)
            return upstream

    req = make_mocked_request("GET", signed_str)
    with patch("custom_components.ma_dj.preview_proxy.async_get_clientsession", return_value=_FakeSession()):
        resp = await view.get(req)

    assert resp.status == 200
    assert resp.body == b"JPEGDATA"
    assert captured_urls == [raw_ma]
    assert upstream.closed is True


async def test_preview_proxy_b64_roundtrip_with_special_uri(hass: Any) -> None:
    import base64
    import json

    from yarl import URL

    coord = _fake_coordinator()
    seen_uris: list[tuple[str, str | None, str | None]] = []

    async def _resolve(
        uri: str,
        provider: str | None = None,
        item_id: str | None = None,
        start: float | None = None,
        duration: int = 30,
        *,
        live: bool = False,
    ) -> tuple[str, dict[str, str]]:
        seen_uris.append((uri, provider, item_id))
        return "http://ma.local:8095/preview?token=xyz", {"Authorization": "Bearer tok123"}

    coord.async_resolve_preview_url = _resolve
    hass.data[DOMAIN] = {"e1": coord}
    view = MaDjPreviewProxyView(hass)

    payload = {
        "uri": "filesystem://track/100% Pure & Loud #1.flac",
        "provider": "filesystem",
        "item_id": "100% Pure & Loud #1.flac",
    }
    b64 = base64.urlsafe_b64encode(json.dumps(payload).encode("utf-8")).decode("ascii").rstrip("=")
    path = f"/api/ma_dj/preview?b64={b64}"

    # Verify exact HA Core async_sign_path / async_validate_signed_request yarl round-trip
    u1 = URL(path)
    p1 = [list(itm) for itm in u1.query.items()]
    signed_url = u1.with_query(list(u1.query.items()) + [("authSig", "SIG")])
    signed_str = f"{signed_url.path}?{signed_url.query_string}"
    u2 = URL(signed_str)
    p2 = [list(itm) for itm in u2.query.items() if itm[0] != "authSig"]
    assert p1 == p2

    upstream = _FakeUpstreamResponse(chunks=[b"AUDIO"])

    class _FakeSession:
        async def get(self, url: str, headers: dict[str, str] | None = None) -> _FakeUpstreamResponse:
            return upstream

    req = make_mocked_request("GET", signed_str)

    async def _fake_prepare(self: Any, _req: Any) -> None:
        self._prepared = True

    async def _fake_write(self: Any, _data: bytes) -> None:
        pass

    async def _fake_eof(self: Any) -> None:
        pass

    with (
        patch("custom_components.ma_dj.preview_proxy.async_get_clientsession", return_value=_FakeSession()),
        patch.object(web.StreamResponse, "prepare", _fake_prepare),
        patch.object(web.StreamResponse, "write", _fake_write),
        patch.object(web.StreamResponse, "write_eof", _fake_eof),
    ):
        resp = await view.get(req)

    assert resp.status == 200
    assert seen_uris == [(payload["uri"], payload["provider"], payload["item_id"])]
    assert upstream.closed is True


async def test_proxy_invalid_b64_returns_400(hass: Any) -> None:
    hass.data[DOMAIN] = {"e1": _fake_coordinator()}
    with pytest.raises(web.HTTPBadRequest):
        await MaDjImageProxyView(hass).get(make_mocked_request("GET", "/api/ma_dj/image?b64=!!!not-b64!!!"))
    with pytest.raises(web.HTTPBadRequest):
        await MaDjPreviewProxyView(hass).get(make_mocked_request("GET", "/api/ma_dj/preview?b64=!!!not-b64!!!"))


async def test_preview_proxy_caches_chunked_clip_for_range_seek(hass: Any) -> None:
    hass.data[DOMAIN] = {"e1": _fake_coordinator()}
    view = MaDjPreviewProxyView(hass)

    # First upstream response mimics MA's chunked AAC preview (no Content-Length)
    upstream = _FakeUpstreamResponse(
        chunks=[b"01234", b"56789"],
        status=200,
        headers={"Content-Type": "audio/aac"},
    )
    fetch_count = 0

    class _FakeSession:
        async def get(self, url: str, headers: dict[str, str] | None = None) -> _FakeUpstreamResponse:
            nonlocal fetch_count
            fetch_count += 1
            return upstream

    async def _fake_prepare(self: Any, _req: Any) -> None:
        self._prepared = True

    async def _fake_write(self: Any, _data: bytes) -> None:
        pass

    async def _fake_eof(self: Any) -> None:
        pass

    with (
        patch("custom_components.ma_dj.preview_proxy.async_get_clientsession", return_value=_FakeSession()),
        patch.object(web.StreamResponse, "prepare", _fake_prepare),
        patch.object(web.StreamResponse, "write", _fake_write),
        patch.object(web.StreamResponse, "write_eof", _fake_eof),
    ):
        resp1 = await view.get(make_mocked_request("GET", "/api/ma_dj/preview?uri=spotify://track/t1"))
        resp2 = await view.get(
            make_mocked_request(
                "GET",
                "/api/ma_dj/preview?uri=spotify://track/t1",
                headers={"Range": "bytes=2-5"},
            )
        )

    assert resp1.status == 200
    assert resp1.body == b"0123456789"
    assert resp1.headers["Content-Length"] == "10"
    assert resp1.headers["Accept-Ranges"] == "bytes"
    assert upstream.closed is True
    assert fetch_count == 1
    assert resp2.status == 206
    assert resp2.body == b"2345"
    assert resp2.headers["Content-Range"] == "bytes 2-5/10"
    assert resp2.headers["Content-Length"] == "4"
    assert resp2.headers["Accept-Ranges"] == "bytes"


async def test_preview_proxy_first_request_with_range_on_chunked_clip_returns_206(hass: Any) -> None:
    hass.data[DOMAIN] = {"e1": _fake_coordinator()}
    view = MaDjPreviewProxyView(hass)

    upstream = _FakeUpstreamResponse(
        chunks=[b"01234", b"56789"],
        status=200,
        headers={"Content-Type": "audio/aac"},
    )

    class _FakeSession:
        async def get(self, url: str, headers: dict[str, str] | None = None) -> _FakeUpstreamResponse:
            return upstream

    with patch("custom_components.ma_dj.preview_proxy.async_get_clientsession", return_value=_FakeSession()):
        resp = await view.get(
            make_mocked_request(
                "GET",
                "/api/ma_dj/preview?uri=spotify://track/t1",
                headers={"Range": "bytes=0-4"},
            )
        )

    assert resp.status == 206
    assert resp.body == b"01234"
    assert resp.headers["Content-Range"] == "bytes 0-4/10"
    assert resp.headers["Content-Length"] == "5"
    assert resp.headers["Accept-Ranges"] == "bytes"
    assert upstream.closed is True


async def test_preview_proxy_close_active_previews_aborts_inflight_upstream(hass: Any) -> None:
    import asyncio

    hass.data[DOMAIN] = {"e1": _fake_coordinator()}
    view = MaDjPreviewProxyView(hass)
    first_chunk_read = asyncio.Event()
    never_set = asyncio.Event()

    class _HangingContent:
        async def iter_chunked(self, _size: int) -> AsyncIterator[bytes]:
            yield b"first"
            first_chunk_read.set()
            await never_set.wait()

    class _HangingUpstream:
        def __init__(self) -> None:
            self.status = 200
            self.headers = {"Content-Type": "audio/aac"}
            self.content = _HangingContent()
            self.closed = False

        async def text(self) -> str:
            return ""

        def close(self) -> None:
            self.closed = True

    upstream = _HangingUpstream()

    class _FakeSession:
        async def get(self, url: str, headers: dict[str, str] | None = None) -> _HangingUpstream:
            return upstream

    req = make_mocked_request("GET", "/api/ma_dj/preview?uri=spotify://track/t1")
    with patch("custom_components.ma_dj.preview_proxy.async_get_clientsession", return_value=_FakeSession()):
        task = asyncio.create_task(view.get(req))
        await asyncio.wait_for(first_chunk_read.wait(), timeout=2.0)
        assert len(view._active_upstreams) == 1
        assert len(view._active_tasks) == 1

        await view.async_close_active_previews()
        with pytest.raises(asyncio.CancelledError):
            await task

    assert upstream.closed is True
    assert view._active_upstreams == set()
    assert view._active_tasks == set()


async def test_preview_proxy_caches_windows_separately_and_exposes_window_headers(hass: Any) -> None:
    coord = _fake_coordinator()
    resolved_starts: list[tuple[float | None, int]] = []

    async def _resolve(
        uri: str,
        provider: str | None = None,
        item_id: str | None = None,
        start: float | None = None,
        duration: int = 30,
        *,
        live: bool = False,
    ) -> tuple[str, dict[str, str]]:
        resolved_starts.append((start, duration))
        return f"http://ma.local:8095/preview?token=w_{start}_{duration}", {"Authorization": "Bearer tok123"}

    coord.async_resolve_preview_url = _resolve
    hass.data[DOMAIN] = {"e1": coord}
    view = MaDjPreviewProxyView(hass)
    fetch_count = 0

    class _FakeSession:
        async def get(self, url: str, headers: dict[str, str] | None = None) -> _FakeUpstreamResponse:
            nonlocal fetch_count
            fetch_count += 1
            if "w_78_30" in url:
                return _FakeUpstreamResponse(
                    chunks=[b"BBBB"],
                    status=200,
                    headers={
                        "Content-Type": "audio/aac",
                        "X-Preview-Start": "78",
                        "X-Preview-Duration": "30",
                    },
                )
            return _FakeUpstreamResponse(
                chunks=[b"AAAA"],
                status=200,
                headers={
                    "Content-Type": "audio/aac",
                    "X-Preview-Start": "0",
                    "X-Preview-Duration": "30",
                },
            )

    with patch("custom_components.ma_dj.preview_proxy.async_get_clientsession", return_value=_FakeSession()):
        resp0 = await view.get(make_mocked_request("GET", "/api/ma_dj/preview?uri=spotify://track/t1&start=0&duration=30"))
        resp78 = await view.get(make_mocked_request("GET", "/api/ma_dj/preview?uri=spotify://track/t1&start=78&duration=30"))
        resp78_cached = await view.get(make_mocked_request("GET", "/api/ma_dj/preview?uri=spotify://track/t1&start=78&duration=30"))

    assert fetch_count == 2
    assert resolved_starts == [(0, 30), (78, 30)]
    assert resp0.body == b"AAAA"
    assert resp0.headers["X-Preview-Start"] == "0"
    assert resp0.headers["X-Preview-Duration"] == "30"
    assert resp78.body == b"BBBB"
    assert resp78.headers["X-Preview-Start"] == "78"
    assert resp78.headers["X-Preview-Duration"] == "30"
    assert resp78_cached.body == b"BBBB"
    assert resp78_cached.headers["X-Preview-Start"] == "78"


async def test_preview_proxy_maps_upstream_400_to_http_400(hass: Any) -> None:
    hass.data[DOMAIN] = {"e1": _fake_coordinator()}
    view = MaDjPreviewProxyView(hass)
    upstream = _FakeUpstreamResponse(chunks=[], status=400, headers={"Content-Type": "text/plain"})

    async def _text() -> str:
        return "Cannot seek source"

    upstream.text = _text  # type: ignore[method-assign]

    class _FakeSession:
        async def get(self, url: str, headers: dict[str, str] | None = None) -> _FakeUpstreamResponse:
            return upstream

    with (
        patch("custom_components.ma_dj.preview_proxy.async_get_clientsession", return_value=_FakeSession()),
        pytest.raises(web.HTTPBadRequest),
    ):
        await view.get(make_mocked_request("GET", "/api/ma_dj/preview?uri=spotify://track/t1&start=60"))

    assert upstream.closed is True
