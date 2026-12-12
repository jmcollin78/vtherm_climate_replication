"""Tests for the replication switch, including its rename on a target change."""

from __future__ import annotations

from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant.common import MockConfigEntry

from custom_components.vtherm_climate_replication.const import (
    DATA_PHYSICAL_CLIMATE,
    DATA_TARGET_CLIMATE,
    DOMAIN,
)

SWITCH_ENTITY_ID = "switch.physical_vtherm_replication"


def _entry() -> MockConfigEntry:
    """Return an entry pairing a physical climate with a VTherm."""
    return MockConfigEntry(
        domain=DOMAIN,
        title="Physical -> VTherm",
        data={
            DATA_PHYSICAL_CLIMATE: "climate.physical",
            DATA_TARGET_CLIMATE: "climate.vtherm",
        },
    )


async def _async_setup(hass, entry: MockConfigEntry) -> None:
    """Set the entry up and let the platforms settle."""
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()


async def _async_change_target(hass, entry: MockConfigEntry, target: str) -> None:
    """Drive the options flow to change the target climate of the entry."""
    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(result["flow_id"], {DATA_TARGET_CLIMATE: target})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()


async def test_switch_name_follows_the_entry_title(hass) -> None:
    """Changing the target should rebuild the title and rename the switch."""
    entry = _entry()
    entry.add_to_hass(hass)
    await _async_setup(hass, entry)

    assert hass.states.get(SWITCH_ENTITY_ID).attributes["friendly_name"] == "Physical -> VTherm Replication"

    await _async_change_target(hass, entry, "climate.vtherm2")

    assert entry.title == "climate.physical -> climate.vtherm2"
    state = hass.states.get(SWITCH_ENTITY_ID)
    assert state is not None
    assert state.attributes["friendly_name"] == "climate.physical -> climate.vtherm2 Replication"


async def test_switch_identity_is_preserved_on_a_target_change(hass) -> None:
    """The unique id and the entity id must survive a rename."""
    entry = _entry()
    entry.add_to_hass(hass)
    await _async_setup(hass, entry)
    registry = er.async_get(hass)
    before = registry.async_get(SWITCH_ENTITY_ID)

    await _async_change_target(hass, entry, "climate.vtherm2")

    after = registry.async_get(SWITCH_ENTITY_ID)
    assert after is not None
    assert after.entity_id == before.entity_id
    assert after.unique_id == before.unique_id == entry.entry_id


async def test_switch_survives_a_target_change(hass) -> None:
    """The switch stays available and keeps its state across a rename."""
    entry = _entry()
    entry.add_to_hass(hass)
    await _async_setup(hass, entry)
    assert hass.states.get(SWITCH_ENTITY_ID).state == "on"

    await _async_change_target(hass, entry, "climate.vtherm2")

    assert hass.states.get(SWITCH_ENTITY_ID).state == "on"


async def test_switch_name_is_unchanged_without_a_target_change(hass) -> None:
    """Resubmitting the same target must not rename the switch."""
    entry = _entry()
    entry.add_to_hass(hass)
    await _async_setup(hass, entry)

    await _async_change_target(hass, entry, "climate.vtherm")

    assert entry.title == "Physical -> VTherm"
    assert hass.states.get(SWITCH_ENTITY_ID).attributes["friendly_name"] == "Physical -> VTherm Replication"
