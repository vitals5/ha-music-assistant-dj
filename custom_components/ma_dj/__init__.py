"""The Music Assistant DJ Desk integration."""

from __future__ import annotations

import logging
import os
from typing import Any

from homeassistant.components import frontend, panel_custom
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant

from .const import (
    CONF_DEFAULT_PLAYER,
    CONF_MA_TOKEN,
    CONF_MA_URL,
    DATA_PANEL_REGISTERED,
    DATA_PREVIEW_VIEW,
    DATA_STATIC_REGISTERED,
    DATA_VIEWS_REGISTERED,
    DATA_WS_REGISTERED,
    DEFAULT_PLAYER_AUTO,
    DOMAIN,
    PANEL_ICON,
    PANEL_JS_FILENAME,
    PANEL_TITLE,
    PANEL_URL_PATH,
    PANEL_WEBCOMPONENT,
    STATIC_URL_BASE,
    VERSION,
)
from .coordinator import MaDjCoordinator
from .guest_api import async_register_guest_views
from .preview_proxy import MaDjImageProxyView, MaDjPreviewProxyView
from .pwa import async_register_pwa_views
from .websocket_api import async_register_commands

_LOGGER = logging.getLogger(__name__)

PLATFORMS: list[Platform] = [Platform.SWITCH, Platform.SELECT, Platform.SENSOR]
FRONTEND_DIR = os.path.join(os.path.dirname(__file__), "frontend")


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up Music Assistant DJ Desk from a config entry."""
    ma_url = entry.options.get(CONF_MA_URL, entry.data[CONF_MA_URL])
    ma_token = entry.options.get(CONF_MA_TOKEN, entry.data.get(CONF_MA_TOKEN, "")) or None
    default_player = (
        entry.options.get(CONF_DEFAULT_PLAYER, entry.data.get(CONF_DEFAULT_PLAYER, DEFAULT_PLAYER_AUTO))
        or None
    )

    coordinator = MaDjCoordinator(
        hass=hass,
        ma_url=ma_url,
        ma_token=ma_token,
        default_player=default_player,
    )
    hass.data.setdefault(DOMAIN, {})[entry.entry_id] = coordinator

    await coordinator.async_start()

    # Register HTTP proxy views, Guest API views, PWA routes, WS API commands, and sidebar panel
    _register_http_views(hass)
    async_register_guest_views(hass)
    async_register_pwa_views(hass)
    _register_websocket_api(hass)
    await _async_setup_frontend(hass)

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(entry.add_update_listener(_async_update_listener))

    return True


async def _async_update_listener(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Reload entry when options change."""
    await hass.config_entries.async_reload(entry.entry_id)


def _register_http_views(hass: HomeAssistant) -> None:
    """Register authenticated HTTP proxy views once."""
    if hass.data.get(DATA_VIEWS_REGISTERED):
        return
    preview_view = MaDjPreviewProxyView(hass)
    hass.http.register_view(preview_view)
    hass.http.register_view(MaDjImageProxyView(hass))
    hass.data[DATA_PREVIEW_VIEW] = preview_view
    hass.data[DATA_VIEWS_REGISTERED] = True


def _register_websocket_api(hass: HomeAssistant) -> None:
    """Register WebSocket API commands once."""
    if hass.data.get(DATA_WS_REGISTERED):
        return
    async_register_commands(hass)
    hass.data[DATA_WS_REGISTERED] = True


async def _async_setup_frontend(hass: HomeAssistant) -> None:
    """Serve the compiled Lit bundle locally and register the DJ Desk sidebar panel."""
    if not hass.data.get(DATA_STATIC_REGISTERED):
        if hasattr(hass.http, "async_register_static_paths"):
            from homeassistant.components.http import StaticPathConfig

            await hass.http.async_register_static_paths(
                [StaticPathConfig(STATIC_URL_BASE, FRONTEND_DIR, cache_headers=False)]
            )
        else:
            hass.http.register_static_path(STATIC_URL_BASE, FRONTEND_DIR, cache_headers=False)
        hass.data[DATA_STATIC_REGISTERED] = True

    if not hass.data.get(DATA_PANEL_REGISTERED):
        try:
            await panel_custom.async_register_panel(
                hass=hass,
                frontend_url_path=PANEL_URL_PATH,
                webcomponent_name=PANEL_WEBCOMPONENT,
                sidebar_title=PANEL_TITLE,
                sidebar_icon=PANEL_ICON,
                module_url=f"{STATIC_URL_BASE}/{PANEL_JS_FILENAME}?v={VERSION}",
                embed_iframe=False,
                require_admin=False,
            )
            hass.data[DATA_PANEL_REGISTERED] = True
            _LOGGER.info("Registered DJ Desk sidebar panel at /%s", PANEL_URL_PATH)
        except Exception as err:
            _LOGGER.error("Failed to register DJ Desk sidebar panel: %s", err)


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a Music Assistant DJ Desk config entry."""
    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if not unload_ok:
        return False

    domain_entries: dict[str, Any] = hass.data.get(DOMAIN, {})
    coordinator: MaDjCoordinator | None = domain_entries.pop(entry.entry_id, None)
    if coordinator is not None:
        await coordinator.async_stop()

    if not domain_entries and hass.data.get(DATA_PANEL_REGISTERED):
        try:
            frontend.async_remove_panel(hass, PANEL_URL_PATH)
        except Exception as err:
            _LOGGER.warning("Could not remove DJ Desk sidebar panel: %s", err)
        hass.data.pop(DATA_PANEL_REGISTERED, None)

    return True
