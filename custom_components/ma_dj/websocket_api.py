"""Home Assistant WebSocket API commands for the DJ Desk panel."""

from __future__ import annotations

import logging
from datetime import timedelta
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from .const import (
    CONF_CROSSFADE_DURATION,
    CONF_CROSSFADE_ON_SKIP,
    CONF_DJ_ADAPTIVE_TRANSITIONS,
    CONF_DJ_BPM_SYNC,
    CONF_DJ_INTRO_SKIP_MAX_SECONDS,
    CONF_DJ_INTRO_SKIP_MODE,
    CONF_DJ_MODE_ENABLED,
    CONF_DJ_OUTRO_TRIM_MODE,
    CONF_DJ_TRANSITION_PRESET,
    CONF_FLOW_MASTER_LIMITER,
    DJ_INTRO_SKIP_MODES,
    DJ_OUTRO_TRIM_MODES,
    DJ_TRANSITION_PRESETS,
    DOMAIN,
    MAX_CROSSFADE_DURATION,
    MAX_INTRO_SKIP_MAX_SECONDS,
    MIN_CROSSFADE_DURATION,
    MIN_INTRO_SKIP_MAX_SECONDS,
    QUEUE_ACTIONS,
    TRANSPORT_COMMANDS,
    WS_GET_WAVEFORM,
    WS_QUEUE_ACTION,
    WS_SEEK,
    WS_SELECT_PLAYER,
    WS_SET_CONFIG,
    WS_SET_CROSSFADE,
    WS_SET_VOLUME,
    WS_SUBSCRIBE_STATE,
    WS_TRANSPORT,
    WS_TRIGGER_TRANSITION,
)
from .coordinator import MaDjCoordinator

_LOGGER = logging.getLogger(__name__)

_DJ_CONFIG_SCHEMA = vol.All(
    vol.Schema(
        {
            vol.Optional(CONF_DJ_MODE_ENABLED): bool,
            vol.Optional(CONF_FLOW_MASTER_LIMITER): bool,
            vol.Optional(CONF_CROSSFADE_ON_SKIP): bool,
            vol.Optional(CONF_CROSSFADE_DURATION): vol.All(
                vol.Coerce(int), vol.Range(min=MIN_CROSSFADE_DURATION, max=MAX_CROSSFADE_DURATION)
            ),
            vol.Optional(CONF_DJ_TRANSITION_PRESET): vol.In(DJ_TRANSITION_PRESETS),
            vol.Optional(CONF_DJ_ADAPTIVE_TRANSITIONS): bool,
            vol.Optional(CONF_DJ_BPM_SYNC): bool,
            vol.Optional(CONF_DJ_INTRO_SKIP_MODE): vol.In(DJ_INTRO_SKIP_MODES),
            vol.Optional(CONF_DJ_INTRO_SKIP_MAX_SECONDS): vol.All(
                vol.Coerce(int),
                vol.Range(min=MIN_INTRO_SKIP_MAX_SECONDS, max=MAX_INTRO_SKIP_MAX_SECONDS),
            ),
            vol.Optional(CONF_DJ_OUTRO_TRIM_MODE): vol.In(DJ_OUTRO_TRIM_MODES),
        }
    ),
    vol.Length(min=1),
)


_SIGNED_URL_TTL = timedelta(hours=1)


def _sign_url(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    url: str | None,
) -> str | None:
    """Sign a local `/api/ma_dj/` URL for the current WS connection's refresh token.

    Never returns an unsigned `/api/ma_dj/` URL when HA signing is available and fails,
    preventing browser `<img>`/`<audio>` requests from triggering 401 IP bans.
    """
    if not url or not isinstance(url, str):
        return None
    if not url.startswith("/api/ma_dj/") or "authSig=" in url:
        return url
    try:
        from homeassistant.components.http.auth import async_sign_path
    except ImportError:
        return url
    refresh_token_id = getattr(connection, "refresh_token_id", None)
    try:
        try:
            return str(
                async_sign_path(
                    hass,
                    url,
                    _SIGNED_URL_TTL,
                    refresh_token_id=refresh_token_id,
                )
            )
        except TypeError:
            return str(async_sign_path(hass, url, _SIGNED_URL_TTL))
    except Exception:
        _LOGGER.debug("Failed to sign proxy URL %s", url, exc_info=True)
        return None


