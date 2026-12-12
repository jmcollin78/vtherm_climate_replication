"""Tests for config entry setup."""

from __future__ import annotations

from unittest.mock import AsyncMock, patch

import pytest
from homeassistant.core import State
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    mock_restore_cache,
)

from custom_components.vtherm_climate_replication import (
    CONFIG_SCHEMA,
    async_unload_entry,
)
from custom_components.vtherm_climate_replication.const import (
    DATA_ENABLED,
    DATA_PHYSICAL_CLIMATE,
    DATA_REPLICATION,
    DATA_TARGET_CLIMATE,
    DOMAIN,
)
from custom_components.vtherm_climate_replication.switch import ReplicationEnabledSwitch


async def test_setup_entry_creates_switch_entity(hass) -> None:
    """Setting up an entry should create the replication switch."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Physical -> VTherm",
        data={
            DATA_PHYSICAL_CLIMATE: "climate.physical",
            DATA_TARGET_CLIMATE: "climate.vtherm",
        },
    )
    entry.add_to_hass(hass)

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    state = hass.states.get("switch.physical_vtherm_replication")
    assert state is not None
    assert state.state == "on"
    assert hass.data[DOMAIN][entry.entry_id][DATA_ENABLED] is True

    registry = er.async_get(hass)
    entity_entry = registry.async_get("switch.physical_vtherm_replication")
    assert entity_entry is not None
    assert entity_entry.unique_id == entry.entry_id


async def test_unload_entry_removes_runtime_data(hass) -> None:
    """Unloading an entry should clean up runtime data."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Physical -> VTherm",
        data={
            DATA_PHYSICAL_CLIMATE: "climate.physical",
            DATA_TARGET_CLIMATE: "climate.vtherm",
        },
    )
    entry.add_to_hass(hass)

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()

    assert entry.entry_id not in hass.data[DOMAIN]


def test_yaml_config_is_rejected(caplog: pytest.LogCaptureFixture) -> None:
    """YAML configuration under the integration domain should be rejected."""
    CONFIG_SCHEMA({DOMAIN: {}})
    assert f"The {DOMAIN} integration does not support YAML setup" in caplog.text


async def test_unload_entry_keeps_runtime_data_when_platform_unload_fails(hass) -> None:
    """Runtime data should remain intact if platform unloading fails."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Physical -> VTherm",
        data={
            DATA_PHYSICAL_CLIMATE: "climate.physical",
            DATA_TARGET_CLIMATE: "climate.vtherm",
        },
    )
    entry.add_to_hass(hass)

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    with patch.object(hass.config_entries, "async_unload_platforms", AsyncMock(return_value=False)):
        result = await async_unload_entry(hass, entry)

    assert result is False
    assert entry.entry_id in hass.data[DOMAIN]


@pytest.mark.parametrize("previous_state", ["off", "unavailable", "unknown"])
async def test_switch_restores_inactive_state_without_resync(hass, previous_state: str) -> None:
    """Restoring any non-on state should keep replication disabled without resyncing."""
    mock_restore_cache(hass, [State("switch.physical_vtherm_replication", previous_state)])
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Physical -> VTherm",
        data={
            DATA_PHYSICAL_CLIMATE: "climate.physical",
            DATA_TARGET_CLIMATE: "climate.vtherm",
        },
    )
    entry.add_to_hass(hass)

    with patch(
        "custom_components.vtherm_climate_replication.climate_replication.ClimateReplication.async_resync_target_climate_state",
        new_callable=AsyncMock,
    ) as resync_mock:
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    state = hass.states.get("switch.physical_vtherm_replication")
    assert state is not None
    assert state.state == "off"
    assert hass.data[DOMAIN][entry.entry_id][DATA_ENABLED] is False
    resync_mock.assert_not_awaited()


async def test_switch_restores_on_state_without_resync(hass) -> None:
    """Restoring an on state should keep replication enabled without triggering resync."""
    mock_restore_cache(hass, [State("switch.physical_vtherm_replication", "on")])
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Physical -> VTherm",
        data={
            DATA_PHYSICAL_CLIMATE: "climate.physical",
            DATA_TARGET_CLIMATE: "climate.vtherm",
        },
    )
    entry.add_to_hass(hass)

    with patch(
        "custom_components.vtherm_climate_replication.climate_replication.ClimateReplication.async_resync_target_climate_state",
        new_callable=AsyncMock,
    ) as resync_mock:
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    state = hass.states.get("switch.physical_vtherm_replication")
    assert state is not None
    assert state.state == "on"
    assert hass.data[DOMAIN][entry.entry_id][DATA_ENABLED] is True
    resync_mock.assert_not_awaited()


async def test_switch_rejects_synchronous_turn_on_and_turn_off(hass) -> None:
    """Synchronous turn_on and turn_off calls should raise HomeAssistantError."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Physical -> VTherm",
        data={
            DATA_PHYSICAL_CLIMATE: "climate.physical",
            DATA_TARGET_CLIMATE: "climate.vtherm",
        },
    )
    entry.add_to_hass(hass)
    hass.data.setdefault(DOMAIN, {})[entry.entry_id] = {
        DATA_ENABLED: True,
        DATA_PHYSICAL_CLIMATE: "climate.physical",
        DATA_TARGET_CLIMATE: "climate.vtherm",
        DATA_REPLICATION: None,
    }

    entity = ReplicationEnabledSwitch(hass, entry)

    with pytest.raises(HomeAssistantError):
        entity.turn_on()
    with pytest.raises(HomeAssistantError):
        entity.turn_off()
    assert hass.data[DOMAIN][entry.entry_id][DATA_ENABLED] is True
