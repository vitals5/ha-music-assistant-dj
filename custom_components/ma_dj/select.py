"""Select entities for Music Assistant DJ Desk."""

from __future__ import annotations

from typing import Any

from homeassistant.components.select import SelectEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import (
    CONF_DJ_INTRO_SKIP_MODE,
    CONF_DJ_OUTRO_TRIM_MODE,
    CONF_DJ_TRANSITION_PRESET,
    DJ_INTRO_SKIP_MODES,
    DJ_OUTRO_TRIM_MODES,
    DJ_TRANSITION_PRESETS,
    DOMAIN,
)
from .coordinator import MaDjCoordinator


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up DJ Desk select entities."""
    coordinator: MaDjCoordinator = hass.data[DOMAIN][entry.entry_id]
    async_add_entities(
        [
            MaDjTransitionPresetSelect(coordinator, entry),
            MaDjIntroSkipSelect(coordinator, entry),
            MaDjOutroTrimSelect(coordinator, entry),
        ]
    )


class _MaDjBaseSelect(CoordinatorEntity[dict[str, Any]], SelectEntity):
    """Shared base for MA DJ select entities."""

    _attr_has_entity_name = True

    def __init__(
        self,
        coordinator: MaDjCoordinator,
        entry: ConfigEntry,
        config_key: str,
        options: tuple[str, ...],
        unique_suffix: str,
        translation_key: str,
        icon: str,
    ) -> None:
        """Initialize the select entity."""
        super().__init__(coordinator)
        self._coordinator = coordinator
        self._config_key = config_key
        self._attr_options = list(options)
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
    def current_option(self) -> str | None:
        """Return the currently active option."""
        config = (self.coordinator.data or {}).get("config", {})
        value = config.get(self._config_key)
        return str(value) if value in self._attr_options else self._attr_options[0]

    async def async_select_option(self, option: str) -> None:
        """Update the selected option on Music Assistant."""
        if option not in self._attr_options:
            raise ValueError(f"Unsupported option '{option}' for {self._config_key}")
        await self._coordinator.async_set_dj_config({self._config_key: option})


class MaDjTransitionPresetSelect(_MaDjBaseSelect):
    """Select entity for `dj_transition_preset`."""

    def __init__(self, coordinator: MaDjCoordinator, entry: ConfigEntry) -> None:
        """Initialize transition preset selector."""
        super().__init__(
            coordinator=coordinator,
            entry=entry,
            config_key=CONF_DJ_TRANSITION_PRESET,
            options=DJ_TRANSITION_PRESETS,
            unique_suffix="transition_preset",
            translation_key="transition_preset",
            icon="mdi:tune-vertical",
        )


class MaDjIntroSkipSelect(_MaDjBaseSelect):
    """Select entity for `dj_intro_skip_mode`."""

    def __init__(self, coordinator: MaDjCoordinator, entry: ConfigEntry) -> None:
        """Initialize intro skip selector."""
        super().__init__(
            coordinator=coordinator,
            entry=entry,
            config_key=CONF_DJ_INTRO_SKIP_MODE,
            options=DJ_INTRO_SKIP_MODES,
            unique_suffix="intro_skip_mode",
            translation_key="intro_skip_mode",
            icon="mdi:skip-forward",
        )


class MaDjOutroTrimSelect(_MaDjBaseSelect):
    """Select entity for `dj_outro_trim_mode`."""

    def __init__(self, coordinator: MaDjCoordinator, entry: ConfigEntry) -> None:
        """Initialize outro trim selector."""
        super().__init__(
            coordinator=coordinator,
            entry=entry,
            config_key=CONF_DJ_OUTRO_TRIM_MODE,
            options=DJ_OUTRO_TRIM_MODES,
            unique_suffix="outro_trim_mode",
            translation_key="outro_trim_mode",
            icon="mdi:content-cut",
        )