def _sign_item_image(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    item: dict[str, Any] | None,
) -> dict[str, Any] | None:
    """Return a shallow copy of an item dict with `image_url` signed."""
    if not isinstance(item, dict):
        return item
    raw_url = item.get("image_url")
    if not raw_url:
        return item
    signed = _sign_url(hass, connection, raw_url)
    if signed == raw_url:
        return item
    copied = dict(item)
    copied["image_url"] = signed
    return copied


def _sign_payload_images(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    payload: dict[str, Any],
) -> dict[str, Any]:
    """Return a shallow-copied state or action payload with all proxy image URLs signed."""
    if not isinstance(payload, dict):
        return payload
    copied = dict(payload)
    if "deck_a" in copied:
        copied["deck_a"] = _sign_item_image(hass, connection, copied["deck_a"])
    if "deck_b_default" in copied:
        copied["deck_b_default"] = _sign_item_image(hass, connection, copied["deck_b_default"])
    for list_key in ("queue_items", "tracks", "playlists"):
        items = copied.get(list_key)
        if isinstance(items, list):
            copied[list_key] = [
                _sign_item_image(hass, connection, item) for item in items
            ]
    return copied


def _get_coordinator(hass: HomeAssistant, entry_id: str | None = None) -> MaDjCoordinator | None:
    """Resolve the active MaDjCoordinator instance."""
    entries: dict[str, MaDjCoordinator] = hass.data.get(DOMAIN, {})
    if not entries:
        return None
    if entry_id and entry_id in entries:
        return entries[entry_id]
    return next(iter(entries.values()))


def async_register_commands(hass: HomeAssistant) -> None:
    """Register all `ma_dj/*` WebSocket commands."""
    websocket_api.async_register_command(hass, ws_subscribe_state)
    websocket_api.async_register_command(hass, ws_set_config)
    websocket_api.async_register_command(hass, ws_trigger_transition)
    websocket_api.async_register_command(hass, ws_queue_action)
    websocket_api.async_register_command(hass, ws_set_volume)
    websocket_api.async_register_command(hass, ws_select_player)
    websocket_api.async_register_command(hass, ws_set_crossfade)
    websocket_api.async_register_command(hass, ws_transport)
    websocket_api.async_register_command(hass, ws_seek)
    websocket_api.async_register_command(hass, ws_get_waveform)


