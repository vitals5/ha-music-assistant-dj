"""Sensor entities for Music Assistant DJ Desk (useful for WLED/lighting automations)."""

from __future__ import annotations

from typing import Any

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import (
    CONF_CROSSFADE_DURATION,
    CONF_DJ_ADAPTIVE_TRANSITIONS,
    CONF_DJ_BPM_SYNC,
    CONF_DJ_INTRO_SKIP_MODE,
    CONF_DJ_MODE_ENABLED,
    CONF_DJ_OUTRO_TRIM_MODE,
    CONF_DJ_TRANSITION_PRESET,
    CONF_FLOW_MASTER_LIMITER,
    DOMAIN,
)
from .coordinator import MaDjCoordinator


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up DJ Desk sensor entities."""
    coordinator: MaDjCoordinator = hass.data[DOMAIN][entry.entry_id]
    async_add_entities(
        [
            MaDjActiveBpmSensor(coordinator, entry),
            MaDjActivePresetSensor(coordinator, entry),
            MaDjQueueStatusSensor(coordinator, entry),
        ]
    )


class _MaDjBaseSensor(CoordinatorEntity[dict[str, Any]], SensorEntity):
    """Shared base for MA DJ sensors."""

    _attr_has_entity_name = True

    def __init__(
        self,
        coordinator: MaDjCoordinator,
        entry: ConfigEntry,
        unique_suffix: str,
        translation_key: str,
        icon: str,
    ) -> None:
        """Initialize the sensor entity."""
        super().__init__(coordinator)
        self._coordinator = coordinator
        self._attr_unique_id = f"{entry.entry_id}_{unique_suffix}"
        self._attr_translation_key = translation_key
        self._attr_icon = icon
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name="Music Assistant DJ Desk",
            manufacturer="Music Assistant",
            model="DJ Mode",
        )


class MaDjActiveBpmSensor(_MaDjBaseSensor):
    """Reports the active Deck A BPM for lighting/WLED synchronization."""

    _attr_native_unit_of_measurement = "BPM"
    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(self, coordinator: MaDjCoordinator, entry: ConfigEntry) -> None:
        """Initialize the active BPM sensor."""
        super().__init__(
            coordinator=coordinator,
            entry=entry,
            unique_suffix="active_bpm",
            translation_key="active_bpm",
            icon="mdi:metronome",
        )

    @property
    def native_value(self) -> float | None:
        """Return Deck A BPM rounded to 1 decimal place, or None if unavailable."""
        deck_a = (self.coordinator.data or {}).get("deck_a")
        if not deck_a or deck_a.get("bpm") is None:
            return None
        return round(float(deck_a["bpm"]), 1)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Return track and audio-analysis attributes for automations."""
        data = self.coordinator.data or {}
        deck_a = data.get("deck_a") or {}
        return {
            "track": deck_a.get("title"),
            "artist": deck_a.get("artist"),
            "musical_key": deck_a.get("musical_key"),
            "camelot_key": deck_a.get("camelot_key"),
            "energy_level": deck_a.get("energy_level"),
            "player_id": data.get("selected_queue_id"),
        }


class MaDjActivePresetSensor(_MaDjBaseSensor):
    """Reports the effective active transition preset and DJ configuration."""

    def __init__(self, coordinator: MaDjCoordinator, entry: ConfigEntry) -> None:
        """Initialize the active preset sensor."""
        super().__init__(
            coordinator=coordinator,
            entry=entry,
            unique_suffix="active_preset",
            translation_key="active_preset",
            icon="mdi:waveform",
        )

    @property
    def native_value(self) -> str:
        """Return effective preset (`standard` when DJ Mode master switch is off)."""
        config = (self.coordinator.data or {}).get("config", {})
        if not config.get(CONF_DJ_MODE_ENABLED, False):
            return "standard"
        return str(config.get(CONF_DJ_TRANSITION_PRESET, "standard"))

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Expose DJ settings as attributes for Home Assistant automations."""
        config = (self.coordinator.data or {}).get("config", {})
        return {
            CONF_DJ_MODE_ENABLED: bool(config.get(CONF_DJ_MODE_ENABLED, False)),
            CONF_DJ_TRANSITION_PRESET: config.get(CONF_DJ_TRANSITION_PRESET, "standard"),
            CONF_CROSSFADE_DURATION: config.get(CONF_CROSSFADE_DURATION, 8),
            CONF_FLOW_MASTER_LIMITER: bool(config.get(CONF_FLOW_MASTER_LIMITER, False)),
            CONF_DJ_ADAPTIVE_TRANSITIONS: bool(config.get(CONF_DJ_ADAPTIVE_TRANSITIONS, False)),
            CONF_DJ_BPM_SYNC: bool(config.get(CONF_DJ_BPM_SYNC, False)),
            CONF_DJ_INTRO_SKIP_MODE: config.get(CONF_DJ_INTRO_SKIP_MODE, "off"),
            CONF_DJ_OUTRO_TRIM_MODE: config.get(CONF_DJ_OUTRO_TRIM_MODE, "off"),
        }


class MaDjQueueStatusSensor(_MaDjBaseSensor):
    """Reports active DJ queue state (`playing`, `paused`, `idle`, `disconnected`)."""

    def __init__(self, coordinator: MaDjCoordinator, entry: ConfigEntry) -> None:
        """Initialize the queue status sensor."""
        super().__init__(
            coordinator=coordinator,
            entry=entry,
            unique_suffix="queue_status",
            translation_key="queue_status",
            icon="mdi:playlist-play",
        )

    @property
    def native_value(self) -> str:
        """Return active queue playback state."""
        data = self.coordinator.data or {}
        if not data.get("connected", False):
            return "disconnected"
        deck_a = data.get("deck_a")
        if deck_a and deck_a.get("state"):
            return str(deck_a["state"])
        selected_id = data.get("selected_queue_id")
        for player in data.get("players", []):
            if player.get("queue_id") == selected_id:
                return str(player.get("state", "idle"))
        return "idle"

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Expose active queue metadata."""
        data = self.coordinator.data or {}
        deck_a = data.get("deck_a") or {}
        deck_b = data.get("deck_b_default") or {}
        return {
            "queue_id": data.get("selected_queue_id"),
            "connected": bool(data.get("connected", False)),
            "reconnecting": bool(data.get("reconnecting", False)),
            "upcoming_count": len(data.get("queue_items", [])),
            "flow_active": bool(deck_a.get("flow_active", False)),
            "intro_skipped": bool(deck_a.get("intro_skipped", False)),
            "outro_armed": bool(deck_a.get("outro_armed", False)),
            "current_track": deck_a.get("title"),
            "next_track": deck_b.get("title"),
        }
