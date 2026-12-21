"""Tests for the Music Assistant DJ Desk config flow."""

from __future__ import annotations

from typing import Any
from unittest.mock import patch

import pytest

from custom_components.ma_dj.config_flow import (
    MaDjConfigFlow,
    async_validate_connection,
    normalize_ma_url,
)
from tests.conftest import FakeMaClient


def test_normalize_ma_url() -> None:
    assert normalize_ma_url("http://192.168.1.10:8095/") == "http://192.168.1.10:8095"
    assert normalize_ma_url(" https://ma.example.com ") == "https://ma.example.com"
    with pytest.raises(ValueError, match="invalid_url"):
        normalize_ma_url("ws://bad-scheme:8095")
    with pytest.raises(ValueError, match="invalid_url"):
        normalize_ma_url("not-a-url")


async def test_config_flow_success(hass: Any) -> None:
    fake = FakeMaClient(
        queues=[
            {
                "queue_id": "living_room",
                "display_name": "Living Room",
                "available": True,
                "flow_mode": True,
                "crossfade_available": True,
            },
            {
                "queue_id": "no_flow",
                "display_name": "Legacy Speaker",
                "available": True,
                "flow_mode": False,
                "crossfade_available": False,
            },
        ]
    )

    flow = MaDjConfigFlow()
    flow.hass = hass

    with patch("music_assistant_client.MusicAssistantClient", return_value=fake):
        step1 = await flow.async_step_user(
            {"ma_url": "http://ma.local:8095", "ma_token": "admin-tok"}
        )

    assert step1["type"] == "form"
    assert step1["step_id"] == "player"
    assert flow._validated["players"] == {"living_room": "Living Room"}

    step2 = await flow.async_step_player({"default_player": "living_room"})
    assert step2["type"] == "create_entry"
    assert step2["data"] == {
        "ma_url": "http://ma.local:8095",
        "ma_token": "admin-tok",
        "default_player": "living_room",
    }


async def test_config_flow_invalid_url(hass: Any) -> None:
    flow = MaDjConfigFlow()
    flow.hass = hass
    result = await flow.async_step_user({"ma_url": "ftp://invalid", "ma_token": "tok"})
    assert result["type"] == "form"
    assert result["errors"]["base"] == "invalid_url"


async def test_config_flow_invalid_auth(hass: Any) -> None:
    fake = FakeMaClient()
    fake.connect_error = RuntimeError("Unauthorized: invalid access token (401)")

    flow = MaDjConfigFlow()
    flow.hass = hass
    with patch("music_assistant_client.MusicAssistantClient", return_value=fake):
        result = await flow.async_step_user(
            {"ma_url": "http://ma.local:8095", "ma_token": "bad"}
        )
    assert result["errors"]["base"] == "invalid_auth"


async def test_config_flow_cannot_connect(hass: Any) -> None:
    fake = FakeMaClient()
    fake.connect_error = ConnectionError("Connection refused")

    with (
        patch("music_assistant_client.MusicAssistantClient", return_value=fake),
        pytest.raises(ValueError, match="cannot_connect"),
    ):
        await async_validate_connection(hass, "http://ma.local:8095", "tok")