@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_SUBSCRIBE_STATE,
        vol.Optional("entry_id"): str,
    }
)
@callback
def ws_subscribe_state(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Subscribe to live DJ Desk state updates."""
    coordinator = _get_coordinator(hass, msg.get("entry_id"))
    if coordinator is None:
        connection.send_error(msg["id"], "not_ready", "MA DJ Desk integration is not loaded")
        return

    @callback
    def _send_update(snapshot: dict[str, Any]) -> None:
        connection.send_message(
            websocket_api.event_message(
                msg["id"], _sign_payload_images(hass, connection, snapshot)
            )
        )

    unsubscribe = coordinator.register_ws_listener(_send_update)
    connection.subscriptions[msg["id"]] = unsubscribe
    connection.send_result(msg["id"])
    connection.send_message(
        websocket_api.event_message(
            msg["id"],
            _sign_payload_images(hass, connection, coordinator.build_state_snapshot()),
        )
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_SET_CONFIG,
        vol.Required("values"): _DJ_CONFIG_SCHEMA,
        vol.Optional("entry_id"): str,
    }
)
@websocket_api.async_response
async def ws_set_config(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Update DJ Mode settings in Music Assistant's core config."""
    coordinator = _get_coordinator(hass, msg.get("entry_id"))
    if coordinator is None:
        connection.send_error(msg["id"], "not_ready", "MA DJ Desk integration is not loaded")
        return
    try:
        updated = await coordinator.async_set_dj_config(msg["values"])
    except ValueError as err:
        connection.send_error(msg["id"], "invalid_input", str(err))
    except Exception as err:
        _LOGGER.warning("Failed to set DJ config: %s", err)
        connection.send_error(msg["id"], "command_failed", str(err))
    else:
        connection.send_result(msg["id"], {"config": updated})


@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_TRIGGER_TRANSITION,
        vol.Required("queue_id"): str,
        vol.Required("queue_item_id"): str,
        vol.Optional("source_item_id"): vol.Any(None, str),
        vol.Optional("seek_position"): vol.Any(None, vol.All(vol.Coerce(float), vol.Range(min=0))),
        vol.Optional("entry_id"): str,
    }
)
@websocket_api.async_response
async def ws_trigger_transition(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Request an explicit flow transition onto Deck B's loaded queue item."""
    coordinator = _get_coordinator(hass, msg.get("entry_id"))
    if coordinator is None:
        connection.send_error(msg["id"], "not_ready", "MA DJ Desk integration is not loaded")
        return
    try:
        result = await coordinator.async_trigger_transition(
            queue_id=msg["queue_id"],
            queue_item_id=msg["queue_item_id"],
            source_item_id=msg.get("source_item_id"),
            seek_position=msg.get("seek_position"),
        )
    except Exception as err:
        _LOGGER.warning("Failed to trigger flow transition: %s", err)
        connection.send_error(msg["id"], "command_failed", str(err))
    else:
        connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_QUEUE_ACTION,
        vol.Required("action"): vol.In(QUEUE_ACTIONS),
        vol.Optional("queue_id"): str,
        vol.Optional("queue_item_id"): str,
        vol.Optional("pos_shift"): vol.Coerce(int),
        vol.Optional("target_index"): vol.Coerce(int),
        vol.Optional("uri"): str,
        vol.Optional("query"): str,
        vol.Optional("limit"): vol.All(vol.Coerce(int), vol.Range(min=1, max=100)),
        vol.Optional("item_id"): str,
        vol.Optional("provider"): str,
        vol.Optional("entry_id"): str,
    }
)
@websocket_api.async_response
async def ws_queue_action(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Run queue management or search/playlist actions."""
    coordinator = _get_coordinator(hass, msg.get("entry_id"))
    if coordinator is None:
        connection.send_error(msg["id"], "not_ready", "MA DJ Desk integration is not loaded")
        return
    action = msg["action"]
    kwargs = {k: v for k, v in msg.items() if k not in ("id", "type", "action", "entry_id")}
    try:
        result = await coordinator.async_queue_action(action, **kwargs)
    except ValueError as err:
        connection.send_error(msg["id"], "invalid_input", str(err))
    except Exception as err:
        _LOGGER.warning("Queue action '%s' failed: %s", action, err)
        connection.send_error(msg["id"], "command_failed", str(err))
    else:
        connection.send_result(msg["id"], _sign_payload_images(hass, connection, result))


@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_SET_VOLUME,
        vol.Required("player_id"): str,
        vol.Optional("volume_level"): vol.All(vol.Coerce(int), vol.Range(min=0, max=100)),
        vol.Optional("volume_muted"): bool,
        vol.Optional("entry_id"): str,
    }
)
@websocket_api.async_response
async def ws_set_volume(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Set master volume or mute state for the selected player/group."""
    coordinator = _get_coordinator(hass, msg.get("entry_id"))
    if coordinator is None:
        connection.send_error(msg["id"], "not_ready", "MA DJ Desk integration is not loaded")
        return
    try:
        await coordinator.async_set_volume(
            player_id=msg["player_id"],
            volume_level=msg.get("volume_level"),
            volume_muted=msg.get("volume_muted"),
        )
    except Exception as err:
        connection.send_error(msg["id"], "command_failed", str(err))
    else:
        connection.send_result(msg["id"], {"ok": True})


@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_SELECT_PLAYER,
        vol.Required("queue_id"): str,
        vol.Optional("entry_id"): str,
    }
)
@websocket_api.async_response
async def ws_select_player(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Select the active DJ player/queue."""
    coordinator = _get_coordinator(hass, msg.get("entry_id"))
    if coordinator is None:
        connection.send_error(msg["id"], "not_ready", "MA DJ Desk integration is not loaded")
        return
    try:
        await coordinator.async_select_queue(msg["queue_id"])
    except Exception as err:
        connection.send_error(msg["id"], "command_failed", str(err))
    else:
        connection.send_result(msg["id"], {"ok": True})


@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_SET_CROSSFADE,
        vol.Required("queue_id"): str,
        vol.Required("enabled"): bool,
        vol.Optional("entry_id"): str,
    }
)
@websocket_api.async_response
async def ws_set_crossfade(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Enable or disable crossfade on the active queue."""
    coordinator = _get_coordinator(hass, msg.get("entry_id"))
    if coordinator is None:
        connection.send_error(msg["id"], "not_ready", "MA DJ Desk integration is not loaded")
        return
    try:
        await coordinator.async_set_queue_crossfade(msg["queue_id"], msg["enabled"])
    except Exception as err:
        connection.send_error(msg["id"], "command_failed", str(err))
    else:
        connection.send_result(msg["id"], {"ok": True})


@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_TRANSPORT,
        vol.Required("queue_id"): str,
        vol.Required("command"): vol.In(TRANSPORT_COMMANDS),
        vol.Optional("entry_id"): str,
    }
)
@websocket_api.async_response
async def ws_transport(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Send play/pause/play_pause to the active queue."""
    coordinator = _get_coordinator(hass, msg.get("entry_id"))
    if coordinator is None:
        connection.send_error(msg["id"], "not_ready", "MA DJ Desk integration is not loaded")
        return
    try:
        await coordinator.async_transport(msg["queue_id"], msg["command"])
    except Exception as err:
        connection.send_error(msg["id"], "command_failed", str(err))
    else:
        connection.send_result(msg["id"], {"ok": True})


@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_SEEK,
        vol.Required("queue_id"): str,
        vol.Required("position"): vol.All(vol.Coerce(float), vol.Range(min=0)),
        vol.Optional("entry_id"): str,
    }
)
@websocket_api.async_response
async def ws_seek(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Seek Deck A to the specified position in seconds."""
    coordinator = _get_coordinator(hass, msg.get("entry_id"))
    if coordinator is None:
        connection.send_error(msg["id"], "not_ready", "MA DJ Desk integration is not loaded")
        return
    try:
        await coordinator.async_seek(msg["queue_id"], msg["position"])
    except Exception as err:
        connection.send_error(msg["id"], "command_failed", str(err))
    else:
        connection.send_result(msg["id"], {"ok": True})


@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_GET_WAVEFORM,
        vol.Required("uri"): str,
        vol.Optional("provider"): str,
        vol.Optional("item_id"): str,
        vol.Optional("entry_id"): str,
    }
)
@websocket_api.async_response
async def ws_get_waveform(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return downsampled RMS waveform bins for a track."""
    coordinator = _get_coordinator(hass, msg.get("entry_id"))
    if coordinator is None:
        connection.send_error(msg["id"], "not_ready", "MA DJ Desk integration is not loaded")
        return
    try:
        waveform = await coordinator.async_get_waveform(
            uri=msg["uri"],
            provider=msg.get("provider"),
            item_id=msg.get("item_id"),
        )
    except Exception as err:
        connection.send_error(msg["id"], "command_failed", str(err))
    else:
        connection.send_result(msg["id"], {"waveform": waveform})
