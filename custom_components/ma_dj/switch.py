"""Switch entities for Music Assistant DJ Desk."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import (
    CONF_DJ_MODE_ENABLED,
    CONF_FLOW_MASTER_LIMITER,
    DOMAIN,
)
from .coordinator import MaDjCoordinator


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up DJ Desk switch entities."""
    coordinator: MaDjCoordinator = hass.data[DOMAIN][entry.entry_id]
    async_add_entities(
        [
            MaDjModeSwitch(coordinator, entry),
            MaDjMasterLimiterSwitch(coordinator, entry),
        ]
    )


class _MaDjBaseSwitch(CoordinatorEntity[dict[str, Any]], SwitchEntity):
    """Shared base for MA DJ switches."""

    _attr_has_entity_name = True

    def __init__(
        self,
        coordinator: MaDjCoordinator,
        entry: ConfigEntry,
        config_key: str,
        unique_suffix: str,
        translation_key: str,
        icon: str,
    ) -> None:
        """Initialize the switch entity."""
        super().__init__(coordinator)
        self._coordinator = coordinator
        self._config_key = config_key
        self._attr_unique_id = f"{entry.entry_id}_{unique_suffix}"
        self._attr_translation_key = translation_key
        self._attr_icon = icon
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name="Music Assistant DJ Desk",
            manufacturer="Music Assistant",
            model="DJ Mode",
        )

    @property
    def is_on(self) -> bool:
        """Return True if the corresponding DJ setting is enabled."""
        config = (self.coordinator.data or {}).get("config", {})
        return bool(config.get(self._config_key, False))

    async def async_turn_on(self, **kwargs: Any) -> None:
        """Enable the DJ setting on Music Assistant."""
        await self._coordinator.async_set_dj_config({self._config_key: True})

    async def async_turn_off(self, **kwargs: Any) -> None:
        """Disable the DJ setting on Music Assistant."""
        await self._coordinator.async_set_dj_config({self._config_key: False})


class MaDjModeSwitch(_MaDjBaseSwitch):
    """Master switch for DJ Mode (`dj_mode_enabled`)."""

    def __init__(self, coordinator: MaDjCoordinator, entry: ConfigEntry) -> None:
        """Initialize the DJ Mode master switch."""
        super().__init__(
            coordinator=coordinator,
            entry=entry,
            config_key=CONF_DJ_MODE_ENABLED,
            unique_suffix="mode",
            translation_key="dj_mode",
            icon="mdi:disc-player",
        )


class MaDjMasterLimiterSwitch(_MaDjBaseSwitch):
    """Switch for the continuous Flow Master Limiter (`flow_master_limiter`)."""

    def __init__(self, coordinator: MaDjCoordinator, entry: ConfigEntry) -> None:
        """Initialize the Flow Master Limiter switch."""
        super().__init__(
            coordinator=coordinator,
            entry=entry,
            config_key=CONF_FLOW_MASTER_LIMITER,
            unique_suffix="master_limiter",
            translation_key="master_limiter",
            icon="mdi:gauge-full",
        )
