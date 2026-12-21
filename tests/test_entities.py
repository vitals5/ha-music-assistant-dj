"""Tests for switch, select, and sensor entities."""

from __future__ import annotations

from typing import Any

from custom_components.ma_dj.coordinator import MaDjCoordinator
from custom_components.ma_dj.select import (
    MaDjIntroSkipSelect,
    MaDjOutroTrimSelect,
    MaDjTransitionPresetSelect,
)
from custom_components.ma_dj.sensor import (
    MaDjActiveBpmSensor,
    MaDjActivePresetSensor,
    MaDjQueueStatusSensor,
)
from custom_components.ma_dj.switch import MaDjMasterLimiterSwitch, MaDjModeSwitch
from tests.conftest import FakeMaClient


async def test_switches_selects_and_sensors(hass: Any, config_entry: Any) -> None:
    fake = FakeMaClient(
        queues=[
            {
                "queue_id": "living_room",
                "display_name": "Living Room",
                "available": True,
                "flow_mode": True,
                "crossfade_available": True,
                "state": "playing",
                "current_index": 0,
                "current_item": {
                    "queue_item_id": "q1",
                    "name": "DJ Test - Banger",
                    "duration": 180,
                    "media_item": {
                        "uri": "spotify://track/q1",
                        "name": "Banger",
                        "artists": [{"name": "DJ Test"}],
                        "audio_metadata": {
                            "bpm": 126.44,
                            "musical_key": "F# minor",
                            "camelot_key": "11A",
                            "energy_level": 8,
                        },
                    },
                },
            }
        ],
        core_config={
            "values": {
                "dj_mode_enabled": False,
                "flow_master_limiter": False,
                "dj_transition_preset": "standard",
                "dj_intro_skip_mode": "off",
                "dj_outro_trim_mode": "off",
            }
        },
    )
    coordinator = MaDjCoordinator(
        hass, "http://ma.local:8095", "tok", default_player="living_room", client_factory=lambda *_: fake
    )
    await coordinator.async_start()
    try:
        sw_mode = MaDjModeSwitch(coordinator, config_entry)
        sw_lim = MaDjMasterLimiterSwitch(coordinator, config_entry)
        sel_preset = MaDjTransitionPresetSelect(coordinator, config_entry)
        sel_intro = MaDjIntroSkipSelect(coordinator, config_entry)
        sel_outro = MaDjOutroTrimSelect(coordinator, config_entry)
        s_bpm = MaDjActiveBpmSensor(coordinator, config_entry)
        s_preset = MaDjActivePresetSensor(coordinator, config_entry)
        s_status = MaDjQueueStatusSensor(coordinator, config_entry)

        assert sw_mode.is_on is False
        assert s_preset.native_value == "standard"
        assert s_bpm.native_value == 126.4
        assert s_bpm.extra_state_attributes["camelot_key"] == "11A"
        assert s_status.native_value == "playing"

        await sw_mode.async_turn_on()
        assert sw_mode.is_on is True
        await sw_lim.async_turn_on()
        assert sw_lim.is_on is True
        await sel_preset.async_select_option("club_bass_swap")
        assert sel_preset.current_option == "club_bass_swap"
        assert s_preset.native_value == "club_bass_swap"
        await sel_intro.async_select_option("quiet_intro")
        assert sel_intro.current_option == "quiet_intro"
        await sel_outro.async_select_option("energy_drop")
        assert sel_outro.current_option == "energy_drop"

        await sw_mode.async_turn_off()
        assert sw_mode.is_on is False
        # Effective preset falls back to standard when master DJ switch is off
        assert s_preset.native_value == "standard"
    finally:
        await coordinator.async_stop()
