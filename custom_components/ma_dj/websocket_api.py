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
    CONF_DJ_LIVE_TRANSITIONS,
    CONF_DJ_MODE_ENABLED,
    CONF_DJ_OUTRO_TRIM_MODE,
    CONF_DJ_TRANSITION_PRESET,
    CONF_FLOW_MASTER_LIMITER,
    DJ_INTRO_SKIP_MODES,
    DJ_OUTRO_TRIM_MODES,
    DJ_TRANSITION_PRESETS,
    DOMAIN,
    GUEST_INBOX_DECISIONS,
    GUEST_REQUEST_ACTIONS,
    MAX_CROSSFADE_DURATION,
    MAX_INTRO_SKIP_MAX_SECONDS,
    MAX_SEARCH_YEAR,
    MIN_CROSSFADE_DURATION,
    MIN_INTRO_SKIP_MAX_SECONDS,
    MIN_SEARCH_YEAR,
    QUEUE_ACTIONS,
    REPEAT_MODES,
    SEARCH_MEDIA_TYPES,
    TRANSPORT_COMMANDS,
    WS_GET_WAVEFORM,
    WS_GUEST_CONFIG_GET,
    WS_GUEST_CONFIG_SET,
    WS_GUEST_INBOX_ACTION,
    WS_GUEST_ROTATE_TOKEN,
    WS_QUEUE_ACTION,
    WS_QUEUE_PIN_ITEM,
    WS_REFRESH_PLAYERS,
    WS_SEEK,
    WS_SELECT_PLAYER,
    WS_SET_CONFIG,
    WS_SET_CROSSFADE,
    WS_SET_DECK_B,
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
            vol.Optional(CONF_DJ_LIVE_TRANSITIONS): bool,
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
    for list_key in ("queue_items", "tracks", "playlists", "folders"):
        items = copied.get(list_key)
        if isinstance(items, list):
            copied[list_key] = [
                _sign_item_image(hass, connection, item) for item in items
            ]
    guest = copied.get("guest")
    if isinstance(guest, dict) and isinstance(guest.get("inbox"), list):
        guest_copy = dict(guest)
        guest_copy["inbox"] = [
            _sign_item_image(hass, connection, item) for item in guest["inbox"]
        ]
        copied["guest"] = guest_copy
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
    websocket_api.async_register_command(hass, ws_refresh_players)
    websocket_api.async_register_command(hass, ws_set_crossfade)
    websocket_api.async_register_command(hass, ws_transport)
    websocket_api.async_register_command(hass, ws_seek)
    websocket_api.async_register_command(hass, ws_get_waveform)
    websocket_api.async_register_command(hass, ws_set_deck_b)
    websocket_api.async_register_command(hass, ws_guest_config_get)
    websocket_api.async_register_command(hass, ws_guest_config_set)
    websocket_api.async_register_command(hass, ws_guest_rotate_token)
    websocket_api.async_register_command(hass, ws_guest_inbox_action)
    websocket_api.async_register_command(hass, ws_queue_pin_item)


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
    coordinator.request_players_refresh(force=not coordinator.get_eligible_players())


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
        vol.Optional("hard_cut", default=False): bool,
        vol.Optional("entry_id"): str,
    }
)
@websocket_api.async_response
async def ws_trigger_transition(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Request an explicit flow transition onto Deck B's loaded queue item (or hard cut)."""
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
            hard_cut=bool(msg.get("hard_cut", False)),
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
        vol.Optional("uris"): [str],
        vol.Optional("shuffle_enabled"): bool,
        vol.Optional("repeat_mode"): vol.In(REPEAT_MODES),
        vol.Optional("keep_current_item"): bool,
        vol.Optional("query"): str,
        vol.Optional("search"): str,
        vol.Optional("path"): str,
        vol.Optional("media_types"): [vol.In(SEARCH_MEDIA_TYPES)],
        vol.Optional("providers"): [str],
        vol.Optional("genre_id"): vol.Any(None, vol.Coerce(int), str),
        vol.Optional("genre"): vol.Any(None, str),
        vol.Optional("year_from"): vol.Any(
            None, vol.All(vol.Coerce(int), vol.Range(min=MIN_SEARCH_YEAR, max=MAX_SEARCH_YEAR))
        ),
        vol.Optional("year_to"): vol.Any(
            None, vol.All(vol.Coerce(int), vol.Range(min=MIN_SEARCH_YEAR, max=MAX_SEARCH_YEAR))
        ),
        vol.Optional("limit"): vol.All(vol.Coerce(int), vol.Range(min=1, max=150)),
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


@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_GUEST_CONFIG_GET,
        vol.Optional("entry_id"): str,
    }
)
@callback
def ws_guest_config_get(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return current Guest Mode config, active party token, inbox, and status."""
    coordinator = _get_coordinator(hass, msg.get("entry_id"))
    if coordinator is None:
        connection.send_error(msg["id"], "not_ready", "MA DJ Desk integration is not loaded")
        return
    guest_state = coordinator.guest_manager.build_admin_snapshot()
    signed = _sign_payload_images(hass, connection, {"guest": guest_state})["guest"]
    connection.send_result(msg["id"], {"guest": signed})


@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_GUEST_CONFIG_SET,
        vol.Required("values"): vol.Schema(
            {
                vol.Optional("enabled"): bool,
                vol.Optional("party_name"): str,
                vol.Optional("auto_expire_hours"): vol.All(
                    vol.Coerce(int), vol.Range(min=0, max=72)
                ),
                vol.Optional("public_ha_url"): str,
                vol.Optional("deck_b_locked"): bool,
                vol.Optional("dismiss_deck_b_notice"): bool,
                vol.Optional("guest_allow_queue_add"): bool,
                vol.Optional("guest_require_approval"): bool,
                vol.Optional("guest_allow_play_next"): bool,
                vol.Optional("guest_allow_load_deck_b"): bool,
                vol.Optional("guest_allow_skip"): bool,
                vol.Optional("permissions"): vol.Schema(
                    {
                        vol.Optional("guest_allow_queue_add"): bool,
                        vol.Optional("guest_require_approval"): bool,
                        vol.Optional("guest_allow_play_next"): bool,
                        vol.Optional("guest_allow_load_deck_b"): bool,
                        vol.Optional("guest_allow_skip"): bool,
                    }
                ),
                vol.Optional("cooldowns"): vol.Schema(
                    {
                        vol.Optional("request_cooldown_seconds"): vol.All(
                            vol.Coerce(int), vol.Range(min=0, max=7200)
                        ),
                        vol.Optional("skip_track_min_elapsed_seconds"): vol.All(
                            vol.Coerce(int), vol.Range(min=0, max=600)
                        ),
                        vol.Optional("skip_global_cooldown_seconds"): vol.All(
                            vol.Coerce(int), vol.Range(min=0, max=3600)
                        ),
                        vol.Optional("skip_guest_cooldown_seconds"): vol.All(
                            vol.Coerce(int), vol.Range(min=0, max=7200)
                        ),
                    }
                ),
            }
        ),
        vol.Optional("entry_id"): str,
    }
)
@websocket_api.async_response
async def ws_guest_config_set(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Update Guest Mode master switch, permissions, cooldowns, or party options."""
    coordinator = _get_coordinator(hass, msg.get("entry_id"))
    if coordinator is None:
        connection.send_error(msg["id"], "not_ready", "MA DJ Desk integration is not loaded")
        return
    try:
        updated = await coordinator.guest_manager.async_update_config(msg["values"])
    except ValueError as err:
        connection.send_error(msg["id"], "invalid_input", str(err))
    except Exception as err:
        connection.send_error(msg["id"], "command_failed", str(err))
    else:
        signed = _sign_payload_images(hass, connection, {"guest": updated})["guest"]
        connection.send_result(msg["id"], {"guest": signed})


@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_GUEST_ROTATE_TOKEN,
        vol.Optional("entry_id"): str,
    }
)
@websocket_api.async_response
async def ws_guest_rotate_token(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Rotate party token, disconnect all guests, and clear votes/pins/inbox."""
    coordinator = _get_coordinator(hass, msg.get("entry_id"))
    if coordinator is None:
        connection.send_error(msg["id"], "not_ready", "MA DJ Desk integration is not loaded")
        return
    updated = await coordinator.guest_manager.async_rotate_token()
    connection.send_result(msg["id"], {"guest": updated})


@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_GUEST_INBOX_ACTION,
        vol.Required("inbox_id"): str,
        vol.Required("decision"): vol.In(GUEST_INBOX_DECISIONS),
        vol.Optional("action"): vol.In(GUEST_REQUEST_ACTIONS),
        vol.Optional("entry_id"): str,
    }
)
@websocket_api.async_response
async def ws_guest_inbox_action(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Approve or reject a pending guest request in the host inbox."""
    coordinator = _get_coordinator(hass, msg.get("entry_id"))
    if coordinator is None:
        connection.send_error(msg["id"], "not_ready", "MA DJ Desk integration is not loaded")
        return
    try:
        res = await coordinator.guest_manager.async_inbox_action(
            coordinator,
            inbox_id=msg["inbox_id"],
            decision=msg["decision"],
            action=msg.get("action"),
        )
    except ValueError as err:
        connection.send_error(msg["id"], "invalid_input", str(err))
    except Exception as err:
        connection.send_error(msg["id"], "command_failed", str(err))
    else:
        connection.send_result(msg["id"], res)


@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_QUEUE_PIN_ITEM,
        vol.Required("queue_item_id"): str,
        vol.Required("pinned"): bool,
        vol.Optional("entry_id"): str,
    }
)
@websocket_api.async_response
async def ws_queue_pin_item(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Pin or unpin a queue item so guest votes do not reorder it."""
    coordinator = _get_coordinator(hass, msg.get("entry_id"))
    if coordinator is None:
        connection.send_error(msg["id"], "not_ready", "MA DJ Desk integration is not loaded")
        return
    try:
        updated = await coordinator.guest_manager.async_set_pin(
            queue_item_id=msg["queue_item_id"],
            pinned=msg["pinned"],
        )
    except ValueError as err:
        connection.send_error(msg["id"], "invalid_input", str(err))
    else:
        connection.send_result(msg["id"], {"guest": updated})


@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_SET_DECK_B,
        vol.Required("queue_item_id"): vol.Any(None, str),
        vol.Optional("entry_id"): str,
    }
)
@callback
def ws_set_deck_b(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Select or clear the active Deck B cue track across Host and Guest views."""
    coordinator = _get_coordinator(hass, msg.get("entry_id"))
    if coordinator is None:
        connection.send_error(msg["id"], "not_ready", "MA DJ Desk integration is not loaded")
        return
    coordinator.set_selected_deck_b(msg["queue_item_id"])
    connection.send_result(
        msg["id"], {"ok": True, "selected_deck_b_id": coordinator.selected_deck_b_id}
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_REFRESH_PLAYERS,
        vol.Optional("entry_id"): str,
    }
)
@websocket_api.async_response
async def ws_refresh_players(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Refresh player and queue availability directly from Music Assistant."""
    coordinator = _get_coordinator(hass, msg.get("entry_id"))
    if coordinator is None:
        connection.send_error(msg["id"], "not_ready", "MA DJ Desk integration is not loaded")
        return
    await coordinator.async_refresh_players(force=True)
    connection.send_result(
        msg["id"], {"ok": True, "players": coordinator.get_eligible_players()}
    )
