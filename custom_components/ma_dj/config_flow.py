"""Config flow and options flow for Music Assistant DJ Desk."""

from __future__ import annotations

import asyncio
import contextlib
import logging
from typing import Any
from urllib.parse import urlparse

import voluptuous as vol
from homeassistant import config_entries
from homeassistant.core import HomeAssistant, callback
from homeassistant.data_entry_flow import FlowResult
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import (
    CONF_DEFAULT_PLAYER,
    CONF_MA_TOKEN,
    CONF_MA_URL,
    DEFAULT_PLAYER_AUTO,
    DOMAIN,
    MA_CORE_DOMAIN_PLAYER_QUEUES,
)

_LOGGER = logging.getLogger(__name__)


def normalize_ma_url(raw_url: str) -> str:
    """Validate and normalize a Music Assistant server base URL."""
    url = raw_url.strip().rstrip("/")
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise ValueError("invalid_url")
    return url


def _is_auth_error(err: Exception) -> bool:
    """Detect authentication or authorization failures without hard dependency on client errors."""
    name = type(err).__name__.lower()
    msg = str(err).lower()
    return any(
        token in name or token in msg
        for token in ("auth", "unauthorized", "forbidden", "token", "401", "403", "permission")
    )


async def async_validate_connection(
    hass: HomeAssistant,
    ma_url: str,
    ma_token: str | None = None,
) -> dict[str, Any]:
    """Validate connectivity and credentials against a Music Assistant server.

    Returns a dictionary containing `server_id`, `server_name`, and discovered
    flow/crossfade-capable `players` ({queue_id: display_name}).
    """
    normalized_url = normalize_ma_url(ma_url)
    token = ma_token.strip() if isinstance(ma_token, str) and ma_token.strip() else None

    from music_assistant_client import MusicAssistantClient

    session = async_get_clientsession(hass)
    client = MusicAssistantClient(normalized_url, session, token=token)

    try:
        async with asyncio.timeout(15):
            await client.connect()
            queues = await client.send_command("player_queues/all") or []
            # Verify core config read access (DJ settings live in player_queues core config)
            await client.send_command(
                "config/core/get", domain=MA_CORE_DOMAIN_PLAYER_QUEUES
            )
    except Exception as err:
        if _is_auth_error(err):
            raise ValueError("invalid_auth") from err
        if isinstance(err, (TimeoutError, ConnectionError, OSError)):
            raise ValueError("cannot_connect") from err
        name = type(err).__name__.lower()
        if any(k in name for k in ("connect", "serverunavailable", "clienterror", "ws")):
            raise ValueError("cannot_connect") from err
        _LOGGER.debug("Unexpected validation error: %s", err, exc_info=True)
        raise ValueError("unknown") from err
    finally:
        with contextlib.suppress(Exception):
            await client.disconnect()

    players: dict[str, str] = {}
    for q in queues:
        available = q.get("available", True) if isinstance(q, dict) else getattr(q, "available", True)
        flow_mode = q.get("flow_mode", False) if isinstance(q, dict) else getattr(q, "flow_mode", False)
        raw_cf_avail = (
            q.get("crossfade_available")
            if isinstance(q, dict)
            else getattr(q, "crossfade_available", None)
        )
        crossfade_avail = True if raw_cf_avail is None else bool(raw_cf_avail)
        queue_id = q.get("queue_id") if isinstance(q, dict) else getattr(q, "queue_id", None)
        display_name = (
            q.get("display_name", queue_id)
            if isinstance(q, dict)
            else getattr(q, "display_name", queue_id)
        )
        if queue_id and available and (flow_mode or crossfade_avail):
            players[str(queue_id)] = str(display_name or queue_id)

    server_info = getattr(client, "server_info", None)
    server_id = (
        getattr(server_info, "server_id", None)
        if server_info is not None
        else None
    ) or normalized_url
    server_name = (
        getattr(server_info, "server_name", None)
        if server_info is not None
        else None
    ) or normalized_url

    return {
        "url": normalized_url,
        "token": token or "",
        "server_id": str(server_id),
        "server_name": str(server_name),
        "players": players,
    }


def _build_player_schema(players: dict[str, str], default_player: str = DEFAULT_PLAYER_AUTO) -> vol.Schema:
    """Build voluptuous schema for selecting the default DJ player."""
    options: dict[str, str] = {DEFAULT_PLAYER_AUTO: "Auto (Active Flow Player)"}
    options.update(players)
    return vol.Schema(
        {
            vol.Optional(CONF_DEFAULT_PLAYER, default=default_player if default_player in options else DEFAULT_PLAYER_AUTO): vol.In(options),
        }
    )


class MaDjConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Handle a config flow for Music Assistant DJ Desk."""

    VERSION = 1

    def __init__(self) -> None:
        """Initialize the config flow."""
        super().__init__()
        self._validated: dict[str, Any] = {}

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Handle the initial server URL & token step."""
        errors: dict[str, str] = {}

        if user_input is not None:
            raw_url = user_input.get(CONF_MA_URL, "")
            raw_token = user_input.get(CONF_MA_TOKEN, "")
            try:
                self._validated = await async_validate_connection(
                    self.hass, raw_url, raw_token
                )
            except ValueError as err:
                error_key = str(err)
                errors["base"] = (
                    error_key
                    if error_key in ("invalid_url", "invalid_auth", "cannot_connect")
                    else "unknown"
                )
            except Exception:
                _LOGGER.exception("Unexpected error during MA DJ config validation")
                errors["base"] = "unknown"
            else:
                await self.async_set_unique_id(self._validated["server_id"])
                self._abort_if_unique_id_configured()
                return await self.async_step_player()

        schema = vol.Schema(
            {
                vol.Required(CONF_MA_URL, default=(user_input or {}).get(CONF_MA_URL, "http://homeassistant.local:8095")): str,
                vol.Optional(CONF_MA_TOKEN, default=(user_input or {}).get(CONF_MA_TOKEN, "")): str,
            }
        )
        return self.async_show_form(step_id="user", data_schema=schema, errors=errors)

    async def async_step_player(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Select the default DJ player/queue."""
        players: dict[str, str] = self._validated.get("players", {})
        if user_input is not None:
            default_player = user_input.get(CONF_DEFAULT_PLAYER, DEFAULT_PLAYER_AUTO)
            title = f"DJ Desk ({self._validated.get('server_name', self._validated['url'])})"
            return self.async_create_entry(
                title=title,
                data={
                    CONF_MA_URL: self._validated["url"],
                    CONF_MA_TOKEN: self._validated["token"],
                    CONF_DEFAULT_PLAYER: default_player,
                },
            )

        return self.async_show_form(
            step_id="player",
            data_schema=_build_player_schema(players),
        )

    @staticmethod
    @callback
    def async_get_options_flow(
        config_entry: config_entries.ConfigEntry,
    ) -> MaDjOptionsFlow:
        """Return the options flow handler."""
        return MaDjOptionsFlow(config_entry)


class MaDjOptionsFlow(config_entries.OptionsFlow):
    """Handle options flow for Music Assistant DJ Desk."""

    def __init__(self, config_entry: config_entries.ConfigEntry) -> None:
        """Initialize options flow."""
        self._config_entry = config_entry

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Manage DJ Desk options."""
        errors: dict[str, str] = {}
        current_url = self._config_entry.options.get(
            CONF_MA_URL, self._config_entry.data.get(CONF_MA_URL, "")
        )
        current_token = self._config_entry.options.get(
            CONF_MA_TOKEN, self._config_entry.data.get(CONF_MA_TOKEN, "")
        )
        current_player = self._config_entry.options.get(
            CONF_DEFAULT_PLAYER,
            self._config_entry.data.get(CONF_DEFAULT_PLAYER, DEFAULT_PLAYER_AUTO),
        )

        # Build player options from active coordinator if running
        player_options: dict[str, str] = {DEFAULT_PLAYER_AUTO: "Auto (Active Flow Player)"}
        domain_data = self.hass.data.get(DOMAIN, {})
        coordinator = domain_data.get(self._config_entry.entry_id)
        if coordinator is not None:
            for p in coordinator.get_eligible_players():
                player_options[p["queue_id"]] = p["display_name"]
        if current_player and current_player not in player_options:
            player_options[current_player] = current_player

        if user_input is not None:
            new_url = user_input.get(CONF_MA_URL, current_url)
            new_token = user_input.get(CONF_MA_TOKEN, current_token)
            new_player = user_input.get(CONF_DEFAULT_PLAYER, current_player)

            if new_url != current_url or new_token != current_token:
                try:
                    validated = await async_validate_connection(self.hass, new_url, new_token)
                    new_url = validated["url"]
                    new_token = validated["token"]
                except ValueError as err:
                    error_key = str(err)
                    errors["base"] = (
                        error_key
                        if error_key in ("invalid_url", "invalid_auth", "cannot_connect")
                        else "unknown"
                    )
                except Exception:
                    errors["base"] = "unknown"

            if not errors:
                return self.async_create_entry(
                    title="",
                    data={
                        CONF_MA_URL: new_url,
                        CONF_MA_TOKEN: new_token,
                        CONF_DEFAULT_PLAYER: new_player,
                    },
                )

        schema = vol.Schema(
            {
                vol.Optional(
                    CONF_DEFAULT_PLAYER,
                    default=current_player if current_player in player_options else DEFAULT_PLAYER_AUTO,
                ): vol.In(player_options),
                vol.Required(CONF_MA_URL, default=current_url): str,
                vol.Optional(CONF_MA_TOKEN, default=current_token): str,
            }
        )
        return self.async_show_form(step_id="init", data_schema=schema, errors=errors)
