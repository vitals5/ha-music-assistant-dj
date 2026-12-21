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

    async def _resolve(uri: str, provider: str | None = None, item_id: str | None = None, start: float | None = None) -> tuple[str, dict[str, str]]:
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
